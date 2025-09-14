const tencentcloud = require('tencentcloud-sdk-nodejs');

/**
 * 腾讯云CKafka服务类
 */
class CKafkaService {
  constructor(config) {
    this.config = config;
    this.client = null;
    this.initClient();
  }

  /**
   * 初始化CKafka客户端
   */
  initClient() {
    try {
      const CkafkaClient = tencentcloud.ckafka.v20190819.Client;
      
      const clientConfig = {
        credential: {
          secretId: this.config.secretId,
          secretKey: this.config.secretKey,
        },
        region: this.config.region || 'ap-beijing',
        profile: {
          httpProfile: {
            endpoint: 'ckafka.tencentcloudapi.com',
          },
        },
      };

      this.client = new CkafkaClient(clientConfig);
      console.log('✅ CKafka客户端初始化成功');
    } catch (error) {
      console.error('❌ CKafka客户端初始化失败:', error);
      throw error;
    }
  }

  /**
   * 发送消息到CKafka Topic
   */
  async sendMessage(topicName, message, partition = 0) {
    try {
      const params = {
        InstanceId: this.config.instanceId,
        TopicName: topicName,
        Partition: partition,
        Message: JSON.stringify(message)
      };

      console.log(`📤 发送消息到Topic: ${topicName}`);
      console.log(`📊 消息内容:`, message);

      const result = await this.client.SendMessage(params);
      
      console.log('✅ 消息发送成功:', result);
      return {
        success: true,
        data: result,
        message: '消息发送成功'
      };

    } catch (error) {
      console.error('❌ 消息发送失败:', error);
      return {
        success: false,
        error: error.message,
        message: '消息发送失败'
      };
    }
  }

  /**
   * 获取Topic列表
   */
  async getTopicList() {
    try {
      const params = {
        InstanceId: this.config.instanceId
      };

      const result = await this.client.DescribeTopicList(params);
      
      console.log('✅ 获取Topic列表成功:', result);
      return {
        success: true,
        data: result,
        message: '获取Topic列表成功'
      };

    } catch (error) {
      console.error('❌ 获取Topic列表失败:', error);
      return {
        success: false,
        error: error.message,
        message: '获取Topic列表失败'
      };
    }
  }

  /**
   * 创建Topic
   */
  async createTopic(topicName, partitionNum = 1, replicaNum = 2) {
    try {
      const params = {
        InstanceId: this.config.instanceId,
        TopicName: topicName,
        PartitionNum: partitionNum,
        ReplicaNum: replicaNum
      };

      console.log(`📝 创建Topic: ${topicName}`);

      const result = await this.client.CreateTopic(params);
      
      console.log('✅ Topic创建成功:', result);
      return {
        success: true,
        data: result,
        message: 'Topic创建成功'
      };

    } catch (error) {
      console.error('❌ Topic创建失败:', error);
      return {
        success: false,
        error: error.message,
        message: 'Topic创建失败'
      };
    }
  }

  /**
   * 删除Topic
   */
  async deleteTopic(topicName) {
    try {
      const params = {
        InstanceId: this.config.instanceId,
        TopicName: topicName
      };

      console.log(`🗑️ 删除Topic: ${topicName}`);

      const result = await this.client.DeleteTopic(params);
      
      console.log('✅ Topic删除成功:', result);
      return {
        success: true,
        data: result,
        message: 'Topic删除成功'
      };

    } catch (error) {
      console.error('❌ Topic删除失败:', error);
      return {
        success: false,
        error: error.message,
        message: 'Topic删除失败'
      };
    }
  }

  /**
   * 获取Topic详情
   */
  async getTopicDetail(topicName) {
    try {
      const params = {
        InstanceId: this.config.instanceId,
        TopicName: topicName
      };

      const result = await this.client.DescribeTopicDetail(params);
      
      console.log('✅ 获取Topic详情成功:', result);
      return {
        success: true,
        data: result,
        message: '获取Topic详情成功'
      };

    } catch (error) {
      console.error('❌ 获取Topic详情失败:', error);
      return {
        success: false,
        error: error.message,
        message: '获取Topic详情失败'
      };
    }
  }

  /**
   * 发送企业微信消息到CKafka
   */
  async sendWecomMessageToKafka(wecomMessage) {
    const messageData = {
      type: 'wecom_message',
      timestamp: new Date().toISOString(),
      data: wecomMessage
    };

    return await this.sendMessage(this.config.wecomTopicName || 'wecom-messages', messageData);
  }

  /**
   * 发送系统日志到CKafka
   */
  async sendSystemLogToKafka(logData) {
    const messageData = {
      type: 'system_log',
      timestamp: new Date().toISOString(),
      data: logData
    };

    return await this.sendMessage(this.config.logTopicName || 'system-logs', messageData);
  }
}

module.exports = CKafkaService;

