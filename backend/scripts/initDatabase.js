const bcrypt = require('bcrypt');
const { PrismaService } = require('../services/prismaService');

/**
 * 数据库初始化脚本
 * 用于创建初始数据，包括用户、通道、模板、规则等
 */
async function initDatabase() {
  try {
    console.log('🚀 开始初始化数据库...');
    
    // 初始化Prisma连接
    await PrismaService.init();
    
    // 1. 创建初始用户
    await createInitialUsers();
    
    // 2. 创建初始通道
    await createInitialChannels();
    
    // 3. 创建初始模板
    await createInitialTemplates();
    
    // 4. 创建初始规则
    await createInitialRules();
    
    // 5. 创建系统配置
    await createSystemConfigs();
    
    console.log('✅ 数据库初始化完成！');
    
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    throw error;
  } finally {
    await PrismaService.disconnect();
  }
}

/**
 * 创建初始用户
 */
async function createInitialUsers() {
  console.log('📝 创建初始用户...');
  
  const users = [
    {
      username: 'admin',
      password_hash: await bcrypt.hash('admin123', 10),
      email: 'admin@example.com',
      name: '系统管理员',
      status: 'active',
      email_verified: true,
      phone_verified: true,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
    },
    {
      username: 'operator',
      password_hash: await bcrypt.hash('operator123', 10),
      email: 'operator@example.com',
      name: '运营人员',
      status: 'active',
      email_verified: true,
      phone_verified: false,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=operator'
    },
    {
      username: 'developer',
      password_hash: await bcrypt.hash('dev123', 10),
      email: 'developer@example.com',
      name: '开发人员',
      status: 'active',
      email_verified: true,
      phone_verified: true,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=developer'
    }
  ];

  for (const userData of users) {
    try {
      const existingUser = await PrismaService.findUserByUsername(userData.username);
      if (!existingUser) {
        await PrismaService.createUser(userData);
        console.log(`✅ 创建用户: ${userData.username}`);
      } else {
        console.log(`⏭️ 用户已存在: ${userData.username}`);
      }
    } catch (error) {
      console.error(`❌ 创建用户失败 ${userData.username}:`, error.message);
    }
  }
}

/**
 * 创建初始通道
 */
async function createInitialChannels() {
  console.log('📡 创建初始通道...');
  
  const channels = [
    {
      channelId: 'sms_aliyun_001',
      channelName: '阿里云短信通道',
      channelType: 'sms',
      channelStatus: 'enabled',
      vendor: '阿里云',
      connectionConfig: {
        accessKeyId: 'LTAI_xxx',
        accessKeySecret: 'xxx',
        signName: '企业通知',
        templateCode: 'SMS_123456'
      },
      formatLimits: {
        maxLength: 500,
        encoding: 'UTF-8'
      },
      allowedSystems: ['system_001', 'system_002'],
      priorityLevel: 1,
      balanceAlertEnabled: true,
      balanceAlertThreshold: 100.00,
      costPerMessage: 0.0500,
      currentBalance: 500.00,
      monthlyBudget: 1000.00
    },
    {
      channelId: 'email_smtp_001',
      channelName: '企业邮箱通道',
      channelType: 'email',
      channelStatus: 'enabled',
      vendor: '自建SMTP',
      connectionConfig: {
        smtpHost: 'smtp.company.com',
        smtpPort: 465,
        username: 'notice@company.com',
        password: 'xxx',
        ssl: true
      },
      formatLimits: {
        maxSubjectLength: 100,
        maxBodyLength: 10000,
        allowHtml: true
      },
      allowedSystems: ['system_001', 'system_002', 'system_003'],
      priorityLevel: 2,
      balanceAlertEnabled: false,
      balanceAlertThreshold: 0.00,
      costPerMessage: 0.0000,
      currentBalance: 0.00,
      monthlyBudget: 0.00
    },
    {
      channelId: 'wechat_work_001',
      channelName: '企业微信通道',
      channelType: 'wechat',
      channelStatus: 'enabled',
      vendor: '企业微信',
      connectionConfig: {
        corpId: 'ww_xxx',
        agentId: '1000001',
        secret: 'xxx',
        apiUrl: 'https://qyapi.weixin.qq.com'
      },
      formatLimits: {
        maxTitleLength: 50,
        maxContentLength: 2000,
        allowMarkdown: true
      },
      allowedSystems: ['system_001'],
      priorityLevel: 3,
      balanceAlertEnabled: false,
      balanceAlertThreshold: 0.00,
      costPerMessage: 0.0000,
      currentBalance: 0.00,
      monthlyBudget: 0.00
    }
  ];

  for (const channelData of channels) {
    try {
      const existingChannel = await PrismaService.getChannelById(channelData.channelId);
      if (!existingChannel) {
        await PrismaService.createChannel(channelData);
        console.log(`✅ 创建通道: ${channelData.channelName}`);
      } else {
        console.log(`⏭️ 通道已存在: ${channelData.channelName}`);
      }
    } catch (error) {
      console.error(`❌ 创建通道失败 ${channelData.channelName}:`, error.message);
    }
  }
}

/**
 * 创建初始模板
 */
async function createInitialTemplates() {
  console.log('📋 创建初始模板...');
  
  const templates = [
    {
      templateId: 'tpl_meeting_001',
      templateName: '会议通知模板',
      templateType: 'wechat', // 修改为允许的类型
      applicableScenario: 'meeting_reminder',
      templateContent: {
        sms: '【${signature}】会议提醒：${meetingName}将于${time}开始，地点：${location}',
        email: {
          subject: '会议提醒：${meetingName}',
          body: '<h3>会议提醒</h3><p>会议名称：${meetingName}</p><p>时间：${time}</p><p>地点：${location}</p><p>主持人：${host}</p>'
        },
        wechat: {
          title: '会议提醒',
          content: '${meetingName}将于${time}开始\n地点：${location}\n主持人：${host}',
          url: '${meetingUrl}'
        }
      },
      templateVariables: [
        { name: 'meetingName', type: 'string', desc: '会议名称' },
        { name: 'time', type: 'datetime', desc: '会议时间' },
        { name: 'location', type: 'string', desc: '会议地点' },
        { name: 'host', type: 'string', desc: '主持人' },
        { name: 'meetingUrl', type: 'string', desc: '会议链接' }
      ],
      templateStatus: 'enabled',
      version: 1.0,
      creatorId: 'admin'
    },
    {
      templateId: 'tpl_alert_001',
      templateName: '系统告警模板',
      templateType: 'sms', // 修改为允许的类型
      applicableScenario: 'system_alert',
      templateContent: {
        sms: '【${signature}】系统告警：${systemName}出现${alertType}异常，请及时处理',
        email: {
          subject: '系统告警：${systemName}',
          body: '<h3>系统告警</h3><p>系统：${systemName}</p><p>告警类型：${alertType}</p><p>告警内容：${alertContent}</p><p>告警时间：${alertTime}</p>'
        },
        wechat: {
          title: '系统告警',
          content: '${systemName}出现${alertType}异常\n告警内容：${alertContent}\n告警时间：${alertTime}',
          url: '${detailUrl}'
        }
      },
      templateVariables: [
        { name: 'systemName', type: 'string', desc: '系统名称' },
        { name: 'alertType', type: 'string', desc: '告警类型' },
        { name: 'alertContent', type: 'string', desc: '告警内容' },
        { name: 'alertTime', type: 'datetime', desc: '告警时间' },
        { name: 'detailUrl', type: 'string', desc: '详情链接' }
      ],
      templateStatus: 'enabled',
      version: 1.0,
      creatorId: 'admin'
    },
    {
      templateId: 'tpl_verification_001',
      templateName: '验证码模板',
      templateType: 'sms', // 修改为允许的类型
      applicableScenario: 'verification_code',
      templateContent: {
        sms: '【${signature}】您的验证码是：${code}，${expireTime}分钟内有效，请勿泄露给他人。',
        email: {
          subject: '验证码',
          body: '<h3>验证码</h3><p>您的验证码是：<strong>${code}</strong></p><p>${expireTime}分钟内有效，请勿泄露给他人。</p>'
        },
        wechat: {
          title: '验证码',
          content: '您的验证码是：${code}\n${expireTime}分钟内有效',
          url: ''
        }
      },
      templateVariables: [
        { name: 'code', type: 'string', desc: '验证码' },
        { name: 'expireTime', type: 'number', desc: '有效期（分钟）' }
      ],
      templateStatus: 'enabled',
      version: 1.0,
      creatorId: 'admin'
    }
  ];

  for (const templateData of templates) {
    try {
      const existingTemplate = await PrismaService.getTemplateById(templateData.templateId);
      if (!existingTemplate) {
        await PrismaService.createTemplate(templateData);
        console.log(`✅ 创建模板: ${templateData.templateName}`);
      } else {
        console.log(`⏭️ 模板已存在: ${templateData.templateName}`);
      }
    } catch (error) {
      console.error(`❌ 创建模板失败 ${templateData.templateName}:`, error.message);
    }
  }
}

/**
 * 创建初始规则
 */
async function createInitialRules() {
  console.log('⚙️ 创建初始规则...');
  
  const rules = [
    {
      ruleId: 'rule_urgent_001',
      ruleName: '紧急消息规则',
      ruleStatus: 'enabled',
      matchConditions: {
        messageTypes: ['alert', 'urgent'],
        urgencyLevels: ['high', 'urgent'],
        senderPatterns: ['system_*', 'admin']
      },
      executionStrategy: {
        channels: ['sms', 'wechat', 'email'],
        priority: 'high',
        retryCount: 3,
        timeoutMs: 5000
      },
      formatConversion: {
        sms: { maxLength: 500 },
        email: { allowHtml: true },
        wechat: { allowMarkdown: true }
      },
      priorityLevel: 1,
      isDefault: false,
      hitCount: 0,
      avgExecutionTime: 0
    },
    {
      ruleId: 'rule_normal_001',
      ruleName: '普通消息规则',
      ruleStatus: 'enabled',
      matchConditions: {
        messageTypes: ['notification', 'reminder'],
        urgencyLevels: ['low', 'normal'],
        senderPatterns: ['*']
      },
      executionStrategy: {
        channels: ['email', 'wechat'],
        priority: 'normal',
        retryCount: 2,
        timeoutMs: 10000
      },
      formatConversion: {
        email: { allowHtml: true },
        wechat: { allowMarkdown: true }
      },
      priorityLevel: 2,
      isDefault: true,
      hitCount: 0,
      avgExecutionTime: 0
    },
    {
      ruleId: 'rule_verification_001',
      ruleName: '验证码消息规则',
      ruleStatus: 'enabled',
      matchConditions: {
        messageTypes: ['verification'],
        urgencyLevels: ['high'],
        senderPatterns: ['auth_*', 'system_*']
      },
      executionStrategy: {
        channels: ['sms', 'email'],
        priority: 'high',
        retryCount: 3,
        timeoutMs: 3000
      },
      formatConversion: {
        sms: { maxLength: 200 },
        email: { allowHtml: false }
      },
      priorityLevel: 1,
      isDefault: false,
      hitCount: 0,
      avgExecutionTime: 0
    }
  ];

  for (const ruleData of rules) {
    try {
      const existingRule = await PrismaService.getRules({ ruleName: ruleData.ruleName });
      if (existingRule.data.length === 0) {
        await PrismaService.createRule(ruleData);
        console.log(`✅ 创建规则: ${ruleData.ruleName}`);
      } else {
        console.log(`⏭️ 规则已存在: ${ruleData.ruleName}`);
      }
    } catch (error) {
      console.error(`❌ 创建规则失败 ${ruleData.ruleName}:`, error.message);
    }
  }
}

/**
 * 创建系统配置
 */
async function createSystemConfigs() {
  console.log('⚙️ 创建系统配置...');
  
  const configs = [
    {
      configKey: 'message.default_retry_times',
      configValue: 3,
      configDescription: '消息默认重试次数',
      configType: 'message'
    },
    {
      configKey: 'message.default_timeout_ms',
      configValue: 5000,
      configDescription: '消息默认超时时间（毫秒）',
      configType: 'message'
    },
    {
      configKey: 'channel.sms.max_length',
      configValue: 500,
      configDescription: '短信最大长度',
      configType: 'channel'
    },
    {
      configKey: 'channel.email.max_subject_length',
      configValue: 100,
      configDescription: '邮件主题最大长度',
      configType: 'channel'
    },
    {
      configKey: 'system.rate_limit.requests_per_minute',
      configValue: 2000,
      configDescription: 'API限流：每分钟请求数',
      configType: 'system'
    },
    {
      configKey: 'system.security.jwt_expires_in',
      configValue: '24h',
      configDescription: 'JWT Token过期时间',
      configType: 'security'
    }
  ];

  for (const configData of configs) {
    try {
      const existingConfig = await PrismaService.getSystemConfig(configData.configKey);
      if (!existingConfig) {
        await PrismaService.setSystemConfig(
          configData.configKey,
          configData.configValue,
          configData.configDescription
        );
        console.log(`✅ 创建配置: ${configData.configKey}`);
      } else {
        console.log(`⏭️ 配置已存在: ${configData.configKey}`);
      }
    } catch (error) {
      console.error(`❌ 创建配置失败 ${configData.configKey}:`, error.message);
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('🎉 数据库初始化完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 数据库初始化失败:', error);
      process.exit(1);
    });
}

module.exports = {
  initDatabase,
  createInitialUsers,
  createInitialChannels,
  createInitialTemplates,
  createInitialRules,
  createSystemConfigs
};
