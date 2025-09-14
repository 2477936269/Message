const prismaService = require('./prismaService');

class MessageDao {
  constructor() {
    this.prisma = prismaService.getClient();
  }

  /**
   * 创建消息
   */
  async createMessage(messageData) {
    try {
      const message = await this.prisma.message.create({
        data: {
          senderId: messageData.sender_id,
          senderName: messageData.sender_name,
          messageContent: messageData.message_content,
          channelContent: messageData.channel_content,
          messageType: messageData.message_type,
          urgencyLevel: messageData.urgency_level,
          receiverId: messageData.receiver_id,
          receiverType: messageData.receiver_type,
          receiverContacts: messageData.receiver_contacts,
          extInfo: messageData.ext_info,
          templateId: messageData.template_id,
          templateVariables: messageData.template_variables,
          callbackConfig: messageData.callback_config,
          matchedRuleId: messageData.matched_rule_id
        }
      });

      return {
        messageId: message.messageId,
        createdTime: message.createdTime
      };
    } catch (error) {
      console.error('创建消息失败:', error);
      throw error;
    }
  }

  /**
   * 更新消息状态
   */
  async updateMessageStatus(messageId, status, channelStatus = null) {
    try {
      const updateData = {
        messageStatus: status,
        updatedTime: new Date()
      };

      if (channelStatus) {
        updateData.channelSendStatus = channelStatus;
      }

      const message = await this.prisma.message.update({
        where: { messageId },
        data: updateData
      });

      return message;
    } catch (error) {
      console.error('更新消息状态失败:', error);
      throw error;
    }
  }

  /**
   * 查询消息列表
   */
  async getMessages(filters = {}, pageNum = 1, pageSize = 20) {
    try {
      const where = {};

      // 构建过滤条件
      if (filters.sender_id) {
        where.senderId = filters.sender_id;
      }

      if (filters.message_type) {
        where.messageType = filters.message_type;
      }

      if (filters.urgency_level) {
        where.urgencyLevel = filters.urgency_level;
      }

      if (filters.message_status) {
        where.messageStatus = filters.message_status;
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

      // 获取总数
      const total = await this.prisma.message.count({ where });

      // 分页查询
      const skip = (pageNum - 1) * pageSize;
      const messages = await this.prisma.message.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdTime: 'desc' }
      });

      return {
        data: messages,
        pagination: {
          pageNum,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      };
    } catch (error) {
      console.error('查询消息列表失败:', error);
      throw error;
    }
  }

  /**
   * 根据ID获取消息详情
   */
  async getMessageById(messageId) {
    try {
      const message = await this.prisma.message.findUnique({
        where: { messageId }
      });

      return message;
    } catch (error) {
      console.error('获取消息详情失败:', error);
      throw error;
    }
  }

  /**
   * 撤回消息
   */
  async recallMessage(messageId) {
    try {
      const message = await this.prisma.message.update({
        where: { messageId },
        data: {
          isRecalled: true,
          recallTime: new Date(),
          updatedTime: new Date()
        }
      });

      return message;
    } catch (error) {
      console.error('撤回消息失败:', error);
      throw error;
    }
  }

  /**
   * 获取消息统计
   */
  async getMessageStats(filters = {}) {
    try {
      const where = {};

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
        totalMessages,
        pendingMessages,
        sentMessages,
        failedMessages,
        messagesByType,
        messagesByStatus
      ] = await Promise.all([
        this.prisma.message.count({ where }),
        this.prisma.message.count({ where: { ...where, messageStatus: 'pending' } }),
        this.prisma.message.count({ where: { ...where, messageStatus: 'sent' } }),
        this.prisma.message.count({ where: { ...where, messageStatus: 'failed' } }),
        this.prisma.message.groupBy({
          by: ['messageType'],
          where,
          _count: { messageId: true }
        }),
        this.prisma.message.groupBy({
          by: ['messageStatus'],
          where,
          _count: { messageId: true }
        })
      ]);

      return {
        totalMessages,
        pendingMessages,
        sentMessages,
        failedMessages,
        messagesByType,
        messagesByStatus
      };
    } catch (error) {
      console.error('获取消息统计失败:', error);
      throw error;
    }
  }
}

module.exports = MessageDao;
