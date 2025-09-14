const express = require('express');
const router = express.Router();

// 导入Prisma API路由
const channelRoutes = require('./channelRoutes');
const templateRoutes = require('./templateRoutes');
const messageRoutes = require('./messageRoutes');
const ruleRoutes = require('./ruleRoutes');

// 注册路由
router.use('/channels', channelRoutes);
router.use('/templates', templateRoutes);
router.use('/messages', messageRoutes);
router.use('/rules', ruleRoutes);

// 健康检查
router.get('/health', async (req, res) => {
  try {
    const prismaService = require('../../src/services/prismaService');
    const healthCheck = await prismaService.healthCheck();
    
    res.json({
      code: 200,
      message: 'Prisma API服务正常',
      data: {
        status: healthCheck.status,
        database: healthCheck.database,
        responseTime: healthCheck.responseTime,
        timestamp: healthCheck.timestamp
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: 'Prisma API服务异常',
      error: error.message
    });
  }
});

// 智能缓存管理
router.get('/cache/stats', (req, res) => {
  try {
    const smartCacheService = require('../../src/services/smartCacheService');
    const stats = smartCacheService.getStats();
    
    res.json({
      code: 200,
      message: '获取缓存统计成功',
      data: stats
    });
  } catch (error) {
    console.error('获取缓存统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取缓存统计失败',
      error: error.message
    });
  }
});

// 清空缓存
router.post('/cache/clear', (req, res) => {
  try {
    const smartCacheService = require('../../src/services/smartCacheService');
    smartCacheService.clear();
    
    res.json({
      code: 200,
      message: '清空缓存成功',
      data: null
    });
  } catch (error) {
    console.error('清空缓存失败:', error);
    res.status(500).json({
      code: 500,
      message: '清空缓存失败',
      error: error.message
    });
  }
});

// 缓存预热
router.post('/cache/warmup', async (req, res) => {
  try {
    const smartCacheService = require('../../src/services/smartCacheService');
    const ChannelDao = require('../../src/services/channelDao');
    
    // 创建ChannelDao实例并执行通道缓存预热
    const channelDao = new ChannelDao();
    
    // 检查方法是否存在
    if (typeof channelDao.warmupCache !== 'function') {
      throw new Error('warmupCache方法不存在');
    }
    
    await channelDao.warmupCache();
    
    res.json({
      code: 200,
      message: '缓存预热成功',
      data: null
    });
  } catch (error) {
    console.error('缓存预热失败:', error);
    res.status(500).json({
      code: 500,
      message: '缓存预热失败',
      error: error.message
    });
  }
});

// 缓存健康检查
router.get('/cache/health', (req, res) => {
  try {
    const smartCacheService = require('../../src/services/smartCacheService');
    const health = smartCacheService.healthCheck();
    
    res.json({
      code: 200,
      message: '缓存健康检查完成',
      data: health
    });
  } catch (error) {
    console.error('缓存健康检查失败:', error);
    res.status(500).json({
      code: 500,
      message: '缓存健康检查失败',
      error: error.message
    });
  }
});

// 重置缓存统计
router.post('/cache/reset-stats', (req, res) => {
  try {
    const smartCacheService = require('../../src/services/smartCacheService');
    smartCacheService.resetStats();
    
    res.json({
      code: 200,
      message: '缓存统计重置成功',
      data: null
    });
  } catch (error) {
    console.error('重置缓存统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '重置缓存统计失败',
      error: error.message
    });
  }
});

// API版本信息
router.get('/version', (req, res) => {
  res.json({
    code: 200,
    message: 'Prisma API版本信息',
    data: {
      version: '1.0.0',
      name: 'Message Distribution System Prisma API',
      description: '基于Prisma ORM的消息分发系统API',
      features: [
        '通道管理',
        '模板管理', 
        '消息管理',
        '规则管理',
        '发送日志',
        '统计查询',
        '智能缓存管理'
      ],
      endpoints: {
        channels: '/api/prisma/channels',
        templates: '/api/prisma/templates',
        messages: '/api/prisma/messages',
        rules: '/api/prisma/rules',
        cache: {
          stats: '/api/prisma/cache/stats',
          clear: '/api/prisma/cache/clear',
          warmup: '/api/prisma/cache/warmup',
          health: '/api/prisma/cache/health',
          resetStats: '/api/prisma/cache/reset-stats'
        }
      }
    }
  });
});

module.exports = router;
