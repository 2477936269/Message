# CKafka 消息发布系统集成指南

## 概述

本指南详细介绍了如何实现消息发布系统 → CKafka Topic → 企业微信的完整链路，包括网络打通、权限配置、消息格式等关键验证点。

## 系统架构

```
消息发布系统 (虚拟机) → CKafka Topic → 企业微信 API
```

### 核心组件

1. **Kafka 生产者** (`services/kafka/producer.js`)
   - 负责将消息发布到 CKafka Topic
   - 支持企业微信、短信、邮件等多种消息类型
   - 提供批量发送和错误处理功能

2. **Kafka 消费者** (`services/kafka/consumer.js`)
   - 从 CKafka Topic 消费消息
   - 调用企业微信 API 发送消息
   - 处理消息状态更新和错误日志

3. **网络测试工具** (`services/kafka/network-test.js`)
   - 测试与 CKafka 集群的网络连通性
   - 验证企业微信 API 连接
   - 提供 DNS 解析测试

4. **API 路由** (`routes/kafka.js`)
   - 提供 RESTful API 接口
   - 支持消息发送、状态查询、健康检查

## 安装和配置

### 1. 安装依赖

```bash
cd backend
npm install kafkajs
```

### 2. 环境配置

复制环境配置模板：

```bash
cp env.example .env
```

编辑 `.env` 文件，配置以下参数：

```env
# CKafka 配置
KAFKA_BROKERS=your_kafka_broker1:9092,your_kafka_broker2:9092
KAFKA_CLIENT_ID=message-distribution-system
KAFKA_SSL=false
KAFKA_SASL=false

# 企业微信配置
WECOM_CORP_ID=your_corp_id
WECOM_AGENT_ID=your_agent_id
WECOM_SECRET=your_secret
WECOM_TEST_USER=test_user_id
```

### 3. 启动服务

#### 启动主应用（包含生产者）

```bash
npm start
```

#### 启动消费者服务

```bash
npm run kafka:consumer
# 或者
node scripts/start-kafka-consumer.js
```

## 关键验证点

### 1. 网络打通验证

#### 测试 CKafka 连接

```bash
# 使用 telnet 测试连接
telnet your_kafka_broker 9092

# 使用网络测试工具
node services/kafka/network-test.js
```

#### 测试企业微信 API 连接

```bash
# 使用 curl 测试
curl "https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=test&corpsecret=test"

# 使用网络测试工具
node services/kafka/network-test.js
```

#### 使用 API 接口测试

```bash
# 健康检查
curl http://localhost:3000/api/kafka/health

# 网络连接测试
curl http://localhost:3000/api/kafka/network-test
```

### 2. 权限配置验证

#### 企业微信应用权限

确保企业微信应用已配置以下权限：
- 发送消息权限
- 通讯录权限（如果需要）
- IP 白名单配置（如果需要）

#### CKafka 权限

确保应用具有以下权限：
- Topic 读写权限
- 消费者组权限
- 网络访问权限

### 3. 消息格式验证

#### 企业微信消息格式

```json
{
  "corpId": "your_corp_id",
  "agentId": "your_agent_id",
  "secret": "your_secret",
  "toUser": "user_id",
  "msgType": "text",
  "content": "消息内容"
}
```

#### 短信消息格式

```json
{
  "phoneNumber": "13800138000",
  "templateId": "SMS_123456",
  "templateParams": {
    "code": "123456"
  },
  "signName": "签名"
}
```

#### 邮件消息格式

```json
{
  "to": "user@example.com",
  "subject": "邮件主题",
  "content": "邮件内容"
}
```

## API 接口使用

### 1. 发送企业微信消息

```bash
curl -X POST http://localhost:3000/api/kafka/send/wecom \
  -H "Content-Type: application/json" \
  -d '{
    "corpId": "your_corp_id",
    "agentId": "your_agent_id",
    "secret": "your_secret",
    "toUser": "user_id",
    "msgType": "text",
    "content": "这是一条测试消息"
  }'
```

### 2. 发送短信消息

```bash
curl -X POST http://localhost:3000/api/kafka/send/sms \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "13800138000",
    "templateId": "SMS_123456",
    "templateParams": {
      "code": "123456"
    },
    "signName": "签名"
  }'
```

### 3. 批量发送消息

```bash
curl -X POST http://localhost:3000/api/kafka/send/batch \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {
        "data": {
          "type": "wecom",
          "corpId": "your_corp_id",
          "agentId": "your_agent_id",
          "secret": "your_secret",
          "toUser": "user1",
          "msgType": "text",
          "content": "批量消息1"
        }
      },
      {
        "data": {
          "type": "wecom",
          "corpId": "your_corp_id",
          "agentId": "your_agent_id",
          "secret": "your_secret",
          "toUser": "user2",
          "msgType": "text",
          "content": "批量消息2"
        }
      }
    ]
  }'
```

### 4. 消费者管理

```bash
# 启动消费者
curl -X POST http://localhost:3000/api/kafka/consumer/start

# 停止消费者
curl -X POST http://localhost:3000/api/kafka/consumer/stop

# 查看消费者状态
curl http://localhost:3000/api/kafka/consumer/status
```

## 测试和验证

### 1. 运行完整测试

```bash
npm run kafka:test
# 或者
node services/kafka/test-kafka.js
```

### 2. 测试网络连接

```bash
node services/kafka/network-test.js
```

### 3. 测试消息发送

```bash
# 测试生产者
npm run kafka:producer

# 测试消费者
npm run kafka:consumer
```

## 监控和日志

### 1. 日志文件

- 应用日志：`logs/combined.log`
- 错误日志：`logs/error.log`
- 异常日志：`logs/exceptions.log`
- 拒绝日志：`logs/rejections.log`

### 2. 健康检查

```bash
curl http://localhost:3000/api/kafka/health
```

### 3. 消息格式定义

```bash
curl http://localhost:3000/api/kafka/message-formats
```

## 故障排除

### 1. 网络连接问题

**症状**：无法连接到 CKafka 集群

**解决方案**：
- 检查防火墙设置
- 验证网络配置
- 确认 CKafka 集群状态
- 使用 `telnet` 测试端口连通性

### 2. 企业微信 API 问题

**症状**：企业微信消息发送失败

**解决方案**：
- 检查企业微信应用配置
- 验证权限设置
- 确认 IP 白名单配置
- 检查 access_token 是否有效

### 3. 消息格式问题

**症状**：消息解析失败

**解决方案**：
- 检查消息格式是否符合定义
- 验证必需字段是否完整
- 确认消息类型是否正确

### 4. 消费者问题

**症状**：消费者无法启动或停止

**解决方案**：
- 检查消费者组配置
- 验证 Topic 是否存在
- 确认网络连接正常
- 查看错误日志

## 性能优化

### 1. 批量发送

使用批量发送接口提高性能：

```bash
curl -X POST http://localhost:3000/api/kafka/send/batch \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [...],
    "topic": "message-publish"
  }'
```

### 2. 连接池配置

调整 Kafka 连接池参数：

```javascript
// 在 config.js 中调整
producer: {
  allowAutoTopicCreation: true,
  transactionTimeout: 30000,
  maxInFlightRequests: 5
}
```

### 3. 消费者配置

优化消费者性能：

```javascript
consumer: {
  groupId: 'message-consumer-group',
  sessionTimeout: 30000,
  heartbeatInterval: 3000,
  maxBytesPerPartition: 1048576
}
```

## 安全考虑

### 1. 环境变量

- 敏感信息使用环境变量存储
- 不要在代码中硬编码密钥
- 定期轮换密钥

### 2. 网络安全

- 使用 SSL/TLS 加密传输
- 配置防火墙规则
- 限制网络访问范围

### 3. 权限控制

- 最小权限原则
- 定期审查权限配置
- 监控异常访问

## 总结

通过以上步骤，您已经成功实现了消息发布系统 → CKafka Topic → 企业微信的完整链路。系统具备以下特性：

- ✅ 网络连通性验证
- ✅ 权限配置验证
- ✅ 消息格式验证
- ✅ 完整的 API 接口
- ✅ 健康检查和监控
- ✅ 错误处理和日志记录
- ✅ 批量处理能力
- ✅ 安全配置

如果遇到问题，请参考故障排除部分或查看日志文件获取详细信息。




