const axios = require('axios');

const BASE_URL = 'http://localhost:50033/api';

async function testCostSearch() {
  console.log('🔍 开始测试费用记录搜索功能...\n');

  try {
    // 1. 测试基础查询
    console.log('1️⃣ 测试基础查询:');
    const basicResponse = await axios.get(`${BASE_URL}/channel-cost-records/query?pageSize=3`);
    console.log(`   返回记录数: ${basicResponse.data.data.list.length}`);
    console.log(`   总记录数: ${basicResponse.data.data.pagination.total}\n`);

    // 2. 测试通道名称搜索
    console.log('2️⃣ 测试通道名称搜索:');
    const channelNameResponse = await axios.get(`${BASE_URL}/channel-cost-records/query?channelName=阿里云&pageSize=5`);
    console.log(`   阿里云通道记录数: ${channelNameResponse.data.data.list.length}`);
    if (channelNameResponse.data.data.list.length > 0) {
      console.log(`   示例记录: ${channelNameResponse.data.data.list[0].channelName} - ${channelNameResponse.data.data.list[0].operationType}`);
    }
    console.log('');

    // 3. 测试操作类型搜索
    console.log('3️⃣ 测试操作类型搜索:');
    const operationTypeResponse = await axios.get(`${BASE_URL}/channel-cost-records/query?operationType=deposit&pageSize=5`);
    console.log(`   充值记录数: ${operationTypeResponse.data.data.list.length}`);
    if (operationTypeResponse.data.data.list.length > 0) {
      console.log(`   示例记录: ${operationTypeResponse.data.data.list[0].channelName} - ${operationTypeResponse.data.data.list[0].operationType} - ¥${operationTypeResponse.data.data.list[0].amount}`);
    }
    console.log('');

    // 4. 测试供应商搜索
    console.log('4️⃣ 测试供应商搜索:');
    const vendorResponse = await axios.get(`${BASE_URL}/channel-cost-records/query?vendor=阿里云&pageSize=5`);
    console.log(`   阿里云供应商记录数: ${vendorResponse.data.data.list.length}`);
    if (vendorResponse.data.data.list.length > 0) {
      console.log(`   示例记录: ${vendorResponse.data.data.list[0].vendor} - ${vendorResponse.data.data.list[0].operationType}`);
    }
    console.log('');

    // 5. 测试金额范围搜索
    console.log('5️⃣ 测试金额范围搜索:');
    const amountResponse = await axios.get(`${BASE_URL}/channel-cost-records/query?minAmount=100&pageSize=5`);
    console.log(`   金额>=100的记录数: ${amountResponse.data.data.list.length}`);
    if (amountResponse.data.data.list.length > 0) {
      console.log(`   示例记录: ${amountResponse.data.data.list[0].channelName} - ¥${amountResponse.data.data.list[0].amount}`);
    }
    console.log('');

    // 6. 测试组合搜索
    console.log('6️⃣ 测试组合搜索:');
    const combinedResponse = await axios.get(`${BASE_URL}/channel-cost-records/query?channelName=阿里云&operationType=deposit&pageSize=5`);
    console.log(`   阿里云充值记录数: ${combinedResponse.data.data.list.length}`);
    if (combinedResponse.data.data.list.length > 0) {
      console.log(`   示例记录: ${combinedResponse.data.data.list[0].channelName} - ${combinedResponse.data.data.list[0].operationType} - ¥${combinedResponse.data.data.list[0].amount}`);
    }
    console.log('');

    // 7. 测试消息ID搜索
    console.log('7️⃣ 测试消息ID搜索:');
    const messageIdResponse = await axios.get(`${BASE_URL}/channel-cost-records/query?messageId=test&pageSize=5`);
    console.log(`   包含test的消息ID记录数: ${messageIdResponse.data.data.list.length}`);
    console.log('');

    console.log('✅ 所有搜索功能测试完成！');

  } catch (error) {
    console.error('❌ 测试失败:', error.response?.data || error.message);
  }
}

// 运行测试
testCostSearch();


