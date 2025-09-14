/**
 * 腾讯云函数代理服务
 * 使用腾讯云函数（SCF）作为代理调用企业微信API，绕过IP白名单限制
 */

const axios = require('axios');
const crypto = require('crypto');

class TencentCloudFunctionProxy {
  constructor(config = {}) {
    this.config = config;
    this.secretId = config.secretId;
    this.secretKey = config.secretKey;
    this.region = config.region || 'ap-beijing';
    this.functionName = config.functionName || 'wecom-proxy';
    this.namespace = config.namespace || 'default';
    this.timeout = config.timeout || 15000;
  }

  /**
   * 生成TC3-HMAC-SHA256签名
   */
  generateSignature(httpRequestMethod, canonicalUri, canonicalQueryString, canonicalHeaders, signedHeaders, hashedRequestPayload, timestamp) {
    const date = new Date(timestamp * 1000).toISOString().split('T')[0];
    const credentialScope = `${date}/scf/tc3_request`;
    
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
    const secretService = crypto.createHmac('sha256', secretDate).update('scf').digest();
    const secretSigning = crypto.createHmac('sha256', secretService).update('tc3_request').digest();
    const signature = crypto.createHmac('sha256', secretSigning).update(stringToSign).digest('hex');

    return signature;
  }

  /**
   * 生成授权头
   */
  generateAuthorizationHeader(httpRequestMethod, canonicalUri, canonicalQueryString, canonicalHeaders, signedHeaders, hashedRequestPayload, timestamp) {
    const date = new Date(timestamp * 1000).toISOString().split('T')[0];
    const credentialScope = `${date}/scf/tc3_request`;
    const signature = this.generateSignature(httpRequestMethod, canonicalUri, canonicalQueryString, canonicalHeaders, signedHeaders, hashedRequestPayload, timestamp);
    
    return `TC3-HMAC-SHA256 Credential=${this.secretId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  }

  /**
   * 调用腾讯云函数
   */
  async invokeFunction(payload) {
    const timestamp = Math.floor(Date.now() / 1000);
    const httpRequestMethod = 'POST';
    const canonicalUri = '/';
    const canonicalQueryString = '';
    
    // 构建请求体
    const requestPayload = {
      Action: 'Invoke',
      Version: '2018-04-16',
      FunctionName: this.functionName,
      Namespace: this.namespace,
      InvocationType: 'RequestResponse',
      Qualifier: '$LATEST',
      ClientContext: '{"custom":{"source":"wecom-proxy"}}',
      LogType: 'Tail',
      Payload: JSON.stringify(payload)
    };
    
    const hashedRequestPayload = crypto.createHash('sha256').update(JSON.stringify(requestPayload)).digest('hex');
    
    // 构建规范头部
    const canonicalHeaders = [
      `content-type:application/json; charset=utf-8`,
      `host:scf.tencentcloudapi.com`,
      `x-tc-action:invoke`,
      `x-tc-timestamp:${timestamp}`,
      `x-tc-version:2018-04-16`,
      `x-tc-region:${this.region}`
    ].join('\n') + '\n';
    
    const signedHeaders = 'content-type;host;x-tc-action;x-tc-timestamp;x-tc-version;x-tc-region';
    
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
      console.log('🔄 调用腾讯云函数代理...');
      const response = await axios.post('https://scf.tencentcloudapi.com/', requestPayload, {
        headers: {
          'Authorization': authorization,
          'Content-Type': 'application/json; charset=utf-8',
          'Host': 'scf.tencentcloudapi.com',
          'X-TC-Action': 'Invoke',
          'X-TC-Timestamp': timestamp.toString(),
          'X-TC-Version': '2018-04-16',
          'X-TC-Region': this.region
        },
        timeout: this.timeout
      });
      
      console.log('✅ 腾讯云函数调用成功');
      return response.data;
    } catch (error) {
      console.error('❌ 腾讯云函数调用失败:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 通过腾讯云函数获取企业微信Access Token
   */
  async getAccessTokenViaFunction(corpId, secret) {
    try {
      console.log('🔄 通过腾讯云函数获取企业微信Access Token...');
      
      const payload = {
        action: 'getAccessToken',
        params: {
          corpid: corpId,
          corpsecret: secret
        }
      };
      
      const result = await this.invokeFunction(payload);
      
      if (result.Response && result.Response.Result) {
        const functionResult = JSON.parse(result.Response.Result);
        if (functionResult.errcode === 0) {
          console.log('✅ 通过腾讯云函数获取Access Token成功');
          return functionResult;
        } else {
          throw new Error(`获取Access Token失败: ${functionResult.errmsg}`);
        }
      } else {
        throw new Error('腾讯云函数返回结果异常');
      }
    } catch (error) {
      console.error('❌ 通过腾讯云函数获取Access Token失败:', error.message);
      throw error;
    }
  }

  /**
   * 通过腾讯云函数发送企业微信消息
   */
  async sendMessageViaFunction(accessToken, messageData) {
    try {
      console.log('🔄 通过腾讯云函数发送企业微信消息...');
      
      const payload = {
        action: 'sendMessage',
        params: {
          accessToken: accessToken,
          messageData: messageData
        }
      };
      
      const result = await this.invokeFunction(payload);
      
      if (result.Response && result.Response.Result) {
        const functionResult = JSON.parse(result.Response.Result);
        if (functionResult.errcode === 0) {
          console.log('✅ 通过腾讯云函数发送消息成功');
          return functionResult;
        } else {
          throw new Error(`发送消息失败: ${functionResult.errmsg}`);
        }
      } else {
        throw new Error('腾讯云函数返回结果异常');
      }
    } catch (error) {
      console.error('❌ 通过腾讯云函数发送消息失败:', error.message);
      throw error;
    }
  }

  /**
   * 智能代理：优先使用腾讯云函数，失败时回退到直接调用
   */
  async smartProxy(action, params = {}) {
    try {
      // 1. 首先尝试通过腾讯云函数代理
      console.log('🔄 尝试通过腾讯云函数代理...');
      
      if (action === 'GetAccessToken') {
        return await this.getAccessTokenViaFunction(params.CorpId, params.Secret);
      } else if (action === 'SendMessage') {
        return await this.sendMessageViaFunction(params.AccessToken, params);
      } else {
        throw new Error(`不支持的Action: ${action}`);
      }
    } catch (cloudError) {
      console.log('❌ 腾讯云函数代理失败，尝试直接调用...');
      
      // 2. 回退到直接调用企业微信API
      try {
        if (action === 'GetAccessToken') {
          const response = await axios.get('https://qyapi.weixin.qq.com/cgi-bin/gettoken', {
            params: {
              corpid: params.CorpId,
              corpsecret: params.Secret
            },
            timeout: 10000
          });
          return response.data;
        } else if (action === 'SendMessage') {
          const response = await axios.post(`https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${params.AccessToken}`, 
            Object.fromEntries(Object.entries(params).filter(([key]) => key !== 'AccessToken')), {
            headers: { 'Content-Type': 'application/json' },
            timeout: 10000
          });
          return response.data;
        }
      } catch (directError) {
        console.error('❌ 直接调用也失败:', directError.message);
        throw directError;
      }
    }
  }
}

module.exports = TencentCloudFunctionProxy;




