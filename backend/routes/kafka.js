/**
 * Kafka API 路由
 * 提供消息发送、状态查询等接口
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const kafkaProducer = require('../services/kafka/producer');
const kafkaConsumer = require('../services/kafka/consumer');
const networkTester = require('../services/kafka/network-test');
const logger = require('../utils/logger');

const router = express.Router();

// 验证中间件
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

/**
 * 健康检查
 * GET /api/kafka/health
 */
router.get('/health', async (req, res) => {
  try {
    const producerHealth = await kafkaProducer.healthCheck();
    const consumerHealth = await kafkaConsumer.healthCheck();
    const networkHealth = await networkTester.quickTest();

    const overallHealth = {
      producer: producerHealth.status === 'healthy',
      consumer: consumerHealth.status === 'healthy',
      network: networkHealth.healthy,
      timestamp: new Date().toISOString()
    };

    const isHealthy = overallHealth.producer && overallHealth.consumer && overallHealth.network;

    res.json({
      success: true,
      healthy: isHealthy,
      details: {
        producer: producerHealth,
        consumer: consumerHealth,
        network: networkHealth
      }
    });

  } catch (error) {
    logger.error('健康检查失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 网络连接测试
 * GET /api/kafka/network-test
 */
router.get('/network-test', async (req, res) => {
  try {
    const result = await networkTester.testAllConnections();
    
    res.json({
      success: true,
      ...result
    });

  } catch (error) {
    logger.error('网络连接测试失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 发送企业微信消息
 * POST /api/kafka/send/wecom
 */
router.post('/send/wecom', [
  body('corpId').notEmpty().withMessage('企业ID不能为空'),
  body('agentId').notEmpty().withMessage('应用ID不能为空'),
  body('secret').notEmpty().withMessage('应用密钥不能为空'),
  body('toUser').notEmpty().withMessage('接收用户不能为空'),
  body('msgType').isIn(['text', 'image', 'voice', 'video', 'file', 'textcard', 'news', 'mpnews']).withMessage('无效的消息类型'),
  body('content').optional().isString().withMessage('消息内容必须是字符串'),
  body('title').optional().isString().withMessage('标题必须是字符串'),
  body('description').optional().isString().withMessage('描述必须是字符串'),
  body('url').optional().isURL().withMessage('URL格式无效'),
  body('btnText').optional().isString().withMessage('按钮文本必须是字符串'),
  body('mediaId').optional().isString().withMessage('媒体ID必须是字符串'),
  body('toParty').optional().isString().withMessage('部门ID必须是字符串'),
  body('toTag').optional().isString().withMessage('标签ID必须是字符串')
], validateRequest, async (req, res) => {
  try {
    const messageData = req.body;
    
    logger.wecom('收到企业微信消息发送请求:', {
      corpId: messageData.corpId,
      toUser: messageData.toUser,
      msgType: messageData.msgType
    });

    const result = await kafkaProducer.sendWecomMessage(messageData);

    res.json({
      success: true,
      messageId: result.messageId,
      topic: result.topic,
      partition: result.partition,
      offset: result.offset,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('发送企业微信消息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 发送短信消息
 * POST /api/kafka/send/sms
 */
router.post('/send/sms', [
  body('phoneNumber').matches(/^1[3-9]\d{9}$/).withMessage('手机号格式无效'),
  body('templateId').notEmpty().withMessage('模板ID不能为空'),
  body('templateParams').optional().isObject().withMessage('模板参数必须是对象'),
  body('signName').notEmpty().withMessage('签名不能为空')
], validateRequest, async (req, res) => {
  try {
    const messageData = req.body;
    
    logger.info('收到短信消息发送请求:', {
      phoneNumber: messageData.phoneNumber,
      templateId: messageData.templateId
    });

    const result = await kafkaProducer.sendSmsMessage(messageData);

    res.json({
      success: true,
      messageId: result.messageId,
      topic: result.topic,
      partition: result.partition,
      offset: result.offset,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('发送短信消息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 发送邮件消息
 * POST /api/kafka/send/email
 */
router.post('/send/email', [
  body('to').isEmail().withMessage('收件人邮箱格式无效'),
  body('subject').notEmpty().withMessage('邮件主题不能为空'),
  body('content').notEmpty().withMessage('邮件内容不能为空'),
  body('cc').optional().isArray().withMessage('抄送必须是数组'),
  body('bcc').optional().isArray().withMessage('密送必须是数组'),
  body('attachments').optional().isArray().withMessage('附件必须是数组')
], validateRequest, async (req, res) => {
  try {
    const messageData = req.body;
    
    logger.info('收到邮件消息发送请求:', {
      to: messageData.to,
      subject: messageData.subject
    });

    const result = await kafkaProducer.sendEmailMessage(messageData);

    res.json({
      success: true,
      messageId: result.messageId,
      topic: result.topic,
      partition: result.partition,
      offset: result.offset,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('发送邮件消息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 发送自定义消息
 * POST /api/kafka/send/custom
 */
router.post('/send/custom', [
  body('topic').notEmpty().withMessage('主题不能为空'),
  body('message').notEmpty().withMessage('消息内容不能为空'),
  body('key').optional().isString().withMessage('消息键必须是字符串'),
  body('headers').optional().isObject().withMessage('消息头必须是对象')
], validateRequest, async (req, res) => {
  try {
    const { topic, message, key, headers } = req.body;
    
    logger.info('收到自定义消息发送请求:', {
      topic,
      messageType: message.type
    });

    const result = await kafkaProducer.sendMessage(topic, message, key, headers);

    res.json({
      success: true,
      messageId: result.messageId,
      topic: result.topic,
      partition: result.partition,
      offset: result.offset,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('发送自定义消息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 批量发送消息
 * POST /api/kafka/send/batch
 */
router.post('/send/batch', [
  body('messages').isArray({ min: 1, max: 100 }).withMessage('消息数组不能为空且不能超过100条'),
  body('topic').optional().isString().withMessage('主题必须是字符串')
], validateRequest, async (req, res) => {
  try {
    const { messages, topic } = req.body;
    
    logger.info('收到批量消息发送请求:', {
      count: messages.length,
      topic: topic || 'default'
    });

    const result = await kafkaProducer.sendBatchMessages(messages, topic);

    res.json({
      success: true,
      count: result.count,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('批量发送消息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 启动消费者
 * POST /api/kafka/consumer/start
 */
router.post('/consumer/start', async (req, res) => {
  try {
    await kafkaConsumer.start();
    
    res.json({
      success: true,
      message: '消费者启动成功',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('启动消费者失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 停止消费者
 * POST /api/kafka/consumer/stop
 */
router.post('/consumer/stop', async (req, res) => {
  try {
    await kafkaConsumer.stop();
    
    res.json({
      success: true,
      message: '消费者停止成功',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('停止消费者失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 获取消费者状态
 * GET /api/kafka/consumer/status
 */
router.get('/consumer/status', async (req, res) => {
  try {
    const health = await kafkaConsumer.healthCheck();
    
    res.json({
      success: true,
      running: health.running,
      status: health.status,
      timestamp: health.timestamp
    });

  } catch (error) {
    logger.error('获取消费者状态失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 获取消息格式定义
 * GET /api/kafka/message-formats
 */
router.get('/message-formats', (req, res) => {
  try {
    const { kafkaConfig } = require('../services/kafka/config');
    
    res.json({
      success: true,
      formats: kafkaConfig.messageFormats,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('获取消息格式定义失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;




