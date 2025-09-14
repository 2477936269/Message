/**
 * CKafka 配置文件
 * 包含连接配置、主题设置和消息格式定义
 */

require('dotenv').config();

const kafkaConfig = {
  // CKafka 连接配置
  client: {
    clientId: process.env.KAFKA_CLIENT_ID || 'message-distribution-system',
    brokers: process.env.KAFKA_BROKERS ? process.env.KAFKA_BROKERS.split(',') : ['localhost:9092'],
    ssl: process.env.KAFKA_SSL === 'true',
    sasl: process.env.KAFKA_SASL === 'true' ? {
      mechanism: process.env.KAFKA_SASL_MECHANISM || 'plain',
      username: process.env.KAFKA_USERNAME,
      password: process.env.KAFKA_PASSWORD
    } : undefined,
    retry: {
      initialRetryTime: 100,
      retries: 8
    }
  },

  // 主题配置
  topics: {
    // 消息发布主题
    messagePublish: process.env.KAFKA_TOPIC_MESSAGE_PUBLISH || 'message-publish',
    // 消息状态主题
    messageStatus: process.env.KAFKA_TOPIC_MESSAGE_STATUS || 'message-status',
    // 错误日志主题
    errorLog: process.env.KAFKA_TOPIC_ERROR_LOG || 'error-log'
  },

  // 消费者组配置
  consumerGroups: {
    wecomConsumer: process.env.KAFKA_CONSUMER_GROUP_WECOM || 'wecom-consumer-group',
    statusConsumer: process.env.KAFKA_CONSUMER_GROUP_STATUS || 'status-consumer-group'
  },

  // 生产者配置
  producer: {
    allowAutoTopicCreation: true,
    transactionTimeout: 30000,
    maxInFlightRequests: 5
  },

  // 消费者配置
  consumer: {
    groupId: process.env.KAFKA_CONSUMER_GROUP_ID || 'message-consumer-group',
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
    maxBytesPerPartition: 1048576, // 1MB
    retry: {
      initialRetryTime: 100,
      retries: 8
    }
  },

  // 消息格式定义
  messageFormats: {
    // 企业微信消息格式
    wecom: {
      type: 'wecom',
      fields: ['corpId', 'agentId', 'secret', 'toUser', 'toParty', 'toTag', 'msgType', 'content', 'mediaId', 'title', 'description', 'url', 'btnText']
    },
    // 短信消息格式
    sms: {
      type: 'sms',
      fields: ['phoneNumber', 'templateId', 'templateParams', 'signName']
    },
    // 邮件消息格式
    email: {
      type: 'email',
      fields: ['to', 'subject', 'content', 'attachments', 'cc', 'bcc']
    }
  }
};

// 验证配置
function validateConfig() {
  const requiredEnvVars = ['KAFKA_BROKERS'];
  const missing = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    console.warn(`警告: 缺少环境变量: ${missing.join(', ')}`);
    console.warn('将使用默认配置，请确保在生产环境中正确配置');
  }

  return kafkaConfig;
}

// 获取网络连接测试配置
function getNetworkTestConfig() {
  return {
    brokers: kafkaConfig.client.brokers,
    ssl: kafkaConfig.client.ssl,
    sasl: kafkaConfig.client.sasl
  };
}

module.exports = {
  kafkaConfig: validateConfig(),
  getNetworkTestConfig,
  validateConfig
};




