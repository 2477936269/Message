const axios = require('axios');

const BASE_URL = 'http://localhost:50033/api';

async function testChannelCreate() {
  console.log('🔍 开始测试通道创建功能...\n');

  try {
    // 1. 测试基础通道创建
    console.log('1️⃣ 测试基础通道创建:');
    const basicChannel = {
      name: '测试基础通道',
      type: 'sms',
      vendor: '阿里云',
      hasCostTag: false,
      config: {}
    };
    
    const basicResponse = await axios.post(`${BASE_URL}/channel/create`, basicChannel);
    console.log(`   基础通道创建结果: ${basicResponse.data.message}`);
    console.log(`   通道ID: ${basicResponse.data.data.id}`);
    console.log(`   收费标签: ${basicResponse.data.data.hasCostTag}\n`);

    // 2. 测试收费通道创建
    console.log('2️⃣ 测试收费通道创建:');
    const costChannel = {
      name: '测试收费通道',
      type: 'sms',
      vendor: '腾讯云',
      hasCostTag: true,
      costPerMessage: 0.05,
      monthlyBudget: 1000,
      currentBalance: 500,
      balanceAlertThreshold: 100,
      balanceAlertEnabled: true,
      config: {
        apiUrl: 'https://api.tencent.com/sms',
        secretId: 'test_secret_id',
        secretKey: 'test_secret_key'
      }
    };
    
    const costResponse = await axios.post(`${BASE_URL}/channel/create`, costChannel);
    console.log(`   收费通道创建结果: ${costResponse.data.message}`);
    console.log(`   通道ID: ${costResponse.data.data.id}`);
    console.log(`   收费标签: ${costResponse.data.data.hasCostTag}`);
    console.log(`   单条成本: ¥${costResponse.data.data.costPerMessage}\n`);

    // 3. 测试获取收费通道列表
    console.log('3️⃣ 测试获取收费通道列表:');
    const costChannelsResponse = await axios.get(`${BASE_URL}/channel/query?hasCostTag=true&pageSize=10`);
    console.log(`   收费通道数量: ${costChannelsResponse.data.data.list.length}`);
    costChannelsResponse.data.data.list.forEach((channel, index) => {
      console.log(`   ${index + 1}. ${channel.name} (${channel.vendor}) - 收费: ${channel.hasCostTag}`);
    });
    console.log('');

    // 4. 测试通道更新（改为收费）
    console.log('4️⃣ 测试通道更新（改为收费）:');
    const updateData = {
      hasCostTag: true,
      costPerMessage: 0.03,
      monthlyBudget: 800,
      currentBalance: 400,
      balanceAlertThreshold: 80,
      balanceAlertEnabled: true
    };
    
    const updateResponse = await axios.put(`${BASE_URL}/channel/${basicResponse.data.data.id}`, updateData);
    console.log(`   通道更新结果: ${updateResponse.data.message}`);
    console.log(`   收费标签: ${updateResponse.data.data.hasCostTag}`);
    console.log(`   单条成本: ¥${updateResponse.data.data.costPerMessage}\n`);

    // 5. 再次测试获取收费通道列表
    console.log('5️⃣ 再次测试获取收费通道列表:');
    const updatedCostChannelsResponse = await axios.get(`${BASE_URL}/channel/query?hasCostTag=true&pageSize=10`);
    console.log(`   收费通道数量: ${updatedCostChannelsResponse.data.data.list.length}`);
    updatedCostChannelsResponse.data.data.list.forEach((channel, index) => {
      console.log(`   ${index + 1}. ${channel.name} (${channel.vendor}) - 收费: ${channel.hasCostTag}`);
    });
    console.log('');

    console.log('✅ 所有通道创建和更新测试完成！');

  } catch (error) {
    console.error('❌ 测试失败:', error.response?.data || error.message);
  }
}

// 运行测试
testChannelCreate();


