const { PrismaService } = require('../services/prismaService');

/**
 * 数据库集成测试脚本
 * 验证所有数据库功能是否正常工作
 */
async function testDatabaseIntegration() {
  try {
    console.log('🧪 开始数据库集成测试...');
    
    // 初始化Prisma连接
    await PrismaService.init();
    
    // 1. 测试数据库连接
    await testDatabaseConnection();
    
    // 2. 测试用户管理
    await testUserManagement();
    
    // 3. 测试通道管理
    await testChannelManagement();
    
    // 4. 测试模板管理
    await testTemplateManagement();
    
    // 5. 测试规则管理
    await testRuleManagement();
    
    // 6. 测试消息管理
    await testMessageManagement();
    
    // 7. 测试统计功能
    await testStatistics();
    
    // 8. 测试系统配置
    await testSystemConfig();
    
    console.log('✅ 所有数据库集成测试通过！');
    
  } catch (error) {
    console.error('❌ 数据库集成测试失败:', error);
    throw error;
  } finally {
    await PrismaService.disconnect();
  }
}

/**
 * 测试数据库连接
 */
async function testDatabaseConnection() {
  console.log('🔗 测试数据库连接...');
  
  const isHealthy = await PrismaService.healthCheck();
  if (!isHealthy) {
    throw new Error('数据库连接失败');
  }
  
  console.log('✅ 数据库连接正常');
}

/**
 * 测试用户管理
 */
async function testUserManagement() {
  console.log('👥 测试用户管理...');
  
  // 测试获取用户列表
  const users = await PrismaService.getUsers({}, 1, 10);
  console.log(`✅ 获取用户列表成功，共 ${users.pagination.total} 个用户`);
  
  // 测试查找特定用户
  const adminUser = await PrismaService.findUserByUsername('admin');
  if (!adminUser) {
    throw new Error('未找到admin用户');
  }
  console.log('✅ 查找用户成功');
  
  // 测试用户分页
  const paginatedUsers = await PrismaService.getUsers({ status: 'active' }, 1, 5);
  console.log(`✅ 用户分页查询成功，当前页 ${paginatedUsers.pagination.page}/${paginatedUsers.pagination.totalPages}`);
}

/**
 * 测试通道管理
 */
async function testChannelManagement() {
  console.log('📡 测试通道管理...');
  
  // 测试获取通道列表
  const channels = await PrismaService.getChannels({}, 1, 10);
  console.log(`✅ 获取通道列表成功，共 ${channels.pagination.total} 个通道`);
  
  // 测试查找特定通道
  const smsChannel = await PrismaService.getChannelById('sms_aliyun_001');
  if (!smsChannel) {
    throw new Error('未找到短信通道');
  }
  console.log('✅ 查找通道成功');
  
  // 测试通道过滤
  const smsChannels = await PrismaService.getChannels({ channelType: 'sms' }, 1, 5);
  console.log(`✅ 通道过滤查询成功，找到 ${smsChannels.data.length} 个短信通道`);
}

/**
 * 测试模板管理
 */
async function testTemplateManagement() {
  console.log('📋 测试模板管理...');
  
  // 测试获取模板列表
  const templates = await PrismaService.getTemplates({}, 1, 10);
  console.log(`✅ 获取模板列表成功，共 ${templates.pagination.total} 个模板`);
  
  // 测试查找特定模板
  const meetingTemplate = await PrismaService.getTemplateById('tpl_meeting_001');
  if (!meetingTemplate) {
    throw new Error('未找到会议通知模板');
  }
  console.log('✅ 查找模板成功');
  
  // 测试模板过滤
  const smsTemplates = await PrismaService.getTemplates({ templateType: 'sms' }, 1, 5);
  console.log(`✅ 模板过滤查询成功，找到 ${smsTemplates.data.length} 个短信模板`);
}

/**
 * 测试规则管理
 */
async function testRuleManagement() {
  console.log('⚙️ 测试规则管理...');
  
  // 测试获取规则列表
  const rules = await PrismaService.getRules({}, 1, 10);
  console.log(`✅ 获取规则列表成功，共 ${rules.pagination.total} 个规则`);
  
  // 测试获取匹配规则
  const matchingRules = await PrismaService.getMatchingRules('alert', 'high', 'system_001');
  console.log(`✅ 获取匹配规则成功，找到 ${matchingRules.length} 个匹配规则`);
}

/**
 * 测试消息管理
 */
async function testMessageManagement() {
  console.log('💬 测试消息管理...');
  
  // 测试创建消息
  const messageData = {
    senderId: 'test_sender',
    senderName: '测试发送者',
    messageContent: '这是一条测试消息',
    messageType: 'notification',
    urgencyLevel: 'normal',
    receiverId: 'test_receiver',
    receiverType: 'user',
    receiverContacts: {
      email: 'test@example.com',
      phone: '13800138000'
    },
    extInfo: {
      test: true
    }
  };
  
  const newMessage = await PrismaService.createMessage(messageData);
  console.log(`✅ 创建消息成功，消息ID: ${newMessage.messageId}`);
  
  // 测试更新消息状态
  await PrismaService.updateMessageStatus(newMessage.messageId, 'sent', {
    channelSendStatus: {
      sms: 'success',
      email: 'success'
    }
  });
  console.log('✅ 更新消息状态成功');
  
  // 测试获取消息列表
  const messages = await PrismaService.getMessages({}, 1, 10);
  console.log(`✅ 获取消息列表成功，共 ${messages.pagination.total} 条消息`);
  
  // 测试消息过滤
  const sentMessages = await PrismaService.getMessages({ messageStatus: 'sent' }, 1, 5);
  console.log(`✅ 消息过滤查询成功，找到 ${sentMessages.data.length} 条已发送消息`);
  
  // 测试获取消息详情
  const messageDetail = await PrismaService.getMessageById(newMessage.messageId);
  if (!messageDetail) {
    throw new Error('未找到消息详情');
  }
  console.log('✅ 获取消息详情成功');
}

/**
 * 测试统计功能
 */
async function testStatistics() {
  console.log('📊 测试统计功能...');
  
  // 测试实时统计
  const realtimeStats = await PrismaService.getRealtimeStats();
  console.log('✅ 获取实时统计成功:', {
    totalSent: realtimeStats.totalSent,
    successCount: realtimeStats.successCount,
    failedCount: realtimeStats.failedCount,
    successRate: realtimeStats.successRate,
    totalCost: realtimeStats.totalCost
  });
  
  // 测试通道性能统计
  const channelPerformance = await PrismaService.getChannelPerformance(7);
  console.log(`✅ 获取通道性能统计成功，共 ${channelPerformance.length} 个通道`);
}

/**
 * 测试系统配置
 */
async function testSystemConfig() {
  console.log('⚙️ 测试系统配置...');
  
  // 测试获取系统配置
  const retryConfig = await PrismaService.getSystemConfig('message.default_retry_times');
  if (!retryConfig) {
    throw new Error('未找到重试次数配置');
  }
  console.log('✅ 获取系统配置成功');
  
  // 测试设置系统配置
  await PrismaService.setSystemConfig('test.config', { value: 'test' }, '测试配置');
  console.log('✅ 设置系统配置成功');
  
  // 验证配置是否设置成功
  const testConfig = await PrismaService.getSystemConfig('test.config');
  if (!testConfig) {
    throw new Error('配置设置失败');
  }
  console.log('✅ 验证系统配置成功');
}

/**
 * 测试数据完整性
 */
async function testDataIntegrity() {
  console.log('🔍 测试数据完整性...');
  
  // 检查用户数据
  const users = await PrismaService.getUsers({}, 1, 100);
  const expectedUsers = ['admin', 'operator', 'developer'];
  const actualUsernames = users.data.map(u => u.username);
  
  for (const expectedUser of expectedUsers) {
    if (!actualUsernames.includes(expectedUser)) {
      throw new Error(`缺少用户: ${expectedUser}`);
    }
  }
  console.log('✅ 用户数据完整性检查通过');
  
  // 检查通道数据
  const channels = await PrismaService.getChannels({}, 1, 100);
  const expectedChannels = ['sms_aliyun_001', 'email_smtp_001', 'wechat_work_001'];
  const actualChannelIds = channels.data.map(c => c.channelId);
  
  for (const expectedChannel of expectedChannels) {
    if (!actualChannelIds.includes(expectedChannel)) {
      throw new Error(`缺少通道: ${expectedChannel}`);
    }
  }
  console.log('✅ 通道数据完整性检查通过');
  
  // 检查模板数据
  const templates = await PrismaService.getTemplates({}, 1, 100);
  const expectedTemplates = ['tpl_meeting_001', 'tpl_alert_001', 'tpl_verification_001'];
  const actualTemplateIds = templates.data.map(t => t.templateId);
  
  for (const expectedTemplate of expectedTemplates) {
    if (!actualTemplateIds.includes(expectedTemplate)) {
      throw new Error(`缺少模板: ${expectedTemplate}`);
    }
  }
  console.log('✅ 模板数据完整性检查通过');
}

// 如果直接运行此脚本
if (require.main === module) {
  testDatabaseIntegration()
    .then(() => {
      console.log('🎉 数据库集成测试完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 数据库集成测试失败:', error);
      process.exit(1);
    });
}

module.exports = {
  testDatabaseIntegration,
  testDatabaseConnection,
  testUserManagement,
  testChannelManagement,
  testTemplateManagement,
  testRuleManagement,
  testMessageManagement,
  testStatistics,
  testSystemConfig,
  testDataIntegrity
};
