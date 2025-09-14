/**
 * CKafka 完整测试脚本
 * 测试消息发布系统 → CKafka Topic → 企业微信的完整链路
 */

const kafkaProducer = require('./producer');
const kafkaConsumer = require('./consumer');
const networkTester = require('./network-test');
const logger = require('../../utils/logger');

class KafkaTester {
  constructor() {
    this.testResults = [];
  }

  /**
   * 运行完整测试
   */
  async runFullTest() {
    logger.startup('开始 CKafka 完整链路测试');

    try {
      // 1. 网络连接测试
      await this.testNetworkConnectivity();

      // 2. Kafka 连接测试
      await this.testKafkaConnection();

      // 3. 消息格式测试
      await this.testMessageFormats();

      // 4. 企业微信消息测试
      await this.testWecomMessages();

      // 5. 批量消息测试
      await this.testBatchMessages();

      // 6. 错误处理测试
      await this.testErrorHandling();

      // 生成测试报告
      const report = this.generateTestReport();
      
      logger.startup('CKafka 完整链路测试完成', report);

      return report;

    } catch (error) {
      logger.error('测试过程中发生错误:', error);
      throw error;
    } finally {
      // 清理资源
      await this.cleanup();
    }
  }

  /**
   * 测试网络连接
   */
  async testNetworkConnectivity() {
    logger.network('=== 测试网络连接 ===');
    
    const result = await networkTester.testAllConnections();
    
    this.testResults.push({
      test: 'network_connectivity',
      status: result.report.overallStatus === 'PASS' ? 'PASS' : 'FAIL',
      details: result.report,
      timestamp: new Date().toISOString()
    });

    if (result.report.overallStatus !== 'PASS') {
      throw new Error('网络连接测试失败，请检查网络配置');
    }

    logger.network('✅ 网络连接测试通过');
  }

  /**
   * 测试 Kafka 连接
   */
  async testKafkaConnection() {
    logger.kafka('=== 测试 Kafka 连接 ===');

    try {
      // 测试生产者连接
      const producerHealth = await kafkaProducer.healthCheck();
      
      this.testResults.push({
        test: 'kafka_producer_connection',
        status: producerHealth.status === 'healthy' ? 'PASS' : 'FAIL',
        details: producerHealth,
        timestamp: new Date().toISOString()
      });

      if (producerHealth.status !== 'healthy') {
        throw new Error('Kafka 生产者连接失败');
      }

      logger.kafka('✅ Kafka 生产者连接测试通过');

    } catch (error) {
      logger.error('Kafka 连接测试失败:', error);
      throw error;
    }
  }

  /**
   * 测试消息格式
   */
  async testMessageFormats() {
    logger.kafka('=== 测试消息格式 ===');

    const testMessages = [
      {
        name: '企业微信文本消息',
        data: {
          corpId: 'test_corp_id',
          agentId: 'test_agent_id',
          secret: 'test_secret',
          toUser: 'test_user',
          msgType: 'text',
          content: '这是一条测试消息'
        }
      },
      {
        name: '企业微信卡片消息',
        data: {
          corpId: 'test_corp_id',
          agentId: 'test_agent_id',
          secret: 'test_secret',
          toUser: 'test_user',
          msgType: 'textcard',
          title: '测试标题',
          description: '测试描述',
          url: 'https://example.com',
          btnText: '查看详情'
        }
      },
      {
        name: '短信消息',
        data: {
          phoneNumber: '13800138000',
          templateId: 'SMS_123456',
          templateParams: { code: '123456' },
          signName: '测试签名'
        }
      },
      {
        name: '邮件消息',
        data: {
          to: 'test@example.com',
          subject: '测试邮件',
          content: '这是一封测试邮件'
        }
      }
    ];

    for (const testMessage of testMessages) {
      try {
        const result = await kafkaProducer.sendMessage(
          'test-message-format',
          testMessage.data
        );

        this.testResults.push({
          test: `message_format_${testMessage.name}`,
          status: 'PASS',
          details: result,
          timestamp: new Date().toISOString()
        });

        logger.kafka(`✅ ${testMessage.name} 格式测试通过`);

      } catch (error) {
        this.testResults.push({
          test: `message_format_${testMessage.name}`,
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        });

        logger.error(`${testMessage.name} 格式测试失败:`, error);
      }
    }
  }

  /**
   * 测试企业微信消息
   */
  async testWecomMessages() {
    logger.wecom('=== 测试企业微信消息 ===');

    const wecomMessages = [
      {
        name: '简单文本消息',
        data: {
          corpId: process.env.WECOM_CORP_ID || 'test_corp_id',
          agentId: process.env.WECOM_AGENT_ID || 'test_agent_id',
          secret: process.env.WECOM_SECRET || 'test_secret',
          toUser: process.env.WECOM_TEST_USER || 'test_user',
          msgType: 'text',
          content: '这是一条来自 CKafka 的测试消息 - ' + new Date().toLocaleString()
        }
      },
      {
        name: '文本卡片消息',
        data: {
          corpId: process.env.WECOM_CORP_ID || 'test_corp_id',
          agentId: process.env.WECOM_AGENT_ID || 'test_agent_id',
          secret: process.env.WECOM_SECRET || 'test_secret',
          toUser: process.env.WECOM_TEST_USER || 'test_user',
          msgType: 'textcard',
          title: 'CKafka 消息测试',
          description: '这是一条通过 CKafka 发送的文本卡片消息',
          url: 'https://github.com',
          btnText: '查看详情'
        }
      }
    ];

    for (const wecomMessage of wecomMessages) {
      try {
        const result = await kafkaProducer.sendWecomMessage(wecomMessage.data);

        this.testResults.push({
          test: `wecom_message_${wecomMessage.name}`,
          status: 'PASS',
          details: result,
          timestamp: new Date().toISOString()
        });

        logger.wecom(`✅ ${wecomMessage.name} 发送成功`);

        // 等待一段时间让消费者处理消息
        await this.sleep(2000);

      } catch (error) {
        this.testResults.push({
          test: `wecom_message_${wecomMessage.name}`,
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        });

        logger.error(`${wecomMessage.name} 发送失败:`, error);
      }
    }
  }

  /**
   * 测试批量消息
   */
  async testBatchMessages() {
    logger.kafka('=== 测试批量消息 ===');

    const batchMessages = [
      {
        data: {
          type: 'wecom',
          corpId: 'test_corp_id',
          agentId: 'test_agent_id',
          secret: 'test_secret',
          toUser: 'test_user1',
          msgType: 'text',
          content: '批量消息测试 1'
        }
      },
      {
        data: {
          type: 'wecom',
          corpId: 'test_corp_id',
          agentId: 'test_agent_id',
          secret: 'test_secret',
          toUser: 'test_user2',
          msgType: 'text',
          content: '批量消息测试 2'
        }
      },
      {
        data: {
          type: 'sms',
          phoneNumber: '13800138001',
          templateId: 'SMS_123456',
          templateParams: { code: '123456' },
          signName: '测试签名'
        }
      }
    ];

    try {
      const result = await kafkaProducer.sendBatchMessages(batchMessages);

      this.testResults.push({
        test: 'batch_messages',
        status: 'PASS',
        details: result,
        timestamp: new Date().toISOString()
      });

      logger.kafka('✅ 批量消息测试通过');

    } catch (error) {
      this.testResults.push({
        test: 'batch_messages',
        status: 'FAIL',
        error: error.message,
        timestamp: new Date().toISOString()
      });

      logger.error('批量消息测试失败:', error);
    }
  }

  /**
   * 测试错误处理
   */
  async testErrorHandling() {
    logger.kafka('=== 测试错误处理 ===');

    const errorTests = [
      {
        name: '无效消息格式',
        data: {
          type: 'invalid_type',
          invalidField: 'invalid_value'
        }
      },
      {
        name: '缺少必需字段',
        data: {
          type: 'wecom',
          // 缺少 corpId, agentId 等必需字段
          content: '测试消息'
        }
      }
    ];

    for (const errorTest of errorTests) {
      try {
        await kafkaProducer.sendMessage('test-error-handling', errorTest.data);
        
        this.testResults.push({
          test: `error_handling_${errorTest.name}`,
          status: 'FAIL', // 应该失败但没有失败
          details: '消息应该被拒绝但没有被拒绝',
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        this.testResults.push({
          test: `error_handling_${errorTest.name}`,
          status: 'PASS', // 正确捕获了错误
          details: error.message,
          timestamp: new Date().toISOString()
        });

        logger.kafka(`✅ ${errorTest.name} 错误处理正确`);
      }
    }
  }

  /**
   * 生成测试报告
   */
  generateTestReport() {
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.status === 'PASS').length;
    const failedTests = totalTests - passedTests;
    const successRate = (passedTests / totalTests * 100).toFixed(2);

    const report = {
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: failedTests,
        successRate: successRate + '%',
        timestamp: new Date().toISOString()
      },
      details: this.testResults,
      recommendations: this.generateRecommendations()
    };

    return report;
  }

  /**
   * 生成建议
   */
  generateRecommendations() {
    const recommendations = [];
    const failedTests = this.testResults.filter(r => r.status === 'FAIL');

    if (failedTests.length === 0) {
      recommendations.push('✅ 所有测试通过，系统运行正常');
      return recommendations;
    }

    for (const failedTest of failedTests) {
      switch (failedTest.test) {
        case 'network_connectivity':
          recommendations.push('❌ 网络连接测试失败，请检查网络配置和防火墙设置');
          break;
        case 'kafka_producer_connection':
          recommendations.push('❌ Kafka 生产者连接失败，请检查 CKafka 配置');
          break;
        default:
          if (failedTest.test.startsWith('wecom_message_')) {
            recommendations.push('❌ 企业微信消息发送失败，请检查企业微信配置和权限');
          } else if (failedTest.test.startsWith('message_format_')) {
            recommendations.push('❌ 消息格式验证失败，请检查消息格式定义');
          }
      }
    }

    return recommendations;
  }

  /**
   * 清理资源
   */
  async cleanup() {
    try {
      await kafkaProducer.disconnect();
      logger.info('测试资源清理完成');
    } catch (error) {
      logger.error('清理资源时发生错误:', error);
    }
  }

  /**
   * 睡眠函数
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// 如果直接运行此文件，执行测试
if (require.main === module) {
  (async () => {
    const tester = new KafkaTester();
    
    try {
      const report = await tester.runFullTest();
      
      console.log('\n=== CKafka 完整链路测试报告 ===');
      console.log(JSON.stringify(report, null, 2));
      
      if (report.summary.failed === 0) {
        console.log('\n✅ 所有测试通过！系统运行正常');
        process.exit(0);
      } else {
        console.log('\n❌ 部分测试失败，请查看详细报告');
        process.exit(1);
      }
    } catch (error) {
      console.error('测试执行失败:', error);
      process.exit(1);
    }
  })();
}

module.exports = KafkaTester;




