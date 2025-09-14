# 消息分发系统 API 接口文档

## 概述

本文档详细描述了消息分发系统的所有API接口，包括认证、用户管理、消息管理、通道管理、模板管理、规则管理等功能模块。

**基础信息：**
- 服务地址：`http://localhost:50033`
- 基础路径：`/api`
- 认证方式：JWT Token (Bearer Token)
- 响应格式：JSON

---

## 目录

1. [系统状态接口](#系统状态接口)
2. [认证接口](#认证接口)
3. [用户管理接口](#用户管理接口)
4. [消息管理接口](#消息管理接口)
5. [通道管理接口](#通道管理接口)
6. [通道配置接口](#通道配置接口)
7. [模板管理接口](#模板管理接口)
8. [规则管理接口](#规则管理接口)
9. [变量库接口](#变量库接口)
10. [消息日志接口](#消息日志接口)
11. [仪表板接口](#仪表板接口)
12. [余额管理接口](#余额管理接口)

---

## 系统状态接口

### 健康检查
- **接口地址：** `GET /api/health`
- **功能描述：** 检查系统健康状态
- **响应示例：**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:00:00Z",
  "version": "1.0.0",
  "service": "Message Distribution System"
}
```

### 系统状态
- **接口地址：** `GET /api/status`
- **功能描述：** 获取系统运行状态

---

## 认证接口

### 用户登录
- **接口地址：** `POST /api/auth/login`
- **功能描述：** 用户登录认证
- **请求参数：**
```json
{
  "username": "admin",
  "password": "password123"
}
```
- **响应示例：**
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user_001",
      "username": "admin",
      "email": "admin@example.com",
      "status": "active"
    }
  }
}
```

### 用户注册
- **接口地址：** `POST /api/auth/register`
- **功能描述：** 新用户注册

### 用户登出
- **接口地址：** `POST /api/auth/logout`
- **功能描述：** 用户登出

### 获取当前用户信息
- **接口地址：** `GET /api/auth/me`
- **功能描述：** 获取当前登录用户信息

### 刷新Token
- **接口地址：** `POST /api/auth/refresh`
- **功能描述：** 刷新JWT Token

---

## 用户管理接口

### 获取用户列表
- **接口地址：** `GET /api/users`
- **功能描述：** 获取用户列表（管理员权限）
- **查询参数：**
  - `username`: 用户名搜索
  - `phone`: 手机号搜索
  - `status`: 用户状态过滤

### 获取用户详情
- **接口地址：** `GET /api/users/:id`
- **功能描述：** 根据ID获取用户详情

### 创建用户
- **接口地址：** `POST /api/users`
- **功能描述：** 创建新用户（管理员权限）

### 更新用户
- **接口地址：** `PUT /api/users/:id`
- **功能描述：** 更新用户信息

### 删除用户
- **接口地址：** `DELETE /api/users/:id`
- **功能描述：** 删除用户

### 获取用户统计信息
- **接口地址：** `GET /api/users/stats/overview`
- **功能描述：** 获取用户统计概览

---

## 消息管理接口

### 发送消息
- **接口地址：** `POST /api/message/send`
- **功能描述：** 发送消息
- **请求参数：**
```json
{
  "senderInfo": {
    "senderId": "sender_001",
    "senderName": "系统"
  },
  "messageContent": "这是一条测试消息",
  "receiverInfo": {
    "receiverId": "user_001",
    "receiverType": "user"
  },
  "messageType": "notification",
  "urgencyLevel": "medium",
  "channels": ["email", "sms"]
}
```

### 查询消息
- **接口地址：** `GET /api/message/query`
- **功能描述：** 查询消息列表
- **查询参数：**
  - `pageNum`: 页码（默认1）
  - `pageSize`: 每页数量（默认20）
  - `titleContains`: 标题关键词
  - `messageType`: 消息类型
  - `priority`: 优先级
  - `status`: 状态

### 更新消息
- **接口地址：** `PUT /api/message/:id`
- **功能描述：** 更新消息信息

### 删除消息
- **接口地址：** `DELETE /api/message/:id`
- **功能描述：** 删除消息

### 获取消息详情
- **接口地址：** `GET /api/message/:id`
- **功能描述：** 获取消息详细信息

---

## 通道管理接口

### 查询通道列表
- **接口地址：** `GET /api/channel/query`
- **功能描述：** 获取通道列表
- **查询参数：**
  - `pageNum`: 页码
  - `pageSize`: 每页数量
  - `nameContains`: 名称关键词
  - `type`: 通道类型
  - `status`: 状态
  - `vendor`: 供应商

### 创建通道
- **接口地址：** `POST /api/channel/create`
- **功能描述：** 创建新通道
- **请求参数：**
```json
{
  "name": "阿里云短信通道",
  "type": "sms",
  "vendor": "阿里云",
  "config": {
    "accessKeyId": "LTAI_xxx",
    "accessKeySecret": "xxx",
    "signName": "企业通知"
  },
  "hasCostTag": true,
  "costPerMessage": 0.0500,
  "monthlyBudget": 1000.00,
  "currentBalance": 500.00
}
```

### 更新通道
- **接口地址：** `PUT /api/channel/:id`
- **功能描述：** 更新通道信息

### 删除通道
- **接口地址：** `DELETE /api/channel/:id`
- **功能描述：** 删除通道

### 获取通道详情
- **接口地址：** `GET /api/channel/:id`
- **功能描述：** 获取通道详细信息

### 通道连接测试
- **接口地址：** `POST /api/channel/:id/test/connection`
- **功能描述：** 测试通道连接

### 通道模板测试
- **接口地址：** `POST /api/channel/:id/test/template`
- **功能描述：** 测试通道模板

### 通道完整流程测试
- **接口地址：** `POST /api/channel/:id/test/full`
- **功能描述：** 测试通道完整发送流程

---

## 通道配置接口

### 查询通道配置
- **接口地址：** `GET /api/channel-configs/query`
- **功能描述：** 获取通道配置列表

### 创建通道配置
- **接口地址：** `POST /api/channel-configs/create`
- **功能描述：** 创建通道配置

### 更新通道配置
- **接口地址：** `PUT /api/channel-configs/:id`
- **功能描述：** 更新通道配置

### 删除通道配置
- **接口地址：** `DELETE /api/channel-configs/:id`
- **功能描述：** 删除通道配置

### 获取通道配置详情
- **接口地址：** `GET /api/channel-configs/:id`
- **功能描述：** 获取通道配置详情

### 复制通道配置
- **接口地址：** `POST /api/channel-configs/:id/copy`
- **功能描述：** 复制通道配置

### 测试通道配置
- **接口地址：** `POST /api/channel-configs/:id/test`
- **功能描述：** 测试通道配置连接

---

## 模板管理接口

### 查询模板列表
- **接口地址：** `GET /api/template/query`
- **功能描述：** 获取模板列表

### 创建模板
- **接口地址：** `POST /api/template/create`
- **功能描述：** 创建新模板
- **请求参数：**
```json
{
  "template_name": "会议通知模板",
  "template_type": "wechat",
  "template_content": {
    "sms": "【${signature}】会议提醒：${meetingName}将于${time}开始",
    "email": "<h3>会议提醒</h3><p>${meetingName}将于${time}开始</p>",
    "wechat": {
      "title": "会议提醒",
      "content": "${meetingName}将于${time}开始"
    }
  },
  "template_variables": [
    {
      "name": "meetingName",
      "type": "string",
      "desc": "会议名称"
    }
  ],
  "template_status": "enabled"
}
```

### 更新模板
- **接口地址：** `PUT /api/template/:id`
- **功能描述：** 更新模板信息

### 删除模板
- **接口地址：** `DELETE /api/template/:id`
- **功能描述：** 删除模板

### 获取模板详情
- **接口地址：** `GET /api/template/:id`
- **功能描述：** 获取模板详细信息

### 模板渲染
- **接口地址：** `POST /api/template/render`
- **功能描述：** 渲染模板内容

---

## 规则管理接口

### 查询规则列表
- **接口地址：** `GET /api/rule/query`
- **功能描述：** 获取规则列表

### 创建规则
- **接口地址：** `POST /api/rule/create`
- **功能描述：** 创建新规则
- **请求参数：**
```json
{
  "name": "系统告警规则",
  "description": "当系统出现异常时自动发送告警消息",
  "messageTypes": ["alert"],
  "priority": "urgent",
  "channels": ["email", "sms", "wechat"],
  "conditions": [
    {
      "field": "system_status",
      "operator": "equals",
      "value": "error"
    }
  ],
  "actions": [
    {
      "type": "send_notification",
      "channel": "all"
    }
  ],
  "isActive": true
}
```

### 更新规则
- **接口地址：** `PUT /api/rule/:id`
- **功能描述：** 更新规则信息

### 删除规则
- **接口地址：** `DELETE /api/rule/:id`
- **功能描述：** 删除规则

### 获取规则详情
- **接口地址：** `GET /api/rule/:id`
- **功能描述：** 获取规则详细信息

### 复制规则
- **接口地址：** `POST /api/rule/:id/copy`
- **功能描述：** 复制规则

### 切换规则状态
- **接口地址：** `PUT /api/rule/:id/status`
- **功能描述：** 切换规则激活状态

---

## 变量库接口

### 获取变量列表
- **接口地址：** `GET /api/variables`
- **功能描述：** 获取变量列表

### 创建变量
- **接口地址：** `POST /api/variables`
- **功能描述：** 创建新变量

### 更新变量
- **接口地址：** `PUT /api/variables/:id`
- **功能描述：** 更新变量信息

### 删除变量
- **接口地址：** `DELETE /api/variables/:id`
- **功能描述：** 删除变量

### 获取变量详情
- **接口地址：** `GET /api/variables/:id`
- **功能描述：** 获取变量详细信息

### 智能字段分析
- **接口地址：** `POST /api/variables/analyze`
- **功能描述：** 智能分析消息数据中的字段

### 批量创建变量
- **接口地址：** `POST /api/variables/batch`
- **功能描述：** 批量创建变量

### 获取变量统计信息
- **接口地址：** `GET /api/variables/stats`
- **功能描述：** 获取变量统计信息

---

## 消息日志接口

### 获取实时统计数据
- **接口地址：** `GET /api/message-logs/realtime-stats`
- **功能描述：** 获取实时统计数据

### 获取通道性能统计
- **接口地址：** `GET /api/message-logs/channel-performance`
- **功能描述：** 获取通道性能统计数据

### 获取供应商成本分析
- **接口地址：** `GET /api/message-logs/vendor-cost-analysis`
- **功能描述：** 获取供应商成本分析数据

### 获取队列状态监控
- **接口地址：** `GET /api/message-logs/queue-status`
- **功能描述：** 获取消息队列状态监控

### 获取失败原因分析
- **接口地址：** `GET /api/message-logs/failure-analysis`
- **功能描述：** 获取失败原因分析数据

### 获取智能推荐
- **接口地址：** `GET /api/message-logs/intelligent-recommendations`
- **功能描述：** 获取智能推荐数据

### 获取消息发送日志列表
- **接口地址：** `GET /api/message-logs/message-logs`
- **功能描述：** 获取消息发送日志列表

---

## 仪表板接口

### 获取仪表板统计数据
- **接口地址：** `GET /api/dashboard/stats`
- **功能描述：** 获取仪表板统计数据

### 获取系统概览信息
- **接口地址：** `GET /api/dashboard/overview`
- **功能描述：** 获取系统概览信息

---

## 余额管理接口

### 更新通道余额
- **接口地址：** `POST /api/balance/update`
- **功能描述：** 更新通道余额
- **请求参数：**
```json
{
  "channelId": "sms_001",
  "amount": 100.00,
  "operationType": "deposit",
  "description": "充值操作"
}
```

### 获取充值记录列表
- **接口地址：** `GET /api/balance/records`
- **功能描述：** 获取充值记录列表

### 获取余额警报列表
- **接口地址：** `GET /api/balance/alerts`
- **功能描述：** 获取余额警报列表

### 获取通道余额统计
- **接口地址：** `GET /api/balance/statistics`
- **功能描述：** 获取通道余额统计信息

---

## 通用响应格式

### 成功响应
```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    // 具体数据
  }
}
```

### 分页响应
```json
{
  "code": 200,
  "message": "查询成功",
  "data": {
    "list": [
      // 数据列表
    ],
    "pagination": {
      "pageNum": 1,
      "pageSize": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

### 错误响应
```json
{
  "code": 400,
  "message": "请求参数错误",
  "data": null
}
```

---

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 认证说明

大部分接口需要JWT Token认证，请在请求头中添加：
```
Authorization: Bearer <your_jwt_token>
```

---

## 注意事项

1. 所有时间格式均为ISO 8601格式
2. 分页参数从1开始计数
3. 金额字段单位为元，保留4位小数
4. 文件上传大小限制为10MB
5. 请求频率限制：每分钟最多2000次请求

---

*本文档最后更新时间：2024年1月15日*
