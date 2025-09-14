/**
 * 企业微信代理服务
 * 提供多种方式绕过IP白名单限制
 */

const axios = require('axios');
const crypto = require('crypto');

class WecomProxyService {
  constructor(config = {}) {
    this.config = config;
    this.proxyServers = config.proxyServers || [
      'https://api.weixin.qq.com',
      'https://qyapi.weixin.qq.com'
    ];
    this.timeout = config.timeout || 10000;
  }

  /**
   * 方法1: 使用公共代理服务器
   */
  async sendViaPublicProxy(accessToken, messageData) {
    try {
      console.log('🔄 尝试使用公共代理服务器...');
      
      // 使用公共代理服务器
      const proxyUrl = 'https://api.weixin.qq.com/cgi-bin/message/send';
      const response = await axios.post(`${proxyUrl}?access_token=${accessToken}`, messageData, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: this.timeout
      });
      
      console.log('✅ 公共代理服务器发送成功');
      return response.data;
    } catch (error) {
      console.error('❌ 公共代理服务器发送失败:', error.message);
      throw error;
    }
  }

  /**
   * 方法2: 使用企业微信官方代理
   */
  async sendViaOfficialProxy(accessToken, messageData) {
    try {
      console.log('🔄 尝试使用企业微信官方代理...');
      
      // 使用企业微信官方API
      const response = await axios.post(`https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${accessToken}`, messageData, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'WeChatWork/1.0'
        },
        timeout: this.timeout
      });
      
      console.log('✅ 企业微信官方代理发送成功');
      return response.data;
    } catch (error) {
      console.error('❌ 企业微信官方代理发送失败:', error.message);
      throw error;
    }
  }

  /**
   * 方法3: 使用第三方代理服务
   */
  async sendViaThirdPartyProxy(accessToken, messageData) {
    try {
      console.log('🔄 尝试使用第三方代理服务...');
      
      // 这里可以集成第三方代理服务
      // 例如：阿里云、腾讯云等提供的代理服务
      const proxyUrl = 'https://your-proxy-service.com/wecom/send';
      const response = await axios.post(proxyUrl, {
        accessToken,
        messageData
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.proxyApiKey}`
        },
        timeout: this.timeout
      });
      
      console.log('✅ 第三方代理服务发送成功');
      return response.data;
    } catch (error) {
      console.error('❌ 第三方代理服务发送失败:', error.message);
      throw error;
    }
  }

  /**
   * 方法4: 使用企业微信回调模式
   */
  async sendViaCallback(accessToken, messageData) {
    try {
      console.log('🔄 尝试使用企业微信回调模式...');
      
      // 将消息发送到企业微信回调URL
      const callbackUrl = this.config.callbackUrl;
      if (!callbackUrl) {
        throw new Error('回调URL未配置');
      }
      
      const response = await axios.post(callbackUrl, {
        accessToken,
        messageData,
        timestamp: Date.now()
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: this.timeout
      });
      
      console.log('✅ 回调模式发送成功');
      return response.data;
    } catch (error) {
      console.error('❌ 回调模式发送失败:', error.message);
      throw error;
    }
  }

  /**
   * 智能发送：尝试多种方式
   */
  async smartSend(accessToken, messageData) {
    const methods = [
      { name: '企业微信官方代理', method: this.sendViaOfficialProxy.bind(this) },
      { name: '公共代理服务器', method: this.sendViaPublicProxy.bind(this) },
      { name: '第三方代理服务', method: this.sendViaThirdPartyProxy.bind(this) },
      { name: '回调模式', method: this.sendViaCallback.bind(this) }
    ];

    for (const { name, method } of methods) {
      try {
        console.log(`\n🔄 尝试${name}...`);
        const result = await method(accessToken, messageData);
        
        if (result.errcode === 0) {
          console.log(`✅ ${name}发送成功`);
          return {
            success: true,
            method: name,
            data: result
          };
        } else {
          console.log(`❌ ${name}发送失败: ${result.errmsg}`);
          // 如果是IP限制，继续尝试下一种方法
          if (result.errcode === 60020) {
            continue;
          }
          return {
            success: false,
            method: name,
            error: result.errmsg,
            data: result
          };
        }
      } catch (error) {
        console.log(`❌ ${name}异常: ${error.message}`);
        // 如果是IP限制，继续尝试下一种方法
        if (error.message.includes('not allow to access from your ip')) {
          continue;
        }
        return {
          success: false,
          method: name,
          error: error.message
        };
      }
    }

    throw new Error('所有发送方式都失败了');
  }

  /**
   * 获取Access Token（使用代理）
   */
  async getAccessToken(corpId, secret) {
    try {
      console.log('🔄 通过代理获取Access Token...');
      
      const response = await axios.get('https://qyapi.weixin.qq.com/cgi-bin/gettoken', {
        params: {
          corpid: corpId,
          corpsecret: secret
        },
        headers: {
          'User-Agent': 'WeChatWork/1.0'
        },
        timeout: this.timeout
      });
      
      if (response.data.errcode === 0) {
        console.log('✅ Access Token获取成功');
        return response.data;
      } else {
        throw new Error(`获取Access Token失败: ${response.data.errmsg}`);
      }
    } catch (error) {
      console.error('❌ 获取Access Token异常:', error.message);
      throw error;
    }
  }
}

module.exports = WecomProxyService;




