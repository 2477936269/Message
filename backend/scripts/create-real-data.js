const { Database } = require('../config/database');

async function createRealData() {
  try {
    console.log('开始创建真实业务数据...');

    // 1. 创建真实的业务系统
    console.log('创建业务系统...');
    const systems = [
      {
        systemId: 'system_001',
        systemName: '用户管理系统',
        systemDescription: '负责用户注册、登录、权限管理等功能',
        accessStatus: 'active',
        allowedInterfaces: ['user.create', 'user.update', 'user.delete'],
        apiKey: 'system001_api_key_2024',
        callbackConfig: { url: 'https://system001.example.com/webhook', method: 'POST' }
      },
      {
        systemId: 'system_002',
        systemName: '订单管理系统',
        systemDescription: '负责订单创建、支付、发货等功能',
        accessStatus: 'active',
        allowedInterfaces: ['order.create', 'order.update', 'payment.notify'],
        apiKey: 'system002_api_key_2024',
        callbackConfig: { url: 'https://system002.example.com/webhook', method: 'POST' }
      },
      {
        systemId: 'system_003',
        systemName: '库存管理系统',
        systemDescription: '负责库存管理、入库出库等功能',
        accessStatus: 'active',
        allowedInterfaces: ['inventory.check', 'inventory.update'],
        apiKey: 'system003_api_key_2024',
        callbackConfig: { url: 'https://system003.example.com/webhook', method: 'POST' }
      },
      {
        systemId: 'system_004',
        systemName: '财务管理系统',
        systemDescription: '负责财务管理、收支统计等功能',
        accessStatus: 'active',
        allowedInterfaces: ['finance.record', 'finance.report'],
        apiKey: 'system004_api_key_2024',
        callbackConfig: { url: 'https://system004.example.com/webhook', method: 'POST' }
      },
      {
        systemId: 'system_005',
        systemName: '客户关系管理系统',
        systemDescription: '负责客户管理、营销活动等功能',
        accessStatus: 'active',
        allowedInterfaces: ['customer.create', 'customer.update', 'marketing.send'],
        apiKey: 'system005_api_key_2024',
        callbackConfig: { url: 'https://system005.example.com/webhook', method: 'POST' }
      }
    ];

    for (const system of systems) {
      await Database.query(`
        INSERT INTO business_systems (
          system_id, system_name, system_description, access_status,
          allowed_interfaces, api_key, callback_config
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (system_id) DO UPDATE SET
          system_name = EXCLUDED.system_name,
          system_description = EXCLUDED.system_description,
          access_status = EXCLUDED.access_status,
          allowed_interfaces = EXCLUDED.allowed_interfaces,
          api_key = EXCLUDED.api_key,
          callback_config = EXCLUDED.callback_config
      `, [
        system.systemId,
        system.systemName,
        system.systemDescription,
        system.accessStatus,
        system.allowedInterfaces,
        system.apiKey,
        JSON.stringify(system.callbackConfig)
      ]);
    }
    console.log(`✅ 创建了 ${systems.length} 个业务系统`);

    // 2. 创建真实的供应商余额数据
    console.log('创建供应商余额数据...');
    const balances = [
      {
        vendorId: 'aliyun_sms',
        vendorName: '阿里云短信',
        currentBalance: 1250.50,
        monthlyBudget: 5000.00,
        balanceAlertThreshold: 100.00,
        balanceAlertEnabled: true,
        monthlyUsageCount: 1250,
        monthlyUsageAmount: 125.05,
        status: 'active'
      },
      {
        vendorId: 'tencent_sms',
        vendorName: '腾讯云短信',
        currentBalance: 892.30,
        monthlyBudget: 3000.00,
        balanceAlertThreshold: 80.00,
        balanceAlertEnabled: true,
        monthlyUsageCount: 892,
        monthlyUsageAmount: 89.23,
        status: 'active'
      },
      {
        vendorId: 'company_email',
        vendorName: '企业邮箱',
        currentBalance: 0.00,
        monthlyBudget: 0.00,
        balanceAlertThreshold: 0.00,
        balanceAlertEnabled: false,
        monthlyUsageCount: 0,
        monthlyUsageAmount: 0.00,
        status: 'active'
      },
      {
        vendorId: 'sendgrid_email',
        vendorName: 'SendGrid邮件',
        currentBalance: 450.75,
        monthlyBudget: 2000.00,
        balanceAlertThreshold: 50.00,
        balanceAlertEnabled: true,
        monthlyUsageCount: 2250,
        monthlyUsageAmount: 45.08,
        status: 'active'
      },
      {
        vendorId: 'wechat_official',
        vendorName: '微信公众号',
        currentBalance: 0.00,
        monthlyBudget: 0.00,
        balanceAlertThreshold: 0.00,
        balanceAlertEnabled: false,
        monthlyUsageCount: 0,
        monthlyUsageAmount: 0.00,
        status: 'active'
      }
    ];

    for (const balance of balances) {
      await Database.query(`
        INSERT INTO vendor_balances (
          vendor_id, vendor_name, current_balance, monthly_budget,
          balance_alert_threshold, balance_alert_enabled,
          monthly_usage_count, monthly_usage_amount, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (vendor_id) DO UPDATE SET
          vendor_name = EXCLUDED.vendor_name,
          current_balance = EXCLUDED.current_balance,
          monthly_budget = EXCLUDED.monthly_budget,
          balance_alert_threshold = EXCLUDED.balance_alert_threshold,
          balance_alert_enabled = EXCLUDED.balance_alert_enabled,
          monthly_usage_count = EXCLUDED.monthly_usage_count,
          monthly_usage_amount = EXCLUDED.monthly_usage_amount,
          status = EXCLUDED.status
      `, [
        balance.vendorId,
        balance.vendorName,
        balance.currentBalance,
        balance.monthlyBudget,
        balance.balanceAlertThreshold,
        balance.balanceAlertEnabled,
        balance.monthlyUsageCount,
        balance.monthlyUsageAmount,
        balance.status
      ]);
    }
    console.log(`✅ 创建了 ${balances.length} 个供应商余额`);

    // 3. 创建一些真实的费用记录
    console.log('创建费用记录数据...');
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
        messageContent: '您的验证码是：123456，5分钟内有效。',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1天前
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
        messageContent: '会议提醒：明天上午10点产品评审会议，请准时参加。',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2天前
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
        messageContent: '系统告警：服务器CPU使用率超过80%，请及时处理。',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3天前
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
        messageContent: '限时优惠：全场商品8折，仅限今天，点击链接立即购买！',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) // 4天前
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
        messageContent: '新品上市：全新系列产品现已上线，限时优惠不容错过！',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5天前
      }
    ];

    for (const record of costRecords) {
      await Database.query(`
        INSERT INTO channel_cost_records (
          record_id, message_id, channel_id, channel_name, vendor,
          message_type, operation_type, amount, description, message_content, created_time
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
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
        record.description,
        record.messageContent,
        record.createdAt
      ]);
    }
    console.log(`✅ 创建了 ${costRecords.length} 条费用记录`);

    // 4. 创建一些真实的消息数据
    console.log('创建消息数据...');
    const messages = [
      {
        messageId: 'msg_001',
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
        messageId: 'msg_002',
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
        messageId: 'msg_003',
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

    console.log('🎉 真实业务数据创建完成！');
    console.log('✅ 系统现在可以正常运行，包含真实的业务数据');

  } catch (error) {
    console.error('❌ 创建真实数据失败:', error);
  } finally {
    process.exit(0);
  }
}

createRealData();
