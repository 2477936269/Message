const TencentCloudWecomProxy = require('./services/tencentCloudWecomProxy');

/**
 * 腾讯云代理调试脚本
 * 详细测试腾讯云代理服务的各个功能
 */
async function debugTencentProxy() {
  console.log('🔍 开始腾讯云代理调试\n');

  // 检查环境变量
  const secretId = process.env.TENCENT_SECRET_ID;
  const secretKey = process.env.TENCENT_SECRET_KEY;

  if (!secretId || !secretKey) {
    console.log('❌ 腾讯云API密钥未配置！');
    console.log('请设置环境变量：');
    console.log('export TENCENT_SECRET_ID="您的SecretId"');
    console.log('export TENCENT_SECRET_KEY="您的SecretKey"');
    return;
  }

  console.log('✅ 腾讯云API密钥已配置');
  console.log(`SecretId: ${secretId.substring(0, 10)}...`);
  console.log(`SecretKey: ${secretKey.substring(0, 10)}...\n`);

  // 创建腾讯云代理实例
  const proxy = new TencentCloudWecomProxy({
    secretId: secretId,
    secretKey: secretKey,
    region: 'ap-beijing'
  });

  const testConfig = {
    corpId: 'wwe9388780dfbe5fab',
    secret: 'UTPNJaipvvAQqo7GzN_b21kRSBmepi12FnDQ846b46I',
    agentId: '1000002'
  };

  try {
    // 1. 测试基础连接
    console.log('🔗 1. 测试腾讯云代理基础连接...');
    try {
      const connectionTest = await proxy.testProxyConnection();
      console.log('✅ 基础连接测试结果:', JSON.stringify(connectionTest, null, 2));
    } catch (error) {
      console.log('❌ 基础连接测试失败:', error.message);
      console.log('详细错误信息:', error.response?.data || error);
    }

    // 2. 测试获取Access Token
    console.log('\n🔑 2. 测试获取Access Token...');
    try {
      const tokenResult = await proxy.getAccessToken(testConfig.corpId, testConfig.secret);
      console.log('✅ Token获取结果:', JSON.stringify(tokenResult, null, 2));
      
      if (tokenResult && tokenResult.access_token) {
        console.log(`🔑 Token: ${tokenResult.access_token.substring(0, 20)}...`);
        console.log(`⏰ 有效期: ${tokenResult.expires_in}秒`);
        
        // 3. 测试发送消息
        console.log('\n📤 3. 测试发送消息...');
        const messageData = {
          touser: 'test_user',
          msgtype: 'text',
          agentid: testConfig.agentId,
          text: {
            content: `🚀 腾讯云代理测试消息\n📅 发送时间: ${new Date().toLocaleString()}\n🔧 发送方式: 腾讯云代理\n🎯 测试状态: 正常`
          }
        };

        try {
          const messageResult = await proxy.sendMessage(tokenResult.access_token, messageData);
          console.log('✅ 消息发送结果:', JSON.stringify(messageResult, null, 2));
        } catch (messageError) {
          console.log('❌ 消息发送失败:', messageError.message);
          console.log('详细错误信息:', messageError.response?.data || messageError);
        }

        // 4. 测试获取应用信息
        console.log('\n📱 4. 测试获取应用信息...');
        try {
          const appResult = await proxy.getAppInfo(tokenResult.access_token, testConfig.agentId);
          console.log('✅ 应用信息结果:', JSON.stringify(appResult, null, 2));
        } catch (appError) {
          console.log('❌ 应用信息获取失败:', appError.message);
          console.log('详细错误信息:', appError.response?.data || appError);
        }
      }
    } catch (tokenError) {
      console.log('❌ Token获取失败:', tokenError.message);
      console.log('详细错误信息:', tokenError.response?.data || tokenError);
    }

    // 5. 测试不同的API Action
    console.log('\n🔧 5. 测试不同的API Action...');
    const testActions = [
      'GetAccessToken',
      'SendMessage', 
      'GetAgent',
      'DescribeRegions',
      'GetUser',
      'GetDepartment'
    ];

    for (const action of testActions) {
      console.log(`\n测试Action: ${action}`);
      try {
        const result = await proxy.proxyWecomRequest(action, {
          CorpId: testConfig.corpId,
          Secret: testConfig.secret
        });
        console.log(`✅ ${action} 成功:`, JSON.stringify(result, null, 2));
      } catch (error) {
        console.log(`❌ ${action} 失败:`, error.message);
        if (error.response?.data) {
          console.log('错误详情:', JSON.stringify(error.response.data, null, 2));
        }
      }
    }

  } catch (error) {
    console.error('❌ 调试过程中发生异常:', error);
  }

  console.log('\n📋 调试总结:');
  console.log('   • 如果基础连接失败，可能是API密钥或服务未开通');
  console.log('   • 如果Token获取失败，可能是API Action名称不正确');
  console.log('   • 如果消息发送失败，可能是参数格式问题');
  console.log('   • 建议查看腾讯云企业微信服务的最新API文档');
}

// 运行调试
if (require.main === module) {
  debugTencentProxy().catch(error => {
    console.error('调试脚本异常:', error);
    process.exit(1);
  });
}

module.exports = { debugTencentProxy };







