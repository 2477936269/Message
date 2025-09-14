const express = require('express');
const router = express.Router();
const CKafkaService = require('../services/ckafkaService');
const { ckafkaConfig, topicConfigs } = require('../config/ckafkaConfig');

// 初始化CKafka服务
const ckafkaService = new CKafkaService(ckafkaConfig);

/**
 * 获取Topic列表
 */
router.get('/topics', async (req, res) => {
  try {
    console.log('📋 获取Topic列表');
    const result = await ckafkaService.getTopicList();
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('获取Topic列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取Topic列表失败',
      error: error.message
    });
  }
});

/**
 * 创建Topic
 */
router.post('/topics', async (req, res) => {
  try {
    const { topicName, partitionNum, replicaNum } = req.body;
    
    if (!topicName) {
      return res.status(400).json({
        success: false,
        message: 'Topic名称不能为空'
      });
    }

    console.log(`📝 创建Topic: ${topicName}`);
    const result = await ckafkaService.createTopic(
      topicName, 
      partitionNum || 1, 
      replicaNum || 2
    );
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('创建Topic失败:', error);
    res.status(500).json({
      success: false,
      message: '创建Topic失败',
      error: error.message
    });
  }
});

/**
 * 删除Topic
 */
router.delete('/topics/:topicName', async (req, res) => {
  try {
    const { topicName } = req.params;
    
    console.log(`🗑️ 删除Topic: ${topicName}`);
    const result = await ckafkaService.deleteTopic(topicName);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('删除Topic失败:', error);
    res.status(500).json({
      success: false,
      message: '删除Topic失败',
      error: error.message
    });
  }
});

/**
 * 获取Topic详情
 */
router.get('/topics/:topicName', async (req, res) => {
  try {
    const { topicName } = req.params;
    
    console.log(`📊 获取Topic详情: ${topicName}`);
    const result = await ckafkaService.getTopicDetail(topicName);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('获取Topic详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取Topic详情失败',
      error: error.message
    });
  }
});

/**
 * 发送消息到Topic
 */
router.post('/topics/:topicName/messages', async (req, res) => {
  try {
    const { topicName } = req.params;
    const { message, partition } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        message: '消息内容不能为空'
      });
    }

    console.log(`📤 发送消息到Topic: ${topicName}`);
    const result = await ckafkaService.sendMessage(
      topicName, 
      message, 
      partition || 0
    );
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('发送消息失败:', error);
    res.status(500).json({
      success: false,
      message: '发送消息失败',
      error: error.message
    });
  }
});

/**
 * 发送企业微信消息到CKafka
 */
router.post('/wecom-messages', async (req, res) => {
  try {
    const wecomMessage = req.body;
    
    if (!wecomMessage) {
      return res.status(400).json({
        success: false,
        message: '企业微信消息不能为空'
      });
    }

    console.log('📤 发送企业微信消息到CKafka');
    const result = await ckafkaService.sendWecomMessageToKafka(wecomMessage);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('发送企业微信消息失败:', error);
    res.status(500).json({
      success: false,
      message: '发送企业微信消息失败',
      error: error.message
    });
  }
});

/**
 * 发送系统日志到CKafka
 */
router.post('/system-logs', async (req, res) => {
  try {
    const logData = req.body;
    
    if (!logData) {
      return res.status(400).json({
        success: false,
        message: '日志数据不能为空'
      });
    }

    console.log('📤 发送系统日志到CKafka');
    const result = await ckafkaService.sendSystemLogToKafka(logData);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('发送系统日志失败:', error);
    res.status(500).json({
      success: false,
      message: '发送系统日志失败',
      error: error.message
    });
  }
});

/**
 * 初始化默认Topics
 */
router.post('/init-topics', async (req, res) => {
  try {
    console.log('🚀 初始化默认Topics');
    const results = [];
    
    for (const [topicName, config] of Object.entries(topicConfigs)) {
      console.log(`📝 创建Topic: ${topicName}`);
      const result = await ckafkaService.createTopic(
        topicName,
        config.partitionNum,
        config.replicaNum
      );
      
      results.push({
        topicName,
        success: result.success,
        message: result.message,
        error: result.error
      });
    }
    
    const successCount = results.filter(r => r.success).length;
    const totalCount = results.length;
    
    res.json({
      success: true,
      data: results,
      message: `成功创建 ${successCount}/${totalCount} 个Topic`
    });
    
  } catch (error) {
    console.error('初始化Topics失败:', error);
    res.status(500).json({
      success: false,
      message: '初始化Topics失败',
      error: error.message
    });
  }
});

module.exports = router;

