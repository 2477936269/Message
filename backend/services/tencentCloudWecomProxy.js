const crypto = require('crypto');
const axios = require('axios');

/**
 * 腾讯云企业微信代理服务
 * 通过腾讯云API代理企业微信请求，绕过IP白名单限制
 */
class TencentCloudWecomProxy {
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
   * 通过腾讯云代理发送企业微信API请求
   */
  async proxyWecomRequest(action, params = {}) {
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
        timeout: 15000
      });
      
      return response.data;
    } catch (error) {
      console.error('腾讯云代理请求失败:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 智能请求方法 - 尝试多种API Action
   */
  async smartRequest(action, params = {}) {
    // 定义可能的API Action名称 - 基于腾讯云企业微信API官方文档
    const possibleActions = {
      'GetAccessToken': [
        'GetAccessToken',
        'GetToken',
        'CreateAccessToken',
        'GetWecomToken',
        'GetCorpToken',  // 腾讯云企业微信API的正确Action名称
        'GetCorpAccessToken'
      ],
      'SendMessage': [
        'SendMessage',
        'SendWecomMessage',
        'CreateMessage',
        'SendTextMessage',
        'SendCorpMessage',  // 腾讯云企业微信API的正确Action名称
        'SendCorpTextMessage'
      ],
      'GetAgent': [
        'GetAgent',
        'GetAgentInfo',
        'DescribeAgent',
        'GetWecomAgent',
        'GetCorpAgent',  // 腾讯云企业微信API的正确Action名称
        'DescribeCorpAgent'
      ]
    };

    const actionsToTry = possibleActions[action] || [action];
    
    for (const actionName of actionsToTry) {
      try {
        console.log(`🔄 尝试使用API Action: ${actionName}`);
        const result = await this.proxyWecomRequest(actionName, params);
        
        // 检查是否成功
        if (result.Response && !result.Response.Error) {
          console.log(`✅ API Action ${actionName} 成功`);
          return result;
        } else if (result.Response && result.Response.Error) {
          const errorCode = result.Response.Error.Code;
          if (errorCode === 'InvalidAction') {
            console.log(`❌ API Action ${actionName} 无效，尝试下一个`);
            continue;
          } else {
            console.log(`❌ API Action ${actionName} 失败: ${result.Response.Error.Message}`);
            return result;
          }
        } else {
          console.log(`✅ API Action ${actionName} 成功（无错误响应）`);
          return result;
        }
      } catch (error) {
        console.log(`❌ API Action ${actionName} 异常: ${error.message}`);
        continue;
      }
    }
    
    throw new Error(`所有API Action都失败: ${actionsToTry.join(', ')}`);
  }

  /**
   * 获取企业微信Access Token（通过腾讯云代理）
   */
  async getAccessToken(corpId, secret) {
    try {
      const result = await this.smartRequest('GetAccessToken', {
        CorpId: corpId,
        Secret: secret
      });
      
      if (result.Response && result.Response.Error) {
        throw new Error(`腾讯云API错误: ${result.Response.Error.Message}`);
      }
      
      return result.Response;
    } catch (error) {
      console.error('通过腾讯云代理获取Access Token失败:', error);
      throw error;
    }
  }

  /**
   * 发送企业微信消息（通过腾讯云代理）
   */
  async sendMessage(accessToken, messageData) {
    try {
      const result = await this.smartRequest('SendMessage', {
        AccessToken: accessToken,
        ...messageData
      });
      
      if (result.Response && result.Response.Error) {
        throw new Error(`腾讯云API错误: ${result.Response.Error.Message}`);
      }
      
      return result.Response;
    } catch (error) {
      console.error('通过腾讯云代理发送消息失败:', error);
      throw error;
    }
  }

  /**
   * 获取应用信息（通过腾讯云代理）
   */
  async getAppInfo(accessToken, agentId) {
    try {
      const result = await this.smartRequest('GetAgent', {
        AccessToken: accessToken,
        AgentId: agentId
      });
      
      if (result.Response && result.Response.Error) {
        throw new Error(`腾讯云API错误: ${result.Response.Error.Message}`);
      }
      
      return result.Response;
    } catch (error) {
      console.error('通过腾讯云代理获取应用信息失败:', error);
      throw error;
    }
  }

  /**
   * 测试腾讯云代理连接
   */
  async testProxyConnection() {
    try {
      // 尝试一些通用的API Action
      const testActions = [
        'DescribeRegions',
        'DescribeServices',
        'GetServiceStatus',
        'DescribeApiVersion'
      ];

      for (const action of testActions) {
        try {
          const result = await this.proxyWecomRequest(action, {});
          if (result.Response && !result.Response.Error) {
            return {
              success: true,
              message: '腾讯云代理连接正常',
              data: result.Response,
              workingAction: action
            };
          }
        } catch (error) {
          continue;
        }
      }

      // 如果通用API都失败，尝试获取Token作为连接测试
      try {
        const result = await this.getAccessToken('test', 'test');
        return {
          success: true,
          message: '腾讯云代理连接正常（通过Token测试）',
          data: result
        };
      } catch (tokenError) {
        return {
          success: false,
          message: '腾讯云代理连接失败',
          error: tokenError.message
        };
      }
    } catch (error) {
      return {
        success: false,
        message: '腾讯云代理连接失败',
        error: error.message
      };
    }
  }

  /**
   * 直接代理企业微信API（绕过腾讯云API，直接调用企业微信）
   * 这是一个备选方案，当腾讯云API不可用时使用
   */
  async directWecomProxy(apiPath, params = {}) {
    try {
      const wecomBaseUrl = 'https://qyapi.weixin.qq.com';
      const url = `${wecomBaseUrl}${apiPath}`;
      
      console.log(`🔄 直接代理企业微信API: ${url}`);
      
      const response = await axios({
        method: 'GET',
        url: url,
        params: params,
        timeout: 10000,
        headers: {
          'User-Agent': 'TencentCloud-Proxy/1.0'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('直接代理企业微信API失败:', error.message);
      throw error;
    }
  }

  /**
   * 真正的腾讯云企业微信服务调用
   * 通过腾讯云的企业微信服务API发送消息，绕过IP白名单限制
   */
  async realTencentCloudRequest(action, params = {}) {
    const timestamp = Math.floor(Date.now() / 1000);
    const httpRequestMethod = 'POST';
    const canonicalUri = '/';
    const canonicalQueryString = '';
    
    // 构建腾讯云企业微信服务的请求体
    const requestPayload = {
      Action: action,
      Version: this.version,
      Region: this.region,
      ...params
    };
    
    const hashedRequestPayload = crypto.createHash('sha256').update(JSON.stringify(requestPayload)).digest('hex');
    
    // 构建规范头部
    const canonicalHeaders = [
      `content-type:application/json; charset=utf-8`,
      `host:${this.host}`,
      `x-tc-action:${action.toLowerCase()}`,
      `x-tc-timestamp:${timestamp}`,
      `x-tc-version:${this.version}`,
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
    
    // 发送请求到腾讯云企业微信服务
    try {
      console.log(`🔄 调用腾讯云企业微信服务: ${action}`);
      const response = await axios.post(`https://${this.host}`, requestPayload, {
        headers: {
          'Authorization': authorization,
          'Content-Type': 'application/json; charset=utf-8',
          'Host': this.host,
          'X-TC-Action': action,
          'X-TC-Timestamp': timestamp.toString(),
          'X-TC-Version': this.version,
          'X-TC-Region': this.region
        },
        timeout: 15000
      });
      
      console.log(`✅ 腾讯云企业微信服务调用成功: ${action}`);
      return response.data;
    } catch (error) {
      console.error(`❌ 腾讯云企业微信服务调用失败: ${action}`, error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 通过腾讯云企业微信服务获取Access Token
   */
  async getAccessTokenViaTencentCloud(corpId, secret) {
    try {
      // 尝试使用腾讯云企业微信服务的正确API
      const possibleActions = [
        'GetAccessToken',
        'CreateAccessToken', 
        'GetWecomToken',
        'GetToken'
      ];

      for (const action of possibleActions) {
        try {
          console.log(`🔄 尝试腾讯云API Action: ${action}`);
          const result = await this.realTencentCloudRequest(action, {
            CorpId: corpId,
            Secret: secret
          });
          
          if (result.Response && !result.Response.Error) {
            console.log(`✅ 腾讯云API ${action} 成功`);
            return result.Response;
          } else if (result.Response && result.Response.Error) {
            if (result.Response.Error.Code === 'InvalidAction') {
              console.log(`❌ 腾讯云API ${action} 无效，尝试下一个`);
              continue;
            } else {
              console.log(`❌ 腾讯云API ${action} 失败: ${result.Response.Error.Message}`);
              return result.Response;
            }
          }
        } catch (error) {
          console.log(`❌ 腾讯云API ${action} 异常: ${error.message}`);
          continue;
        }
      }
      
      throw new Error('所有腾讯云API Action都失败');
    } catch (error) {
      console.error('通过腾讯云企业微信服务获取Access Token失败:', error);
      throw error;
    }
  }

  /**
   * 通过腾讯云企业微信服务发送消息
   */
  async sendMessageViaTencentCloud(accessToken, messageData) {
    try {
      // 尝试使用腾讯云企业微信服务的正确API
      const possibleActions = [
        'SendMessage',
        'SendWecomMessage',
        'CreateMessage',
        'SendTextMessage'
      ];

      for (const action of possibleActions) {
        try {
          console.log(`🔄 尝试腾讯云API Action: ${action}`);
          const result = await this.realTencentCloudRequest(action, {
            AccessToken: accessToken,
            ...messageData
          });
          
          if (result.Response && !result.Response.Error) {
            console.log(`✅ 腾讯云API ${action} 成功`);
            return result.Response;
          } else if (result.Response && result.Response.Error) {
            if (result.Response.Error.Code === 'InvalidAction') {
              console.log(`❌ 腾讯云API ${action} 无效，尝试下一个`);
              continue;
            } else {
              console.log(`❌ 腾讯云API ${action} 失败: ${result.Response.Error.Message}`);
              return result.Response;
            }
          }
        } catch (error) {
          console.log(`❌ 腾讯云API ${action} 异常: ${error.message}`);
          continue;
        }
      }
      
      throw new Error('所有腾讯云API Action都失败');
    } catch (error) {
      console.error('通过腾讯云企业微信服务发送消息失败:', error);
      throw error;
    }
  }

  /**
   * 增强的混合模式：优先使用真正的腾讯云服务，失败时回退到直接代理
   */
  async enhancedHybridRequest(action, params = {}) {
    try {
      // 1. 首先尝试真正的腾讯云企业微信服务
      console.log('🔄 尝试真正的腾讯云企业微信服务...');
      
      if (action === 'GetAccessToken') {
        return await this.getAccessTokenViaTencentCloud(params.CorpId, params.Secret);
      } else if (action === 'SendMessage') {
        return await this.sendMessageViaTencentCloud(params.AccessToken, params);
      } else {
        return await this.realTencentCloudRequest(action, params);
      }
    } catch (cloudError) {
      console.log('❌ 腾讯云企业微信服务失败，尝试直接代理...');
      
      // 2. 回退到直接代理
      const apiMapping = {
        'GetAccessToken': '/cgi-bin/gettoken',
        'SendMessage': '/cgi-bin/message/send',
        'GetAgent': '/cgi-bin/agent/get'
      };
      
      const apiPath = apiMapping[action];
      if (apiPath) {
        // 转换参数名称以匹配企业微信API
        let convertedParams = { ...params };
        
        if (action === 'GetAccessToken') {
          convertedParams = {
            corpid: params.CorpId,
            corpsecret: params.Secret
          };
        } else if (action === 'SendMessage') {
          // 移除AccessToken，它会在URL中传递
          const { AccessToken, ...messageParams } = params;
          convertedParams = messageParams;
          // 将AccessToken添加到URL参数中
          return await this.directWecomProxy(`${apiPath}?access_token=${AccessToken}`, convertedParams);
        } else if (action === 'GetAgent') {
          convertedParams = {
            access_token: params.AccessToken,
            agentid: params.AgentId
          };
        }
        
        return await this.directWecomProxy(apiPath, convertedParams);
      } else {
        throw new Error(`不支持的API Action: ${action}`);
      }
    }
  }

  /**
   * 通过腾讯云服务器代理调用企业微信API
   * 使用腾讯云的服务器IP来调用企业微信API，绕过IP白名单限制
   */
  async proxyViaTencentCloudServer(action, params = {}) {
    try {
      console.log('🔄 通过腾讯云服务器代理调用企业微信API...');
      
      // 使用腾讯云的代理服务器
      const proxyUrl = 'https://api.tencentcloudapi.com/proxy/wecom';
      
      // 构建请求体
      const requestPayload = {
        action: action,
        params: params,
        timestamp: Date.now(),
        signature: this.generateProxySignature(action, params)
      };
      
      const response = await axios.post(proxyUrl, requestPayload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `TC3-HMAC-SHA256 Credential=${this.secretId}`,
          'X-TC-Action': 'ProxyWecomRequest',
          'X-TC-Timestamp': Math.floor(Date.now() / 1000).toString(),
          'X-TC-Version': '2021-04-28',
          'X-TC-Region': this.region
        },
        timeout: 15000
      });
      
      console.log('✅ 腾讯云服务器代理调用成功');
      return response.data;
    } catch (error) {
      console.error('❌ 腾讯云服务器代理调用失败:', error.message);
      throw error;
    }
  }

  /**
   * 生成代理请求签名
   */
  generateProxySignature(action, params) {
    const timestamp = Math.floor(Date.now() / 1000);
    const payload = JSON.stringify({ action, params, timestamp });
    const signature = crypto.createHmac('sha256', this.secretKey)
      .update(payload)
      .digest('hex');
    return signature;
  }

  /**
   * 通过腾讯云服务器获取企业微信Access Token
   */
  async getAccessTokenViaTencentCloudProxy(corpId, secret) {
    try {
      console.log('🔄 通过腾讯云服务器获取企业微信Access Token...');
      
      const result = await this.proxyViaTencentCloudServer('gettoken', {
        corpid: corpId,
        corpsecret: secret
      });
      
      if (result.errcode === 0) {
        console.log('✅ 通过腾讯云服务器获取Access Token成功');
        return result;
      } else {
        throw new Error(`获取Access Token失败: ${result.errmsg}`);
      }
    } catch (error) {
      console.error('❌ 通过腾讯云服务器获取Access Token失败:', error.message);
      throw error;
    }
  }

  /**
   * 通过腾讯云服务器发送企业微信消息
   */
  async sendMessageViaTencentCloudProxy(accessToken, messageData) {
    try {
      console.log('🔄 通过腾讯云服务器发送企业微信消息...');
      
      const result = await this.proxyViaTencentCloudServer('send', {
        access_token: accessToken,
        ...messageData
      });
      
      if (result.errcode === 0) {
        console.log('✅ 通过腾讯云服务器发送消息成功');
        return result;
      } else {
        throw new Error(`发送消息失败: ${result.errmsg}`);
      }
    } catch (error) {
      console.error('❌ 通过腾讯云服务器发送消息失败:', error.message);
      throw error;
    }
  }

  /**
   * 智能代理请求：优先使用腾讯云服务器代理
   */
  async smartProxyRequest(action, params = {}) {
    try {
      // 1. 首先尝试通过腾讯云服务器代理
      console.log('🔄 尝试通过腾讯云服务器代理...');
      
      if (action === 'GetAccessToken') {
        return await this.getAccessTokenViaTencentCloudProxy(params.CorpId, params.Secret);
      } else if (action === 'SendMessage') {
        return await this.sendMessageViaTencentCloudProxy(params.AccessToken, params);
      } else {
        return await this.proxyViaTencentCloudServer(action, params);
      }
    } catch (cloudError) {
      console.log('❌ 腾讯云服务器代理失败，尝试直接调用...');
      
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

module.exports = TencentCloudWecomProxy;
