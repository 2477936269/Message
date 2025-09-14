const prismaService = require('./prismaService');

class SendLogDao {
  constructor() {
    this.prisma = prismaService.getClient();
  }

  /**
   * 创建发送记录
   */
  async createSendLog(logData) {
    try {
      const log = await this.prisma.messageSendLog.create({
        data: {
          messageId: logData.message_id,
          channelId: logData.channel_id,
          channelType: logData.channel_type,
          sendContent: logData.send_content,
          maxRetryCount: logData.max_retry_count || 3,
          timeoutMs: logData.timeout_ms || 5000,
          sendStatus: 'pending'
        }
      });

      return log;
    } catch (error) {
      console.error('创建发送记录失败:', error);
      throw error;
    }
  }

  /**
   * 更新发送记录状态
   */
  async updateSendLog(logId, status, responseData = null, errorMessage = null) {
    try {
      const updateData = {
        sendStatus: status,
        responseTime: new Date(),
        updatedTime: new Date()
      };

      if (responseData) {
        updateData.responseData = responseData;
      }

      if (errorMessage) {
        updateData.errorMessage = errorMessage;
      }

      if (status === 'sending') {
        updateData.sendTime = new Date();
      }

      const log = await this.prisma.messageSendLog.update({
        where: { logId },
        data: updateData
      });

      return log;
    } catch (error) {
      console.error('更新发送记录失败:', error);
      throw error;
    }
  }

  /**
   * 增加重试次数
   */
  async incrementRetryCount(logId) {
    try {
      const log = await this.prisma.messageSendLog.update({
        where: { logId },
        data: {
          retryCount: {
            increment: 1
          },
          updatedTime: new Date()
        }
      });

      return log;
    } catch (error) {
      console.error('增加重试次数失败:', error);
      throw error;
    }
  }

  /**
   * 根据消息ID获取发送记录
   */
  async getSendLogsByMessageId(messageId) {
    try {
      const logs = await this.prisma.messageSendLog.findMany({
        where: { messageId },
        orderBy: { createdTime: 'asc' }
      });

      return logs;
    } catch (error) {
      console.error('获取消息发送记录失败:', error);
      throw error;
    }
  }

  /**
   * 根据通道ID获取发送记录
   */
  async getSendLogsByChannelId(channelId, filters = {}) {
    try {
      const where = { channelId };

      if (filters.send_status) {
        where.sendStatus = filters.send_status;
      }

      if (filters.start_time) {
        where.createdTime = {
          gte: new Date(filters.start_time)
        };
      }

      if (filters.end_time) {
        where.createdTime = {
          ...where.createdTime,
          lte: new Date(filters.end_time)
        };
      }

      const logs = await this.prisma.messageSendLog.findMany({
        where,
        orderBy: { createdTime: 'desc' }
      });

      return logs;
    } catch (error) {
      console.error('获取通道发送记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取发送记录统计
   */
  async getSendLogStats(filters = {}) {
    try {
      const where = {};

      if (filters.channel_id) {
        where.channelId = filters.channel_id;
      }

      if (filters.send_status) {
        where.sendStatus = filters.send_status;
      }

      if (filters.start_time) {
        where.createdTime = {
          gte: new Date(filters.start_time)
        };
      }

      if (filters.end_time) {
        where.createdTime = {
          ...where.createdTime,
          lte: new Date(filters.end_time)
        };
      }

      const [
        totalLogs,
        successLogs,
        failedLogs,
        pendingLogs,
        logsByStatus,
        logsByChannel
      ] = await Promise.all([
        this.prisma.messageSendLog.count({ where }),
        this.prisma.messageSendLog.count({ where: { ...where, sendStatus: 'success' } }),
        this.prisma.messageSendLog.count({ where: { ...where, sendStatus: 'failed' } }),
        this.prisma.messageSendLog.count({ where: { ...where, sendStatus: 'pending' } }),
        this.prisma.messageSendLog.groupBy({
          by: ['sendStatus'],
          where,
          _count: { logId: true }
        }),
        this.prisma.messageSendLog.groupBy({
          by: ['channelId'],
          where,
          _count: { logId: true },
          _sum: { retryCount: true }
        })
      ]);

      return {
        totalLogs,
        successLogs,
        failedLogs,
        pendingLogs,
        logsByStatus,
        logsByChannel
      };
    } catch (error) {
      console.error('获取发送记录统计失败:', error);
      throw error;
    }
  }

  /**
   * 获取失败记录
   */
  async getFailedLogs(limit = 50) {
    try {
      const logs = await this.prisma.messageSendLog.findMany({
        where: { sendStatus: 'failed' },
        orderBy: { createdTime: 'desc' },
        take: limit
      });

      return logs;
    } catch (error) {
      console.error('获取失败记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取待重试记录
   */
  async getRetryableLogs() {
    try {
      const logs = await this.prisma.messageSendLog.findMany({
        where: {
          sendStatus: 'failed',
          retryCount: {
            lt: this.prisma.messageSendLog.fields.maxRetryCount
          }
        },
        orderBy: { createdTime: 'asc' }
      });

      return logs;
    } catch (error) {
      console.error('获取待重试记录失败:', error);
      throw error;
    }
  }

  /**
   * 批量更新发送状态
   */
  async batchUpdateSendStatus(logIds, status, responseData = null) {
    try {
      const updateData = {
        sendStatus: status,
        responseTime: new Date(),
        updatedTime: new Date()
      };

      if (responseData) {
        updateData.responseData = responseData;
      }

      const result = await this.prisma.messageSendLog.updateMany({
        where: {
          logId: {
            in: logIds
          }
        },
        data: updateData
      });

      return result;
    } catch (error) {
      console.error('批量更新发送状态失败:', error);
      throw error;
    }
  }

  /**
   * 清理过期日志
   */
  async cleanupOldLogs(daysToKeep = 90) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const result = await this.prisma.messageSendLog.deleteMany({
        where: {
          createdTime: {
            lt: cutoffDate
          }
        }
      });

      return result;
    } catch (error) {
      console.error('清理过期日志失败:', error);
      throw error;
    }
  }
}

module.exports = SendLogDao;
