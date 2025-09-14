/**
 * CKafka 生产者服务
 * 负责将消息发布到 CKafka Topic
 */

const { Kafka } = require('kafkajs');
const { v4: uuidv4 } = require('uuid');
const { kafkaConfig } = require('./config');
const logger = require('../../utils/logger');

class KafkaProducer {
  constructor() {
    this.kafka = new Kafka(kafkaConfig.client);
    this.producer = this.kafka.producer(kafkaConfig.producer);
    this.isConnected = false;
  }

  /**
   * 连接到 Kafka
   */
  async connect() {
    try {
      if (!this.isConnected) {
        await this.producer.connect();
        this.isConnected = true;
        logger.info('Kafka 生产者连接成功');
      }
    } catch (error) {
      logger.error('Kafka 生产者连接失败:', error);
      throw error;
    }
  }

  /**
   * 断开 Kafka 连接
   */
  async disconnect() {
    try {
      if (this.isConnected) {
        await this.producer.disconnect();
        this.isConnected = false;
        logger.info('Kafka 生产者连接已断开');
      }
    } catch (error) {
      logger.error('Kafka 生产者断开连接失败:', error);
      throw error;
    }
  }

  /**
   * 发送消息到指定主题
   * @param {string} topic - 主题名称
   * @param {Object} message - 消息内容
   * @param {string} key - 消息键（可选）
   * @param {Object} headers - 消息头（可选）
   */
  async sendMessage(topic, message, key = null, headers = {}) {
    try {
      await this.connect();

      const messageId = uuidv4();
      const timestamp = Date.now();
      
      const kafkaMessage = {
        key: key || messageId,
        value: JSON.stringify({
          id: messageId,
          timestamp,
          data: message,
          metadata: {
            source: 'message-distribution-system',
            version: '1.0.0'
          }
        }),
        headers: {
          messageType: message.type || 'unknown',
          messageId,
          timestamp: timestamp.toString(),
          ...headers
        }
      };

      const result = await this.producer.send({
        topic,
        messages: [kafkaMessage]
      });

      logger.info(`消息已发送到主题 ${topic}:`, {
        messageId,
        partition: result[0].partition,
        offset: result[0].baseOffset
      });

      return {
        success: true,
        messageId,
        partition: result[0].partition,
        offset: result[0].baseOffset,
        topic
      };

    } catch (error) {
      logger.error(`发送消息到主题 ${topic} 失败:`, error);
      throw error;
    }
  }

  /**
   * 发送企业微信消息
   * @param {Object} wecomMessage - 企业微信消息对象
   */
  async sendWecomMessage(wecomMessage) {
    const message = {
      type: 'wecom',
      channel: 'wecom',
      ...wecomMessage
    };

    return await this.sendMessage(
      kafkaConfig.topics.messagePublish,
      message,
      `wecom-${wecomMessage.corpId}-${Date.now()}`,
      { channel: 'wecom' }
    );
  }

  /**
   * 发送短信消息
   * @param {Object} smsMessage - 短信消息对象
   */
  async sendSmsMessage(smsMessage) {
    const message = {
      type: 'sms',
      channel: 'sms',
      ...smsMessage
    };

    return await this.sendMessage(
      kafkaConfig.topics.messagePublish,
      message,
      `sms-${smsMessage.phoneNumber}-${Date.now()}`,
      { channel: 'sms' }
    );
  }

  /**
   * 发送邮件消息
   * @param {Object} emailMessage - 邮件消息对象
   */
  async sendEmailMessage(emailMessage) {
    const message = {
      type: 'email',
      channel: 'email',
      ...emailMessage
    };

    return await this.sendMessage(
      kafkaConfig.topics.messagePublish,
      message,
      `email-${emailMessage.to}-${Date.now()}`,
      { channel: 'email' }
    );
  }

  /**
   * 发送消息状态更新
   * @param {Object} statusMessage - 状态消息对象
   */
  async sendStatusMessage(statusMessage) {
    const message = {
      type: 'status',
      timestamp: Date.now(),
      ...statusMessage
    };

    return await this.sendMessage(
      kafkaConfig.topics.messageStatus,
      message,
      `status-${statusMessage.messageId}`,
      { messageType: 'status' }
    );
  }

  /**
   * 发送错误日志
   * @param {Object} errorMessage - 错误消息对象
   */
  async sendErrorMessage(errorMessage) {
    const message = {
      type: 'error',
      timestamp: Date.now(),
      ...errorMessage
    };

    return await this.sendMessage(
      kafkaConfig.topics.errorLog,
      message,
      `error-${Date.now()}`,
      { messageType: 'error' }
    );
  }

  /**
   * 批量发送消息
   * @param {Array} messages - 消息数组
   * @param {string} topic - 主题名称
   */
  async sendBatchMessages(messages, topic = kafkaConfig.topics.messagePublish) {
    try {
      await this.connect();

      const kafkaMessages = messages.map(msg => {
        const messageId = uuidv4();
        const timestamp = Date.now();
        
        return {
          key: msg.key || messageId,
          value: JSON.stringify({
            id: messageId,
            timestamp,
            data: msg.data,
            metadata: {
              source: 'message-distribution-system',
              version: '1.0.0'
            }
          }),
          headers: {
            messageType: msg.type || 'unknown',
            messageId,
            timestamp: timestamp.toString(),
            ...msg.headers
          }
        };
      });

      const result = await this.producer.send({
        topic,
        messages: kafkaMessages
      });

      logger.info(`批量发送 ${messages.length} 条消息到主题 ${topic} 成功`);

      return {
        success: true,
        count: messages.length,
        results: result
      };

    } catch (error) {
      logger.error(`批量发送消息到主题 ${topic} 失败:`, error);
      throw error;
    }
  }

  /**
   * 健康检查
   */
  async healthCheck() {
    try {
      await this.connect();
      return {
        status: 'healthy',
        connected: this.isConnected,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        connected: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

// 创建单例实例
const kafkaProducer = new KafkaProducer();

// 优雅关闭处理
process.on('SIGINT', async () => {
  logger.info('正在关闭 Kafka 生产者...');
  await kafkaProducer.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('正在关闭 Kafka 生产者...');
  await kafkaProducer.disconnect();
  process.exit(0);
});

module.exports = kafkaProducer;




