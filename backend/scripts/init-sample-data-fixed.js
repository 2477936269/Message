const { Database } = require('../config/database');

async function initSampleData() {
  try {
    console.log('开始初始化示例数据...');

    // 检查是否已有数据
    const existingChannels = await Database.query('SELECT COUNT(*) as count FROM channels');
    if (existingChannels.rows[0].count > 0) {
      console.log('示例数据已存在，跳过初始化');
      return;
    }

    // 1. 创建示例通道
    console.log('创建示例通道...');
    const channels = [
      {
        channelId: 'email_001',
        channelName: '邮件通道',
        channelType: 'email',
        channelStatus: 'enabled',
        vendor: 'SMTP服务商',
        connectionConfig: {
          host: 'smtp.example.com',
          port: 587,
          secure: false,
          auth: {
            user: 'user@example.com',
            pass: 'password'
          }
        },
        formatLimits: {
          maxSubjectLength: 100,
          maxBodyLength: 10000,
          attachments: true
        },
        allowedSystems: ['system1', 'system2'],
        priorityLevel: 1,
        costPerMessage: 0.01,
        currentBalance: 1000.00,
        monthlyBudget: 5000.00,
        balanceAlertThreshold: 100.00
      },
      {
        channelId: 'sms_001',
        channelName: '短信通道',
        channelType: 'sms',
        channelStatus: 'enabled',
        vendor: '短信服务商',
        connectionConfig: {
          apiKey: 'your-api-key',
          apiSecret: 'your-api-secret',
          endpoint: 'https://api.sms.com/send'
        },
        formatLimits: {
          maxLength: 140,
          encoding: 'UTF-8'
        },
        allowedSystems: ['system1', 'system3'],
        priorityLevel: 2,
        costPerMessage: 0.05,
        currentBalance: 500.00,
        monthlyBudget: 2000.00,
        balanceAlertThreshold: 50.00
      },
      {
        channelId: 'wechat_001',
        channelName: '微信通道',
        channelType: 'wechat',
        channelStatus: 'enabled',
        vendor: '微信服务商',
        connectionConfig: {
          appId: 'your-app-id',
          appSecret: 'your-app-secret',
          token: 'your-token'
        },
        formatLimits: {
          maxLength: 2048,
          mediaSupport: true
        },
        allowedSystems: ['system2', 'system3'],
        priorityLevel: 3,
        costPerMessage: 0.02,
        currentBalance: 2000.00,
        monthlyBudget: 10000.00,
        balanceAlertThreshold: 200.00
      }
    ];

    for (const channel of channels) {
      await Database.query(`
        INSERT INTO channels (
          channel_id, channel_name, channel_type, channel_status, vendor,
          connection_config, format_limits, allowed_systems, priority_level,
          cost_per_message, current_balance, monthly_budget, balance_alert_threshold
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      `, [
        channel.channelId,
        channel.channelName,
        channel.channelType,
        channel.channelStatus,
        channel.vendor,
        JSON.stringify(channel.connectionConfig),
        JSON.stringify(channel.formatLimits),
        channel.allowedSystems,
        channel.priorityLevel,
        channel.costPerMessage,
        channel.currentBalance,
        channel.monthlyBudget,
        channel.balanceAlertThreshold
      ]);
    }

    // 2. 创建示例消息模板
    console.log('创建示例消息模板...');
    const templates = [
      {
        templateId: 'welcome_001',
        templateName: '欢迎消息模板',
        templateType: 'notification',
        applicableScenario: '用户注册欢迎',
        templateContent: {
          subject: '欢迎加入我们的平台！',
          body: '亲爱的 {{userName}}，\n\n欢迎您加入我们的平台！\n\n您的账户已成功创建，账户信息如下：\n- 用户名：{{username}}\n- 注册时间：{{registerTime}}\n\n如有任何问题，请联系我们的客服团队。\n\n祝您使用愉快！\n\n{{companyName}} 团队'
        },
        templateVariables: ['userName', 'username', 'registerTime', 'companyName'],
        templateStatus: 'enabled',
        creatorId: 'admin_001'
      },
      {
        templateId: 'alert_001',
        templateName: '系统警报模板',
        templateType: 'alert',
        applicableScenario: '系统异常警报',
        templateContent: {
          subject: '系统警报：{{alertType}}',
          body: '系统检测到异常情况：\n\n- 警报类型：{{alertType}}\n- 发生时间：{{alertTime}}\n- 影响范围：{{scope}}\n- 严重程度：{{severity}}\n\n请相关人员立即处理。\n\n系统监控团队'
        },
        templateVariables: ['alertType', 'alertTime', 'scope', 'severity'],
        templateStatus: 'enabled',
        creatorId: 'admin_001'
      }
    ];

    for (const template of templates) {
      await Database.query(`
        INSERT INTO message_templates (
          template_id, template_name, template_type, applicable_scenario,
          template_content, template_variables, template_status, creator_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        template.templateId,
        template.templateName,
        template.templateType,
        template.applicableScenario,
        JSON.stringify(template.templateContent),
        JSON.stringify(template.templateVariables),
        template.templateStatus,
        template.creatorId
      ]);
    }

    // 3. 创建示例分发规则
    console.log('创建示例分发规则...');
    const rules = [
      {
        ruleId: 'rule_001',
        ruleName: '邮件优先规则',
        ruleStatus: 'enabled',
        matchConditions: {
          messageType: 'notification',
          priority: 'high',
          hasAttachment: false
        },
        executionStrategy: {
          primaryChannel: 'email_001',
          fallbackChannels: ['sms_001'],
          retryCount: 3,
          retryDelay: 300
        },
        formatConversion: {
          email: {
            subject: '{{originalSubject}}',
            body: '{{originalBody}}'
          },
          sms: {
            body: '{{originalSubject}}: {{originalBody}}'
          }
        },
        priorityLevel: 1,
        isDefault: false
      },
      {
        ruleId: 'rule_002',
        ruleName: '紧急消息规则',
        ruleStatus: 'enabled',
        matchConditions: {
          messageType: 'alert',
          priority: 'urgent'
        },
        executionStrategy: {
          primaryChannel: 'sms_001',
          fallbackChannels: ['wechat_001', 'email_001'],
          retryCount: 5,
          retryDelay: 60
        },
        formatConversion: {
          sms: {
            body: '紧急警报: {{originalBody}}'
          },
          wechat: {
            body: '🚨 紧急警报\n\n{{originalBody}}'
          }
        },
        priorityLevel: 0,
        isDefault: false
      }
    ];

    for (const rule of rules) {
      await Database.query(`
        INSERT INTO distribution_rules (
          rule_id, rule_name, rule_status, match_conditions,
          execution_strategy, format_conversion, priority_level, is_default
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        rule.ruleId,
        rule.ruleName,
        rule.ruleStatus,
        JSON.stringify(rule.matchConditions),
        JSON.stringify(rule.executionStrategy),
        JSON.stringify(rule.formatConversion),
        rule.priorityLevel,
        rule.isDefault
      ]);
    }

    // 4. 创建示例业务系统
    console.log('创建示例业务系统...');
    const systems = [
      {
        systemId: 'system1',
        systemName: '用户管理系统',
        systemDescription: '负责用户注册、登录、权限管理等功能',
        accessStatus: 'active',
        allowedInterfaces: ['user.create', 'user.update', 'user.delete'],
        apiKey: 'system1_api_key_123456',
        callbackConfig: {
          url: 'https://system1.example.com/webhook',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-System-Token': 'system1_token'
          }
        }
      },
      {
        systemId: 'system2',
        systemName: '订单管理系统',
        systemDescription: '负责订单创建、支付、发货等功能',
        accessStatus: 'active',
        allowedInterfaces: ['order.create', 'order.update', 'payment.notify'],
        apiKey: 'system2_api_key_789012',
        callbackConfig: {
          url: 'https://system2.example.com/webhook',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-System-Token': 'system2_token'
          }
        }
      }
    ];

    for (const system of systems) {
      await Database.query(`
        INSERT INTO business_systems (
          system_id, system_name, system_description, access_status,
          allowed_interfaces, api_key, callback_config
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        system.systemId,
        system.systemName,
        system.systemDescription,
        system.accessStatus,
        system.allowedInterfaces, // 这是数组，PostgreSQL会自动处理
        system.apiKey,
        JSON.stringify(system.callbackConfig)
      ]);
    }

    // 5. 创建示例供应商余额
    console.log('创建示例供应商余额...');
    const balances = [
      {
        vendorId: 'email_vendor_001',
        vendorName: '邮件服务商',
        currentBalance: 1000.00,
        monthlyBudget: 5000.00,
        balanceAlertThreshold: 100.00,
        balanceAlertEnabled: true,
        monthlyUsageCount: 0,
        monthlyUsageAmount: 0.00,
        status: 'active'
      },
      {
        vendorId: 'sms_vendor_001',
        vendorName: '短信服务商',
        currentBalance: 500.00,
        monthlyBudget: 2000.00,
        balanceAlertThreshold: 50.00,
        balanceAlertEnabled: true,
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

    console.log('🎉 示例数据初始化完成！');
    console.log('✅ 创建了 3 个通道');
    console.log('✅ 创建了 2 个消息模板');
    console.log('✅ 创建了 2 个分发规则');
    console.log('✅ 创建了 2 个业务系统');
    console.log('✅ 创建了 2 个供应商余额');

  } catch (error) {
    console.error('❌ 初始化示例数据失败:', error);
  } finally {
    process.exit(0);
  }
}

initSampleData();
