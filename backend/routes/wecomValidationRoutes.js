const express = require('express');
const axios = require('axios');
const router = express.Router();
const ThirdPartyWecomService = require('../services/thirdPartyWecomService');
const TencentCloudWecomProxy = require('../services/tencentCloudWecomProxy');
const thirdPartyConfig = require('../config/thirdPartyConfig');
const cacheService = require('../services/cacheService');

// 初始化第三方服务
const thirdPartyService = new ThirdPartyWecomService(thirdPartyConfig.default);

// 初始化腾讯云代理服务
const tencentProxy = new TencentCloudWecomProxy({
  secretId: process.env.TENCENT_SECRET_ID,
  secretKey: process.env.TENCENT_SECRET_KEY,
  region: 'ap-beijing'
});

/**
 * 验证企业微信Access Token（支持第三方服务和缓存）
 */
router.post('/validate-token', async (req, res) => {
  try {
    const { corpId, secret, useThirdParty = false, useTencentProxy = false } = req.body;

    if (!corpId || !secret) {
      return res.status(400).json({
        success: false,
        message: '企业ID和密钥不能为空'
      });
    }

    // 1. 尝试从缓存获取Token
    let cachedToken = cacheService.getToken(corpId, secret);
    if (cachedToken && cachedToken.access_token) {
      console.log('🎯 使用缓存的Token');
      return res.json({
        success: true,
        accessToken: cachedToken.access_token,
        expiresIn: Math.max(0, Math.floor((cachedToken.expiresAt - Date.now()) / 1000)),
        method: '缓存',
        cached: true,
        message: 'Access Token从缓存获取成功'
      });
    }

    let data;
    let method = '';

          if (useTencentProxy) {
        // 使用腾讯云代理服务（混合模式）
        console.log('🔄 使用腾讯云代理服务获取Token...');
        method = '腾讯云代理服务';
        try {
          const result = await tencentProxy.enhancedHybridRequest('GetAccessToken', {
            CorpId: corpId,
            Secret: secret
          });
          data = result.Response || result;
        } catch (error) {
          console.error('腾讯云代理服务失败:', error);
          return res.status(500).json({
            success: false,
            message: `腾讯云代理服务失败: ${error.message}`
          });
        }
    } else if (useThirdParty) {
      // 使用第三方服务
      console.log('🔄 使用第三方服务获取Token...');
      method = '第三方服务';
      data = await thirdPartyService.getAccessToken(corpId, secret);
    } else {
      // 使用原生企业微信API
      console.log('🔄 使用原生企业微信API获取Token...');
      method = '原生API';
      const response = await axios.get('https://qyapi.weixin.qq.com/cgi-bin/gettoken', {
        params: {
          corpid: corpId,
          corpsecret: secret
        },
        timeout: 10000
      });
      data = response.data;
    }

    if (data.errcode === 0) {
      // 2. 缓存Token
      const tokenData = {
        access_token: data.access_token,
        expires_in: data.expires_in
      };
      cacheService.setToken(corpId, secret, tokenData);
      console.log('📦 Token已缓存');

      res.json({
        success: true,
        accessToken: data.access_token,
        expiresIn: data.expires_in,
        method: method,
        cached: false,
        message: `Access Token获取成功 (${method})`
      });
    } else {
      res.json({
        success: false,
        method: method,
        message: `获取Access Token失败: ${data.errmsg} (错误码: ${data.errcode})`
      });
    }

  } catch (error) {
    console.error('企业微信Token验证失败:', error);
    res.status(500).json({
      success: false,
      message: `服务器内部错误: ${error.message}`
    });
  }
});

/**
 * 发送企业微信消息（支持腾讯云代理）
 */
router.post('/send-message', async (req, res) => {
  try {
    const { accessToken, messageData, useTencentProxy = false } = req.body;

    if (!accessToken || !messageData) {
      return res.status(400).json({
        success: false,
        message: 'Access Token和消息数据不能为空'
      });
    }

    let data;
    let method = '';

    if (useTencentProxy) {
      // 使用腾讯云代理服务发送消息（混合模式）
      console.log('🔄 使用腾讯云代理服务发送消息...');
      method = '腾讯云代理服务';
              try {
          const result = await tencentProxy.enhancedHybridRequest('SendMessage', {
            AccessToken: accessToken,
            ...messageData
          });
          data = result.Response || result;
        } catch (error) {
        console.error('腾讯云代理服务失败:', error);
        return res.status(500).json({
          success: false,
          message: `腾讯云代理服务失败: ${error.message}`
        });
      }
    } else {
      // 使用原生企业微信API
      console.log('🔄 使用原生企业微信API发送消息...');
      method = '原生API';
      const response = await axios.post(`https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${accessToken}`, messageData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
      data = response.data;
    }

    if (data.errcode === 0) {
      res.json({
        success: true,
        msgId: data.msgid,
        method: method,
        message: `消息发送成功 (${method})`
      });
    } else {
      res.json({
        success: false,
        method: method,
        message: `消息发送失败: ${data.errmsg} (错误码: ${data.errcode})`
      });
    }

  } catch (error) {
    console.error('企业微信消息发送失败:', error);
    res.status(500).json({
      success: false,
      message: `服务器内部错误: ${error.message}`
    });
  }
});

/**
 * 获取应用信息（支持腾讯云代理）
 */
router.post('/get-app-info', async (req, res) => {
  try {
    const { accessToken, agentId, useTencentProxy = false } = req.body;

    if (!accessToken || !agentId) {
      return res.status(400).json({
        success: false,
        message: 'Access Token和应用ID不能为空'
      });
    }

    let data;
    let method = '';

    if (useTencentProxy) {
      // 使用腾讯云代理服务
      console.log('🔄 使用腾讯云代理服务获取应用信息...');
      method = '腾讯云代理服务';
      try {
        const result = await tencentProxy.enhancedHybridRequest('GetAgent', {
          AccessToken: accessToken,
          AgentId: agentId
        });
        data = result.Response;
      } catch (error) {
        console.error('腾讯云代理服务失败:', error);
        return res.status(500).json({
          success: false,
          message: `腾讯云代理服务失败: ${error.message}`
        });
      }
    } else {
      // 使用原生企业微信API
      console.log('🔄 使用原生企业微信API获取应用信息...');
      method = '原生API';
      const response = await axios.get('https://qyapi.weixin.qq.com/cgi-bin/agent/get', {
        params: {
          access_token: accessToken,
          agentid: agentId
        },
        timeout: 10000
      });
      data = response.data;
    }

    if (data.errcode === 0) {
      res.json({
        success: true,
        appInfo: {
          agentId: data.agentid,
          name: data.name,
          description: data.description,
          squareLogoUrl: data.square_logo_url,
          roundLogoUrl: data.round_logo_url,
          allowUserInfos: data.allow_userinfos,
          allowPartys: data.allow_partys,
          allowTags: data.allow_tags,
          close: data.close,
          redirectDomain: data.redirect_domain,
          reportLocationFlag: data.report_location_flag,
          isReportEnter: data.isreportenter,
          homeUrl: data.home_url
        },
        method: method,
        message: `应用信息获取成功 (${method})`
      });
    } else {
      res.json({
        success: false,
        method: method,
        message: `获取应用信息失败: ${data.errmsg} (错误码: ${data.errcode})`
      });
    }

  } catch (error) {
    console.error('获取应用信息失败:', error);
    res.status(500).json({
      success: false,
      message: `服务器内部错误: ${error.message}`
    });
  }
});

/**
 * 测试腾讯云代理连接
 */
router.get('/test-tencent-proxy', async (req, res) => {
  try {
    console.log('🔄 测试腾讯云代理连接...');
    const result = await tencentProxy.testProxyConnection();
    
    if (result.success) {
      res.json({
        success: true,
        message: result.message,
        data: result.data
      });
    } else {
      res.json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('腾讯云代理连接测试失败:', error);
    res.status(500).json({
      success: false,
      message: `测试失败: ${error.message}`
    });
  }
});

module.exports = router;
