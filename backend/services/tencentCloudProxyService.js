/**
 * 腾讯云代理服务
 * 通过腾讯云CVM服务器代理调用企业微信API，绕过IP白名单限制
 */

const axios = require('axios');
const crypto = require('crypto');

class TencentCloudProxyService {
  constructor(config = {}) {
    this.config = config;
    this.cvmInstanceId = config.cvmInstanceId;
    this.cvmPublicIp = config.cvmPublicIp;
    this.cvmPrivateKey = config.cvmPrivateKey;
    this.cvmUsername = config.cvmUsername || 'ubuntu';
    this.timeout = config.timeout || 15000;
  }

  /**
   * 方法1: 通过腾讯云CVM服务器代理
   * 在腾讯云CVM上运行代理脚本，转发请求到企业微信
   */
  async sendViaTencentCloudCVM(accessToken, messageData) {
    try {
      console.log('🔄 通过腾讯云CVM服务器代理发送消息...');
      
      // 通过SSH连接到腾讯云CVM，执行代理脚本
      const proxyScript = this.generateProxyScript(accessToken, messageData);
      
      // 这里需要实现SSH连接和执行脚本的逻辑
      // 由于Node.js SSH实现比较复杂，这里提供思路
      const result = await this.executeOnCVM(proxyScript);
      
      console.log('✅ 腾讯云CVM代理发送成功');
      return result;
    } catch (error) {
      console.error('❌ 腾讯云CVM代理发送失败:', error.message);
      throw error;
    }
  }

  /**
   * 生成代理脚本
   */
  generateProxyScript(accessToken, messageData) {
    return `
#!/bin/bash
# 腾讯云CVM代理脚本
curl -X POST "https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${accessToken}" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(messageData)}' \\
  -w "\\nHTTP_CODE:%{http_code}\\n"
    `;
  }

  /**
   * 在CVM上执行脚本（需要SSH实现）
   */
  async executeOnCVM(script) {
    // 这里需要实现SSH连接逻辑
    // 可以使用 node-ssh 库
    console.log('📝 需要在CVM上执行脚本:', script);
    throw new Error('SSH连接功能需要实现');
  }

  /**
   * 方法2: 使用腾讯云API网关代理
   */
  async sendViaAPIGateway(accessToken, messageData) {
    try {
      console.log('🔄 通过腾讯云API网关代理发送消息...');
      
      // 使用腾讯云API网关作为代理
      const apiGatewayUrl = `https://${this.config.apiGatewayId}.execute-api.${this.config.region}.amazonaws.com/prod/wecom/send`;
      
      const response = await axios.post(apiGatewayUrl, {
        accessToken,
        messageData
      }, {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.config.apiGatewayKey
        },
        timeout: this.timeout
      });
      
      console.log('✅ API网关代理发送成功');
      return response.data;
    } catch (error) {
      console.error('❌ API网关代理发送失败:', error.message);
      throw error;
    }
  }

  /**
   * 方法3: 使用腾讯云函数代理
   */
  async sendViaCloudFunction(accessToken, messageData) {
    try {
      console.log('🔄 通过腾讯云函数代理发送消息...');
      
      // 调用腾讯云函数
      const functionUrl = `https://${this.config.region}.tencentcloudapi.com/`;
      
      const response = await axios.post(functionUrl, {
        Action: 'InvokeFunction',
        Version: '2018-04-16',
        FunctionName: this.config.functionName,
        Payload: JSON.stringify({
          accessToken,
          messageData
        })
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `TC3-HMAC-SHA256 Credential=${this.config.secretId}`,
          'X-TC-Action': 'InvokeFunction',
          'X-TC-Timestamp': Math.floor(Date.now() / 1000).toString(),
          'X-TC-Version': '2018-04-16',
          'X-TC-Region': this.config.region
        },
        timeout: this.timeout
      });
      
      console.log('✅ 云函数代理发送成功');
      return response.data;
    } catch (error) {
      console.error('❌ 云函数代理发送失败:', error.message);
      throw error;
    }
  }

  /**
   * 方法4: 使用腾讯云CLB（负载均衡器）代理
   */
  async sendViaCLB(accessToken, messageData) {
    try {
      console.log('🔄 通过腾讯云CLB代理发送消息...');
      
      // 使用腾讯云CLB作为代理
      const clbUrl = `https://${this.config.clbDomain}/wecom/send`;
      
      const response = await axios.post(clbUrl, {
        accessToken,
        messageData
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: this.timeout
      });
      
      console.log('✅ CLB代理发送成功');
      return response.data;
    } catch (error) {
      console.error('❌ CLB代理发送失败:', error.message);
      throw error;
    }
  }

  /**
   * 智能代理：尝试多种腾讯云代理方式
   */
  async smartProxySend(accessToken, messageData) {
    const methods = [
      { name: '腾讯云CVM代理', method: this.sendViaTencentCloudCVM.bind(this) },
      { name: 'API网关代理', method: this.sendViaAPIGateway.bind(this) },
      { name: '云函数代理', method: this.sendViaCloudFunction.bind(this) },
      { name: 'CLB代理', method: this.sendViaCLB.bind(this) }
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

    throw new Error('所有腾讯云代理方式都失败了');
  }

  /**
   * 获取Access Token（通过腾讯云代理）
   */
  async getAccessTokenViaProxy(corpId, secret) {
    try {
      console.log('🔄 通过腾讯云代理获取Access Token...');
      
      // 使用腾讯云CVM代理获取Token
      const proxyScript = `
#!/bin/bash
curl -X GET "https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${corpId}&corpsecret=${secret}" \\
  -H "Content-Type: application/json" \\
  -w "\\nHTTP_CODE:%{http_code}\\n"
      `;
      
      const result = await this.executeOnCVM(proxyScript);
      
      if (result.errcode === 0) {
        console.log('✅ 通过腾讯云代理获取Access Token成功');
        return result;
      } else {
        throw new Error(`获取Access Token失败: ${result.errmsg}`);
      }
    } catch (error) {
      console.error('❌ 通过腾讯云代理获取Access Token失败:', error.message);
      throw error;
    }
  }
}

module.exports = TencentCloudProxyService;




