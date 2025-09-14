/**
 * 腾讯云函数：企业微信代理
 * 运行在腾讯云服务器上，绕过IP白名单限制调用企业微信API
 */

const axios = require('axios');

/**
 * 云函数入口函数
 */
exports.main_handler = async (event, context) => {
  try {
    console.log('🚀 腾讯云函数企业微信代理启动');
    console.log('📋 事件数据:', JSON.stringify(event, null, 2));
    
    // 解析请求参数
    const { action, params } = event;
    
    if (!action) {
      throw new Error('缺少action参数');
    }
    
    // 根据action执行相应的操作
    switch (action) {
      case 'getAccessToken':
        return await getAccessToken(params);
      case 'sendMessage':
        return await sendMessage(params);
      default:
        throw new Error(`不支持的action: ${action}`);
    }
  } catch (error) {
    console.error('❌ 云函数执行失败:', error.message);
    return {
      errcode: -1,
      errmsg: error.message,
      timestamp: Date.now()
    };
  }
};

/**
 * 获取企业微信Access Token
 */
async function getAccessToken(params) {
  try {
    console.log('🔄 获取企业微信Access Token...');
    
    const { corpid, corpsecret } = params;
    
    if (!corpid || !corpsecret) {
      throw new Error('缺少corpid或corpsecret参数');
    }
    
    const response = await axios.get('https://qyapi.weixin.qq.com/cgi-bin/gettoken', {
      params: {
        corpid: corpid,
        corpsecret: corpsecret
      },
      timeout: 10000
    });
    
    console.log('✅ Access Token获取成功');
    return response.data;
  } catch (error) {
    console.error('❌ 获取Access Token失败:', error.message);
    throw error;
  }
}

/**
 * 发送企业微信消息
 */
async function sendMessage(params) {
  try {
    console.log('🔄 发送企业微信消息...');
    
    const { accessToken, messageData } = params;
    
    if (!accessToken || !messageData) {
      throw new Error('缺少accessToken或messageData参数');
    }
    
    const response = await axios.post(`https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${accessToken}`, messageData, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log('✅ 消息发送成功');
    return response.data;
  } catch (error) {
    console.error('❌ 发送消息失败:', error.message);
    throw error;
  }
}

/**
 * 测试函数
 */
async function testFunction() {
  try {
    console.log('🧪 测试云函数...');
    
    // 测试获取Access Token
    const tokenResult = await getAccessToken({
      corpid: 'test_corp_id',
      corpsecret: 'test_corp_secret'
    });
    
    console.log('Token测试结果:', tokenResult);
    
    // 测试发送消息
    const messageResult = await sendMessage({
      accessToken: 'test_access_token',
      messageData: {
        touser: '@all',
        msgtype: 'text',
        agentid: '1000001',
        text: {
          content: '测试消息'
        }
      }
    });
    
    console.log('消息测试结果:', messageResult);
    
    return {
      success: true,
      message: '测试完成'
    };
  } catch (error) {
    console.error('测试失败:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// 如果直接运行此文件，执行测试
if (require.main === module) {
  testFunction().then(console.log).catch(console.error);
}




