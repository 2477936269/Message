# Prisma渐进式迁移指南

## 📋 迁移概述

本指南将帮助您逐步将现有的原生SQL API迁移到基于Prisma ORM的新API，确保系统稳定运行的同时提升开发效率。

## 🚀 第一阶段：新API部署（已完成）

### ✅ 已完成的工作

1. **Prisma环境搭建**
   - 安装Prisma依赖
   - 配置数据库连接
   - 生成Prisma客户端

2. **DAO层实现**
   - `MessageDao` - 消息数据访问层
   - `ChannelDao` - 通道数据访问层
   - `TemplateDao` - 模板数据访问层
   - `RuleDao` - 规则数据访问层
   - `SendLogDao` - 发送日志数据访问层

3. **新API路由**
   - `/api/prisma/channels` - 通道管理API
   - `/api/prisma/templates` - 模板管理API
   - `/api/prisma/messages` - 消息管理API
   - `/api/prisma/rules` - 规则管理API

4. **测试验证**
   - 基础功能测试通过
   - API接口测试通过
   - 数据库连接正常

### 📊 新API特性

- **类型安全**: 100% TypeScript支持
- **关系查询**: 自动处理复杂关联
- **性能优化**: 连接池管理和查询优化
- **错误处理**: 完善的异常处理机制
- **统计功能**: 内置统计查询
- **搜索功能**: 灵活的搜索和过滤

## 🔄 第二阶段：并行运行

### 当前状态
- ✅ 旧API继续运行：`/api/channel`, `/api/templates` 等
- ✅ 新API已部署：`/api/prisma/channels`, `/api/prisma/templates` 等
- ✅ 两套API并行运行，互不影响

### 迁移策略

#### 1. 前端逐步迁移
```javascript
// 旧API调用
const response = await fetch('/api/channel/query');

// 新API调用
const response = await fetch('/api/prisma/channels/query');
```

#### 2. 功能对比测试
```bash
# 测试旧API
curl http://localhost:50033/api/channel/query

# 测试新API
curl http://localhost:50033/api/prisma/channels/query
```

#### 3. 数据一致性验证
- 确保新旧API返回相同的数据结构
- 验证分页、搜索、过滤功能一致性
- 检查统计数据的准确性

### 迁移检查清单

- [ ] 前端页面逐个迁移到新API
- [ ] 数据格式兼容性验证
- [ ] 错误处理机制对比
- [ ] 性能测试对比
- [ ] 功能完整性验证

## 🔄 第三阶段：完全迁移

### 迁移步骤

#### 1. 前端完全迁移
```javascript
// 更新所有API调用
const API_BASE = '/api/prisma';

// 通道管理
const channelsApi = `${API_BASE}/channels`;
const templatesApi = `${API_BASE}/templates`;
const messagesApi = `${API_BASE}/messages`;
const rulesApi = `${API_BASE}/rules`;
```

#### 2. 移除旧API路由
```javascript
// 在app.js中注释或删除旧路由
// app.use('/api/channel', channelRoutes); // 删除
// app.use('/api/templates', templateRoutes); // 删除
```

#### 3. 清理旧代码
- 删除旧的DAO文件
- 移除原生SQL查询代码
- 清理不再使用的依赖

### 迁移时间表

| 阶段 | 时间 | 任务 |
|------|------|------|
| 第一阶段 | 已完成 | 新API部署和测试 |
| 第二阶段 | 1-2周 | 并行运行和验证 |
| 第三阶段 | 1周 | 完全迁移和清理 |

## 📝 API对比表

### 通道管理API

| 功能 | 旧API | 新API | 状态 |
|------|-------|-------|------|
| 获取列表 | `/api/channel/query` | `/api/prisma/channels/query` | ✅ |
| 获取详情 | `/api/channel/detail/:id` | `/api/prisma/channels/detail/:id` | ✅ |
| 创建通道 | `/api/channel/create` | `/api/prisma/channels/create` | ✅ |
| 更新通道 | `/api/channel/update/:id` | `/api/prisma/channels/update/:id` | ✅ |
| 删除通道 | `/api/channel/delete/:id` | `/api/prisma/channels/delete/:id` | ✅ |
| 获取统计 | `/api/channel/stats` | `/api/prisma/channels/stats` | ✅ |
| 余额管理 | `/api/balance/update` | `/api/prisma/channels/balance/update/:id` | ✅ |

### 模板管理API

| 功能 | 旧API | 新API | 状态 |
|------|-------|-------|------|
| 获取列表 | `/api/templates/query` | `/api/prisma/templates/query` | ✅ |
| 获取详情 | `/api/templates/detail/:id` | `/api/prisma/templates/detail/:id` | ✅ |
| 创建模板 | `/api/templates/create` | `/api/prisma/templates/create` | ✅ |
| 更新模板 | `/api/templates/update/:id` | `/api/prisma/templates/update/:id` | ✅ |
| 删除模板 | `/api/templates/delete/:id` | `/api/prisma/templates/delete/:id` | ✅ |
| 获取统计 | `/api/templates/stats` | `/api/prisma/templates/stats` | ✅ |
| 变量映射 | `/api/templates/variable-mapping` | `/api/prisma/templates/:id/variable-mapping` | ✅ |

### 消息管理API

| 功能 | 旧API | 新API | 状态 |
|------|-------|-------|------|
| 获取列表 | `/api/messages/query` | `/api/prisma/messages/query` | ✅ |
| 获取详情 | `/api/messages/detail/:id` | `/api/prisma/messages/detail/:id` | ✅ |
| 创建消息 | `/api/messages/create` | `/api/prisma/messages/create` | ✅ |
| 更新状态 | `/api/messages/status/:id` | `/api/prisma/messages/status/:id` | ✅ |
| 撤回消息 | `/api/messages/recall/:id` | `/api/prisma/messages/recall/:id` | ✅ |
| 获取统计 | `/api/messages/stats` | `/api/prisma/messages/stats` | ✅ |
| 发送日志 | `/api/message-logs/:messageId` | `/api/prisma/messages/send-logs/:messageId` | ✅ |

### 规则管理API

| 功能 | 旧API | 新API | 状态 |
|------|-------|-------|------|
| 获取列表 | `/api/rules/query` | `/api/prisma/rules/query` | ✅ |
| 获取详情 | `/api/rules/detail/:id` | `/api/prisma/rules/detail/:id` | ✅ |
| 创建规则 | `/api/rules/create` | `/api/prisma/rules/create` | ✅ |
| 更新规则 | `/api/rules/update/:id` | `/api/prisma/rules/update/:id` | ✅ |
| 删除规则 | `/api/rules/delete/:id` | `/api/prisma/rules/delete/:id` | ✅ |
| 获取统计 | `/api/rules/stats` | `/api/prisma/rules/stats` | ✅ |
| 匹配规则 | `/api/rules/match` | `/api/prisma/rules/match` | ✅ |

## 🧪 测试指南

### 1. 基础功能测试
```bash
# 测试Prisma基础功能
node scripts/test-prisma-basic.js

# 测试Prisma API
node scripts/test-prisma-api.js
```

### 2. 对比测试
```bash
# 测试旧API
curl http://localhost:50033/api/channel/query

# 测试新API
curl http://localhost:50033/api/prisma/channels/query
```

### 3. 性能测试
```bash
# 使用Apache Bench进行性能测试
ab -n 1000 -c 10 http://localhost:50033/api/channel/query
ab -n 1000 -c 10 http://localhost:50033/api/prisma/channels/query
```

## 🔧 故障排除

### 常见问题

#### 1. 数据库连接问题
```bash
# 检查数据库连接
node scripts/test-prisma-basic.js

# 重新生成Prisma客户端
npm run prisma:generate
```

#### 2. API响应格式不一致
- 检查新旧API的响应格式
- 确保前端代码兼容两种格式
- 逐步统一响应格式

#### 3. 性能问题
- 监控数据库查询性能
- 优化Prisma查询
- 添加适当的索引

### 回滚方案

如果新API出现问题，可以快速回滚：

1. **前端回滚**: 将API调用改回旧地址
2. **服务回滚**: 重启服务，新API会自动失效
3. **数据回滚**: 数据库结构保持不变，无需回滚

## 📞 技术支持

### 迁移支持
- 技术文档: 查看 `PRISMA_REFACTORING_REPORT.md`
- 测试脚本: 运行 `scripts/test-prisma-*.js`
- 问题反馈: 联系开发团队

### 监控指标
- API响应时间
- 数据库连接状态
- 错误率统计
- 用户使用情况

---

**迁移状态**: 🚀 第一阶段完成，准备进入第二阶段  
**最后更新**: 2024年8月25日  
**负责人**: AI Assistant
