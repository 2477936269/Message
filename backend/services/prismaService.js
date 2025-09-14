const { PrismaClient } = require('../src/generated/prisma');

// 创建Prisma客户端实例
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// 数据库服务类
class PrismaService {
  
  /**
   * 初始化数据库连接
   */
  static async init() {
    try {
      await prisma.$connect();
      console.log('✅ Prisma数据库连接成功');
    } catch (error) {
      console.error('❌ Prisma数据库连接失败:', error);
      throw error;
    }
  }

  /**
   * 关闭数据库连接
   */
  static async disconnect() {
    try {
      await prisma.$disconnect();
      console.log('✅ Prisma数据库连接已关闭');
    } catch (error) {
      console.error('❌ 关闭Prisma数据库连接失败:', error);
    }
  }

  /**
   * 健康检查
   */
  static async healthCheck() {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      console.error('数据库健康检查失败:', error);
      return false;
    }
  }

  // ==================== 用户管理 ====================
  
  /**
   * 创建用户
   */
  static async createUser(userData) {
    return await prisma.users.create({
      data: userData
    });
  }

  /**
   * 根据用户名查找用户
   */
  static async findUserByUsername(username) {
    return await prisma.users.findUnique({
      where: { username }
    });
  }

  /**
   * 根据邮箱查找用户
   */
  static async findUserByEmail(email) {
    return await prisma.users.findFirst({
      where: { email }
    });
  }

  /**
   * 根据手机号查找用户
   */
  static async findUserByPhone(phone) {
    return await prisma.users.findFirst({
      where: { phone }
    });
  }

  /**
   * 更新用户信息
   */
  static async updateUser(userId, updateData) {
    return await prisma.users.update({
      where: { id: userId },
      data: updateData
    });
  }

  /**
   * 获取用户列表
   */
  static async getUsers(filters = {}, page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const where = {};

    if (filters.username) {
      where.username = { contains: filters.username, mode: 'insensitive' };
    }
    if (filters.email) {
      where.email = { contains: filters.email, mode: 'insensitive' };
    }
    if (filters.phone) {
      where.phone = { contains: filters.phone };
    }
    if (filters.status) {
      where.status = filters.status;
    }

    const [users, total] = await Promise.all([
      prisma.users.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { created_at: 'desc' }
      }),
      prisma.users.count({ where })
    ]);

    return {
      data: users,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  // ==================== 消息管理 ====================
  
  /**
   * 创建消息
   */
  static async createMessage(messageData) {
    return await prisma.message.create({
      data: messageData
    });
  }

  /**
   * 更新消息状态
   */
  static async updateMessageStatus(messageId, status, updateData = {}) {
    return await prisma.message.update({
      where: { messageId },
      data: {
        messageStatus: status,
        updatedTime: new Date(),
        ...updateData
      }
    });
  }

  /**
   * 获取消息列表
   */
  static async getMessages(filters = {}, page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const where = {};

    if (filters.senderId) {
      where.senderId = filters.senderId;
    }
    if (filters.messageType) {
      where.messageType = filters.messageType;
    }
    if (filters.urgencyLevel) {
      where.urgencyLevel = filters.urgencyLevel;
    }
    if (filters.messageStatus) {
      where.messageStatus = filters.messageStatus;
    }
    if (filters.startTime) {
      where.createdTime = { gte: new Date(filters.startTime) };
    }
    if (filters.endTime) {
      where.createdTime = { ...where.createdTime, lte: new Date(filters.endTime) };
    }

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdTime: 'desc' }
      }),
      prisma.message.count({ where })
    ]);

    return {
      data: messages,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  /**
   * 获取消息详情
   */
  static async getMessageById(messageId) {
    return await prisma.message.findUnique({
      where: { messageId }
    });
  }

  // ==================== 通道管理 ====================
  
  /**
   * 创建通道
   */
  static async createChannel(channelData) {
    return await prisma.channel.create({
      data: channelData
    });
  }

  /**
   * 更新通道
   */
  static async updateChannel(channelId, updateData) {
    return await prisma.channel.update({
      where: { channelId },
      data: updateData
    });
  }

  /**
   * 获取通道列表
   */
  static async getChannels(filters = {}, page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const where = {};

    if (filters.channelName) {
      where.channelName = { contains: filters.channelName, mode: 'insensitive' };
    }
    if (filters.channelType) {
      where.channelType = filters.channelType;
    }
    if (filters.channelStatus) {
      where.channelStatus = filters.channelStatus;
    }
    if (filters.vendor) {
      where.vendor = { contains: filters.vendor, mode: 'insensitive' };
    }

    const [channels, total] = await Promise.all([
      prisma.channel.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdTime: 'desc' }
      }),
      prisma.channel.count({ where })
    ]);

    return {
      data: channels,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  /**
   * 获取通道详情
   */
  static async getChannelById(channelId) {
    return await prisma.channel.findUnique({
      where: { channelId }
    });
  }

  // ==================== 模板管理 ====================
  
  /**
   * 创建模板
   */
  static async createTemplate(templateData) {
    return await prisma.messageTemplate.create({
      data: templateData
    });
  }

  /**
   * 更新模板
   */
  static async updateTemplate(templateId, updateData) {
    return await prisma.messageTemplate.update({
      where: { templateId },
      data: updateData
    });
  }

  /**
   * 获取模板列表
   */
  static async getTemplates(filters = {}, page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const where = {};

    if (filters.templateName) {
      where.templateName = { contains: filters.templateName, mode: 'insensitive' };
    }
    if (filters.templateType) {
      where.templateType = filters.templateType;
    }
    if (filters.templateStatus) {
      where.templateStatus = filters.templateStatus;
    }
    if (filters.applicableScenario) {
      where.applicableScenario = filters.applicableScenario;
    }

    const [templates, total] = await Promise.all([
      prisma.messageTemplate.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdTime: 'desc' }
      }),
      prisma.messageTemplate.count({ where })
    ]);

    return {
      data: templates,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  /**
   * 获取模板详情
   */
  static async getTemplateById(templateId) {
    return await prisma.messageTemplate.findUnique({
      where: { templateId }
    });
  }

  // ==================== 规则管理 ====================
  
  /**
   * 创建规则
   */
  static async createRule(ruleData) {
    return await prisma.distributionRule.create({
      data: ruleData
    });
  }

  /**
   * 更新规则
   */
  static async updateRule(ruleId, updateData) {
    return await prisma.distributionRule.update({
      where: { ruleId },
      data: updateData
    });
  }

  /**
   * 获取规则列表
   */
  static async getRules(filters = {}, page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const where = {};

    if (filters.ruleName) {
      where.ruleName = { contains: filters.ruleName, mode: 'insensitive' };
    }
    if (filters.ruleStatus) {
      where.ruleStatus = filters.ruleStatus;
    }

    const [rules, total] = await Promise.all([
      prisma.distributionRule.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { priorityLevel: 'asc' }
      }),
      prisma.distributionRule.count({ where })
    ]);

    return {
      data: rules,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  /**
   * 获取匹配的规则
   */
  static async getMatchingRules(messageType, urgencyLevel, senderId) {
    // 这里需要根据具体的匹配逻辑来实现
    // 暂时返回所有启用的规则
    return await prisma.distributionRule.findMany({
      where: {
        ruleStatus: 'enabled'
      },
      orderBy: [
        { priorityLevel: 'asc' },
        { createdTime: 'asc' }
      ]
    });
  }

  // ==================== 消息日志 ====================
  
  /**
   * 创建发送日志
   */
  static async createSendLog(logData) {
    return await prisma.messageSendLog.create({
      data: logData
    });
  }

  /**
   * 更新发送日志
   */
  static async updateSendLog(logId, updateData) {
    return await prisma.messageSendLog.update({
      where: { logId },
      data: updateData
    });
  }

  /**
   * 获取发送日志列表
   */
  static async getSendLogs(filters = {}, page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const where = {};

    if (filters.messageId) {
      where.messageId = filters.messageId;
    }
    if (filters.channelId) {
      where.channelId = filters.channelId;
    }
    if (filters.sendStatus) {
      where.sendStatus = filters.sendStatus;
    }
    if (filters.startTime) {
      where.createdTime = { gte: new Date(filters.startTime) };
    }
    if (filters.endTime) {
      where.createdTime = { ...where.createdTime, lte: new Date(filters.endTime) };
    }

    const [logs, total] = await Promise.all([
      prisma.messageSendLog.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdTime: 'desc' }
      }),
      prisma.messageSendLog.count({ where })
    ]);

    return {
      data: logs,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  // ==================== 统计查询 ====================
  
  /**
   * 获取实时统计数据
   */
  static async getRealtimeStats() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const [
      totalSent,
      successCount,
      failedCount,
      totalCost
    ] = await Promise.all([
      // 今日发送总数
      prisma.messageSendLog.count({
        where: {
          createdTime: { gte: today }
        }
      }),
      // 今日成功数
      prisma.messageSendLog.count({
        where: {
          createdTime: { gte: today },
          sendStatus: 'success'
        }
      }),
      // 今日失败数
      prisma.messageSendLog.count({
        where: {
          createdTime: { gte: today },
          sendStatus: 'failed'
        }
      }),
      // 今日总成本（从通道成本记录计算）
      prisma.$queryRaw`
        SELECT COALESCE(SUM(amount), 0) as total_cost
        FROM channel_cost_records 
        WHERE created_time >= ${today}
      `
    ]);

    const successRate = totalSent > 0 ? ((successCount / totalSent) * 100).toFixed(2) : '0.00';
    const cost = totalCost[0]?.total_cost || 0;

    return {
      totalSent,
      successCount,
      failedCount,
      successRate: parseFloat(successRate),
      totalCost: parseFloat(cost),
      lastUpdate: now.toISOString()
    };
  }

  /**
   * 获取通道性能统计
   */
  static async getChannelPerformance(days = 7) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));

    const performanceStats = await prisma.$queryRaw`
      SELECT 
        c.channel_id,
        c.channel_name,
        c.channel_type,
        COUNT(msl.log_id) as total_sent,
        COUNT(CASE WHEN msl.send_status = 'success' THEN 1 END) as success_count,
        COUNT(CASE WHEN msl.send_status = 'failed' THEN 1 END) as failed_count,
        AVG(EXTRACT(EPOCH FROM (msl.response_time - msl.send_time)) * 1000) as avg_response_time
      FROM channels c
      LEFT JOIN message_send_logs msl ON c.channel_id = msl.channel_id 
        AND msl.created_time >= ${startDate} 
        AND msl.created_time <= ${endDate}
      GROUP BY c.channel_id, c.channel_name, c.channel_type
      ORDER BY total_sent DESC
    `;

    return performanceStats.map(stat => ({
      ...stat,
      successRate: stat.total_sent > 0 ? ((stat.success_count / stat.total_sent) * 100).toFixed(2) : '0.00',
      avgResponseTime: stat.avg_response_time ? stat.avg_response_time.toFixed(2) : 0
    }));
  }

  // ==================== 系统配置 ====================
  
  /**
   * 获取系统配置
   */
  static async getSystemConfig(configKey) {
    return await prisma.systemConfig.findUnique({
      where: { configKey }
    });
  }

  /**
   * 设置系统配置
   */
  static async setSystemConfig(configKey, configValue, configDescription = null) {
    return await prisma.systemConfig.upsert({
      where: { configKey },
      update: {
        configValue,
        configDescription,
        updatedTime: new Date()
      },
      create: {
        configKey,
        configValue,
        configDescription,
        createdTime: new Date(),
        updatedTime: new Date()
      }
    });
  }

  // ==================== 事务支持 ====================
  
  /**
   * 执行事务
   */
  static async transaction(callback) {
    return await prisma.$transaction(callback);
  }

  /**
   * 获取原始查询接口
   */
  static get raw() {
    return prisma.$queryRaw;
  }
}

module.exports = {
  PrismaService,
  prisma
};
