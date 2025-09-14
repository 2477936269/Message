const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

// 导入性能监控和缓存服务
const { middleware: performanceMiddleware, getStats: getPerformanceStats, getOptimizationSuggestions } = require('./middleware/performanceMiddleware');
const cacheService = require('./services/cacheService');

const app = express();
const PORT = process.env.PORT || 50033;

// 内存中的数据存储（模拟数据库）
let messageStore = [
  {
    id: 'msg_1234567890',
    title: '系统维护通知',
    content: '系统将于今晚22:00-24:00进行维护，期间可能影响服务使用。',
    messageType: 'notification',
    priority: 'medium',
    status: 'sent',
    channels: ['email', 'sms'],
    targetAudience: ['all_users'],
    sentTime: '2024-01-15T20:00:00Z',
    createdAt: '2024-01-15T19:30:00Z',
    updatedAt: '2024-01-15T20:00:00Z'
  },
  {
    id: 'msg_1234567891',
    title: '安全警报',
    content: '检测到异常登录活动，请及时检查账户安全。',
    messageType: 'alert',
    priority: 'urgent',
    status: 'sending',
    channels: ['email', 'sms', 'wechat'],
    targetAudience: ['security_team'],
    createdAt: '2024-01-15T21:00:00Z',
    updatedAt: '2024-01-15T21:00:00Z'
  },
  {
    id: 'msg_1234567892',
    title: '会议提醒',
    content: '明天上午10:00有重要会议，请准时参加。',
    messageType: 'reminder',
    priority: 'high',
    status: 'pending',
    channels: ['email'],
    targetAudience: ['project_team'],
    scheduledTime: '2024-01-16T09:30:00Z',
    createdAt: '2024-01-15T18:00:00Z',
    updatedAt: '2024-01-15T18:00:00Z'
  }
];

// 中间件配置
app.use(helmet());

// 性能监控中间件（在其他中间件之前）
app.use(performanceMiddleware());

// CORS配置
app.use(cors({
  origin: ['http://localhost:30033', 'http://localhost:3000', 'http://127.0.0.1:30033', 'http://127.0.0.1:3000', 'http://192.168.179.130:30033', 'http://192.168.179.130:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 限流配置 - 开发环境放宽限制
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1分钟
  max: 2000, // 限制每个IP 1分钟内最多2000个请求（开发环境放宽）
  message: '请求过于频繁，请稍后再试',
  standardHeaders: true,
  legacyHeaders: false,
  // 开发环境跳过某些路径的限流
  skip: (req) => {
    // 跳过健康检查和状态检查的限流
    return req.path === '/api/health' || req.path === '/api/status';
  }
});
app.use('/api/', limiter);

// 健康检查接口
app.get('/api/health', async (req, res) => {
  try {
    // 检查数据库连接
    const { Database } = require('./config/database');
    const dbConnected = await Database.checkConnection();
    
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      service: 'Message Distribution System',
      database: {
        connected: dbConnected,
        status: dbConnected ? 'healthy' : 'unhealthy'
      }
    });
  } catch (error) {
    console.error('❌ 健康检查失败:', error);
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      service: 'Message Distribution System',
      database: {
        connected: false,
        status: 'unhealthy',
        error: error.message
      }
    });
  }
});

// 系统状态接口
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});

// 性能监控接口
app.get('/api/performance', (req, res) => {
  try {
    const performanceStats = getPerformanceStats();
    const cacheStats = cacheService.getStats();
    const cacheHealth = cacheService.getHealth();
    const optimizationSuggestions = getOptimizationSuggestions();

    res.json({
      code: 200,
      message: '性能数据获取成功',
      data: {
        performance: performanceStats,
        cache: {
          stats: cacheStats,
          health: cacheHealth
        },
        suggestions: optimizationSuggestions,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('获取性能数据失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取性能数据失败',
      data: null
    });
  }
});

// 缓存管理接口
app.post('/api/cache/clear', (req, res) => {
  try {
    const { type } = req.body;
    
    if (type === 'all') {
      cacheService.clearAll();
      res.json({
        code: 200,
        message: '所有缓存已清空',
        data: null
      });
    } else {
      res.status(400).json({
        code: 400,
        message: '无效的缓存类型',
        data: null
      });
    }
  } catch (error) {
    console.error('清空缓存失败:', error);
    res.status(500).json({
      code: 500,
      message: '清空缓存失败',
      data: null
    });
  }
});

// 缓存统计接口
app.get('/api/cache/stats', (req, res) => {
  try {
    const stats = cacheService.getStats();
    const health = cacheService.getHealth();
    
    res.json({
      code: 200,
      message: '缓存统计获取成功',
      data: {
        stats,
        health,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('获取缓存统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取缓存统计失败',
      data: null
    });
  }
});

// 消息发送接口
app.post('/api/message/send', (req, res) => {
  try {
    const { senderInfo, messageContent, receiverInfo, messageType, urgencyLevel, channels, scheduledTime } = req.body;
    
    // 基本验证
    if (!senderInfo || !messageContent || !receiverInfo || !messageType || !urgencyLevel) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }

    // 生成消息ID
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // 构造新消息对象
    const newMessage = {
      id: messageId,
      title: messageContent.substring(0, 50) + (messageContent.length > 50 ? '...' : ''), // 简单处理标题
      content: messageContent,
      messageType: messageType,
      priority: urgencyLevel,
      status: 'pending',
      channels: channels || ['email'],
      targetAudience: receiverInfo.receiverId ? receiverInfo.receiverId.split(',') : ['all_users'],
      scheduledTime: scheduledTime,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // 添加到数据存储
    messageStore.push(newMessage);
    
    res.json({
      code: 200,
      message: '消息发送成功',
      data: newMessage
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 消息查询接口
app.get('/api/message/query', (req, res) => {
  try {
    const { 
      messageId, 
      pageNum = 1, 
      pageSize = 20,
      titleContains,
      messageType,
      priority,
      status,
      startTime,
      endTime
    } = req.query;
    
    // 使用动态数据存储
    let filteredMessages = [...messageStore];
    
    if (titleContains) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.title.toLowerCase().includes(titleContains.toLowerCase())
      );
    }
    
    if (messageType) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.messageType === messageType
      );
    }
    
    if (priority) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.priority === priority
      );
    }
    
    if (status) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.status === status
      );
    }

    // 日期范围过滤
    if (startTime) {
      const startDate = new Date(startTime);
      filteredMessages = filteredMessages.filter(msg => {
        const msgDate = new Date(msg.createdAt);
        return msgDate >= startDate;
      });
    }

    if (endTime) {
      const endDate = new Date(endTime);
      endDate.setHours(23, 59, 59, 999); // 设置为当天的最后一刻
      filteredMessages = filteredMessages.filter(msg => {
        const msgDate = new Date(msg.createdAt);
        return msgDate <= endDate;
      });
    }

    // 分页处理
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    const start = (page - 1) * size;
    const end = start + size;
    const paginatedMessages = filteredMessages.slice(start, end);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: paginatedMessages,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: filteredMessages.length,
          totalPages: Math.ceil(filteredMessages.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 消息更新接口
app.put('/api/message/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, messageType, priority, channels, targetAudience, scheduledTime } = req.body;
    
    // 基本验证
    if (!title || !content || !messageType || !priority || !channels || !targetAudience) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }

    // 查找要更新的消息
    const messageIndex = messageStore.findIndex(msg => msg.id === id);
    if (messageIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '消息不存在',
        data: null
      });
    }

    // 更新消息
    const originalMessage = messageStore[messageIndex];
    const updatedMessage = {
      ...originalMessage,
      title,
      content,
      messageType,
      priority,
      channels,
      targetAudience,
      scheduledTime,
      updatedAt: new Date().toISOString()
    };
    
    // 更新数据存储
    messageStore[messageIndex] = updatedMessage;
    
    res.json({
      code: 200,
      message: '消息更新成功',
      data: updatedMessage
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 消息删除接口
app.delete('/api/message/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找要删除的消息
    const messageIndex = messageStore.findIndex(msg => msg.id === id);
    if (messageIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '消息不存在',
        data: null
      });
    }
    
    // 从数据存储中删除消息
    messageStore.splice(messageIndex, 1);
    console.log(`删除消息ID: ${id}`);
    
    res.json({
      code: 200,
      message: '消息删除成功',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 消息详情接口
app.get('/api/message/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 从数据存储中查找消息
    const messageDetail = messageStore.find(msg => msg.id === id);
    if (!messageDetail) {
      return res.status(404).json({
        code: 404,
        message: '消息不存在',
        data: null
      });
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: messageDetail
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 规则管理接口（模拟）
app.get('/api/rule/list', (req, res) => {
  try {
    const mockRules = [
      {
        ruleId: 'rule_001',
        ruleName: '紧急工作通知规则',
        ruleStatus: 'enabled',
        messageType: ['work'],
        urgencyLevel: ['urgent'],
        channels: ['sms', 'wechat', 'email'],
        priority: 1
      },
      {
        ruleId: 'rule_002',
        ruleName: '一般通知规则',
        ruleStatus: 'enabled',
        messageType: ['work', 'marketing'],
        urgencyLevel: ['normal'],
        channels: ['wechat', 'email'],
        priority: 2
      }
    ];

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: mockRules,
        total: mockRules.length
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 内存中的通道数据存储（模拟数据库）
let channelStore = [
  {
    id: 'sms_001',
    name: '阿里云短信通道',
    type: 'sms',
    status: 'normal',
    vendor: '阿里云',
    hasCostTag: true,
    costPerMessage: 0.0500,
    monthlyBudget: 1000.00,
    currentBalance: 500.00,
    balanceAlertThreshold: 100.00,
    balanceAlertEnabled: true,
    monthlyUsageCount: 0,
    monthlyUsageAmount: 0.00,
    lastBalanceUpdate: '2024-01-15T10:00:00Z',
    config: {
      accessKeyId: '******',
      accessKeySecret: '******',
      signName: '企业通知'
    },
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'sms_002',
    name: '腾讯云短信通道',
    type: 'sms',
    status: 'normal',
    vendor: '腾讯云',
    hasCostTag: true,
    costPerMessage: 0.0450,
    monthlyBudget: 1500.00,
    currentBalance: 800.00,
    balanceAlertThreshold: 150.00,
    balanceAlertEnabled: true,
    monthlyUsageCount: 0,
    monthlyUsageAmount: 0.00,
    lastBalanceUpdate: '2024-01-15T10:30:00Z',
    config: {
      secretId: '******',
      secretKey: '******',
      sdkAppId: '******',
      signName: '企业通知'
    },
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T10:30:00Z'
  },
  {
    id: 'wecom_001',
    name: '企业微信通知通道',
    type: 'wecom',
    status: 'normal',
    vendor: '腾讯',
    hasCostTag: false,
    costPerMessage: 0.0000,
    monthlyBudget: 0.00,
    currentBalance: 0.00,
    balanceAlertThreshold: 0.00,
    balanceAlertEnabled: false,
    monthlyUsageCount: 1234,
    monthlyUsageAmount: 0.00,
    lastBalanceUpdate: '2024-01-15T10:00:00Z',
    config: {
      corpId: 'ww1234567890abcdef',
      agentId: '1000001',
      secret: 'abcdef1234567890abcdef1234567890',
      safe: 0,
      enableDuplicateCheck: 1,
      duplicateCheckInterval: 1800,
      securityLevel: 'plain',
      supportedMessageTypes: ['text', 'markdown', 'textcard'],
      token: 'wechat_token_123',
      encodingAESKey: 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890'
    },
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  }
];

// 充值记录存储
let balanceRecords = [];

// 根据操作记录计算真实余额
const calculateRealBalance = async (channelId) => {
  try {
    const { Pool } = require('pg');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public',
      ssl: false
    });
    
    // 查询该通道的最新操作记录
    const query = `
      SELECT balance_after, created_time 
      FROM channel_cost_records 
      WHERE channel_id = $1 
      ORDER BY created_time DESC 
      LIMIT 1
    `;
    
    const result = await pool.query(query, [channelId]);
    pool.end();
    
    if (result.rows.length > 0) {
      return parseFloat(result.rows[0].balance_after);
    }
    
    return 0; // 如果没有操作记录，返回0
  } catch (error) {
    console.error('计算真实余额失败:', error);
    return 0;
  }
};

// 通道查询接口
app.get("/api/channel/query", async (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, nameContains, type, status, vendor, startTime, endTime } = req.query;
    
    // 过滤数据
    let filteredChannels = [...channelStore];
    
    if (nameContains) {
      filteredChannels = filteredChannels.filter(channel => 
        channel.name.toLowerCase().includes(nameContains.toLowerCase())
      );
    }
    
    if (type) {
      filteredChannels = filteredChannels.filter(channel => 
        channel.type === type
      );
    }
    
    if (status) {
      filteredChannels = filteredChannels.filter(channel => 
        channel.status === status
      );
    }
    
    if (vendor) {
      filteredChannels = filteredChannels.filter(channel => 
        channel.vendor === vendor
      );
    }

    // 收费标签过滤
    if (req.query.hasCostTag !== undefined) {
      const hasCostTag = req.query.hasCostTag === 'true';
      filteredChannels = filteredChannels.filter(channel => 
        channel.hasCostTag === hasCostTag
      );
    }
    

    // 日期范围过滤
    if (startTime) {
      const startDate = new Date(startTime);
      filteredChannels = filteredChannels.filter(channel => {
        const channelDate = new Date(channel.createdAt);
        return channelDate >= startDate;
      });
    }

    if (endTime) {
      const endDate = new Date(endTime);
      endDate.setHours(23, 59, 59, 999); // 设置为当天的最后一刻
      filteredChannels = filteredChannels.filter(channel => {
        const channelDate = new Date(channel.createdAt);
        return channelDate <= endDate;
      });
    }
    
    // 分页处理
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    const start = (page - 1) * size;
    const end = start + size;
    const paginatedChannels = filteredChannels.slice(start, end);

    // 为每个通道计算真实余额
    const channelsWithRealBalance = await Promise.all(
      paginatedChannels.map(async (channel) => {
        if (channel.hasCostTag) {
          const realBalance = await calculateRealBalance(channel.id);
          return {
            ...channel,
            currentBalance: realBalance,
            lastBalanceUpdate: new Date().toISOString()
          };
        }
        return channel;
      })
    );

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: channelsWithRealBalance,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: filteredChannels.length,
          totalPages: Math.ceil(filteredChannels.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道创建接口
app.post('/api/channel/create', (req, res) => {
  try {
    console.log('收到通道创建请求:', req.body);
    
    const { 
      name, 
      type, 
      vendor, 
      config, 
      hasCostTag,
      costPerMessage, 
      monthlyBudget, 
      currentBalance, 
      balanceAlertThreshold, 
      balanceAlertEnabled 
    } = req.body;
    
    // 基本验证
    if (!name || !type || !vendor) {
      console.log('缺少必要参数:', { name, type, vendor });
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数: name, type, vendor',
        data: null
      });
    }
    
    // 检查名称是否重复
    const existingChannel = channelStore.find(channel => channel.name === name);
    if (existingChannel) {
      console.log('通道名称已存在:', name);
      return res.status(400).json({
        code: 400,
        message: '通道名称已存在',
        data: null
      });
    }
    
    // 验证通道类型
    const validTypes = ['email', 'sms', 'wechat', 'wecom', 'dingtalk'];
    if (!validTypes.includes(type)) {
      console.log('无效的通道类型:', type);
      return res.status(400).json({
        code: 400,
        message: `无效的通道类型: ${type}，支持的类型: ${validTypes.join(', ')}`,
        data: null
      });
    }
    
    // 创建新通道
    const newChannel = {
      id: `channel_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      type,
      vendor: vendor.trim(),
      status: 'normal',
      hasCostTag: hasCostTag || false,
      costPerMessage: costPerMessage || 0.0000,
      monthlyBudget: monthlyBudget || 0.00,
      currentBalance: currentBalance || 0.00,
      balanceAlertThreshold: balanceAlertThreshold || 100.00,
      balanceAlertEnabled: balanceAlertEnabled !== undefined ? balanceAlertEnabled : true,
      monthlyUsageCount: 0,
      monthlyUsageAmount: 0.00,
      lastBalanceUpdate: new Date().toISOString(),
      config: config || {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    console.log('创建新通道:', newChannel);
    channelStore.push(newChannel);
    
    // 如果是付费通道，自动同步到供应商余额管理
    if (newChannel.hasCostTag) {
      try {
        // 检查是否已存在该供应商的余额记录
        const existingBalance = vendorBalanceStore.find(
          balance => balance.vendorName === newChannel.vendor && balance.channelId === newChannel.id
        );
        
        if (!existingBalance) {
          // 创建新的供应商余额记录
          const newVendorBalance = {
            id: `vendor_balance_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            vendorName: newChannel.vendor,
            channelId: newChannel.id,
            channelName: newChannel.name,
            channelType: newChannel.type,
            currentBalance: newChannel.currentBalance,
            monthlyBudget: newChannel.monthlyBudget,
            monthlyUsageAmount: 0.00,
            monthlyUsageCount: 0,
            costPerMessage: newChannel.costPerMessage,
            balanceAlertThreshold: newChannel.balanceAlertThreshold,
            balanceAlertEnabled: newChannel.balanceAlertEnabled,
            lastBalanceUpdate: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          vendorBalanceStore.push(newVendorBalance);
          console.log('自动创建供应商余额记录:', newVendorBalance);
        }
      } catch (error) {
        console.error('同步付费通道到供应商余额管理失败:', error);
        // 不影响通道创建的成功响应
      }
    }
    
    res.json({
      code: 200,
      message: '创建成功',
      data: newChannel
    });
  } catch (error) {
    console.error('通道创建失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道更新接口
app.put('/api/channel/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, vendor, config, status, hasCostTag, costPerMessage, monthlyLimit, balanceAlertThreshold, monthlyBudget, balanceAlertEnabled } = req.body;
    
    // 查找要更新的通道
    const channelIndex = channelStore.findIndex(channel => channel.id === id);
    if (channelIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在',
        data: null
      });
    }
    
    // 检查名称是否重复（排除当前通道）
    if (name) {
      const existingChannel = channelStore.find(channel => 
        channel.name === name && channel.id !== id
      );
      if (existingChannel) {
        return res.status(400).json({
          code: 400,
          message: '通道名称已存在',
          data: null
        });
      }
    }
    
    // 更新通道
    const originalChannel = channelStore[channelIndex];
    const updatedChannel = {
      ...originalChannel,
      name: name || originalChannel.name,
      type: type || originalChannel.type,
      vendor: vendor || originalChannel.vendor,
      hasCostTag: hasCostTag !== undefined ? hasCostTag : originalChannel.hasCostTag,
      costPerMessage: costPerMessage !== undefined ? costPerMessage : originalChannel.costPerMessage,
      monthlyLimit: monthlyLimit !== undefined ? monthlyLimit : originalChannel.monthlyLimit,
      balanceAlertThreshold: balanceAlertThreshold !== undefined ? balanceAlertThreshold : originalChannel.balanceAlertThreshold,
      monthlyBudget: monthlyBudget !== undefined ? monthlyBudget : originalChannel.monthlyBudget,
      balanceAlertEnabled: balanceAlertEnabled !== undefined ? balanceAlertEnabled : originalChannel.balanceAlertEnabled,
      config: config || originalChannel.config,
      status: status || originalChannel.status,
      updatedAt: new Date().toISOString()
    };
    
    channelStore[channelIndex] = updatedChannel;
    
    res.json({
      code: 200,
      message: '更新成功',
      data: updatedChannel
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道删除接口
app.delete('/api/channel/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找要删除的通道
    const channelIndex = channelStore.findIndex(channel => channel.id === id);
    if (channelIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在',
        data: null
      });
    }
    
    // 删除通道
    channelStore.splice(channelIndex, 1);
    
    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道详情接口
app.get('/api/channel/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找通道
    const channel = channelStore.find(channel => channel.id === id);
    if (!channel) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在',
        data: null
      });
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: channel
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道连接测试接口
app.post('/api/channel/:id/test/connection', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找通道
    const channel = channelStore.find(channel => channel.id === id);
    if (!channel) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在',
        data: null
      });
    }
    
    // 模拟连接测试过程
    setTimeout(() => {
      const success = Math.random() > 0.1; // 90%成功率
      res.json({
        code: 200,
        message: success ? '连接测试成功' : '连接测试失败',
        data: {
          success: success,
          responseTime: Math.random() * 1000 + 100,
          message: success ? '通道连接正常' : '连接超时或配置错误',
          connection: {
            connected: success,
            responseTime: Math.random() * 1000 + 100,
            errorMessage: success ? null : '连接超时或配置错误',
            configValid: success
          }
        }
      });
    }, 1000);
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道模板测试接口
app.post('/api/channel/:id/test/template', (req, res) => {
  try {
    const { id } = req.params;
    const { templateId, variables } = req.body;
    
    // 查找通道
    const channel = channelStore.find(channel => channel.id === id);
    if (!channel) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在',
        data: null
      });
    }
    
    // 模拟模板测试过程
    setTimeout(() => {
      const success = Math.random() > 0.05; // 95%成功率
      res.json({
        code: 200,
        message: success ? '模板测试成功' : '模板测试失败',
        data: {
          success: success,
          responseTime: Math.random() * 500 + 50,
          message: success ? '模板渲染成功' : '模板变量错误或格式问题',
          template: {
            rendered: success,
            content: success ? {
              sms: `【企业通知】测试短信内容 ${variables?.testVar || ''}`,
              email: `<h3>测试邮件</h3><p>这是测试邮件内容 ${variables?.testVar || ''}</p>`,
              wechat: {
                title: '测试微信消息',
                content: `这是测试微信内容 ${variables?.testVar || ''}`
              }
            } : {},
            variables: variables || {},
            errors: success ? [] : ['模板变量未定义或格式错误']
          }
        }
      });
    }, 800);
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道完整流程测试接口
app.post('/api/channel/:id/test/full', (req, res) => {
  try {
    const { id } = req.params;
    const { templateId, variables, receiverInfo } = req.body;
    
    // 查找通道
    const channel = channelStore.find(channel => channel.id === id);
    if (!channel) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在',
        data: null
      });
    }
    
    // 模拟完整流程测试
    setTimeout(() => {
      const success = Math.random() > 0.15; // 85%成功率
      res.json({
        code: 200,
        message: success ? '完整测试成功' : '完整测试失败',
        data: {
          success: success,
          responseTime: Math.random() * 2000 + 500,
          message: success ? '消息发送成功' : '发送失败，请检查配置',
          full: {
            messageId: success ? `msg_${Date.now()}` : null,
            sentChannels: success ? [channel.type] : [],
            failedChannels: success ? [] : [channel.type],
            totalTime: Math.random() * 2000 + 500,
            details: {
              channelType: channel.type,
              receiverInfo: receiverInfo,
              templateId: templateId,
              variables: variables
            }
          }
        }
      });
    }, 1500);
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 兼容旧接口
app.post('/api/channel/:id/test', (req, res) => {
  // 重定向到连接测试接口
  req.url = req.url.replace('/test', '/test/connection');
  return app._router.handle(req, res);
});

// 内存中的通道配置数据存储（模拟数据库）
let channelConfigStore = [
  {
    id: 'config_001',
    configName: '阿里云短信配置',
    channelId: 'sms_001',
    channelName: '阿里云短信通道',
    supplier: '阿里云',
    params: {
      accessKeyId: 'LTAI_xxx',
      accessKeySecret: 'xxx',
      signName: '企业通知',
      templateCode: 'SMS_123456'
    },
    status: 'enabled',
    remark: '阿里云短信服务配置',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'config_002',
    configName: '腾讯云短信配置',
    channelId: 'sms_002',
    channelName: '腾讯云短信通道',
    supplier: '腾讯云',
    params: {
      secretId: 'xxx',
      secretKey: 'xxx',
      sdkAppId: 'xxx',
      signName: '企业通知'
    },
    status: 'enabled',
    remark: '腾讯云短信服务配置',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T10:30:00Z'
  },
  {
    id: 'config_003',
    configName: '企业邮箱配置',
    channelId: 'email_001',
    channelName: '企业邮箱通道',
    supplier: '自建',
    params: {
      smtpHost: 'smtp.company.com',
      smtpPort: 465,
      username: 'notice@company.com',
      password: 'xxx',
      ssl: true
    },
    status: 'disabled',
    remark: '企业自建邮件服务器配置',
    createdAt: '2024-01-15T12:00:00Z',
    updatedAt: '2024-01-15T12:00:00Z'
  },
  {
    id: 'config_004',
    configName: 'SendGrid邮件配置',
    channelId: 'email_002',
    channelName: '营销邮件通道',
    supplier: 'SendGrid',
    params: {
      apiKey: 'xxx',
      fromEmail: 'marketing@company.com',
      fromName: '企业营销'
    },
    status: 'enabled',
    remark: 'SendGrid营销邮件配置',
    createdAt: '2024-01-15T12:30:00Z',
    updatedAt: '2024-01-15T12:30:00Z'
  },
  {
    id: 'config_005',
    configName: '企业微信配置',
    channelId: 'wechat_001',
    channelName: '企业微信通道',
    supplier: '腾讯',
    params: {
      corpId: 'ww_xxx',
      agentId: '1000001',
      secret: 'xxx',
      apiUrl: 'https://qyapi.weixin.qq.com'
    },
    status: 'enabled',
    remark: '企业微信应用配置',
    createdAt: '2024-01-15T11:00:00Z',
    updatedAt: '2024-01-15T11:00:00Z'
  },
  {
    id: 'config_006',
    configName: '钉钉配置',
    channelId: 'dingtalk_001',
    channelName: '钉钉通知通道',
    supplier: '钉钉',
    params: {
      appKey: 'xxx',
      appSecret: 'xxx',
      agentId: 'xxx',
      apiUrl: 'https://oapi.dingtalk.com'
    },
    status: 'enabled',
    remark: '钉钉应用配置',
    createdAt: '2024-01-16T09:00:00Z',
    updatedAt: '2024-01-16T09:00:00Z'
  }
];

// 通道配置查询接口
app.get("/api/channel-configs/query", (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, configName, channelId, supplier, status, startTime, endTime } = req.query;
    
    // 过滤数据
    let filteredConfigs = [...channelConfigStore];
    
    if (configName) {
      filteredConfigs = filteredConfigs.filter(config => 
        config.configName.toLowerCase().includes(configName.toLowerCase())
      );
    }
    
    if (channelId) {
      filteredConfigs = filteredConfigs.filter(config => 
        config.channelId === channelId
      );
    }
    
    if (supplier) {
      filteredConfigs = filteredConfigs.filter(config => 
        config.supplier && config.supplier.toLowerCase().includes(supplier.toLowerCase())
      );
    }
    
    if (status) {
      filteredConfigs = filteredConfigs.filter(config => 
        config.status === status
      );
    }

    // 日期范围过滤
    if (startTime) {
      const startDate = new Date(startTime);
      filteredConfigs = filteredConfigs.filter(config => {
        const configDate = new Date(config.createdAt);
        return configDate >= startDate;
      });
    }

    if (endTime) {
      const endDate = new Date(endTime);
      endDate.setHours(23, 59, 59, 999);
      filteredConfigs = filteredConfigs.filter(config => {
        const configDate = new Date(config.createdAt);
        return configDate <= endDate;
      });
    }
    
    // 分页处理
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    const start = (page - 1) * size;
    const end = start + size;
    const paginatedConfigs = filteredConfigs.slice(start, end);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: paginatedConfigs,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: filteredConfigs.length,
          totalPages: Math.ceil(filteredConfigs.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道配置创建接口
app.post('/api/channel-configs/create', (req, res) => {
  try {
    const { configName, channelId, supplier, params, status, remark } = req.body;
    
    // 基本验证
    if (!configName || !channelId || !supplier || !params) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }
    
    // 检查配置名称是否重复
    const existingConfig = channelConfigStore.find(config => config.configName === configName);
    if (existingConfig) {
      return res.status(400).json({
        code: 400,
        message: '配置名称已存在',
        data: null
      });
    }
    
    // 获取通道名称
    const channel = channelStore.find(ch => ch.id === channelId);
    const channelName = channel ? channel.name : '';
    
    // 验证通道是否存在
    if (!channel) {
      return res.status(400).json({
        code: 400,
        message: '关联的通道不存在',
        data: null
      });
    }
    
    // 创建新配置
    const newConfig = {
      id: `config_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      configName,
      channelId,
      channelName,
      supplier,
      params,
      status: status || 'enabled',
      remark: remark || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    channelConfigStore.push(newConfig);
    
    res.json({
      code: 200,
      message: '创建成功',
      data: newConfig
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道配置更新接口
app.put('/api/channel-configs/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { configName, channelId, supplier, params, status, remark } = req.body;
    
    // 查找要更新的配置
    const configIndex = channelConfigStore.findIndex(config => config.id === id);
    if (configIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '配置不存在',
        data: null
      });
    }
    
    // 检查配置名称是否重复（排除当前配置）
    if (configName) {
      const existingConfig = channelConfigStore.find(config => 
        config.configName === configName && config.id !== id
      );
      if (existingConfig) {
        return res.status(400).json({
          code: 400,
          message: '配置名称已存在',
          data: null
        });
      }
    }
    
    // 获取通道名称
    const channel = channelStore.find(ch => ch.id === channelId);
    const channelName = channel ? channel.name : '';
    
    // 验证通道是否存在（如果提供了channelId）
    if (channelId && !channel) {
      return res.status(400).json({
        code: 400,
        message: '关联的通道不存在',
        data: null
      });
    }
    
    // 更新配置
    const originalConfig = channelConfigStore[configIndex];
    const updatedConfig = {
      ...originalConfig,
      configName: configName || originalConfig.configName,
      channelId: channelId || originalConfig.channelId,
      channelName: channelName || originalConfig.channelName,
      supplier: supplier || originalConfig.supplier,
      params: params || originalConfig.params,
      status: status || originalConfig.status,
      remark: remark !== undefined ? remark : originalConfig.remark,
      updatedAt: new Date().toISOString()
    };
    
    channelConfigStore[configIndex] = updatedConfig;
    
    res.json({
      code: 200,
      message: '更新成功',
      data: updatedConfig
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道配置删除接口
app.delete('/api/channel-configs/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找要删除的配置
    const configIndex = channelConfigStore.findIndex(config => config.id === id);
    if (configIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '配置不存在',
        data: null
      });
    }
    
    // 删除配置
    channelConfigStore.splice(configIndex, 1);
    
    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道配置详情接口
app.get('/api/channel-configs/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找配置
    const config = channelConfigStore.find(config => config.id === id);
    if (!config) {
      return res.status(404).json({
        code: 404,
        message: '配置不存在',
        data: null
      });
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: config
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道配置复制接口
app.post('/api/channel-configs/:id/copy', (req, res) => {
  try {
    const { id } = req.params;
    const { newConfigName } = req.body;
    
    if (!newConfigName) {
      return res.status(400).json({
        code: 400,
        message: '缺少新配置名称',
        data: null
      });
    }
    
    // 查找要复制的配置
    const originalConfig = channelConfigStore.find(config => config.id === id);
    if (!originalConfig) {
      return res.status(404).json({
        code: 404,
        message: '配置不存在',
        data: null
      });
    }
    
    // 检查新配置名称是否重复
    const existingConfig = channelConfigStore.find(config => config.configName === newConfigName);
    if (existingConfig) {
      return res.status(400).json({
        code: 400,
        message: '配置名称已存在',
        data: null
      });
    }
    
    // 创建复制的配置
    const copiedConfig = {
      ...originalConfig,
      id: `config_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      configName: newConfigName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    channelConfigStore.push(copiedConfig);
    
    res.json({
      code: 200,
      message: '复制成功',
      data: copiedConfig
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道配置测试接口
app.post('/api/channel-configs/:id/test', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找配置
    const config = channelConfigStore.find(config => config.id === id);
    if (!config) {
      return res.status(404).json({
        code: 404,
        message: '配置不存在',
        data: null
      });
    }
    
    // 模拟测试过程
    setTimeout(() => {
      res.json({
        code: 200,
        message: '测试成功',
        data: {
          success: true,
          responseTime: Math.random() * 1000 + 100,
          message: '配置连接正常'
        }
      });
    }, 1000);
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 内存中的模板数据存储（模拟数据库）
let templateStore = [
  {
    template_id: 'tpl_001',
    template_name: '会议通知模板',
    template_type: 'wechat',
    template_content: {
      sms: '【${signature}】会议提醒：${meetingName}将于${time}开始',
      email: '<h3>会议提醒</h3><p>${meetingName}将于${time}开始</p><p>地点：${location}</p>',
      wechat: {
        title: '会议提醒',
        content: '${meetingName}将于${time}开始',
        url: '${link}'
      }
    },
    template_variables: [
      { name: 'meetingName', type: 'string', desc: '会议名称' },
      { name: 'time', type: 'datetime', desc: '会议时间' },
      { name: 'location', type: 'string', desc: '会议地点' },
      { name: 'link', type: 'string', desc: '会议链接' }
    ],
    template_status: 'enabled',
    applicable_scenario: 'meeting_reminder',
    version: 1.0,
    created_time: '2024-01-15T10:00:00Z',
    updated_time: '2024-01-15T10:00:00Z'
  },
  {
    template_id: 'tpl_002',
    template_name: '系统告警模板',
    template_type: 'sms',
    template_content: {
      sms: '【${signature}】系统告警：${systemName}出现${alertType}异常',
      email: '<h3>系统告警</h3><p>系统：${systemName}</p><p>告警类型：${alertType}</p><p>告警内容：${alertContent}</p>',
      wechat: {
        title: '系统告警',
        content: '${systemName}出现${alertType}异常',
        url: '${detailUrl}'
      }
    },
    template_variables: [
      { name: 'systemName', type: 'string', desc: '系统名称' },
      { name: 'alertType', type: 'string', desc: '告警类型' },
      { name: 'alertContent', type: 'string', desc: '告警内容' },
      { name: 'detailUrl', type: 'string', desc: '详情链接' }
    ],
    template_status: 'enabled',
    applicable_scenario: 'system_alert',
    version: 1.0,
    created_time: '2024-01-15T10:30:00Z',
    updated_time: '2024-01-15T10:30:00Z'
  },
  {
    template_id: 'tpl_003',
    template_name: '营销活动模板',
    template_type: 'wecom',
    template_content: {
      sms: '【${signature}】${activityName}活动开始啦！${description}，详情点击：${link}',
      email: '<h3>${activityName}</h3><p>${description}</p><p>活动时间：${startTime} - ${endTime}</p>',
      wechat: {
        title: '${activityName}',
        content: '${description}',
        url: '${link}'
      }
    },
    template_variables: [
      { name: 'activityName', type: 'string', desc: '活动名称' },
      { name: 'description', type: 'string', desc: '活动描述' },
      { name: 'startTime', type: 'datetime', desc: '开始时间' },
      { name: 'endTime', type: 'datetime', desc: '结束时间' },
      { name: 'link', type: 'string', desc: '活动链接' }
    ],
    template_status: 'enabled',
    applicable_scenario: 'activity_promotion',
    version: 1.0,
    created_time: '2024-01-15T11:00:00Z',
    updated_time: '2024-01-15T11:00:00Z'
  },
  {
    template_id: 'tpl_004',
    template_name: '验证码发送模板',
    template_type: 'sms',
    template_content: {
      sms: '【${signature}】您的验证码是：${code}，${expireTime}分钟内有效，请勿泄露给他人。',
      email: '<h3>验证码</h3><p>您的验证码是：<strong>${code}</strong></p><p>${expireTime}分钟内有效，请勿泄露给他人。</p>',
      wechat: {
        title: '验证码',
        content: '您的验证码是：${code}，${expireTime}分钟内有效',
        url: ''
      }
    },
    template_variables: [
      { name: 'code', type: 'string', desc: '验证码' },
      { name: 'expireTime', type: 'number', desc: '有效期（分钟）' }
    ],
    template_status: 'enabled',
    applicable_scenario: 'verification_code',
    version: 1.0,
    created_time: '2024-01-15T12:00:00Z',
    updated_time: '2024-01-15T12:00:00Z'
  },
  {
    template_id: 'tpl_005',
    template_name: '订单通知模板',
    template_type: 'dingtalk',
    template_content: {
      sms: '【${signature}】您的订单${orderNo}已${status}，金额：${amount}元',
      email: '<h3>订单通知</h3><p>订单号：${orderNo}</p><p>状态：${status}</p><p>金额：${amount}元</p>',
      wechat: {
        title: '订单通知',
        content: '您的订单${orderNo}已${status}，金额：${amount}元',
        url: '${orderUrl}'
      }
    },
    template_variables: [
      { name: 'orderNo', type: 'string', desc: '订单号' },
      { name: 'status', type: 'string', desc: '订单状态' },
      { name: 'amount', type: 'number', desc: '订单金额' },
      { name: 'orderUrl', type: 'string', desc: '订单详情链接' }
    ],
    template_status: 'enabled',
    applicable_scenario: 'order_notification',
    version: 1.0,
    created_time: '2024-01-15T13:00:00Z',
    updated_time: '2024-01-15T13:00:00Z'
  }
];

// 变量库路由
const variableRoutes = require('./routes/variableRoutes');
app.use('/api/variables', variableRoutes);

// 模板查询接口
app.get('/api/template/query', (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, template_name, template_type, template_status, applicable_scenario } = req.query;
    
    // 过滤数据
    let filteredTemplates = [...templateStore];
    
    if (template_name) {
      filteredTemplates = filteredTemplates.filter(template => 
        template.template_name.toLowerCase().includes(template_name.toLowerCase())
      );
    }
    
    if (template_type) {
      filteredTemplates = filteredTemplates.filter(template => 
        template.template_type === template_type
      );
    }
    
    if (template_status) {
      filteredTemplates = filteredTemplates.filter(template => 
        template.template_status === template_status
      );
    }
    
    if (applicable_scenario) {
      filteredTemplates = filteredTemplates.filter(template => 
        template.applicable_scenario === applicable_scenario
      );
    }
    
    // 分页处理
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    const start = (page - 1) * size;
    const end = start + size;
    const paginatedTemplates = filteredTemplates.slice(start, end);
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: paginatedTemplates,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: filteredTemplates.length,
          totalPages: Math.ceil(filteredTemplates.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 模板创建接口
app.post('/api/template/create', (req, res) => {
  try {
    const { 
      template_name, 
      template_type, 
      template_content, 
      template_variables = [], 
      template_status = 'enabled',
      applicable_scenario = 'other'
    } = req.body;
    
    // 基本验证
    if (!template_name || !template_type || !template_content) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }
    
    // 检查名称是否重复
    const existingTemplate = templateStore.find(template => template.template_name === template_name);
    if (existingTemplate) {
      return res.status(400).json({
        code: 400,
        message: '模板名称已存在',
        data: null
      });
    }
    
    // 创建新模板
    const newTemplate = {
      template_id: `tpl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      template_name,
      template_type,
      template_content,
      template_variables,
      template_status,
      applicable_scenario,
      created_time: new Date().toISOString(),
      updated_time: new Date().toISOString()
    };
    
    templateStore.push(newTemplate);
    
    res.json({
      code: 200,
      message: '创建成功',
      data: newTemplate
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 模板更新接口
app.put('/api/template/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { 
      template_name, 
      template_type, 
      template_content, 
      template_variables, 
      template_status,
      applicable_scenario
    } = req.body;
    
    // 查找要更新的模板
    const templateIndex = templateStore.findIndex(template => template.template_id === id);
    if (templateIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在',
        data: null
      });
    }
    
    // 检查名称是否重复（排除当前模板）
    if (template_name) {
      const existingTemplate = templateStore.find(template => 
        template.template_name === template_name && template.template_id !== id
      );
      if (existingTemplate) {
        return res.status(400).json({
          code: 400,
          message: '模板名称已存在',
          data: null
        });
      }
    }
    
    // 更新模板
    const originalTemplate = templateStore[templateIndex];
    const updatedTemplate = {
      ...originalTemplate,
      template_name: template_name || originalTemplate.template_name,
      template_type: template_type || originalTemplate.template_type,
      template_content: template_content || originalTemplate.template_content,
      template_variables: template_variables || originalTemplate.template_variables,
      template_status: template_status || originalTemplate.template_status,
      applicable_scenario: applicable_scenario || originalTemplate.applicable_scenario,
      updated_time: new Date().toISOString()
    };
    
    templateStore[templateIndex] = updatedTemplate;
    
    res.json({
      code: 200,
      message: '更新成功',
      data: updatedTemplate
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 模板删除接口
app.delete('/api/template/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找要删除的模板
    const templateIndex = templateStore.findIndex(template => template.template_id === id);
    if (templateIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在',
        data: null
      });
    }
    
    // 删除模板
    templateStore.splice(templateIndex, 1);
    
    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 内存中的规则数据存储（模拟数据库）
let ruleStore = [
  {
    id: 'rule_001',
    name: '系统告警规则',
    description: '当系统出现异常时自动发送告警消息',
    messageTypes: ['alert'],
    priority: 'urgent',
    channels: ['email', 'sms', 'wechat'],
    conditions: [{ field: 'system_status', operator: 'equals', value: 'error' }],
    actions: [{ type: 'send_notification', channel: 'all' }],
    isActive: true,
    hitCount: 15,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'rule_002',
    name: '营销消息规则',
    description: '针对VIP用户的营销消息分发规则',
    messageTypes: ['marketing'],
    priority: 'low',
    channels: ['email', 'wechat'],
    conditions: [{ field: 'user_type', operator: 'equals', value: 'vip' }],
    actions: [{ type: 'send_marketing', channel: 'email' }],
    isActive: true,
    hitCount: 89,
    createdAt: '2024-01-14T15:30:00Z',
    updatedAt: '2024-01-14T15:30:00Z'
  },
  {
    id: 'rule_003',
    name: '会议提醒规则',
    description: '会议开始前30分钟发送提醒',
    messageTypes: ['reminder'],
    priority: 'high',
    channels: ['email', 'sms'],
    conditions: [{ field: 'event_type', operator: 'equals', value: 'meeting' }],
    actions: [{ type: 'send_reminder', channel: 'email' }],
    isActive: false,
    hitCount: 23,
    createdAt: '2024-01-13T09:15:00Z',
    updatedAt: '2024-01-13T09:15:00Z'
  }
];

// 规则查询接口
app.get('/api/rule/query', (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, nameContains, messageType, priority, isActive, startTime, endTime } = req.query;
    
    // 过滤数据
    let filteredRules = [...ruleStore];
    
    if (nameContains) {
      filteredRules = filteredRules.filter(rule => 
        rule.name.toLowerCase().includes(nameContains.toLowerCase())
      );
    }
    
    if (messageType) {
      filteredRules = filteredRules.filter(rule => 
        rule.messageTypes.includes(messageType)
      );
    }
    
    if (priority) {
      filteredRules = filteredRules.filter(rule => 
        rule.priority === priority
      );
    }
    
    if (isActive !== undefined && isActive !== '') {
      const activeStatus = isActive === 'true';
      filteredRules = filteredRules.filter(rule => 
        rule.isActive === activeStatus
      );
    }

    // 日期范围过滤
    if (startTime) {
      const startDate = new Date(startTime);
      filteredRules = filteredRules.filter(rule => {
        const ruleDate = new Date(rule.createdAt);
        return ruleDate >= startDate;
      });
    }

    if (endTime) {
      const endDate = new Date(endTime);
      endDate.setHours(23, 59, 59, 999); // 设置为当天的最后一刻
      filteredRules = filteredRules.filter(rule => {
        const ruleDate = new Date(rule.createdAt);
        return ruleDate <= endDate;
      });
    }
    
    // 分页处理
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    const start = (page - 1) * size;
    const end = start + size;
    const paginatedRules = filteredRules.slice(start, end);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: paginatedRules,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: filteredRules.length,
          totalPages: Math.ceil(filteredRules.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 规则创建接口
app.post('/api/rule/create', (req, res) => {
  try {
    const { name, description, messageTypes, priority, channels, conditions, actions, isActive = true } = req.body;
    
    // 基本验证
    if (!name || !messageTypes || !priority || !channels) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }
    
    // 检查名称是否重复
    const existingRule = ruleStore.find(rule => rule.name === name);
    if (existingRule) {
      return res.status(400).json({
        code: 400,
        message: '规则名称已存在',
        data: null
      });
    }
    
    // 创建新规则
    const newRule = {
      id: `rule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description: description || '',
      messageTypes: Array.isArray(messageTypes) ? messageTypes : [messageTypes],
      priority,
      channels: Array.isArray(channels) ? channels : [channels],
      conditions: conditions || [],
      actions: actions || [],
      isActive,
      hitCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    ruleStore.push(newRule);
    
    res.json({
      code: 200,
      message: '创建成功',
      data: newRule
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 规则更新接口
app.put('/api/rule/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, messageTypes, priority, channels, conditions, actions, isActive } = req.body;
    
    // 查找要更新的规则
    const ruleIndex = ruleStore.findIndex(rule => rule.id === id);
    if (ruleIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '规则不存在',
        data: null
      });
    }
    
    // 检查名称是否重复（排除当前规则）
    if (name) {
      const existingRule = ruleStore.find(rule => 
        rule.name === name && rule.id !== id
      );
      if (existingRule) {
        return res.status(400).json({
          code: 400,
          message: '规则名称已存在',
          data: null
        });
      }
    }
    
    // 更新规则
    const originalRule = ruleStore[ruleIndex];
    const updatedRule = {
      ...originalRule,
      name: name || originalRule.name,
      description: description !== undefined ? description : originalRule.description,
      messageTypes: messageTypes || originalRule.messageTypes,
      priority: priority || originalRule.priority,
      channels: channels || originalRule.channels,
      conditions: conditions || originalRule.conditions,
      actions: actions || originalRule.actions,
      isActive: isActive !== undefined ? isActive : originalRule.isActive,
      updatedAt: new Date().toISOString()
    };
    
    ruleStore[ruleIndex] = updatedRule;
    
    res.json({
      code: 200,
      message: '更新成功',
      data: updatedRule
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 规则删除接口
app.delete('/api/rule/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找要删除的规则
    const ruleIndex = ruleStore.findIndex(rule => rule.id === id);
    if (ruleIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '规则不存在',
        data: null
      });
    }
    
    // 删除规则
    ruleStore.splice(ruleIndex, 1);
    
    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 规则详情接口
app.get('/api/rule/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找规则
    const rule = ruleStore.find(rule => rule.id === id);
    if (!rule) {
      return res.status(404).json({
        code: 404,
        message: '规则不存在',
        data: null
      });
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: rule
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 规则复制接口
app.post('/api/rule/:id/copy', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找要复制的规则
    const originalRule = ruleStore.find(rule => rule.id === id);
    if (!originalRule) {
      return res.status(404).json({
        code: 404,
        message: '规则不存在',
        data: null
      });
    }
    
    // 创建复制的规则
    const copiedRule = {
      ...originalRule,
      id: `rule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: `${originalRule.name}_副本`,
      hitCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    ruleStore.push(copiedRule);
    
    res.json({
      code: 200,
      message: '复制成功',
      data: copiedRule
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 规则状态切换接口
app.put('/api/rule/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    
    // 查找要更新的规则
    const ruleIndex = ruleStore.findIndex(rule => rule.id === id);
    if (ruleIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '规则不存在',
        data: null
      });
    }
    
    // 更新规则状态
    ruleStore[ruleIndex] = {
      ...ruleStore[ruleIndex],
      isActive,
      updatedAt: new Date().toISOString()
    };
    
    res.json({
      code: 200,
      message: '状态更新成功',
      data: ruleStore[ruleIndex]
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 用户数据存储
const userStore = [
  {
    id: 'user_001',
    username: 'admin',
    email: 'admin@example.com',
    phoneNumber: '13800138000',
    nickname: '系统管理员',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    gender: 'male',
    status: 'active',
    isEmailVerified: true,
    isPhoneVerified: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'user_002',
    username: 'user001',
    email: 'user001@example.com',
    phoneNumber: '13800138001',
    nickname: '张三',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user001',
    gender: 'male',
    status: 'active',
    isEmailVerified: true,
    isPhoneVerified: false,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z'
  },
  {
    id: 'user_003',
    username: 'user002',
    email: 'user002@example.com',
    phoneNumber: '13800138002',
    nickname: '李四',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user002',
    gender: 'female',
    status: 'inactive',
    isEmailVerified: false,
    isPhoneVerified: true,
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z'
  },
  {
    id: 'user_004',
    username: 'user003',
    email: 'user003@example.com',
    phoneNumber: '13800138003',
    nickname: '王五',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user003',
    gender: 'male',
    status: 'locked',
    isEmailVerified: true,
    isPhoneVerified: true,
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z'
  }
];

// 用户查询接口
app.get('/api/user/query', (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, usernameContains, emailContains, phoneContains, status, isEmailVerified, isPhoneVerified, startTime, endTime } = req.query;
    
    // 过滤数据
    let filteredUsers = [...userStore];
    
    if (usernameContains) {
      filteredUsers = filteredUsers.filter(user => 
        user.username.toLowerCase().includes(usernameContains.toLowerCase())
      );
    }
    
    if (emailContains) {
      filteredUsers = filteredUsers.filter(user => 
        user.email.toLowerCase().includes(emailContains.toLowerCase())
      );
    }
    
    if (phoneContains) {
      filteredUsers = filteredUsers.filter(user => 
        user.phoneNumber.includes(phoneContains)
      );
    }
    
    if (status) {
      filteredUsers = filteredUsers.filter(user => 
        user.status === status
      );
    }

    if (isEmailVerified !== undefined) {
      const verified = isEmailVerified === 'true';
      filteredUsers = filteredUsers.filter(user => 
        user.isEmailVerified === verified
      );
    }

    if (isPhoneVerified !== undefined) {
      const verified = isPhoneVerified === 'true';
      filteredUsers = filteredUsers.filter(user => 
        user.isPhoneVerified === verified
      );
    }

    // 日期范围过滤
    if (startTime) {
      const startDate = new Date(startTime);
      filteredUsers = filteredUsers.filter(user => {
        const userDate = new Date(user.createdAt);
        return userDate >= startDate;
      });
    }

    if (endTime) {
      const endDate = new Date(endTime);
      endDate.setHours(23, 59, 59, 999);
      filteredUsers = filteredUsers.filter(user => {
        const userDate = new Date(user.createdAt);
        return userDate <= endDate;
      });
    }
    
    // 分页处理
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    const start = (page - 1) * size;
    const end = start + size;
    const paginatedUsers = filteredUsers.slice(start, end);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: paginatedUsers,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: filteredUsers.length,
          totalPages: Math.ceil(filteredUsers.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 用户创建接口
app.post('/api/user/create', (req, res) => {
  try {
    const { username, email, phoneNumber, nickname, gender, status } = req.body;
    
    // 基本验证
    if (!username || !email || !phoneNumber) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }
    
    // 检查用户名是否重复
    const existingUser = userStore.find(user => user.username === username);
    if (existingUser) {
      return res.status(400).json({
        code: 400,
        message: '用户名已存在',
        data: null
      });
    }
    
    // 检查邮箱是否重复
    const existingEmail = userStore.find(user => user.email === email);
    if (existingEmail) {
      return res.status(400).json({
        code: 400,
        message: '邮箱已存在',
        data: null
      });
    }
    
    // 创建新用户
    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      username,
      email,
      phoneNumber,
      nickname: nickname || username,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      gender: gender || 'other',
      status: status || 'active',
      isEmailVerified: false,
      isPhoneVerified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    userStore.push(newUser);
    
    res.json({
      code: 200,
      message: '创建成功',
      data: newUser
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 用户更新接口
app.put('/api/user/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // 查找要更新的用户
    const userIndex = userStore.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在',
        data: null
      });
    }
    
    // 检查用户名是否重复（排除当前用户）
    if (updateData.username) {
      const existingUser = userStore.find(user => 
        user.username === updateData.username && user.id !== id
      );
      if (existingUser) {
        return res.status(400).json({
          code: 400,
          message: '用户名已存在',
          data: null
        });
      }
    }
    
    // 检查邮箱是否重复（排除当前用户）
    if (updateData.email) {
      const existingEmail = userStore.find(user => 
        user.email === updateData.email && user.id !== id
      );
      if (existingEmail) {
        return res.status(400).json({
          code: 400,
          message: '邮箱已存在',
          data: null
        });
      }
    }
    
    // 更新用户
    userStore[userIndex] = {
      ...userStore[userIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    res.json({
      code: 200,
      message: '更新成功',
      data: userStore[userIndex]
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 用户删除接口
app.delete('/api/user/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找要删除的用户
    const userIndex = userStore.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在',
        data: null
      });
    }
    
    // 删除用户
    userStore.splice(userIndex, 1);
    
    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 用户详情接口
app.get('/api/user/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找用户
    const user = userStore.find(user => user.id === id);
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在',
        data: null
      });
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: user
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 模板详情接口
app.get('/api/template/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找模板
    const template = templateStore.find(template => template.template_id === id);
    if (!template) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在',
        data: null
      });
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: template
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 模板渲染接口
app.post('/api/template/render', (req, res) => {
  try {
    const { templateId, variables } = req.body;
    
    // 查找模板
    const template = templateStore.find(template => template.template_id === templateId);
    if (!template) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在',
        data: null
      });
    }
    
    // 模拟模板渲染过程
    setTimeout(() => {
      const renderedContent = {};
      
      // 渲染短信内容
      if (template.template_content.sms) {
        let smsContent = template.template_content.sms;
        Object.keys(variables || {}).forEach(key => {
          smsContent = smsContent.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), variables[key]);
        });
        renderedContent.sms = smsContent;
      }
      
      // 渲染邮件内容
      if (template.template_content.email) {
        let emailContent = template.template_content.email;
        Object.keys(variables || {}).forEach(key => {
          emailContent = emailContent.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), variables[key]);
        });
        renderedContent.email = emailContent;
      }
      
      // 渲染微信内容
      if (template.template_content.wechat) {
        const wechatContent = { ...template.template_content.wechat };
        Object.keys(variables || {}).forEach(key => {
          if (wechatContent.title) {
            wechatContent.title = wechatContent.title.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), variables[key]);
          }
          if (wechatContent.content) {
            wechatContent.content = wechatContent.content.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), variables[key]);
          }
          if (wechatContent.url) {
            wechatContent.url = wechatContent.url.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), variables[key]);
          }
        });
        renderedContent.wechat = wechatContent;
      }
      
      res.json({
        code: 200,
        message: '渲染成功',
        data: renderedContent
      });
    }, 200);
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 统计接口（模拟）
app.get('/api/stats/overview', (req, res) => {
  try {
    const mockStats = {
      totalMessages: 1250,
      todayMessages: 45,
      successRate: 98.5,
      channelStats: [
        { channel: 'sms', count: 500, successRate: 99.2 },
        { channel: 'wechat', count: 400, successRate: 98.8 },
        { channel: 'email', count: 350, successRate: 97.5 }
      ],
      messageTypes: [
        { type: 'work', count: 600 },
        { type: 'marketing', count: 400 },
        { type: 'alert', count: 250 }
      ]
    };

    res.json({
      code: 200,
      message: '查询成功',
      data: mockStats
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});



// 集成认证路由
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// 集成用户管理路由
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// 集成仪表板路由
const dashboardRoutes = require('./routes/dashboardRoutes');
const statisticsRoutes = require('./routes/statisticsRoutes');
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/statistics', statisticsRoutes);

// 集成消息日志路由（暂时禁用，使用内存存储版本）
// const messageLogsRoutes = require('./routes/messageLogsRoutes');
// app.use('/api/message-logs', messageLogsRoutes);

// 集成通道管理路由
const channelRoutes = require('./routes/channelRoutes');
const channelCostRecordsRoutes = require('./routes/channelCostRecordsRoutes');
const vendorBalanceRoutes = require('./routes/vendorBalanceRoutes');
app.use('/api/channel', channelRoutes);
app.use('/api/channel-cost-records', channelCostRecordsRoutes);
app.use('/api/vendor-balances', vendorBalanceRoutes);

// 集成Prisma API路由（渐进式迁移）
const prismaRoutes = require('./routes/prisma');
app.use('/api/prisma', prismaRoutes);

// 集成企业微信验证路由
const wecomValidationRoutes = require('./routes/wecomValidationRoutes');
app.use('/api/wecom', wecomValidationRoutes);

// CKafka路由
const ckafkaRoutes = require('./routes/ckafkaRoutes');
app.use('/api/ckafka', ckafkaRoutes);

// 余额管理相关接口

// 更新通道余额
app.post('/api/balance/update', (req, res) => {
  try {
    const { channelId, amount, operationType, description } = req.body;
    
    if (!channelId || amount === undefined || !operationType) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }
    
    const channel = channelStore.find(c => c.id === channelId);
    if (!channel) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在',
        data: null
      });
    }
    
    const balanceBefore = channel.currentBalance;
    let balanceAfter = balanceBefore;
    
    switch (operationType) {
      case 'deposit': // 充值
        balanceAfter = balanceBefore + parseFloat(amount);
        break;
      case 'withdraw': // 扣费
        balanceAfter = balanceBefore - parseFloat(amount);
        if (balanceAfter < 0) {
          return res.status(400).json({
            code: 400,
            message: '余额不足',
            data: null
          });
        }
        break;
      case 'reset': // 重置
        balanceAfter = parseFloat(amount);
        break;
      default:
        return res.status(400).json({
          code: 400,
          message: '不支持的操作类型',
          data: null
        });
    }
    
    // 更新通道余额
    channel.currentBalance = balanceAfter;
    channel.lastBalanceUpdate = new Date().toISOString();
    channel.updatedAt = new Date().toISOString();
    
    // 添加充值记录
    const record = {
      id: `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      channelId,
      channelName: channel.name,
      operationType,
      amount: parseFloat(amount),
      balanceBefore,
      balanceAfter,
      description: description || `${operationType === 'deposit' ? '充值' : operationType === 'withdraw' ? '扣费' : '重置'}操作`,
      operatorId: 'system', // 可以从请求中获取实际操作用户
      createdAt: new Date().toISOString()
    };
    balanceRecords.unshift(record); // 添加到开头，最新的在前面
    
    // 检查是否需要发送警报
    if (channel.balanceAlertEnabled && balanceAfter <= channel.balanceAlertThreshold) {
      console.log(`通道 ${channel.name} 余额不足警报: 当前余额 ${balanceAfter}，阈值 ${channel.balanceAlertThreshold}`);
      // 这里可以集成实际的警报系统，如发送邮件、短信等
    }
    
    res.json({
      code: 200,
      message: '余额更新成功',
      data: {
        channelId,
        balanceBefore,
        balanceAfter,
        operationType,
        description
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取充值记录列表
app.get('/api/balance/records', (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, channelId } = req.query;
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    
    // 过滤记录
    let filteredRecords = [...balanceRecords];
    if (channelId) {
      filteredRecords = filteredRecords.filter(record => record.channelId === channelId);
    }
    
    // 分页
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;
    const paginatedRecords = filteredRecords.slice(startIndex, endIndex);
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: paginatedRecords,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: filteredRecords.length,
          totalPages: Math.ceil(filteredRecords.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取余额警报列表
app.get('/api/balance/alerts', (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, isResolved } = req.query;
    
    // 模拟余额警报数据
    const mockAlerts = channelStore
      .filter(channel => channel.balanceAlertEnabled)
      .map(channel => {
        const balance = channel.currentBalance;
        const threshold = channel.balanceAlertThreshold;
        const usage = channel.monthlyUsageAmount;
        const budget = channel.monthlyBudget;
        
        const alerts = [];
        
        if (balance <= threshold) {
          alerts.push({
            alertId: `alert_${channel.id}_low_balance`,
            channelId: channel.id,
            channelName: channel.name,
            alertType: 'low_balance',
            currentBalance: balance,
            thresholdValue: threshold,
            alertMessage: `通道 ${channel.name} 余额不足，当前余额 ¥${balance.toFixed(2)}，低于阈值 ¥${threshold.toFixed(2)}`,
            isResolved: false,
            createdTime: channel.lastBalanceUpdate
          });
        }
        
        if (budget > 0 && usage > budget) {
          alerts.push({
            alertId: `alert_${channel.id}_budget_exceeded`,
            channelId: channel.id,
            channelName: channel.name,
            alertType: 'budget_exceeded',
            currentBalance: usage,
            thresholdValue: budget,
            alertMessage: `通道 ${channel.name} 月度使用超预算，当前使用 ¥${usage.toFixed(2)}，超过预算 ¥${budget.toFixed(2)}`,
            isResolved: false,
            createdTime: channel.lastBalanceUpdate
          });
        }
        
        return alerts;
      })
      .flat()
      .filter(alert => isResolved === undefined || alert.isResolved === (isResolved === 'true'));
    
    // 分页处理
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    const start = (page - 1) * size;
    const end = start + size;
    const paginatedAlerts = mockAlerts.slice(start, end);
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: paginatedAlerts,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: mockAlerts.length,
          totalPages: Math.ceil(mockAlerts.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取通道余额统计
app.get('/api/balance/statistics', (req, res) => {
  try {
    const totalChannels = channelStore.length;
    const enabledAlerts = channelStore.filter(c => c.balanceAlertEnabled).length;
    const lowBalanceChannels = channelStore.filter(c => 
      c.balanceAlertEnabled && c.currentBalance <= c.balanceAlertThreshold
    ).length;
    const overBudgetChannels = channelStore.filter(c => 
      c.monthlyBudget > 0 && c.monthlyUsageAmount > c.monthlyBudget
    ).length;
    
    const totalBalance = channelStore.reduce((sum, c) => sum + c.currentBalance, 0);
    const totalBudget = channelStore.reduce((sum, c) => sum + c.monthlyBudget, 0);
    const totalUsage = channelStore.reduce((sum, c) => sum + c.monthlyUsageAmount, 0);
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        totalChannels,
        enabledAlerts,
        lowBalanceChannels,
        overBudgetChannels,
        totalBalance: totalBalance.toFixed(2),
        totalBudget: totalBudget.toFixed(2),
        totalUsage: totalUsage.toFixed(2),
        usagePercentage: totalBudget > 0 ? ((totalUsage / totalBudget) * 100).toFixed(1) : '0.0'
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    data: null
  });
});

// 启动HTTP服务器
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 消息分发系统服务器启动成功！`);
  console.log(`📍 服务地址: http://localhost:${PORT}`);
  console.log(`🌐 网络地址: http://192.168.179.130:${PORT}`);
  console.log(`🔍 健康检查: http://localhost:${PORT}/api/health`);
  console.log(`📊 系统状态: http://localhost:${PORT}/api/status`);

  console.log(`🔌 WebSocket服务: ws://localhost:${PORT}`);
  console.log(`⏰ 启动时间: ${new Date().toLocaleString()}`);
});

// 启动WebSocket服务
const MessageLogsWebSocket = require('./websocket/messageLogsWebSocket');
const messageLogsWS = new MessageLogsWebSocket(server);

// 将WebSocket实例添加到全局，以便其他模块可以使用
global.messageLogsWebSocket = messageLogsWS;

// 内存中的供应商余额数据存储（模拟数据库）
let vendorBalanceStore = [];

// 供应商余额查询接口
app.get('/api/vendor-balance/query', async (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, vendorName, channelType, hasBalance } = req.query;
    
    let filteredData = [...vendorBalanceStore];
    
    // 应用筛选条件
    if (vendorName) {
      filteredData = filteredData.filter(item => 
        item.vendorName.toLowerCase().includes(vendorName.toLowerCase())
      );
    }
    
    if (channelType) {
      filteredData = filteredData.filter(item => item.channelType === channelType);
    }
    
    if (hasBalance === 'true') {
      filteredData = filteredData.filter(item => item.currentBalance > 0);
    }
    
    // 分页
    const startIndex = (pageNum - 1) * pageSize;
    const endIndex = startIndex + parseInt(pageSize);
    const paginatedData = filteredData.slice(startIndex, endIndex);
    
    // 为每个供应商余额记录计算真实余额
    const dataWithRealBalance = await Promise.all(
      paginatedData.map(async (item) => {
        const realBalance = await calculateRealBalance(item.channelId);
        return {
          ...item,
          vendorBalanceId: item.id, // 添加 vendorBalanceId 字段
          currentBalance: realBalance,
          lastBalanceUpdate: new Date().toISOString()
        };
      })
    );
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: dataWithRealBalance,
        pagination: {
          pageNum: parseInt(pageNum),
          pageSize: parseInt(pageSize),
          total: filteredData.length,
          totalPages: Math.ceil(filteredData.length / pageSize)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 供应商余额创建接口
app.post('/api/vendor-balance/create', (req, res) => {
  try {
    const {
      vendorName,
      channelId,
      channelName,
      channelType,
      currentBalance,
      monthlyBudget,
      costPerMessage,
      balanceAlertThreshold,
      balanceAlertEnabled
    } = req.body;
    
    // 基本验证
    if (!vendorName || !channelId || !channelName || !channelType) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }
    
    // 检查是否已存在
    const existingBalance = vendorBalanceStore.find(
      balance => balance.vendorName === vendorName && balance.channelId === channelId
    );
    
    if (existingBalance) {
      return res.status(400).json({
        code: 400,
        message: '该供应商的通道余额记录已存在',
        data: null
      });
    }
    
    // 创建新的供应商余额记录
    const newVendorBalance = {
      id: `vendor_balance_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      vendorName,
      channelId,
      channelName,
      channelType,
      currentBalance: currentBalance || 0.00,
      monthlyBudget: monthlyBudget || 0.00,
      monthlyUsageAmount: 0.00,
      monthlyUsageCount: 0,
      costPerMessage: costPerMessage || 0.0000,
      balanceAlertThreshold: balanceAlertThreshold || 100.00,
      balanceAlertEnabled: balanceAlertEnabled !== undefined ? balanceAlertEnabled : true,
      lastBalanceUpdate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    vendorBalanceStore.push(newVendorBalance);
    
    res.json({
      code: 200,
      message: '创建成功',
      data: newVendorBalance
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 供应商余额更新接口
app.put('/api/vendor-balance/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const balanceIndex = vendorBalanceStore.findIndex(balance => balance.id === id);
    if (balanceIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '供应商余额记录不存在',
        data: null
      });
    }
    
    vendorBalanceStore[balanceIndex] = {
      ...vendorBalanceStore[balanceIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    res.json({
      code: 200,
      message: '更新成功',
      data: vendorBalanceStore[balanceIndex]
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 供应商余额删除接口
app.delete('/api/vendor-balance/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const balanceIndex = vendorBalanceStore.findIndex(balance => balance.id === id);
    if (balanceIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '供应商余额记录不存在',
        data: null
      });
    }
    
    vendorBalanceStore.splice(balanceIndex, 1);
    
    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取付费通道的供应商列表
app.get('/api/vendor-balance/paid-vendors', (req, res) => {
  try {
    // 从通道列表中获取所有付费通道的供应商
    const paidVendors = [...new Set(
      channelStore
        .filter(channel => channel.hasCostTag)
        .map(channel => channel.vendor)
    )];
    
    res.json({
      code: 200,
      message: '获取成功',
      data: paidVendors
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 同步付费通道到供应商余额管理
app.post('/api/vendor-balance/sync-paid-channels', (req, res) => {
  try {
    const paidChannels = channelStore.filter(channel => channel.hasCostTag);
    let syncCount = 0;
    
    paidChannels.forEach(channel => {
      // 检查是否已存在该供应商的余额记录
      const existingBalance = vendorBalanceStore.find(
        balance => balance.vendorName === channel.vendor && balance.channelId === channel.id
      );
      
      if (!existingBalance) {
        // 创建新的供应商余额记录
        const newVendorBalance = {
          id: `vendor_balance_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          vendorName: channel.vendor,
          channelId: channel.id,
          channelName: channel.name,
          channelType: channel.type,
          currentBalance: channel.currentBalance || 0.00,
          monthlyBudget: channel.monthlyBudget || 0.00,
          monthlyUsageAmount: channel.monthlyUsageAmount || 0.00,
          monthlyUsageCount: channel.monthlyUsageCount || 0,
          costPerMessage: channel.costPerMessage || 0.0000,
          balanceAlertThreshold: channel.balanceAlertThreshold || 100.00,
          balanceAlertEnabled: channel.balanceAlertEnabled !== undefined ? channel.balanceAlertEnabled : true,
          lastBalanceUpdate: channel.lastBalanceUpdate || new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        vendorBalanceStore.push(newVendorBalance);
        syncCount++;
      }
    });
    
    res.json({
      code: 200,
      message: `同步成功，新增 ${syncCount} 条记录`,
      data: true
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通用余额操作接口
app.post('/api/vendor-balance/:id/operation', async (req, res) => {
  try {
    const { id } = req.params;
    const { operationType, amount, description } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({
        code: 400,
        message: '操作金额必须大于0',
        data: null
      });
    }
    
    if (!operationType || !['deposit', 'withdraw', 'usage', 'refund'].includes(operationType)) {
      return res.status(400).json({
        code: 400,
        message: '无效的操作类型',
        data: null
      });
    }
    
    const balanceIndex = vendorBalanceStore.findIndex(balance => balance.id === id);
    if (balanceIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '供应商余额记录不存在',
        data: null
      });
    }
    
    const balanceBefore = vendorBalanceStore[balanceIndex].currentBalance;
    let balanceAfter = balanceBefore;
    
    // 根据操作类型计算余额变化
    switch (operationType) {
      case 'deposit':
      case 'refund':
        balanceAfter += parseFloat(amount);
        break;
      case 'withdraw':
      case 'usage':
        if (balanceBefore < parseFloat(amount)) {
          return res.status(400).json({
            code: 400,
            message: '余额不足，无法执行此操作',
            data: null
          });
        }
        balanceAfter -= parseFloat(amount);
        break;
    }
    
    // 更新余额
    vendorBalanceStore[balanceIndex].currentBalance = balanceAfter;
    vendorBalanceStore[balanceIndex].lastBalanceUpdate = new Date().toISOString();
    vendorBalanceStore[balanceIndex].updatedAt = new Date().toISOString();
    
    // 同步更新通道管理中的余额信息
    const channelIndex = channelStore.findIndex(channel => channel.id === vendorBalanceStore[balanceIndex].channelId);
    if (channelIndex !== -1) {
      channelStore[channelIndex].currentBalance = balanceAfter;
      channelStore[channelIndex].lastBalanceUpdate = new Date().toISOString();
      channelStore[channelIndex].updatedAt = new Date().toISOString();
    }
    
    // 创建操作记录并保存到数据库
    const recordId = `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const insertQuery = `
      INSERT INTO channel_cost_records (
        record_id, channel_id, channel_name, operation_type, amount, 
        balance_before, balance_after, description, operator_id, operator_name,
        vendor, vendor_balance_before, vendor_balance_after, created_time
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    `;
    
    const operationTypeMap = {
      'deposit': '充值',
      'withdraw': '扣费',
      'usage': '使用',
      'refund': '退款'
    };
    
    const recordParams = [
      recordId,
      vendorBalanceStore[balanceIndex].channelId,
      vendorBalanceStore[balanceIndex].channelName,
      operationType,
      parseFloat(amount),
      balanceBefore,
      balanceAfter,
      description || `${operationTypeMap[operationType]}操作 - 金额: ${amount}`,
      'system',
      '系统管理员',
      vendorBalanceStore[balanceIndex].vendorName,
      balanceBefore,
      balanceAfter,
      new Date().toISOString()
    ];
    
    try {
      const { Pool } = require('pg');
      const pool = new Pool({
        connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public',
        ssl: false
      });
      await pool.query(insertQuery, recordParams);
      pool.end();
    } catch (dbError) {
      console.error('保存操作记录到数据库失败:', dbError);
      // 即使数据库保存失败，也不影响余额操作
    }
    
    res.json({
      code: 200,
      message: `${operationTypeMap[operationType]}成功`,
      data: vendorBalanceStore[balanceIndex]
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 消息日志数据存储（模拟数据库）
let messageLogsStore = [
  {
    id: 'log_001',
    messageId: 'msg_1234567890',
    channelId: 'sms_001',
    channelName: '阿里云短信通道',
    channelType: 'sms',
    status: 'success',
    sentTime: '2024-01-15T20:00:00Z',
    responseTime: 150,
    cost: 0.0500,
    errorMessage: null,
    retryCount: 0,
    createdAt: '2024-01-15T20:00:00Z'
  },
  {
    id: 'log_002',
    messageId: 'msg_1234567891',
    channelId: 'wechat_001',
    channelName: '企业微信通道',
    channelType: 'wechat',
    status: 'failed',
    sentTime: '2024-01-15T21:00:00Z',
    responseTime: 5000,
    cost: 0.0000,
    errorMessage: '连接超时',
    retryCount: 3,
    createdAt: '2024-01-15T21:00:00Z'
  }
];

// 消息日志查询接口
app.get('/api/message-logs/query', (req, res) => {
  try {
    const { pageNum = 1, pageSize = 20, messageId, channelId, status, startTime, endTime } = req.query;
    
    // 过滤数据
    let filteredLogs = [...messageLogsStore];
    
    if (messageId) {
      filteredLogs = filteredLogs.filter(log => log.messageId === messageId);
    }
    
    if (channelId) {
      filteredLogs = filteredLogs.filter(log => log.channelId === channelId);
    }
    
    if (status) {
      filteredLogs = filteredLogs.filter(log => log.status === status);
    }

    // 日期范围过滤
    if (startTime) {
      const startDate = new Date(startTime);
      filteredLogs = filteredLogs.filter(log => {
        const logDate = new Date(log.sentTime);
        return logDate >= startDate;
      });
    }

    if (endTime) {
      const endDate = new Date(endTime);
      endDate.setHours(23, 59, 59, 999);
      filteredLogs = filteredLogs.filter(log => {
        const logDate = new Date(log.sentTime);
        return logDate <= endDate;
      });
    }
    
    // 分页处理
    const page = parseInt(pageNum);
    const size = parseInt(pageSize);
    const start = (page - 1) * size;
    const end = start + size;
    const paginatedLogs = filteredLogs.slice(start, end);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: paginatedLogs,
        pagination: {
          pageNum: page,
          pageSize: size,
          total: filteredLogs.length,
          totalPages: Math.ceil(filteredLogs.length / size)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 实时统计数据接口
app.get('/api/message-logs/realtime-stats', (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // 计算今日统计数据
    const todayLogs = messageLogsStore.filter(log => {
      const logDate = new Date(log.sentTime);
      return logDate >= today;
    });
    
    const totalSent = todayLogs.length;
    const successCount = todayLogs.filter(log => log.status === 'success').length;
    const failedCount = todayLogs.filter(log => log.status === 'failed').length;
    const successRate = totalSent > 0 ? ((successCount / totalSent) * 100).toFixed(2) : '0.00';
    const totalCost = todayLogs.reduce((sum, log) => sum + (log.cost || 0), 0);
    
    // 按通道类型统计
    const channelStats = {};
    todayLogs.forEach(log => {
      if (!channelStats[log.channelType]) {
        channelStats[log.channelType] = { total: 0, success: 0, failed: 0, cost: 0 };
      }
      channelStats[log.channelType].total++;
      if (log.status === 'success') {
        channelStats[log.channelType].success++;
      } else {
        channelStats[log.channelType].failed++;
      }
      channelStats[log.channelType].cost += (log.cost || 0);
    });
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        totalSent,
        successCount,
        failedCount,
        successRate: parseFloat(successRate),
        totalCost: totalCost.toFixed(4),
        channelStats,
        lastUpdate: now.toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 通道性能统计接口
app.get('/api/message-logs/channel-performance', (req, res) => {
  try {
    const { days = 7 } = req.query;
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (parseInt(days) * 24 * 60 * 60 * 1000));
    
    // 过滤指定时间范围内的日志
    const filteredLogs = messageLogsStore.filter(log => {
      const logDate = new Date(log.sentTime);
      return logDate >= startDate && logDate <= endDate;
    });
    
    // 按通道统计性能
    const performanceStats = {};
    filteredLogs.forEach(log => {
      if (!performanceStats[log.channelId]) {
        performanceStats[log.channelId] = {
          channelName: log.channelName,
          channelType: log.channelType,
          totalSent: 0,
          successCount: 0,
          failedCount: 0,
          totalResponseTime: 0,
          totalCost: 0,
          avgResponseTime: 0,
          successRate: 0
        };
      }
      
      const stats = performanceStats[log.channelId];
      stats.totalSent++;
      stats.totalResponseTime += log.responseTime;
      stats.totalCost += (log.cost || 0);
      
      if (log.status === 'success') {
        stats.successCount++;
      } else {
        stats.failedCount++;
      }
    });
    
    // 计算平均值和成功率
    Object.values(performanceStats).forEach(stats => {
      stats.avgResponseTime = stats.totalSent > 0 ? (stats.totalResponseTime / stats.totalSent).toFixed(2) : 0;
      stats.successRate = stats.totalSent > 0 ? ((stats.successCount / stats.totalSent) * 100).toFixed(2) : 0;
    });
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        period: { startDate: startDate.toISOString(), endDate: endDate.toISOString() },
        performanceStats: Object.values(performanceStats)
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 供应商成本分析接口
app.get('/api/message-logs/vendor-cost-analysis', (req, res) => {
  try {
    const { month } = req.query;
    let startDate, endDate;
    
    if (month) {
      const [year, monthNum] = month.split('-');
      startDate = new Date(parseInt(year), parseInt(monthNum) - 1, 1);
      endDate = new Date(parseInt(year), parseInt(monthNum), 0);
    } else {
      // 默认当前月
      const now = new Date();
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }
    
    // 过滤指定月份的日志
    const filteredLogs = messageLogsStore.filter(log => {
      const logDate = new Date(log.sentTime);
      return logDate >= startDate && logDate <= endDate;
    });
    
    // 按供应商统计成本
    const vendorCosts = {};
    filteredLogs.forEach(log => {
      const channel = channelStore.find(c => c.id === log.channelId);
      const vendor = channel ? channel.vendor : '未知供应商';
      
      if (!vendorCosts[vendor]) {
        vendorCosts[vendor] = {
          vendorName: vendor,
          totalSent: 0,
          totalCost: 0,
          avgCost: 0,
          channels: {}
        };
      }
      
      vendorCosts[vendor].totalSent++;
      vendorCosts[vendor].totalCost += (log.cost || 0);
      
      if (!vendorCosts[vendor].channels[log.channelType]) {
        vendorCosts[vendor].channels[log.channelType] = { sent: 0, cost: 0 };
      }
      vendorCosts[vendor].channels[log.channelType].sent++;
      vendorCosts[vendor].channels[log.channelType].cost += (log.cost || 0);
    });
    
    // 计算平均成本
    Object.values(vendorCosts).forEach(vendor => {
      vendor.avgCost = vendor.totalSent > 0 ? (vendor.totalCost / vendor.totalSent).toFixed(4) : 0;
    });
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        period: { startDate: startDate.toISOString(), endDate: endDate.toISOString() },
        vendorCosts: Object.values(vendorCosts)
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 队列状态监控接口
app.get('/api/message-logs/queue-status', (req, res) => {
  try {
    // 模拟队列状态数据
    const queueStatus = {
      pending: Math.floor(Math.random() * 50) + 10,
      processing: Math.floor(Math.random() * 20) + 5,
      completed: messageLogsStore.filter(log => log.status === 'success').length,
      failed: messageLogsStore.filter(log => log.status === 'failed').length,
      retry: messageLogsStore.filter(log => log.retryCount > 0).length,
      avgProcessingTime: 250,
      queueHealth: 'healthy',
      lastUpdate: new Date().toISOString()
    };
    
    res.json({
      code: 200,
      message: '查询成功',
      data: queueStatus
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 失败原因分析接口
app.get('/api/message-logs/failure-analysis', (req, res) => {
  try {
    const { days = 30 } = req.query;
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (parseInt(days) * 24 * 60 * 60 * 1000));
    
    // 过滤失败日志
    const failedLogs = messageLogsStore.filter(log => {
      const logDate = new Date(log.sentTime);
      return log.status === 'failed' && logDate >= startDate && logDate <= endDate;
    });
    
    // 分析失败原因
    const failureReasons = {};
    failedLogs.forEach(log => {
      const reason = log.errorMessage || '未知错误';
      if (!failureReasons[reason]) {
        failureReasons[reason] = {
          reason: reason,
          count: 0,
          channels: {},
          percentage: 0
        };
      }
      
      failureReasons[reason].count++;
      
      if (!failureReasons[reason].channels[log.channelType]) {
        failureReasons[reason].channels[log.channelType] = 0;
      }
      failureReasons[reason].channels[log.channelType]++;
    });
    
    // 计算百分比
    const totalFailures = failedLogs.length;
    Object.values(failureReasons).forEach(reason => {
      reason.percentage = totalFailures > 0 ? ((reason.count / totalFailures) * 100).toFixed(2) : 0;
    });
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        period: { startDate: startDate.toISOString(), endDate: endDate.toISOString() },
        totalFailures,
        failureReasons: Object.values(failureReasons).sort((a, b) => b.count - a.count)
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 智能推荐接口
app.get('/api/message-logs/intelligent-recommendations', (req, res) => {
  try {
    // 基于历史数据生成智能推荐
    const recommendations = [];
    
    // 分析成功率低的通道
    const channelStats = {};
    messageLogsStore.forEach(log => {
      if (!channelStats[log.channelId]) {
        channelStats[log.channelId] = { total: 0, success: 0, channelName: log.channelName };
      }
      channelStats[log.channelId].total++;
      if (log.status === 'success') {
        channelStats[log.channelId].success++;
      }
    });
    
    Object.entries(channelStats).forEach(([channelId, stats]) => {
      const successRate = (stats.success / stats.total) * 100;
      if (successRate < 80 && stats.total > 10) {
        recommendations.push({
          type: 'channel_optimization',
          title: '通道优化建议',
          description: `通道 "${stats.channelName}" 成功率较低 (${successRate.toFixed(1)}%)，建议检查配置或联系供应商`,
          priority: 'high',
          channelId
        });
      }
    });
    
    // 分析成本优化
    const totalCost = messageLogsStore.reduce((sum, log) => sum + (log.cost || 0), 0);
    if (totalCost > 1000) {
      recommendations.push({
        type: 'cost_optimization',
        title: '成本优化建议',
        description: '本月消息发送成本较高，建议优化通道选择策略',
        priority: 'medium'
      });
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        recommendations,
        totalRecommendations: recommendations.length
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 仪表板统计数据接口
app.get('/api/dashboard/stats', (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // 今日统计
    const todayLogs = messageLogsStore.filter(log => {
      const logDate = new Date(log.sentTime);
      return logDate >= today;
    });
    
    // 本月统计
    const monthLogs = messageLogsStore.filter(log => {
      const logDate = new Date(log.sentTime);
      return logDate >= thisMonth;
    });
    
    const stats = {
      today: {
        totalSent: todayLogs.length,
        successCount: todayLogs.filter(log => log.status === 'success').length,
        failedCount: todayLogs.filter(log => log.status === 'failed').length,
        totalCost: todayLogs.reduce((sum, log) => sum + (log.cost || 0), 0).toFixed(4)
      },
      month: {
        totalSent: monthLogs.length,
        successCount: monthLogs.filter(log => log.status === 'success').length,
        failedCount: monthLogs.filter(log => log.status === 'failed').length,
        totalCost: monthLogs.reduce((sum, log) => sum + (log.cost || 0), 0).toFixed(4)
      },
      system: {
        totalChannels: channelStore.length,
        activeChannels: channelStore.filter(c => c.status === 'normal').length,
        totalTemplates: templateStore.length,
        totalRules: ruleStore.length,
        activeRules: ruleStore.filter(r => r.isActive).length
      },
      lastUpdate: now.toISOString()
    };
    
    res.json({
      code: 200,
      message: '查询成功',
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 系统概览接口
app.get('/api/dashboard/overview', (req, res) => {
  try {
    const overview = {
      systemStatus: 'running',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      channels: {
        total: channelStore.length,
        byType: {
          sms: channelStore.filter(c => c.type === 'sms').length,
          email: channelStore.filter(c => c.type === 'email').length,
          wechat: channelStore.filter(c => c.type === 'wechat').length,
          dingtalk: channelStore.filter(c => c.type === 'dingtalk').length
        },
        byStatus: {
          normal: channelStore.filter(c => c.status === 'normal').length,
          maintenance: channelStore.filter(c => c.status === 'maintenance').length,
          disabled: channelStore.filter(c => c.status === 'disabled').length
        }
      },
      messages: {
        total: messageStore.length,
        byStatus: {
          pending: messageStore.filter(m => m.status === 'pending').length,
          sending: messageStore.filter(m => m.status === 'sending').length,
          sent: messageStore.filter(m => m.status === 'sent').length,
          failed: messageStore.filter(m => m.status === 'failed').length
        }
      },
      performance: {
        avgResponseTime: 250,
        successRate: 98.5,
        queueSize: 15
      },
      lastUpdate: new Date().toISOString()
    };
    
    res.json({
      code: 200,
      message: '查询成功',
      data: overview
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});



app.post('/api/auth/logout', (req, res) => {
  try {
    res.json({
      success: true,
      message: '登出成功',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      data: null
    });
  }
});

app.get('/api/auth/me', (req, res) => {
  try {
    // 模拟获取当前用户信息
    res.json({
      success: true,
      message: '查询成功',
      data: {
        id: 'user_001',
        username: 'admin',
        email: 'admin@example.com',
        nickname: '系统管理员',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        status: 'active',
        roles: ['admin'],
        permissions: ['read', 'write', 'admin']
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 批量操作接口
app.post('/api/message/batch-send', (req, res) => {
  try {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        code: 400,
        message: '消息列表不能为空',
        data: null
      });
    }
    
    const results = messages.map((message, index) => {
      const messageId = `msg_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`;
      
      // 创建新消息
      const newMessage = {
        id: messageId,
        title: message.content.substring(0, 50) + (message.content.length > 50 ? '...' : ''),
        content: message.content,
        messageType: message.messageType || 'notification',
        priority: message.urgencyLevel || 'medium',
        status: 'pending',
        channels: message.channels || ['email'],
        targetAudience: message.receiverInfo?.receiverId ? message.receiverInfo.receiverId.split(',') : ['all_users'],
        scheduledTime: message.scheduledTime,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      messageStore.push(newMessage);
      
      return {
        index,
        messageId,
        status: 'success',
        data: newMessage
      };
    });
    
    res.json({
      code: 200,
      message: '批量发送成功',
      data: {
        total: messages.length,
        success: results.length,
        results
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 消息撤回接口
app.post('/api/message/:id/recall', (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找消息
    const messageIndex = messageStore.findIndex(msg => msg.id === id);
    if (messageIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '消息不存在',
        data: null
      });
    }
    
    const message = messageStore[messageIndex];
    
    // 检查消息状态是否允许撤回
    if (message.status === 'sent') {
      return res.status(400).json({
        code: 400,
        message: '消息已发送，无法撤回',
        data: null
      });
    }
    
    // 更新消息状态为撤回
    messageStore[messageIndex] = {
      ...message,
      status: 'recalled',
      updatedAt: new Date().toISOString()
    };
    
    res.json({
      code: 200,
      message: '消息撤回成功',
      data: messageStore[messageIndex]
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 定时发送接口
app.post('/api/message/schedule', (req, res) => {
  try {
    const { 
      senderInfo, 
      messageContent, 
      receiverInfo, 
      messageType, 
      urgencyLevel, 
      channels, 
      scheduledTime 
    } = req.body;
    
    // 基本验证
    if (!senderInfo || !messageContent || !receiverInfo || !messageType || !urgencyLevel || !scheduledTime) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }
    
    // 验证定时时间
    const scheduleDate = new Date(scheduledTime);
    if (scheduleDate <= new Date()) {
      return res.status(400).json({
        code: 400,
        message: '定时时间必须大于当前时间',
        data: null
      });
    }
    
    // 生成消息ID
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // 构造定时消息
    const scheduledMessage = {
      id: messageId,
      title: messageContent.substring(0, 50) + (messageContent.length > 50 ? '...' : ''),
      content: messageContent,
      messageType: messageType,
      priority: urgencyLevel,
      status: 'scheduled',
      channels: channels || ['email'],
      targetAudience: receiverInfo.receiverId ? receiverInfo.receiverId.split(',') : ['all_users'],
      scheduledTime: scheduledTime,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // 添加到数据存储
    messageStore.push(scheduledMessage);
    
    res.json({
      code: 200,
      message: '定时消息创建成功',
      data: scheduledMessage
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 消息状态回调接口
app.post('/api/message/:id/callback', (req, res) => {
  try {
    const { id } = req.params;
    const { status, callbackUrl, callbackData } = req.body;
    
    // 查找消息
    const messageIndex = messageStore.findIndex(msg => msg.id === id);
    if (messageIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '消息不存在',
        data: null
      });
    }
    
    // 更新消息状态
    messageStore[messageIndex] = {
      ...messageStore[messageIndex],
      status: status,
      updatedAt: new Date().toISOString()
    };
    
    // 模拟回调通知
    if (callbackUrl) {
      console.log(`发送回调通知到: ${callbackUrl}`, {
        messageId: id,
        status: status,
        timestamp: new Date().toISOString(),
        data: callbackData
      });
    }
    
    res.json({
      code: 200,
      message: '状态更新成功',
      data: messageStore[messageIndex]
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 系统配置接口
app.get('/api/system/config', (req, res) => {
  try {
    const config = {
      message: {
        maxRetryCount: 3,
        retryInterval: 5000,
        maxMessageLength: 1000,
        supportedChannels: ['sms', 'email', 'wechat', 'dingtalk']
      },
      rateLimit: {
        requestsPerMinute: 2000,
        burstLimit: 100
      },
      security: {
        enableSignature: true,
        signatureExpireTime: 300,
        allowedOrigins: ['http://localhost:30033', 'http://localhost:3000']
      },
      notification: {
        enableEmailAlert: true,
        enableSmsAlert: false,
        alertThreshold: 0.8
      }
    };
    
    res.json({
      code: 200,
      message: '查询成功',
      data: config
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

app.put('/api/system/config', (req, res) => {
  try {
    const config = req.body;
    
    // 这里应该保存配置到数据库或配置文件
    console.log('更新系统配置:', config);
    
    res.json({
      code: 200,
      message: '配置更新成功',
      data: config
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 404处理 - 必须放在所有路由的最后
app.use('*', (req, res) => {
  res.status(404).json({
    code: 404,
    message: '接口不存在',
    data: null
  });
});

module.exports = app;