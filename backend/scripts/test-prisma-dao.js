#!/usr/bin/env node

/**
 * Prisma DAO测试脚本
 * 验证所有DAO服务是否正常工作
 */

const MessageDao = require('../src/services/messageDao');
const ChannelDao = require('../src/services/channelDao');
const TemplateDao = require('../src/services/templateDao');
const RuleDao = require('../src/services/ruleDao');
const SendLogDao = require('../src/services/sendLogDao');
const prismaService = require('../src/services/prismaService');

async function testPrismaDao() {
  console.log('🧪 开始测试Prisma DAO功能...\n');

  const messageDao = new MessageDao();
  const channelDao = new ChannelDao();
  const templateDao = new TemplateDao();
  const ruleDao = new RuleDao();
  const sendLogDao = new SendLogDao();

  try {
    // 1. 测试数据库连接
    console.log('1. 测试数据库连接...');
    const healthCheck = await prismaService.healthCheck();
    console.log('✅ 数据库连接状态:', healthCheck.status);
    console.log('   响应时间:', healthCheck.responseTime + 'ms');

    // 2. 测试通道DAO
    console.log('\n2. 测试通道DAO...');
    const channels = await channelDao.getAllChannels();
    console.log(`✅ 获取到 ${channels.length} 个通道`);
    
    if (channels.length > 0) {
      const channel = await channelDao.getChannelById(channels[0].channelId);
      console.log(`✅ 获取通道详情: ${channel.channelName}`);
    }

    // 3. 测试模板DAO
    console.log('\n3. 测试模板DAO...');
    const templates = await templateDao.getAllTemplates();
    console.log(`✅ 获取到 ${templates.length} 个模板`);
    
    if (templates.length > 0) {
      const template = await templateDao.getTemplateById(templates[0].templateId);
      console.log(`✅ 获取模板详情: ${template.templateName}`);
    }

    // 4. 测试规则DAO
    console.log('\n4. 测试规则DAO...');
    const rules = await ruleDao.getAllRules();
    console.log(`✅ 获取到 ${rules.length} 个规则`);
    
    if (rules.length > 0) {
      const rule = await ruleDao.getRuleById(rules[0].ruleId);
      console.log(`✅ 获取规则详情: ${rule.ruleName}`);
    }

    // 5. 测试消息DAO
    console.log('\n5. 测试消息DAO...');
    const messages = await messageDao.getMessages({}, 1, 5);
    console.log(`✅ 获取到 ${messages.data.length} 条消息`);
    console.log(`   总数: ${messages.pagination.total}`);

    // 6. 测试发送日志DAO
    console.log('\n6. 测试发送日志DAO...');
    const sendLogs = await sendLogDao.getSendLogStats();
    console.log(`✅ 发送日志统计:`);
    console.log(`   总记录: ${sendLogs.totalLogs}`);
    console.log(`   成功: ${sendLogs.successLogs}`);
    console.log(`   失败: ${sendLogs.failedLogs}`);

    // 7. 测试统计功能
    console.log('\n7. 测试统计功能...');
    const [channelStats, templateStats, ruleStats] = await Promise.all([
      channelDao.getChannelStats(),
      templateDao.getTemplateStats(),
      ruleDao.getRuleStats()
    ]);

    console.log('✅ 通道统计:', {
      总数: channelStats.totalChannels,
      启用: channelStats.enabledChannels,
      禁用: channelStats.disabledChannels
    });

    console.log('✅ 模板统计:', {
      总数: templateStats.totalTemplates,
      启用: templateStats.enabledTemplates,
      禁用: templateStats.disabledTemplates
    });

    console.log('✅ 规则统计:', {
      总数: ruleStats.totalRules,
      启用: ruleStats.enabledRules,
      禁用: ruleStats.disabledRules
    });

    // 8. 测试搜索功能
    console.log('\n8. 测试搜索功能...');
    const searchResults = await templateDao.searchTemplates('', { template_status: 'enabled' });
    console.log(`✅ 搜索到 ${searchResults.length} 个启用的模板`);

    // 9. 测试关系查询
    console.log('\n9. 测试关系查询...');
    if (messages.data.length > 0) {
      const messageDetail = await messageDao.getMessageById(messages.data[0].messageId);
      console.log(`✅ 消息详情包含关系数据:`);
      console.log(`   发送方: ${messageDetail.sender?.systemName || 'N/A'}`);
      console.log(`   模板: ${messageDetail.template?.templateName || 'N/A'}`);
      console.log(`   规则: ${messageDetail.matchedRule?.ruleName || 'N/A'}`);
      console.log(`   发送记录: ${messageDetail.messageSendLogs?.length || 0} 条`);
    }

    console.log('\n🎉 所有Prisma DAO测试通过！');
    console.log('\n📊 测试总结:');
    console.log('   ✅ 数据库连接正常');
    console.log('   ✅ 所有DAO服务正常工作');
    console.log('   ✅ 关系查询功能正常');
    console.log('   ✅ 统计功能正常');
    console.log('   ✅ 搜索功能正常');

  } catch (error) {
    console.error('\n❌ Prisma DAO测试失败:', error.message);
    console.error('错误详情:', error);
    process.exit(1);
  } finally {
    await prismaService.disconnect();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testPrismaDao().catch(console.error);
}

module.exports = { testPrismaDao };
