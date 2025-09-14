#!/usr/bin/env node

/**
 * 启动 Kafka 消费者脚本
 * 用于独立运行 Kafka 消费者服务
 */

require('dotenv').config();
const kafkaConsumer = require('../services/kafka/consumer');
const networkTester = require('../services/kafka/network-test');
const logger = require('../utils/logger');

async function startConsumer() {
  try {
    logger.startup('正在启动 Kafka 消费者服务...');

    // 检查网络连接
    logger.info('检查网络连接...');
    const networkHealth = await networkTester.quickTest();
    
    if (!networkHealth.healthy) {
      logger.error('网络连接检查失败:', networkHealth);
      process.exit(1);
    }

    logger.info('网络连接正常');

    // 启动消费者
    logger.info('启动 Kafka 消费者...');
    await kafkaConsumer.start();

    logger.startup('Kafka 消费者服务启动成功');

    // 保持进程运行
    process.on('SIGINT', async () => {
      logger.shutdown('收到 SIGINT 信号，正在关闭消费者...');
      await kafkaConsumer.stop();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.shutdown('收到 SIGTERM 信号，正在关闭消费者...');
      await kafkaConsumer.stop();
      process.exit(0);
    });

    // 定期健康检查
    setInterval(async () => {
      try {
        const health = await kafkaConsumer.healthCheck();
        if (health.status !== 'healthy') {
          logger.warn('消费者健康检查失败:', health);
        }
      } catch (error) {
        logger.error('健康检查出错:', error);
      }
    }, 30000); // 每30秒检查一次

  } catch (error) {
    logger.error('启动消费者服务失败:', error);
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  startConsumer();
}

module.exports = { startConsumer };




