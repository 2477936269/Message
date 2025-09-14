#!/usr/bin/env node

/**
 * Prisma基础功能测试脚本
 * 测试基本的数据库操作
 */

const prismaService = require('../src/services/prismaService');

async function testPrismaBasic() {
  console.log('🧪 开始测试Prisma基础功能...\n');

  try {
    // 1. 测试数据库连接
    console.log('1. 测试数据库连接...');
    const healthCheck = await prismaService.healthCheck();
    console.log('✅ 数据库连接状态:', healthCheck.status);
    console.log('   响应时间:', healthCheck.responseTime + 'ms');

    const prisma = prismaService.getClient();

    // 2. 测试业务系统查询
    console.log('\n2. 测试业务系统查询...');
    const businessSystems = await prisma.businessSystem.findMany({ take: 3 });
    console.log(`✅ 获取到 ${businessSystems.length} 个业务系统`);
    if (businessSystems.length > 0) {
      console.log(`   示例: ${businessSystems[0].systemName}`);
    }

    // 3. 测试通道查询
    console.log('\n3. 测试通道查询...');
    const channels = await prisma.channel.findMany({ take: 3 });
    console.log(`✅ 获取到 ${channels.length} 个通道`);
    if (channels.length > 0) {
      console.log(`   示例: ${channels[0].channelName} (${channels[0].channelType})`);
    }

    // 4. 测试模板查询
    console.log('\n4. 测试模板查询...');
    const templates = await prisma.messageTemplate.findMany({ take: 3 });
    console.log(`✅ 获取到 ${templates.length} 个模板`);
    if (templates.length > 0) {
      console.log(`   示例: ${templates[0].templateName}`);
    }

    // 5. 测试规则查询
    console.log('\n5. 测试规则查询...');
    const rules = await prisma.distributionRule.findMany({ take: 3 });
    console.log(`✅ 获取到 ${rules.length} 个规则`);
    if (rules.length > 0) {
      console.log(`   示例: ${rules[0].ruleName}`);
    }

    // 6. 测试消息查询
    console.log('\n6. 测试消息查询...');
    const messages = await prisma.message.findMany({ take: 3 });
    console.log(`✅ 获取到 ${messages.length} 条消息`);
    if (messages.length > 0) {
      console.log(`   示例: ${messages[0].messageType} - ${messages[0].messageStatus}`);
    }

    // 7. 测试发送日志查询
    console.log('\n7. 测试发送日志查询...');
    const sendLogs = await prisma.messageSendLog.findMany({ take: 3 });
    console.log(`✅ 获取到 ${sendLogs.length} 条发送记录`);
    if (sendLogs.length > 0) {
      console.log(`   示例: ${sendLogs[0].sendStatus}`);
    }

    // 8. 测试统计查询
    console.log('\n8. 测试统计查询...');
    const [businessSystemCount, channelCount, templateCount, ruleCount, messageCount, sendLogCount] = await Promise.all([
      prisma.businessSystem.count(),
      prisma.channel.count(),
      prisma.messageTemplate.count(),
      prisma.distributionRule.count(),
      prisma.message.count(),
      prisma.messageSendLog.count()
    ]);

    console.log('✅ 数据库统计:');
    console.log(`   业务系统: ${businessSystemCount}`);
    console.log(`   通道: ${channelCount}`);
    console.log(`   模板: ${templateCount}`);
    console.log(`   规则: ${ruleCount}`);
    console.log(`   消息: ${messageCount}`);
    console.log(`   发送记录: ${sendLogCount}`);

    // 9. 测试条件查询
    console.log('\n9. 测试条件查询...');
    const enabledChannels = await prisma.channel.findMany({
      where: { channelStatus: 'enabled' }
    });
    console.log(`✅ 启用的通道: ${enabledChannels.length} 个`);

    const enabledTemplates = await prisma.messageTemplate.findMany({
      where: { templateStatus: 'enabled' }
    });
    console.log(`✅ 启用的模板: ${enabledTemplates.length} 个`);

    const enabledRules = await prisma.distributionRule.findMany({
      where: { ruleStatus: 'enabled' }
    });
    console.log(`✅ 启用的规则: ${enabledRules.length} 个`);

    console.log('\n🎉 Prisma基础功能测试通过！');
    console.log('\n📊 测试总结:');
    console.log('   ✅ 数据库连接正常');
    console.log('   ✅ 所有表查询正常');
    console.log('   ✅ 条件查询正常');
    console.log('   ✅ 统计查询正常');

  } catch (error) {
    console.error('\n❌ Prisma基础功能测试失败:', error.message);
    console.error('错误详情:', error);
    process.exit(1);
  } finally {
    await prismaService.disconnect();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testPrismaBasic().catch(console.error);
}

module.exports = { testPrismaBasic };
