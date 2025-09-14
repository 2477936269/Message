const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function addSampleCostRecords() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 开始添加示例费用记录...');
    
    // 获取当前时间
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    
    // 示例费用记录数据
    const sampleRecords = [
      // 阿里云短信通道的示例记录
      {
        channel_id: 'channel_sms_001',
        channel_name: '阿里云短信通道',
        operation_type: 'usage',
        amount: -0.05,
        balance_before: 1499.85,
        balance_after: 1499.80,
        description: '发送验证码短信 - 用户登录',
        message_id: 'msg_001',
        message_type: 'sms',
        message_count: 1,
        cost_per_message: 0.0500,
        operator_name: '系统',
        created_time: oneHourAgo
      },
      {
        channel_id: 'channel_sms_001',
        channel_name: '阿里云短信通道',
        operation_type: 'usage',
        amount: -0.10,
        balance_before: 1499.80,
        balance_after: 1499.70,
        description: '发送通知短信 - 订单确认',
        message_id: 'msg_002',
        message_type: 'sms',
        message_count: 2,
        cost_per_message: 0.0500,
        operator_name: '系统',
        created_time: twoHoursAgo
      },
      
      // 腾讯云短信通道的示例记录
      {
        channel_id: 'channel_sms_002',
        channel_name: '腾讯云短信通道',
        operation_type: 'usage',
        amount: -0.045,
        balance_before: 1399.82,
        balance_after: 1399.775,
        description: '发送营销短信 - 新品推广',
        message_id: 'msg_003',
        message_type: 'sms',
        message_count: 1,
        cost_per_message: 0.0450,
        operator_name: '系统',
        created_time: oneHourAgo
      },
      {
        channel_id: 'channel_sms_002',
        channel_name: '腾讯云短信通道',
        operation_type: 'usage',
        amount: -0.135,
        balance_before: 1399.775,
        balance_after: 1399.64,
        description: '批量发送通知 - 系统维护',
        message_id: 'msg_004',
        message_type: 'sms',
        message_count: 3,
        cost_per_message: 0.0450,
        operator_name: '系统',
        created_time: threeHoursAgo
      },
      
      // 企业微信通道的示例记录
      {
        channel_id: 'channel_wechat_001',
        channel_name: '企业微信通道',
        operation_type: 'usage',
        amount: -0.02,
        balance_before: 249.98,
        balance_after: 249.96,
        description: '发送企业通知 - 会议提醒',
        message_id: 'msg_005',
        message_type: 'wechat',
        message_count: 1,
        cost_per_message: 0.0200,
        operator_name: '系统',
        created_time: oneHourAgo
      }
    ];
    
    // 插入示例记录
    for (const record of sampleRecords) {
      const query = `
        INSERT INTO channel_cost_records (
          channel_id, channel_name, operation_type, amount, balance_before, balance_after,
          description, message_id, message_type, message_count, cost_per_message,
          operator_name, created_time
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      `;
      
      await client.query(query, [
        record.channel_id,
        record.channel_name,
        record.operation_type,
        record.amount,
        record.balance_before,
        record.balance_after,
        record.description,
        record.message_id,
        record.message_type,
        record.message_count,
        record.cost_per_message,
        record.operator_name,
        record.created_time
      ]);
    }
    
    console.log('✅ 示例费用记录添加成功！');
    console.log(`📊 添加了 ${sampleRecords.length} 条记录`);
    
    // 验证添加的记录
    const countQuery = 'SELECT COUNT(*) as count FROM channel_cost_records';
    const countResult = await client.query(countQuery);
    console.log(`📋 总记录数: ${countResult.rows[0].count} 条`);
    
    // 显示最新的几条记录
    const recentQuery = `
      SELECT channel_name, operation_type, amount, description, created_time
      FROM channel_cost_records
      ORDER BY created_time DESC
      LIMIT 5
    `;
    const recentResult = await client.query(recentQuery);
    
    console.log('📋 最新记录预览:');
    recentResult.rows.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.channel_name} - ${row.operation_type} - ¥${row.amount} - ${row.description}`);
    });
    
  } catch (error) {
    console.error('❌ 添加示例费用记录失败:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  addSampleCostRecords()
    .then(() => {
      console.log('🎉 示例费用记录添加完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 添加失败:', error);
      process.exit(1);
    });
}

module.exports = { addSampleCostRecords };

