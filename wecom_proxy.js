const express = require('express');
const axios = require('axios');
const cors = require('cors');

// 代理服务器配置
const proxyApp = express();
const PROXY_PORT = 50034;

// 中间件
proxyApp.use(cors({
  origin: ['http://localhost:30033', 'http://192.168.179.130:30033'],
  credentials: true
}));
proxyApp.use(express.json());

// 健康检查
proxyApp.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'WeChat Work Proxy',
    timestamp: new Date().toISOString()
  });
});

// 代理企业微信API请求
proxyApp.all('/wecom/*', async (req, res) => {
  try {
    const targetUrl = `https://qyapi.weixin.qq.com${req.path.replace('/wecom', '')}`;
    
    console.log(`🔄 代理请求: ${req.method} ${targetUrl}`);
    console.log(`📊 请求参数:`, req.method === 'GET' ? req.query : req.body);
    
    const config = {
      method: req.method,
      url: targetUrl,
      params: req.method === 'GET' ? req.query : undefined,
      data: req.method === 'POST' ? req.body : undefined,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'WeChat-Work-Proxy/1.0'
      },
      timeout: 15000
    };
    
    const response = await axios(config);
    
    console.log(`✅ 代理响应: ${response.status}`);
    console.log(`📊 响应数据:`, response.data);
    
    res.json(response.data);
    
  } catch (error) {
    console.error(`❌ 代理错误:`, error.response?.data || error.message);
    
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({
        errcode: -1,
        errmsg: `代理请求失败: ${error.message}`
      });
    }
  }
});

// 启动代理服务器
proxyApp.listen(PROXY_PORT, '0.0.0.0', () => {
  console.log(`🚀 企业微信代理服务器启动成功！`);
  console.log(`📍 本地地址: http://localhost:${PROXY_PORT}`);
  console.log(`🌐 网络地址: http://192.168.179.130:${PROXY_PORT}`);
  console.log(`📡 代理路径: /wecom/*`);
  console.log(`🔍 健康检查: http://localhost:${PROXY_PORT}/health`);
  console.log(`⏰ 启动时间: ${new Date().toLocaleString()}`);
});

module.exports = proxyApp;

