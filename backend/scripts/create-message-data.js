const { Database } = require('../config/database');

async function createMessageData() {
  try {
    console.log('开始创建真实消息数据...');

    const messages = [
      {
        messageId: '550e8400-e29b-41d4-a716-446655440001',
        senderId: 'system_001',
        senderName: '用户管理系统',
        messageContent: '您的验证码是：123456，5分钟内有效。',
        messageType: 'verification',
        urgencyLevel: 'high',
        receiverId: 'user_001',
        receiverType: 'user',
        receiverContacts: ['13800138000'],
        messageStatus: 'sent',
        channelSendStatus: { 'sms_001': 'success' },
        scheduledTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440002',
        senderId: 'system_002',
        senderName: '订单管理系统',
        messageContent: '会议提醒：明天上午10点产品评审会议，请准时参加。',
        messageType: 'notification',
        urgencyLevel: 'normal',
        receiverId: 'user_002',
        receiverType: 'user',
        receiverContacts: ['13800138001'],
        messageStatus: 'sent',
        channelSendStatus: { 'sms_001': 'success' },
        scheduledTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440003',
        senderId: 'system_003',
        senderName: '库存管理系统',
        messageContent: '系统告警：服务器CPU使用率超过80%，请及时处理。',
        messageType: 'alert',
        urgencyLevel: 'urgent',
        receiverId: 'admin_001',
        receiverType: 'admin',
        receiverContacts: ['admin@company.com'],
        messageStatus: 'sent',
        channelSendStatus: { 'email_001': 'success' },
        scheduledTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440004',
        senderId: 'system_004',
        senderName: '财务管理系统',
        messageContent: '限时优惠：全场商品8折，仅限今天，点击链接立即购买！',
        messageType: 'marketing',
        urgencyLevel: 'normal',
        receiverId: 'user_003',
        receiverType: 'user',
        receiverContacts: ['13800138002'],
        messageStatus: 'sent',
        channelSendStatus: { 'sms_002': 'success' },
        scheduledTime: new Date(Date.now() - 4 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440005',
        senderId: 'system_005',
        senderName: '客户关系管理系统',
        messageContent: '新品上市：全新系列产品现已上线，限时优惠不容错过！',
        messageType: 'marketing',
        urgencyLevel: 'normal',
        receiverId: 'user_004',
        receiverType: 'user',
        receiverContacts: ['customer@example.com'],
        messageStatus: 'sent',
        channelSendStatus: { 'email_002': 'success' },
        scheduledTime: new Date(Date.now() - 5 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440006',
        senderId: 'system_001',
        senderName: '用户管理系统',
        messageContent: '您的账户已成功注册，欢迎使用我们的服务！',
        messageType: 'notification',
        urgencyLevel: 'normal',
        receiverId: 'user_005',
        receiverType: 'user',
        receiverContacts: ['13800138003'],
        messageStatus: 'sent',
        channelSendStatus: { 'sms_001': 'success' },
        scheduledTime: new Date(Date.now() - 6 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440007',
        senderId: 'system_002',
        senderName: '订单管理系统',
        messageContent: '您的订单已发货，物流单号：SF1234567890',
        messageType: 'notification',
        urgencyLevel: 'normal',
        receiverId: 'user_006',
        receiverType: 'user',
        receiverContacts: ['13800138004'],
        messageStatus: 'sent',
        channelSendStatus: { 'sms_001': 'success' },
        scheduledTime: new Date(Date.now() - 7 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440008',
        senderId: 'system_003',
        senderName: '库存管理系统',
        messageContent: '库存不足警告：商品A库存仅剩10件，请及时补货。',
        messageType: 'alert',
        urgencyLevel: 'high',
        receiverId: 'admin_002',
        receiverType: 'admin',
        receiverContacts: ['inventory@company.com'],
        messageStatus: 'failed',
        channelSendStatus: { 'email_001': 'failed' },
        scheduledTime: new Date(Date.now() - 8 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440009',
        senderId: 'system_004',
        senderName: '财务管理系统',
        messageContent: '月度财务报表已生成，请查收附件。',
        messageType: 'notification',
        urgencyLevel: 'normal',
        receiverId: 'finance@company.com',
        receiverType: 'admin',
        receiverContacts: ['finance@company.com'],
        messageStatus: 'sent',
        channelSendStatus: { 'email_001': 'success' },
        scheduledTime: new Date(Date.now() - 9 * 60 * 60 * 1000),
        scheduleType: 'once'
      },
      {
        messageId: '550e8400-e29b-41d4-a716-446655440010',
        senderId: 'system_005',
        senderName: '客户关系管理系统',
        messageContent: '生日祝福：祝您生日快乐！特别优惠已发送到您的账户。',
        messageType: 'marketing',
        urgencyLevel: 'normal',
        receiverId: 'user_007',
        receiverType: 'user',
        receiverContacts: ['13800138005'],
        messageStatus: 'sent',
        channelSendStatus: { 'sms_002': 'success' },
        scheduledTime: new Date(Date.now() - 10 * 60 * 60 * 1000),
        scheduleType: 'once'
      }
    ];

    for (const message of messages) {
      await Database.query(`
        INSERT INTO messages (
          message_id, sender_id, sender_name, message_content, message_type,
          urgency_level, receiver_id, receiver_type, receiver_contacts,
          message_status, channel_send_status, scheduled_time, schedule_type
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (message_id) DO NOTHING
      `, [
        message.messageId,
        message.senderId,
        message.senderName,
        message.messageContent,
        message.messageType,
        message.urgencyLevel,
        message.receiverId,
        message.receiverType,
        JSON.stringify(message.receiverContacts),
        message.messageStatus,
        JSON.stringify(message.channelSendStatus),
        message.scheduledTime,
        message.scheduleType
      ]);
    }
    console.log(`✅ 创建了 ${messages.length} 条消息`);

    // 更新通道状态为enabled
    console.log('更新通道状态...');
    await Database.query(`
      UPDATE channels 
      SET channel_status = 'enabled' 
      WHERE channel_status IS NULL OR channel_status != 'enabled'
    `);
    console.log('✅ 通道状态已更新为enabled');

    console.log('🎉 消息数据创建完成！');
    console.log('✅ 仪表盘现在应该显示完整的数据了');

  } catch (error) {
    console.error('❌ 创建消息数据失败:', error);
  } finally {
    process.exit(0);
  }
}

createMessageData();
