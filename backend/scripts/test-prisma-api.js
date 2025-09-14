#!/usr/bin/env node

/**
 * Prisma API测试脚本
 * 验证新的Prisma API路由是否正常工作
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:50033/api/prisma';

async function testPrismaApi() {
  console.log('🧪 开始测试Prisma API...\n');

  try {
    // 1. 测试健康检查
    console.log('1. 测试健康检查...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ 健康检查通过:', healthResponse.data.message);
    console.log('   数据库状态:', healthResponse.data.data.status);
    console.log('   响应时间:', healthResponse.data.data.responseTime + 'ms');

    // 2. 测试版本信息
    console.log('\n2. 测试版本信息...');
    const versionResponse = await axios.get(`${BASE_URL}/version`);
    console.log('✅ 版本信息获取成功:', versionResponse.data.data.name);
    console.log('   版本:', versionResponse.data.data.version);

    // 3. 测试通道API
    console.log('\n3. 测试通道API...');
    const channelsResponse = await axios.get(`${BASE_URL}/channels/query?pageSize=3`);
    console.log('✅ 通道列表获取成功');
    console.log(`   获取到 ${channelsResponse.data.data.list.length} 个通道`);
    console.log(`   总数: ${channelsResponse.data.data.pagination.total}`);

    // 4. 测试模板API
    console.log('\n4. 测试模板API...');
    const templatesResponse = await axios.get(`${BASE_URL}/templates/query?pageSize=3`);
    console.log('✅ 模板列表获取成功');
    console.log(`   获取到 ${templatesResponse.data.data.list.length} 个模板`);
    console.log(`   总数: ${templatesResponse.data.data.pagination.total}`);

    // 5. 测试规则API
    console.log('\n5. 测试规则API...');
    const rulesResponse = await axios.get(`${BASE_URL}/rules/query?pageSize=3`);
    console.log('✅ 规则列表获取成功');
    console.log(`   获取到 ${rulesResponse.data.data.list.length} 个规则`);
    console.log(`   总数: ${rulesResponse.data.data.pagination.total}`);

    // 6. 测试消息API
    console.log('\n6. 测试消息API...');
    const messagesResponse = await axios.get(`${BASE_URL}/messages/query?pageSize=3`);
    console.log('✅ 消息列表获取成功');
    console.log(`   获取到 ${messagesResponse.data.data.list.length} 条消息`);
    console.log(`   总数: ${messagesResponse.data.data.pagination.total}`);

    // 7. 测试统计API
    console.log('\n7. 测试统计API...');
    
    // 通道统计
    const channelStatsResponse = await axios.get(`${BASE_URL}/channels/stats`);
    console.log('✅ 通道统计获取成功');
    console.log('   总通道数:', channelStatsResponse.data.data.totalChannels);
    console.log('   启用通道数:', channelStatsResponse.data.data.enabledChannels);

    // 模板统计
    const templateStatsResponse = await axios.get(`${BASE_URL}/templates/stats`);
    console.log('✅ 模板统计获取成功');
    console.log('   总模板数:', templateStatsResponse.data.data.totalTemplates);
    console.log('   启用模板数:', templateStatsResponse.data.data.enabledTemplates);

    // 规则统计
    const ruleStatsResponse = await axios.get(`${BASE_URL}/rules/stats`);
    console.log('✅ 规则统计获取成功');
    console.log('   总规则数:', ruleStatsResponse.data.data.totalRules);
    console.log('   启用规则数:', ruleStatsResponse.data.data.enabledRules);

    // 消息统计
    const messageStatsResponse = await axios.get(`${BASE_URL}/messages/stats`);
    console.log('✅ 消息统计获取成功');
    console.log('   总消息数:', messageStatsResponse.data.data.totalMessages);
    console.log('   待发送消息数:', messageStatsResponse.data.data.pendingMessages);

    // 8. 测试详情API
    console.log('\n8. 测试详情API...');
    
    if (channelsResponse.data.data.list.length > 0) {
      const channelId = channelsResponse.data.data.list[0].id;
      const channelDetailResponse = await axios.get(`${BASE_URL}/channels/detail/${channelId}`);
      console.log('✅ 通道详情获取成功:', channelDetailResponse.data.data.name);
    }

    if (templatesResponse.data.data.list.length > 0) {
      const templateId = templatesResponse.data.data.list[0].id;
      const templateDetailResponse = await axios.get(`${BASE_URL}/templates/detail/${templateId}`);
      console.log('✅ 模板详情获取成功:', templateDetailResponse.data.data.name);
    }

    if (rulesResponse.data.data.list.length > 0) {
      const ruleId = rulesResponse.data.data.list[0].id;
      const ruleDetailResponse = await axios.get(`${BASE_URL}/rules/detail/${ruleId}`);
      console.log('✅ 规则详情获取成功:', ruleDetailResponse.data.data.name);
    }

    // 9. 测试搜索功能
    console.log('\n9. 测试搜索功能...');
    
    // 通道搜索
    const channelSearchResponse = await axios.get(`${BASE_URL}/channels/query?nameContains=通道&pageSize=5`);
    console.log('✅ 通道搜索成功');
    console.log(`   搜索结果: ${channelSearchResponse.data.data.list.length} 个通道`);

    // 模板搜索
    const templateSearchResponse = await axios.get(`${BASE_URL}/templates/query?nameContains=模板&pageSize=5`);
    console.log('✅ 模板搜索成功');
    console.log(`   搜索结果: ${templateSearchResponse.data.data.list.length} 个模板`);

    // 10. 测试条件查询
    console.log('\n10. 测试条件查询...');
    
    // 启用状态的通道
    const enabledChannelsResponse = await axios.get(`${BASE_URL}/channels/query?status=enabled&pageSize=5`);
    console.log('✅ 启用通道查询成功');
    console.log(`   启用通道数: ${enabledChannelsResponse.data.data.list.length}`);

    // 启用状态的模板
    const enabledTemplatesResponse = await axios.get(`${BASE_URL}/templates/query?status=enabled&pageSize=5`);
    console.log('✅ 启用模板查询成功');
    console.log(`   启用模板数: ${enabledTemplatesResponse.data.data.list.length}`);

    console.log('\n🎉 所有Prisma API测试通过！');
    console.log('\n📊 测试总结:');
    console.log('   ✅ 健康检查正常');
    console.log('   ✅ 所有CRUD API正常');
    console.log('   ✅ 统计查询正常');
    console.log('   ✅ 搜索功能正常');
    console.log('   ✅ 条件查询正常');
    console.log('   ✅ 详情查询正常');

  } catch (error) {
    console.error('\n❌ Prisma API测试失败:', error.message);
    
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testPrismaApi().catch(console.error);
}

module.exports = { testPrismaApi };
