const fs = require('fs');
const path = require('path');

// 修复文件中的数据库查询参数
function fixDbQueries(filePath) {
  console.log(`修复文件: ${filePath}`);
  
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  // 修复 ? 参数为 $1, $2, $3 等
  const queryPatterns = [
    // 单参数查询
    { from: /WHERE template_id = \?/g, to: 'WHERE template_id = $1' },
    { from: /WHERE rule_id = \?/g, to: 'WHERE rule_id = $1' },
    { from: /WHERE message_hash = \?/g, to: 'WHERE message_hash = $1' },
    
    // 多参数查询
    { from: /VALUES \(\?, \?, \?, \?, \?, \?, \?, \?\)/g, to: 'VALUES ($1, $2, $3, $4, $5, $6, $7, $8)' },
    { from: /VALUES \(\?, \?, \?, \?, \?, \?, \?\)/g, to: 'VALUES ($1, $2, $3, $4, $5, $6, $7)' },
    { from: /VALUES \(\?, \?, \?, \?, \?, \?\)/g, to: 'VALUES ($1, $2, $3, $4, $5, $6)' },
    { from: /VALUES \(\?, \?, \?, \?, \?\)/g, to: 'VALUES ($1, $2, $3, $4, $5)' },
    { from: /VALUES \(\?, \?, \?, \?\)/g, to: 'VALUES ($1, $2, $3, $4)' },
    { from: /VALUES \(\?, \?, \?\)/g, to: 'VALUES ($1, $2, $3)' },
    { from: /VALUES \(\?, \?\)/g, to: 'VALUES ($1, $2)' },
    
    // SET 语句
    { from: /SET adaptive_config = \?/g, to: 'SET adaptive_config = $1' },
    { from: /SET rule_name = \?/g, to: 'SET rule_name = $1' },
    { from: /SET rule_type = \?/g, to: 'SET rule_type = $1' },
    { from: /SET rule_config = \?/g, to: 'SET rule_config = $1' },
    { from: /SET priority = \?/g, to: 'SET priority = $1' },
    { from: /SET is_active = \?/g, to: 'SET is_active = $1' },
    
    // WHERE 条件
    { from: /WHERE template_id = \? AND rule_id = \?/g, to: 'WHERE template_id = $1 AND rule_id = $2' },
    { from: /WHERE template_id = \?/g, to: 'WHERE template_id = $1' },
    { from: /WHERE rule_id = \?/g, to: 'WHERE rule_id = $1' },
    
    // 时间条件
    { from: /WHERE created_time BETWEEN \? AND \?/g, to: 'WHERE created_time BETWEEN $1 AND $2' },
  ];
  
  for (const pattern of queryPatterns) {
    if (pattern.from.test(content)) {
      content = content.replace(pattern.from, pattern.to);
      modified = true;
    }
  }
  
  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ 修复完成: ${filePath}`);
  } else {
    console.log(`ℹ️  无需修复: ${filePath}`);
  }
}

// 修复所有相关文件
const files = [
  'backend/routes/adaptiveTemplateRoutes.js',
  'backend/src/services/AdaptiveTemplateService.js'
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    fixDbQueries(file);
  } else {
    console.log(`⚠️  文件不存在: ${file}`);
  }
});

console.log('\n🎉 数据库查询参数修复完成！');
