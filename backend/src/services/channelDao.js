const prismaService = require('./prismaService');
const smartCacheService = require('./smartCacheService');

class ChannelDao {
  constructor() {
    this.prisma = prismaService.getClient();
  }

  /**
   * 获取所有通道（优化版本，带缓存）
   */
  async getAllChannels(options = {}) {
    try {
      const {
        pageNum = 1,
        pageSize = 10,
        channelType,
        channelStatus,
        vendor,
        hasCostTag,
        useCache = true
      } = options;

      // 生成缓存键
      const cacheKey = `channels:${JSON.stringify({ pageNum, pageSize, channelType, channelStatus, vendor, hasCostTag })}`;

      // 尝试从缓存获取
      if (useCache) {
        const cached = await smartCacheService.get(cacheKey, null, { ttl: 2 * 60 * 1000 });
        if (cached) {
          return cached;
        }
      }

      // 构建查询条件
      const where = {};
      if (channelType) where.channelType = channelType;
      if (channelStatus) where.channelStatus = channelStatus;
      if (vendor) where.vendor = { contains: vendor, mode: 'insensitive' };
      // 注意：Prisma schema中没有hasCostTag字段，我们通过costPerMessage > 0来判断
      if (hasCostTag !== undefined) {
        where.costPerMessage = hasCostTag ? { gt: 0 } : { equals: 0 };
      }

      // 计算分页
      const skip = (pageNum - 1) * pageSize;

      // 并行查询总数和数据
      const [total, channels] = await Promise.all([
        this.prisma.channel.count({ where }),
        this.prisma.channel.findMany({
          where,
          select: {
            channelId: true,
            channelName: true,
            channelType: true,
            channelStatus: true,
            vendor: true,
            costPerMessage: true,
            monthlyBudget: true,
            currentBalance: true,
            balanceAlertThreshold: true,
            balanceAlertEnabled: true,
            monthlyUsageCount: true,
            monthlyUsageAmount: true,
            lastBalanceUpdate: true,
            createdTime: true,
            updatedTime: true
          },
          orderBy: { createdTime: 'desc' },
          skip,
          take: pageSize
        })
      ]);

      const result = {
        list: channels,
        pagination: {
          pageNum,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      };

      // 缓存结果（只缓存第一页和较小的页面大小）
      if (useCache && pageNum === 1 && pageSize <= 20) {
        smartCacheService.set(cacheKey, result, 2 * 60 * 1000, { preload: true });
      }

      return result;
    } catch (error) {
      console.error('获取通道列表失败:', error);
      throw error;
    }
  }

  /**
   * 根据ID获取通道
   */
  async getChannelById(channelId) {
    try {
      const channel = await this.prisma.channel.findUnique({
        where: { channelId }
      });

      return channel;
    } catch (error) {
      console.error('获取通道详情失败:', error);
      throw error;
    }
  }

  /**
   * 根据类型获取通道
   */
  async getChannelsByType(channelType) {
    try {
      const channels = await this.prisma.channel.findMany({
        where: { 
          channelType,
          channelStatus: 'enabled'
        },
        orderBy: { priorityLevel: 'asc' }
      });

      return channels;
    } catch (error) {
      console.error('根据类型获取通道失败:', error);
      throw error;
    }
  }

  /**
   * 创建通道
   */
  async createChannel(channelData) {
    try {
      const channel = await this.prisma.channel.create({
        data: {
          channelId: channelData.channel_id,
          channelName: channelData.channel_name,
          channelType: channelData.channel_type,
          channelStatus: channelData.channel_status || 'enabled',
          vendor: channelData.vendor,
          connectionConfig: channelData.connection_config,
          formatLimits: channelData.format_limits,
          allowedSystems: channelData.allowed_systems || [],
          priorityLevel: channelData.priority_level || 0,
          costPerMessage: channelData.cost_per_message || 0,
          monthlyBudget: channelData.monthly_budget || 0,
          currentBalance: channelData.current_balance || 0,
          balanceAlertThreshold: channelData.balance_alert_threshold || 100,
          balanceAlertEnabled: channelData.balance_alert_enabled !== false
        }
      });

      return channel;
    } catch (error) {
      console.error('创建通道失败:', error);
      throw error;
    }
  }

  /**
   * 更新通道
   */
  async updateChannel(channelId, updateData) {
    try {
      const channel = await this.prisma.channel.update({
        where: { channelId },
        data: updateData
      });

      return channel;
    } catch (error) {
      console.error('更新通道失败:', error);
      throw error;
    }
  }

  /**
   * 删除通道
   */
  async deleteChannel(channelId) {
    try {
      await this.prisma.channel.delete({
        where: { channelId }
      });

      return { success: true };
    } catch (error) {
      console.error('删除通道失败:', error);
      throw error;
    }
  }

  /**
   * 更新通道余额
   */
  async updateChannelBalance(channelId, newBalance, usageCount = 0, usageAmount = 0) {
    try {
      const channel = await this.prisma.channel.update({
        where: { channelId },
        data: {
          currentBalance: newBalance,
          monthlyUsageCount: {
            increment: usageCount
          },
          monthlyUsageAmount: {
            increment: usageAmount
          },
          lastBalanceUpdate: new Date()
        }
      });

      return channel;
    } catch (error) {
      console.error('更新通道余额失败:', error);
      throw error;
    }
  }

  /**
   * 创建余额监控记录
   */
  async createBalanceMonitorLog(logData) {
    try {
      const log = await this.prisma.balanceMonitorLog.create({
        data: {
          logId: logData.log_id,
          channelId: logData.channel_id,
          balanceType: logData.balance_type,
          amount: logData.amount,
          balanceBefore: logData.balance_before,
          balanceAfter: logData.balance_after,
          description: logData.description,
          operatorId: logData.operator_id
        }
      });

      return log;
    } catch (error) {
      console.error('创建余额监控记录失败:', error);
      throw error;
    }
  }

  /**
   * 创建余额警报记录
   */
  async createBalanceAlertLog(alertData) {
    try {
      const alert = await this.prisma.balanceAlertLog.create({
        data: {
          alertId: alertData.alert_id,
          channelId: alertData.channel_id,
          alertType: alertData.alert_type,
          currentBalance: alertData.current_balance,
          thresholdValue: alertData.threshold_value,
          alertMessage: alertData.alert_message
        }
      });

      return alert;
    } catch (error) {
      console.error('创建余额警报记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取通道统计
   */
  async getChannelStats() {
    try {
      const [
        totalChannels,
        enabledChannels,
        disabledChannels,
        channelsByType,
        lowBalanceChannels
      ] = await Promise.all([
        this.prisma.channel.count(),
        this.prisma.channel.count({ where: { channelStatus: 'enabled' } }),
        this.prisma.channel.count({ where: { channelStatus: 'disabled' } }),
        this.prisma.channel.groupBy({
          by: ['channelType'],
          _count: { channelId: true }
        }),
        this.prisma.channel.count({
          where: {
            currentBalance: {
              lt: 100
            },
            balanceAlertEnabled: true
          }
        })
      ]);

      return {
        totalChannels,
        enabledChannels,
        disabledChannels,
        channelsByType,
        lowBalanceChannels
      };
    } catch (error) {
      console.error('获取通道统计失败:', error);
      throw error;
    }
  }

  /**
   * 获取低余额警报
   */
  async getLowBalanceAlerts() {
    try {
      const alerts = await this.prisma.balanceAlertLog.findMany({
        where: { isResolved: false },
        include: {
          channel: true
        },
        orderBy: { createdTime: 'desc' }
      });

      return alerts;
    } catch (error) {
      console.error('获取低余额警报失败:', error);
      throw error;
    }
  }

  /**
   * 缓存预热
   */
  async warmupCache() {
    try {
      console.log('🔥 开始通道缓存预热...');
      
      // 添加预热任务
      smartCacheService.addWarmupTask({
        key: 'channels:{"pageNum":1,"pageSize":10}',
        fn: () => this.getAllChannels({ pageNum: 1, pageSize: 10, useCache: false }),
        ttl: 5 * 60 * 1000 // 5分钟
      });

      smartCacheService.addWarmupTask({
        key: 'channels:{"pageNum":1,"pageSize":20,"hasCostTag":true}',
        fn: () => this.getAllChannels({ pageNum: 1, pageSize: 20, hasCostTag: true, useCache: false }),
        ttl: 3 * 60 * 1000 // 3分钟
      });

      // 执行预热
      await smartCacheService.executeWarmupQueue();
      
      console.log('✅ 通道缓存预热完成');
    } catch (error) {
      console.error('❌ 通道缓存预热失败:', error);
    }
  }

  /**
   * 清除通道相关缓存
   */
  clearChannelCache() {
    try {
      smartCacheService.invalidateByPattern('channels:');
      console.log('🗑️ 通道缓存已清除');
    } catch (error) {
      console.error('❌ 清除通道缓存失败:', error);
    }
  }
}

module.exports = ChannelDao;
