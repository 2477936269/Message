#!/usr/bin/env node

/**
 * Kafka 集成测试脚本
 * 用于快速测试 Kafka 生产者和消费者功能
 */

require('dotenv').config();
const kafkaProducer = require('./services/kafka/producer');
const networkTester = require('./services/kafka/network-test');
const logger = require('./utils/logger');

async function testKafkaIntegration() {
  console.log('🚀 开始 Kafka 集成测试...\n');

  try {
    // 1. 测试网络连接
    console.log('1. 测试网络连接...');
    const networkHealth = await networkTester.quickTest();
    console.log('网络连接状态:', networkHealth);
    
    if (!networkHealth.healthy) {
      console.log('❌ 网络连接测试失败');
      return;
    }
    console.log('✅ 网络连接正常\n');

    // 2. 测试生产者连接
    console.log('2. 测试 Kafka 生产者连接...');
    const producerHealth = await kafkaProducer.healthCheck();
    console.log('生产者健康状态:', producerHealth);
    
    if (producerHealth.status !== 'healthy') {
      console.log('❌ 生产者连接测试失败');
      return;
    }
    console.log('✅ 生产者连接正常\n');

    // 3. 测试消息发送
    console.log('3. 测试消息发送...');
    
    const testMessage = {
      corpId: process.env.WECOM_CORP_ID || 'test_corp_id',
      agentId: process.env.WECOM_AGENT_ID || 'test_agent_id',
      secret: process.env.WECOM_SECRET || 'test_secret',
      toUser: process.env.WECOM_TEST_USER || 'test_user',
      msgType: 'text',
      content: '这是一条来自 Kafka 集成测试的消息 - ' + new Date().toLocaleString()
    };

    const result = await kafkaProducer.sendWecomMessage(testMessage);
    console.log('消息发送结果:', result);
    console.log('✅ 消息发送成功\n');

    // 4. 测试自定义消息
    console.log('4. 测试自定义消息...');
    
    const customMessage = {
      type: 'custom',
      channel: 'test',
      data: {
        message: '自定义测试消息',
        timestamp: Date.now()
      }
    };

    const customResult = await kafkaProducer.sendMessage(
      'test-custom-topic',
      customMessage,
      'test-key',
      { testHeader: 'test-value' }
    );
    console.log('自定义消息发送结果:', customResult);
    console.log('✅ 自定义消息发送成功\n');

    // 5. 测试批量消息
    console.log('5. 测试批量消息...');
    
    const batchMessages = [
      {
        data: {
          type: 'wecom',
          corpId: 'test_corp_id',
          agentId: 'test_agent_id',
          secret: 'test_secret',
          toUser: 'user1',
          msgType: 'text',
          content: '批量消息 1'
        }
      },
      {
        data: {
          type: 'wecom',
          corpId: 'test_corp_id',
          agentId: 'test_agent_id',
          secret: 'test_secret',
          toUser: 'user2',
          msgType: 'text',
          content: '批量消息 2'
        }
      }
    ];

    const batchResult = await kafkaProducer.sendBatchMessages(batchMessages);
    console.log('批量消息发送结果:', batchResult);
    console.log('✅ 批量消息发送成功\n');

    // 6. 清理资源
    console.log('6. 清理资源...');
    await kafkaProducer.disconnect();
    console.log('✅ 资源清理完成\n');

    console.log('🎉 所有测试通过！Kafka 集成测试成功完成');

  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    console.error('错误详情:', error);
    
    // 尝试清理资源
    try {
      await kafkaProducer.disconnect();
    } catch (cleanupError) {
      console.error('清理资源时出错:', cleanupError.message);
    }
    
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testKafkaIntegration();
}

module.exports = { testKafkaIntegration };




