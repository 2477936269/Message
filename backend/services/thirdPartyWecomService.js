const axios = require('axios');

/**
 * 第三方企业微信服务类
 * 支持多种第三方服务提供商
 */
class ThirdPartyWecomService {
  constructor(config) {
    this.config = config;
    this.provider = config.provider || 'tencent'; // tencent, aliyun, custom
  }

  /**
   * 获取Access Token
   */
  async getAccessToken(corpId, secret) {
    try {
      let url, params, headers;

      switch (this.provider) {
        case 'tencent':
          // 腾讯云企业微信服务
          url = 'https://wework.tencentcloudapi.com/';
          params = {
            Action: 'GetCorpToken',  // 腾讯云企业微信API的正确Action名称
            Version: '2021-04-28',
            CorpId: corpId,
            Secret: secret
          };
          headers = {
            'Authorization': `TC3-HMAC-SHA256 Credential=${this.config.secretId}`,
            'Content-Type': 'application/json'
          };
          break;

        case 'aliyun':
          // 阿里云企业微信服务
          url = 'https://wework.aliyuncs.com/';
          params = {
            Action: 'GetCorpToken',  // 阿里云企业微信API的正确Action名称
            Version: '2021-04-28',
            CorpId: corpId,
            Secret: secret
          };
          headers = {
            'Authorization': `ACS3-HMAC-SHA256 Credential=${this.config.accessKeyId}`,
            'Content-Type': 'application/json'
          };
          break;

        case 'custom':
          // 自定义第三方服务
          url = this.config.baseUrl + '/cgi-bin/gettoken';
          params = {
            corpid: corpId,
            corpsecret: secret
          };
          headers = {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          };
          break;

        default:
          throw new Error('不支持的第三方服务提供商');
      }

      const response = await axios.get(url, {
        params,
        headers,
        timeout: 10000
      });

      return response.data;

    } catch (error) {
      console.error('第三方服务获取Token失败:', error);
      throw error;
    }
  }

  /**
   * 发送消息
   */
  async sendMessage(accessToken, messageData) {
    try {
      let url, data, headers;

      switch (this.provider) {
        case 'tencent':
          url = 'https://wework.tencentcloudapi.com/';
          data = {
            Action: 'SendCorpMessage',  // 腾讯云企业微信API的正确Action名称
            Version: '2021-04-28',
            AccessToken: accessToken,
            ...messageData
          };
          headers = {
            'Authorization': `TC3-HMAC-SHA256 Credential=${this.config.secretId}`,
            'Content-Type': 'application/json'
          };
          break;

        case 'aliyun':
          url = 'https://wework.aliyuncs.com/';
          data = {
            Action: 'SendCorpMessage',  // 阿里云企业微信API的正确Action名称
            Version: '2021-04-28',
            AccessToken: accessToken,
            ...messageData
          };
          headers = {
            'Authorization': `ACS3-HMAC-SHA256 Credential=${this.config.accessKeyId}`,
            'Content-Type': 'application/json'
          };
          break;

        case 'custom':
          url = this.config.baseUrl + '/cgi-bin/message/send';
          data = {
            access_token: accessToken,
            ...messageData
          };
          headers = {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          };
          break;

        default:
          throw new Error('不支持的第三方服务提供商');
      }

      const response = await axios.post(url, data, {
        headers,
        timeout: 10000
      });

      return response.data;

    } catch (error) {
      console.error('第三方服务发送消息失败:', error);
      throw error;
    }
  }

  /**
   * 获取应用信息
   */
  async getAppInfo(accessToken, agentId) {
    try {
      let url, params, headers;

      switch (this.provider) {
        case 'tencent':
          url = 'https://wework.tencentcloudapi.com/';
          params = {
            Action: 'GetAgent',
            Version: '2021-04-28',
            AccessToken: accessToken,
            AgentId: agentId
          };
          headers = {
            'Authorization': `TC3-HMAC-SHA256 Credential=${this.config.secretId}`,
            'Content-Type': 'application/json'
          };
          break;

        case 'aliyun':
          url = 'https://wework.aliyuncs.com/';
          params = {
            Action: 'GetAgent',
            Version: '2021-04-28',
            AccessToken: accessToken,
            AgentId: agentId
          };
          headers = {
            'Authorization': `ACS3-HMAC-SHA256 Credential=${this.config.accessKeyId}`,
            'Content-Type': 'application/json'
          };
          break;

        case 'custom':
          url = this.config.baseUrl + '/cgi-bin/agent/get';
          params = {
            access_token: accessToken,
            agentid: agentId
          };
          headers = {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          };
          break;

        default:
          throw new Error('不支持的第三方服务提供商');
      }

      const response = await axios.get(url, {
        params,
        headers,
        timeout: 10000
      });

      return response.data;

    } catch (error) {
      console.error('第三方服务获取应用信息失败:', error);
      throw error;
    }
  }
}

module.exports = ThirdPartyWecomService;

