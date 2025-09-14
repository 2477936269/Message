/**
 * 腾讯云CKafka配置
 */

// CKafka配置
const ckafkaConfig = {
  // 腾讯云API密钥
  secretId: process.env.TENCENT_SECRET_ID || 'your_tencent_secret_id',
  secretKey: process.env.TENCENT_SECRET_KEY || 'your_tencent_secret_key',
  
  // CKafka实例配置
  instanceId: process.env.CKAFKA_INSTANCE_ID || 'your_ckafka_instance_id',
  region: process.env.CKAFKA_REGION || 'ap-beijing',
  
  // Topic配置
  wecomTopicName: process.env.CKAFKA_WECOM_TOPIC || 'wecom-messages',
  logTopicName: process.env.CKAFKA_LOG_TOPIC || 'system-logs',
  
  // 消息配置
  defaultPartition: 0,
  defaultReplicaNum: 2,
  
  // 重试配置
  maxRetries: 3,
  retryDelay: 1000, // 毫秒
};

// 消息类型定义
const messageTypes = {
  WECOM_MESSAGE: 'wecom_message',
  SYSTEM_LOG: 'system_log',
  ERROR_LOG: 'error_log',
  AUDIT_LOG: 'audit_log'
};

// Topic配置
const topicConfigs = {
  'wecom-messages': {
    partitionNum: 3,
    replicaNum: 2,
    retentionMs: 7 * 24 * 60 * 60 * 1000, // 7天
    description: '企业微信消息队列'
  },
  'system-logs': {
    partitionNum: 1,
    replicaNum: 2,
    retentionMs: 30 * 24 * 60 * 60 * 1000, // 30天
    description: '系统日志队列'
  },
  'error-logs': {
    partitionNum: 2,
    replicaNum: 2,
    retentionMs: 90 * 24 * 60 * 60 * 1000, // 90天
    description: '错误日志队列'
  }
};

module.exports = {
  ckafkaConfig,
  messageTypes,
  topicConfigs
};

