/**
 * CKafka 消费者服务
 * 负责从 CKafka Topic 消费消息并调用企业微信 API
 */

const { Kafka } = require('kafkajs');
const axios = require('axios');
const { kafkaConfig } = require('./config');
const logger = require('../../utils/logger');

class KafkaConsumer {
  constructor() {
    this.kafka = new Kafka(kafkaConfig.client);
    this.consumer = this.kafka.consumer({
      groupId: kafkaConfig.consumer.groupId,
      sessionTimeout: kafkaConfig.consumer.sessionTimeout,
      heartbeatInterval: kafkaConfig.consumer.heartbeatInterval,
      maxBytesPerPartition: kafkaConfig.consumer.maxBytesPerPartition,
      retry: kafkaConfig.consumer.retry
    });
    this.isRunning = false;
    this.messageHandlers = new Map();
    this.setupMessageHandlers();
  }

  /**
   * 设置消息处理器
   */
  setupMessageHandlers() {
    // 企业微信消息处理器
    this.messageHandlers.set('wecom', this.handleWecomMessage.bind(this));
    
    // 短信消息处理器
    this.messageHandlers.set('sms', this.handleSmsMessage.bind(this));
    
    // 邮件消息处理器
    this.messageHandlers.set('email', this.handleEmailMessage.bind(this));
    
    // 状态消息处理器
    this.messageHandlers.set('status', this.handleStatusMessage.bind(this));
    
    // 错误消息处理器
    this.messageHandlers.set('error', this.handleErrorMessage.bind(this));
  }

  /**
   * 连接到 Kafka 并开始消费
   */
  async start() {
    try {
      await this.consumer.connect();
      await this.consumer.subscribe({
        topic: kafkaConfig.topics.messagePublish,
        fromBeginning: false
      });

      await this.consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          await this.processMessage(topic, partition, message);
        },
        eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) => {
          for (const message of batch.messages) {
            if (!isRunning() || isStale()) break;
            
            await this.processMessage(batch.topic, batch.partition, message);
            await resolveOffset(message.offset);
            await heartbeat();
          }
        }
      });

      this.isRunning = true;
      logger.info('Kafka 消费者启动成功');

    } catch (error) {
      logger.error('Kafka 消费者启动失败:', error);
      throw error;
    }
  }

  /**
   * 停止消费者
   */
  async stop() {
    try {
      if (this.isRunning) {
        await this.consumer.disconnect();
        this.isRunning = false;
        logger.info('Kafka 消费者已停止');
      }
    } catch (error) {
      logger.error('Kafka 消费者停止失败:', error);
      throw error;
    }
  }

  /**
   * 处理消息
   */
  async processMessage(topic, partition, message) {
    try {
      const messageValue = JSON.parse(message.value.toString());
      const messageData = messageValue.data;
      const messageType = messageData.type || message.headers?.messageType;

      logger.info(`收到消息: ${messageType}`, {
        topic,
        partition,
        offset: message.offset,
        messageId: messageValue.id
      });

      // 获取对应的消息处理器
      const handler = this.messageHandlers.get(messageType);
      if (handler) {
        await handler(messageData, messageValue, message);
      } else {
        logger.warn(`未知的消息类型: ${messageType}`);
      }

    } catch (error) {
      logger.error('处理消息失败:', error, {
        topic,
        partition,
        offset: message.offset,
        message: message.value.toString()
      });
    }
  }

  /**
   * 处理企业微信消息
   */
  async handleWecomMessage(messageData, messageValue, kafkaMessage) {
    try {
      logger.info('开始处理企业微信消息:', {
        messageId: messageValue.id,
        corpId: messageData.corpId,
        toUser: messageData.toUser
      });

      // 验证消息格式
      const requiredFields = ['corpId', 'agentId', 'secret', 'toUser', 'msgType', 'content'];
      const missingFields = requiredFields.filter(field => !messageData[field]);
      
      if (missingFields.length > 0) {
        throw new Error(`缺少必需字段: ${missingFields.join(', ')}`);
      }

      // 获取企业微信访问令牌
      const accessToken = await this.getWecomAccessToken(messageData.corpId, messageData.secret);

      // 构建企业微信消息
      const wecomMessage = this.buildWecomMessage(messageData);

      // 发送企业微信消息
      const result = await this.sendWecomMessage(accessToken, wecomMessage);

      logger.info('企业微信消息发送成功:', {
        messageId: messageValue.id,
        wecomMsgId: result.msgid,
        errcode: result.errcode
      });

      // 发送状态更新
      await this.sendStatusUpdate(messageValue.id, 'success', {
        wecomMsgId: result.msgid,
        errcode: result.errcode
      });

    } catch (error) {
      logger.error('处理企业微信消息失败:', error, {
        messageId: messageValue.id,
        messageData
      });

      // 发送错误状态
      await this.sendStatusUpdate(messageValue.id, 'failed', {
        error: error.message
      });

      // 发送错误日志
      await this.sendErrorLog(messageValue.id, 'wecom', error.message);
    }
  }

  /**
   * 获取企业微信访问令牌
   */
  async getWecomAccessToken(corpId, secret) {
    try {
      const url = `https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${corpId}&corpsecret=${secret}`;
      const response = await axios.get(url, { timeout: 10000 });

      if (response.data.errcode === 0) {
        return response.data.access_token;
      } else {
        throw new Error(`获取访问令牌失败: ${response.data.errmsg}`);
      }
    } catch (error) {
      logger.error('获取企业微信访问令牌失败:', error);
      throw error;
    }
  }

  /**
   * 构建企业微信消息
   */
  buildWecomMessage(messageData) {
    const baseMessage = {
      touser: messageData.toUser,
      toparty: messageData.toParty,
      totag: messageData.toTag,
      msgtype: messageData.msgType,
      agentid: messageData.agentId
    };

    switch (messageData.msgType) {
      case 'text':
        return {
          ...baseMessage,
          text: {
            content: messageData.content
          }
        };

      case 'image':
        return {
          ...baseMessage,
          image: {
            media_id: messageData.mediaId
          }
        };

      case 'voice':
        return {
          ...baseMessage,
          voice: {
            media_id: messageData.mediaId
          }
        };

      case 'video':
        return {
          ...baseMessage,
          video: {
            media_id: messageData.mediaId,
            title: messageData.title,
            description: messageData.description
          }
        };

      case 'file':
        return {
          ...baseMessage,
          file: {
            media_id: messageData.mediaId
          }
        };

      case 'textcard':
        return {
          ...baseMessage,
          textcard: {
            title: messageData.title,
            description: messageData.description,
            url: messageData.url,
            btntxt: messageData.btnText
          }
        };

      case 'news':
        return {
          ...baseMessage,
          news: {
            articles: messageData.articles || []
          }
        };

      case 'mpnews':
        return {
          ...baseMessage,
          mpnews: {
            articles: messageData.articles || []
          }
        };

      default:
        throw new Error(`不支持的消息类型: ${messageData.msgType}`);
    }
  }

  /**
   * 发送企业微信消息
   */
  async sendWecomMessage(accessToken, message) {
    try {
      const url = `https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${accessToken}`;
      const response = await axios.post(url, message, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.data.errcode === 0) {
        return response.data;
      } else {
        throw new Error(`发送企业微信消息失败: ${response.data.errmsg}`);
      }
    } catch (error) {
      logger.error('发送企业微信消息失败:', error);
      throw error;
    }
  }

  /**
   * 处理短信消息
   */
  async handleSmsMessage(messageData, messageValue, kafkaMessage) {
    try {
      logger.info('开始处理短信消息:', {
        messageId: messageValue.id,
        phoneNumber: messageData.phoneNumber
      });

      // TODO: 实现短信发送逻辑
      logger.info('短信消息处理完成（待实现）');

      await this.sendStatusUpdate(messageValue.id, 'success', {
        channel: 'sms'
      });

    } catch (error) {
      logger.error('处理短信消息失败:', error);
      await this.sendStatusUpdate(messageValue.id, 'failed', {
        error: error.message
      });
    }
  }

  /**
   * 处理邮件消息
   */
  async handleEmailMessage(messageData, messageValue, kafkaMessage) {
    try {
      logger.info('开始处理邮件消息:', {
        messageId: messageValue.id,
        to: messageData.to
      });

      // TODO: 实现邮件发送逻辑
      logger.info('邮件消息处理完成（待实现）');

      await this.sendStatusUpdate(messageValue.id, 'success', {
        channel: 'email'
      });

    } catch (error) {
      logger.error('处理邮件消息失败:', error);
      await this.sendStatusUpdate(messageValue.id, 'failed', {
        error: error.message
      });
    }
  }

  /**
   * 处理状态消息
   */
  async handleStatusMessage(messageData, messageValue, kafkaMessage) {
    try {
      logger.info('处理状态消息:', {
        messageId: messageData.messageId,
        status: messageData.status
      });

      // TODO: 实现状态更新逻辑
      logger.info('状态消息处理完成（待实现）');

    } catch (error) {
      logger.error('处理状态消息失败:', error);
    }
  }

  /**
   * 处理错误消息
   */
  async handleErrorMessage(messageData, messageValue, kafkaMessage) {
    try {
      logger.error('处理错误消息:', {
        messageId: messageData.messageId,
        error: messageData.error,
        channel: messageData.channel
      });

      // TODO: 实现错误处理逻辑
      logger.info('错误消息处理完成（待实现）');

    } catch (error) {
      logger.error('处理错误消息失败:', error);
    }
  }

  /**
   * 发送状态更新
   */
  async sendStatusUpdate(messageId, status, details = {}) {
    try {
      // TODO: 实现状态更新逻辑
      logger.info('状态更新:', {
        messageId,
        status,
        details
      });
    } catch (error) {
      logger.error('发送状态更新失败:', error);
    }
  }

  /**
   * 发送错误日志
   */
  async sendErrorLog(messageId, channel, error) {
    try {
      // TODO: 实现错误日志记录逻辑
      logger.error('错误日志:', {
        messageId,
        channel,
        error
      });
    } catch (error) {
      logger.error('发送错误日志失败:', error);
    }
  }

  /**
   * 健康检查
   */
  async healthCheck() {
    try {
      return {
        status: 'healthy',
        running: this.isRunning,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        running: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

// 创建单例实例
const kafkaConsumer = new KafkaConsumer();

// 优雅关闭处理
process.on('SIGINT', async () => {
  logger.info('正在关闭 Kafka 消费者...');
  await kafkaConsumer.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('正在关闭 Kafka 消费者...');
  await kafkaConsumer.stop();
  process.exit(0);
});

module.exports = kafkaConsumer;




