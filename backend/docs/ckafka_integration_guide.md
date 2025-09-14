# 腾讯云CKafka集成指南

## 📋 概述

本指南介绍如何将腾讯云CKafka集成到消息分发系统中，实现消息队列和日志管理功能。

## 🔧 配置步骤

### 1. 获取CKafka实例信息

1. 登录腾讯云控制台：https://console.cloud.tencent.com/
2. 进入CKafka服务：https://console.cloud.tencent.com/ckafka
3. 找到您的实例，记录以下信息：
   - **实例ID**: `ckafka-xxxxxxxx`
   - **地域**: `ap-beijing`
   - **VPC ID**: `vpc-xxxxxxxx`

### 2. 配置环境变量

将以下内容添加到您的 `~/.bashrc` 文件中：

```bash
# 腾讯云API密钥
export TENCENT_SECRET_ID="您的SecretId"
export TENCENT_SECRET_KEY="您的SecretKey"

# CKafka配置
export CKAFKA_INSTANCE_ID="您的实例ID"
export CKAFKA_REGION="ap-beijing"
export CKAFKA_WECOM_TOPIC="wecom-messages"
export CKAFKA_LOG_TOPIC="system-logs"
```

然后重新加载配置：
```bash
source ~/.bashrc
```

### 3. 初始化Topics

运行以下命令初始化默认Topics：

```bash
curl -X POST http://localhost:50033/api/ckafka/init-topics
```

这将创建以下Topics：
- `wecom-messages`: 企业微信消息队列
- `system-logs`: 系统日志队列
- `error-logs`: 错误日志队列

## 🚀 API使用示例

### 获取Topic列表
```bash
curl -X GET http://localhost:50033/api/ckafka/topics
```

### 创建Topic
```bash
curl -X POST http://localhost:50033/api/ckafka/topics \
  -H "Content-Type: application/json" \
  -d '{
    "topicName": "my-topic",
    "partitionNum": 3,
    "replicaNum": 2
  }'
```

### 发送消息到Topic
```bash
curl -X POST http://localhost:50033/api/ckafka/topics/my-topic/messages \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "id": "msg_123",
      "content": "测试消息",
      "timestamp": "2025-08-28T10:00:00Z"
    },
    "partition": 0
  }'
```

### 发送企业微信消息到CKafka
```bash
curl -X POST http://localhost:50033/api/ckafka/wecom-messages \
  -H "Content-Type: application/json" \
  -d '{
    "corpId": "wwe9388780dfbe5fab",
    "agentId": "1000002",
    "userId": "test",
    "content": "这是一条测试消息",
    "timestamp": "2025-08-28T10:00:00Z"
  }'
```

### 发送系统日志到CKafka
```bash
curl -X POST http://localhost:50033/api/ckafka/system-logs \
  -H "Content-Type: application/json" \
  -d '{
    "level": "info",
    "message": "系统运行正常",
    "service": "message-distribution-system",
    "timestamp": "2025-08-28T10:00:00Z"
  }'
```

## 🧪 测试CKafka服务

运行测试脚本验证配置：

```bash
cd backend
node test_ckafka.js
```

## 📊 消息格式

### 企业微信消息格式
```json
{
  "type": "wecom_message",
  "timestamp": "2025-08-28T10:00:00Z",
  "data": {
    "corpId": "wwe9388780dfbe5fab",
    "agentId": "1000002",
    "userId": "test",
    "content": "消息内容",
    "timestamp": "2025-08-28T10:00:00Z"
  }
}
```

### 系统日志格式
```json
{
  "type": "system_log",
  "timestamp": "2025-08-28T10:00:00Z",
  "data": {
    "level": "info",
    "message": "日志消息",
    "service": "message-distribution-system",
    "timestamp": "2025-08-28T10:00:00Z"
  }
}
```

## 🔄 集成到现有系统

### 在企业微信发送成功后记录到CKafka

修改企业微信发送逻辑，在发送成功后记录到CKafka：

```javascript
// 在发送企业微信消息成功后
const wecomResult = await sendWecomMessage(messageData);
if (wecomResult.success) {
  // 记录到CKafka
  await ckafkaService.sendWecomMessageToKafka({
    ...messageData,
    result: wecomResult,
    sentTime: new Date().toISOString()
  });
}
```

### 系统日志记录

在关键操作中添加日志记录：

```javascript
// 记录系统操作日志
await ckafkaService.sendSystemLogToKafka({
  level: 'info',
  message: '用户登录成功',
  userId: user.id,
  action: 'login',
  timestamp: new Date().toISOString()
});
```

## 📈 监控和告警

### 监控指标
- 消息发送成功率
- Topic消息积压量
- 系统响应时间
- 错误日志数量

### 告警设置
- 消息发送失败率 > 5%
- Topic积压消息 > 1000条
- 系统错误日志 > 10条/分钟

## 💰 费用说明

- **实例费用**: 按实例规格和时长计费
- **流量费用**: 按消息传输量计费
- **存储费用**: 按消息存储时长计费

## 🔒 安全注意事项

1. **API密钥安全**: 不要在代码中硬编码API密钥
2. **网络访问控制**: 配置VPC和安全组
3. **消息加密**: 敏感消息建议加密传输
4. **访问权限**: 限制Topic的读写权限

## 📞 技术支持

- 腾讯云CKafka文档：https://cloud.tencent.com/document/product/597
- 腾讯云技术支持：https://cloud.tencent.com/support
- 社区支持：https://cloud.tencent.com/developer/community

