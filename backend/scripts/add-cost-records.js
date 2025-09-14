const { Database } = require('../config/database');

async function addCostRecords() {
  try {
    console.log('开始添加费用记录数据...');

    const costRecords = [
      {
        recordId: 'cost_001',
        messageId: 'msg_001',
        channelId: 'sms_001',
        channelName: '阿里云短信通道',
        vendor: '阿里云短信',
        messageType: 'sms',
        operationType: 'usage',
        amount: 0.05,
        description: '发送验证码短信',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      },
      {
        recordId: 'cost_002',
        messageId: 'msg_002',
        channelId: 'sms_001',
        channelName: '阿里云短信通道',
        vendor: '阿里云短信',
        messageType: 'sms',
        operationType: 'usage',
        amount: 0.05,
        description: '发送会议通知短信',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        recordId: 'cost_003',
        messageId: 'msg_003',
        channelId: 'email_001',
        channelName: '企业邮箱通道',
        vendor: '企业邮箱',
        messageType: 'email',
        operationType: 'usage',
        amount: 0.01,
        description: '发送系统告警邮件',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        recordId: 'cost_004',
        messageId: 'msg_004',
        channelId: 'sms_002',
        channelName: '腾讯云短信通道',
        vendor: '腾讯云短信',
        messageType: 'sms',
        operationType: 'usage',
        amount: 0.05,
        description: '发送营销活动短信',
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000)
      },
      {
        recordId: 'cost_005',
        messageId: 'msg_005',
        channelId: 'email_002',
        channelName: '营销邮件通道',
        vendor: 'SendGrid邮件',
        messageType: 'email',
        operationType: 'usage',
        amount: 0.02,
        description: '发送营销邮件',
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000)
      }
    ];

    for (const record of costRecords) {
      await Database.query(`
        INSERT INTO channel_cost_records (
          record_id, message_id, channel_id, channel_name, vendor,
          message_type, operation_type, amount, balance_before, balance_after, description, created_time
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ON CONFLICT (record_id) DO NOTHING
      `, [
        record.recordId,
        record.messageId,
        record.channelId,
        record.channelName,
        record.vendor,
        record.messageType,
        record.operationType,
        record.amount,
        1000.00, // balance_before
        999.95,  // balance_after
        record.description,
        record.createdAt
      ]);
    }
    console.log(`✅ 创建了 ${costRecords.length} 条费用记录`);

    console.log('🎉 费用记录数据添加完成！');

  } catch (error) {
    console.error('❌ 添加费用记录失败:', error);
  } finally {
    process.exit(0);
  }
}

addCostRecords();
