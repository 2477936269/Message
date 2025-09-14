const crypto = require('crypto');
const axios = require('axios');

/**
 * 腾讯云企业微信服务类
 * 使用TC3-HMAC-SHA256签名算法
 */
class TencentCloudWecomService {
  constructor(config) {
    this.config = config;
    this.secretId = config.secretId;
    this.secretKey = config.secretKey;
    this.region = config.region || 'ap-beijing';
    this.service = 'wework';
    this.version = '2021-04-28';
    this.host = 'wework.tencentcloudapi.com';
  }

  /**
   * 生成TC3-HMAC-SHA256签名
   */
  generateSignature(httpRequestMethod, canonicalUri, canonicalQueryString, canonicalHeaders, signedHeaders, hashedRequestPayload, timestamp) {
    const date = new Date(timestamp * 1000).toISOString().split('T')[0];
    const credentialScope = `${date}/${this.service}/tc3_request`;
    
    // 1. 生成规范请求串
    const canonicalRequest = [
      httpRequestMethod,
      canonicalUri,
      canonicalQueryString,
      canonicalHeaders,
      signedHeaders,
      hashedRequestPayload
    ].join('\n');

    // 2. 生成待签名字符串
    const hashedCanonicalRequest = crypto.createHash('sha256').update(canonicalRequest).digest('hex');
    const stringToSign = [
      'TC3-HMAC-SHA256',
      timestamp,
      credentialScope,
      hashedCanonicalRequest
    ].join('\n');

    // 3. 计算签名
    const secretDate = crypto.createHmac('sha256', `TC3${this.secretKey}`).update(date).digest();
    const secretService = crypto.createHmac('sha256', secretDate).update(this.service).digest();
    const secretSigning = crypto.createHmac('sha256', secretService).update('tc3_request').digest();
    const signature = crypto.createHmac('sha256', secretSigning).update(stringToSign).digest('hex');

    return signature;
  }

  /**
   * 生成授权头
   */
  generateAuthorizationHeader(httpRequestMethod, canonicalUri, canonicalQueryString, canonicalHeaders, signedHeaders, hashedRequestPayload, timestamp) {
    const date = new Date(timestamp * 1000).toISOString().split('T')[0];
    const credentialScope = `${date}/${this.service}/tc3_request`;
    const signature = this.generateSignature(httpRequestMethod, canonicalUri, canonicalQueryString, canonicalHeaders, signedHeaders, hashedRequestPayload, timestamp);
    
    return `TC3-HMAC-SHA256 Credential=${this.secretId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  }

  /**
   * 发送API请求
   */
  async sendRequest(action, params = {}) {
    const timestamp = Math.floor(Date.now() / 1000);
    const httpRequestMethod = 'POST';
    const canonicalUri = '/';
    const canonicalQueryString = '';
    
    // 构建请求体
    const requestPayload = {
      Action: action,
      Version: this.version,
      ...params
    };
    
    const hashedRequestPayload = crypto.createHash('sha256').update(JSON.stringify(requestPayload)).digest('hex');
    
    // 构建规范头部
    const canonicalHeaders = [
      `content-type:application/json; charset=utf-8`,
      `host:${this.host}`,
      `x-tc-action:${action.toLowerCase()}`,
      `x-tc-timestamp:${timestamp}`,
      `x-tc-version:${this.version}`
    ].join('\n') + '\n';
    
    const signedHeaders = 'content-type;host;x-tc-action;x-tc-timestamp;x-tc-version';
    
    // 生成授权头
    const authorization = this.generateAuthorizationHeader(
      httpRequestMethod,
      canonicalUri,
      canonicalQueryString,
      canonicalHeaders,
      signedHeaders,
      hashedRequestPayload,
      timestamp
    );
    
    // 发送请求
    try {
      const response = await axios.post(`https://${this.host}`, requestPayload, {
        headers: {
          'Authorization': authorization,
          'Content-Type': 'application/json; charset=utf-8',
          'Host': this.host,
          'X-TC-Action': action,
          'X-TC-Timestamp': timestamp.toString(),
          'X-TC-Version': this.version
        },
        timeout: 10000
      });
      
      return response.data;
    } catch (error) {
      console.error('腾讯云API请求失败:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 获取企业微信Access Token（使用原生企业微信API）
   * 腾讯云企业微信服务可能不直接提供GetAccessToken接口
   */
  async getAccessToken(corpId, secret) {
    try {
      // 直接调用企业微信原生API
      const response = await axios.get('https://qyapi.weixin.qq.com/cgi-bin/gettoken', {
        params: {
          corpid: corpId,
          corpsecret: secret
        },
        timeout: 10000
      });
      
      return response.data;
    } catch (error) {
      console.error('获取Access Token失败:', error);
      throw error;
    }
  }

  /**
   * 发送企业微信消息（使用原生企业微信API）
   */
  async sendMessage(accessToken, messageData) {
    try {
      // 直接调用企业微信原生API
      const response = await axios.post(`https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${accessToken}`, messageData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
      
      return response.data;
    } catch (error) {
      console.error('发送消息失败:', error);
      throw error;
    }
  }

  /**
   * 获取应用信息（使用原生企业微信API）
   */
  async getAppInfo(accessToken, agentId) {
    try {
      // 直接调用企业微信原生API
      const response = await axios.get('https://qyapi.weixin.qq.com/cgi-bin/agent/get', {
        params: {
          access_token: accessToken,
          agentid: agentId
        },
        timeout: 10000
      });
      
      return response.data;
    } catch (error) {
      console.error('获取应用信息失败:', error);
      throw error;
    }
  }

  /**
   * 测试连接
   */
  async testConnection() {
    try {
      // 使用一个简单的API调用来测试连接
      const result = await this.sendRequest('DescribeRegions', {});
      return {
        success: true,
        message: '腾讯云API连接正常',
        data: result.Response
      };
    } catch (error) {
      return {
        success: false,
        message: `腾讯云API连接失败: ${error.message}`,
        error: error.response?.data || error.message
      };
    }
  }

  /**
   * 使用腾讯云代理发送企业微信消息
   * 这个方法可以绕过IP白名单限制
   */
  async sendMessageViaProxy(accessToken, messageData) {
    try {
      // 这里可以实现通过腾讯云代理发送消息的逻辑
      // 目前先使用原生API
      return await this.sendMessage(accessToken, messageData);
    } catch (error) {
      console.error('通过代理发送消息失败:', error);
      throw error;
    }
  }
}

module.exports = TencentCloudWecomService;
