/**
 * 网络连接测试工具
 * 用于测试与 CKafka 集群的网络连通性
 */

const net = require('net');
const { getNetworkTestConfig } = require('./config');
const logger = require('../../utils/logger');

class NetworkTester {
  constructor() {
    this.config = getNetworkTestConfig();
  }

  /**
   * 测试 TCP 连接
   * @param {string} host - 主机地址
   * @param {number} port - 端口号
   * @param {number} timeout - 超时时间（毫秒）
   */
  async testTcpConnection(host, port, timeout = 5000) {
    return new Promise((resolve) => {
      const socket = new net.Socket();
      let isResolved = false;

      const resolveResult = (success, error = null) => {
        if (!isResolved) {
          isResolved = true;
          socket.destroy();
          resolve({
            host,
            port,
            success,
            error: error?.message || null,
            timestamp: new Date().toISOString()
          });
        }
      };

      // 设置超时
      socket.setTimeout(timeout);

      // 连接事件
      socket.on('connect', () => {
        logger.network(`TCP 连接成功: ${host}:${port}`);
        resolveResult(true);
      });

      // 错误事件
      socket.on('error', (error) => {
        logger.network(`TCP 连接失败: ${host}:${port} - ${error.message}`);
        resolveResult(false, error);
      });

      // 超时事件
      socket.on('timeout', () => {
        logger.network(`TCP 连接超时: ${host}:${port}`);
        resolveResult(false, new Error('Connection timeout'));
      });

      // 尝试连接
      socket.connect(port, host);
    });
  }

  /**
   * 测试 CKafka 集群连接
   */
  async testKafkaCluster() {
    logger.network('开始测试 CKafka 集群连接...');

    const results = [];
    const brokers = this.config.brokers;

    for (const broker of brokers) {
      const [host, port] = broker.split(':');
      const result = await this.testTcpConnection(host, parseInt(port));
      results.push(result);
    }

    const successCount = results.filter(r => r.success).length;
    const totalCount = results.length;

    logger.network(`CKafka 集群连接测试完成: ${successCount}/${totalCount} 个节点可连接`);

    return {
      summary: {
        total: totalCount,
        success: successCount,
        failed: totalCount - successCount,
        successRate: (successCount / totalCount * 100).toFixed(2) + '%'
      },
      details: results
    };
  }

  /**
   * 测试企业微信 API 连接
   */
  async testWecomApi() {
    logger.network('开始测试企业微信 API 连接...');

    try {
      const axios = require('axios');
      const startTime = Date.now();
      
      const response = await axios.get('https://qyapi.weixin.qq.com/cgi-bin/gettoken', {
        params: {
          corpid: 'test',
          corpsecret: 'test'
        },
        timeout: 10000
      });

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      logger.network(`企业微信 API 连接成功，响应时间: ${responseTime}ms`);

      return {
        success: true,
        responseTime,
        statusCode: response.status,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.network(`企业微信 API 连接失败: ${error.message}`);
      
      return {
        success: false,
        error: error.message,
        statusCode: error.response?.status,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * 测试 DNS 解析
   * @param {string} hostname - 主机名
   */
  async testDnsResolution(hostname) {
    return new Promise((resolve) => {
      const dns = require('dns');
      
      dns.resolve4(hostname, (err, addresses) => {
        if (err) {
          logger.network(`DNS 解析失败: ${hostname} - ${err.message}`);
          resolve({
            hostname,
            success: false,
            error: err.message,
            addresses: []
          });
        } else {
          logger.network(`DNS 解析成功: ${hostname} -> ${addresses.join(', ')}`);
          resolve({
            hostname,
            success: true,
            addresses,
            error: null
          });
        }
      });
    });
  }

  /**
   * 测试所有网络连接
   */
  async testAllConnections() {
    logger.network('开始全面网络连接测试...');

    const results = {
      kafka: null,
      wecom: null,
      dns: []
    };

    // 测试 CKafka 集群
    results.kafka = await this.testKafkaCluster();

    // 测试企业微信 API
    results.wecom = await this.testWecomApi();

    // 测试 DNS 解析
    const hostnames = [
      'qyapi.weixin.qq.com',
      ...this.config.brokers.map(broker => broker.split(':')[0])
    ];

    for (const hostname of hostnames) {
      const dnsResult = await this.testDnsResolution(hostname);
      results.dns.push(dnsResult);
    }

    // 生成测试报告
    const report = this.generateTestReport(results);
    
    logger.network('网络连接测试完成', report);

    return {
      results,
      report
    };
  }

  /**
   * 生成测试报告
   */
  generateTestReport(results) {
    const kafkaSuccess = results.kafka.summary.success > 0;
    const wecomSuccess = results.wecom.success;
    const dnsSuccess = results.dns.every(d => d.success);

    const overallStatus = kafkaSuccess && wecomSuccess && dnsSuccess ? 'PASS' : 'FAIL';

    return {
      overallStatus,
      summary: {
        kafka: {
          status: kafkaSuccess ? 'PASS' : 'FAIL',
          details: results.kafka.summary
        },
        wecom: {
          status: wecomSuccess ? 'PASS' : 'FAIL',
          responseTime: results.wecom.responseTime
        },
        dns: {
          status: dnsSuccess ? 'PASS' : 'FAIL',
          resolved: results.dns.filter(d => d.success).length,
          total: results.dns.length
        }
      },
      recommendations: this.generateRecommendations(results)
    };
  }

  /**
   * 生成建议
   */
  generateRecommendations(results) {
    const recommendations = [];

    if (results.kafka.summary.success === 0) {
      recommendations.push('❌ CKafka 集群无法连接，请检查网络配置和防火墙设置');
    } else if (results.kafka.summary.success < results.kafka.summary.total) {
      recommendations.push('⚠️ 部分 CKafka 节点无法连接，可能影响高可用性');
    }

    if (!results.wecom.success) {
      recommendations.push('❌ 企业微信 API 无法连接，请检查网络配置和防火墙设置');
    }

    const dnsFailures = results.dns.filter(d => !d.success);
    if (dnsFailures.length > 0) {
      recommendations.push(`❌ DNS 解析失败: ${dnsFailures.map(d => d.hostname).join(', ')}`);
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ 所有网络连接测试通过');
    }

    return recommendations;
  }

  /**
   * 运行快速连接测试
   */
  async quickTest() {
    logger.network('运行快速网络连接测试...');

    const kafkaResult = await this.testKafkaCluster();
    const wecomResult = await this.testWecomApi();

    const isHealthy = kafkaResult.summary.success > 0 && wecomResult.success;

    return {
      healthy: isHealthy,
      kafka: kafkaResult.summary.success > 0,
      wecom: wecomResult.success,
      timestamp: new Date().toISOString()
    };
  }
}

// 创建单例实例
const networkTester = new NetworkTester();

// 如果直接运行此文件，执行测试
if (require.main === module) {
  (async () => {
    try {
      const result = await networkTester.testAllConnections();
      console.log('\n=== 网络连接测试报告 ===');
      console.log(JSON.stringify(result.report, null, 2));
      
      if (result.report.overallStatus === 'PASS') {
        console.log('\n✅ 所有网络连接测试通过！');
        process.exit(0);
      } else {
        console.log('\n❌ 网络连接测试失败，请检查配置');
        process.exit(1);
      }
    } catch (error) {
      console.error('测试过程中发生错误:', error);
      process.exit(1);
    }
  })();
}

module.exports = networkTester;




