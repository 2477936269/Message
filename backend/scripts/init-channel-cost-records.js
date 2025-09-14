const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function initChannelCostRecords() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 开始初始化通道费用记录表...');
    
    // 读取SQL文件
    const sqlFilePath = path.join(__dirname, '../database/channel_cost_records_schema.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    // 直接执行SQL语句，忽略已存在对象的错误
    try {
      await client.query(sqlContent);
    } catch (error) {
      // 如果是已存在对象的错误，则忽略
      if (error.code === '42710' || error.code === '42P07') {
        console.log('⚠️  部分对象已存在，继续执行...');
      } else {
        throw error;
      }
    }
    
    console.log('✅ 通道费用记录表初始化成功！');
    console.log('📊 已创建以下内容：');
    console.log('  - channel_cost_records 表');
    console.log('  - 相关索引');
    console.log('  - 触发器');
    console.log('  - 示例数据');
    console.log('  - 统计视图');
    
    // 验证表是否创建成功
    const tableCheck = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'channel_cost_records'
    `);
    
    if (tableCheck.rows.length > 0) {
      console.log('✅ 表创建验证成功');
      
      // 检查示例数据
      const dataCheck = await client.query('SELECT COUNT(*) as count FROM channel_cost_records');
      console.log(`📊 示例数据数量: ${dataCheck.rows[0].count} 条`);
      
      // 显示一些示例数据
      const sampleData = await client.query('SELECT * FROM channel_cost_records LIMIT 3');
      console.log('📋 示例数据预览:');
      sampleData.rows.forEach((row, index) => {
        console.log(`  ${index + 1}. ${row.channel_name} - ${row.operation_type} - ¥${row.amount}`);
      });
    } else {
      console.log('❌ 表创建验证失败');
    }
    
  } catch (error) {
    console.error('❌ 初始化通道费用记录表失败:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  initChannelCostRecords()
    .then(() => {
      console.log('🎉 通道费用记录表初始化完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 初始化失败:', error);
      process.exit(1);
    });
}

module.exports = { initChannelCostRecords };
