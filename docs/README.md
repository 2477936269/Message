# 消息分发系统

一个集中式的消息分发服务，支持多种消息通道（短信、邮件、微信等）的统一管理和分发。

## 🏗️ 项目结构

```
Message/
├── backend/                 # 后端服务
│   ├── app.js              # 主应用文件
│   ├── package.json        # 后端依赖配置
│   ├── .env                # 后端环境配置
│   ├── src/                # 源代码目录
│   │   ├── controllers/    # 控制器
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由
│   │   ├── middleware/     # 中间件
│   │   ├── services/       # 业务服务
│   │   └── utils/          # 工具函数
│   ├── config/             # 配置文件
│   ├── database/           # 数据库相关
│   ├── scripts/            # 脚本文件
│   ├── logs/               # 日志目录
│   └── backup/             # 备份目录
├── frontend/               # 前端应用
│   ├── src/                # React源代码
│   ├── public/             # 静态资源
│   ├── package.json        # 前端依赖配置
│   └── .env                # 前端环境配置
├── docs/                   # 文档目录
├── run.sh                  # 启动脚本
├── stop.sh                 # 停止脚本
├── restart.sh              # 重启脚本
├── package.json            # 项目根配置
└── README.md               # 项目说明
```

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0
- PostgreSQL 数据库

### 安装和运行

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd Message
   ```

2. **一键启动**
   ```bash
   ./run.sh
   ```

3. **访问服务**
   - 前端界面: http://localhost:30033
   - 后端API: http://localhost:50033

### 手动启动

```bash
# 安装依赖
npm run install-all

# 启动后端
cd backend && npm start

# 启动前端
cd frontend && npm start
```

## 📋 功能特性

### 后端功能
- ✅ 消息发送接口
- ✅ 规则管理接口
- ✅ 通道管理接口
- ✅ 模板管理接口
- ✅ 统计查询接口
- ✅ 健康检查接口
- ✅ 系统状态监控

### 前端功能
- ✅ React + TypeScript
- ✅ Ant Design UI组件
- ✅ 响应式设计
- ✅ 路由管理
- ✅ 状态管理

### 系统特性
- ✅ 多通道支持（短信、邮件、微信）
- ✅ 规则引擎
- ✅ 模板系统
- ✅ 统计报表
- ✅ 日志记录
- ✅ 错误处理

## 🔧 API接口

### 基础接口
- `GET /api/health` - 健康检查
- `GET /api/status` - 系统状态

### 消息管理
- `POST /api/message/send` - 发送消息
- `GET /api/message/query` - 查询消息

### 规则管理
- `GET /api/rule/list` - 规则列表
- `POST /api/rule/create` - 创建规则
- `PUT /api/rule/update` - 更新规则
- `DELETE /api/rule/delete` - 删除规则

### 通道管理
- `GET /api/channel/list` - 通道列表
- `POST /api/channel/create` - 创建通道
- `PUT /api/channel/update` - 更新通道

### 模板管理
- `GET /api/template/list` - 模板列表
- `POST /api/template/create` - 创建模板
- `PUT /api/template/update` - 更新模板

### 统计接口
- `GET /api/stats/overview` - 统计概览
- `GET /api/stats/channel` - 通道统计
- `GET /api/stats/message` - 消息统计

## 🛠️ 开发指南

### 项目脚本

```bash
# 启动整个系统
npm start

# 停止系统
npm stop

# 重启系统
npm run restart

# 构建前端
npm run build

# 安装所有依赖
npm run install-all

# 运行测试
npm test

# 代码检查
npm run lint
```

### 环境配置

#### 后端配置 (backend/.env)
```env
# 服务配置
BACKEND_PORT=50033
NODE_ENV=development

# 数据库配置
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=message
DB_USER=your-user
DB_PASSWORD=your-password

# 其他配置...
```

#### 前端配置 (frontend/.env)
```env
REACT_APP_API_BASE_URL=http://localhost:50033
REACT_APP_ENV=development
```

## 📊 数据库设计

系统包含以下核心数据表：

- `business_systems` - 业务系统管理
- `channels` - 消息通道配置
- `message_templates` - 消息模板
- `distribution_rules` - 分发规则
- `messages` - 消息主表
- `message_send_logs` - 发送记录
- `rule_change_logs` - 规则变更日志
- `system_configs` - 系统配置

## 🔒 安全特性

- 请求限流
- CORS配置
- 安全中间件
- 输入验证
- 错误处理

## 📝 日志管理

- 后端日志: `backend/logs/backend.log`
- 前端日志: `backend/logs/frontend.log`
- 应用日志: `backend/logs/app.log`

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

MIT License

## 📞 联系方式

- 项目维护者: Message Distribution Team
- 邮箱: support@example.com
- 项目地址: https://github.com/company/message-distribution-system

---

**注意**: 这是一个开发版本，生产环境使用前请进行充分测试和配置。
