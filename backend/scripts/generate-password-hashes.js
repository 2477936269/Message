const PasswordUtils = require('../utils/passwordUtils');

async function generateHashes() {
  try {
    console.log('🔐 生成测试用户密码哈希...\n');
    
    await PasswordUtils.generateTestPasswordHashes();
    
    console.log('\n✅ 密码哈希生成完成！');
    console.log('\n📝 请将生成的哈希值复制到 user_management_schema.sql 文件中');
    
  } catch (error) {
    console.error('❌ 生成失败:', error);
  }
}

// 运行脚本
generateHashes();

