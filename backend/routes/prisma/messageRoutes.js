const express = require('express');
const router = express.Router();
const MessageDao = require('../../src/services/messageDao');
const SendLogDao = require('../../src/services/sendLogDao');

const messageDao = new MessageDao();
const sendLogDao = new SendLogDao();

// 获取消息列表
router.get('/query', async (req, res) => {
  try {
    const {
      pageNum = 1,
      pageSize = 10,
      senderId,
      messageType,
      urgencyLevel,
      messageStatus,
      startTime,
      endTime
    } = req.query;

    // 构建过滤条件
    const filters = {};
    
    if (senderId) {
      filters.sender_id = senderId;
    }
    
    if (messageType) {
      filters.message_type = messageType;
    }
    
    if (urgencyLevel) {
      filters.urgency_level = urgencyLevel;
    }
    
    if (messageStatus) {
      filters.message_status = messageStatus;
    }
    
    if (startTime) {
      filters.start_time = startTime;
    }
    
    if (endTime) {
      filters.end_time = endTime;
    }

    // 获取消息列表
    const result = await messageDao.getMessages(filters, parseInt(pageNum), parseInt(pageSize));

    // 格式化响应数据
    const formattedMessages = result.data.map(message => ({
      id: message.messageId,
      senderId: message.senderId,
      senderName: message.senderName,
      content: message.messageContent,
      channelContent: message.channelContent,
      type: message.messageType,
      urgencyLevel: message.urgencyLevel,
      receiverId: message.receiverId,
      receiverType: message.receiverType,
      receiverContacts: message.receiverContacts,
      status: message.messageStatus,
      channelSendStatus: message.channelSendStatus,
      templateId: message.templateId,
      templateVariables: message.templateVariables,
      matchedRuleId: message.matchedRuleId,
      isRecalled: message.isRecalled,
      recallTime: message.recallTime,
      createdAt: message.createdTime,
      updatedAt: message.updatedTime,
      // 关联数据
      sender: message.sender,
      template: message.template,
      matchedRule: message.matchedRule,
      sendLogs: message.messageSendLogs || []
    }));

    res.json({
      code: 200,
      message: '获取消息列表成功',
      data: {
        list: formattedMessages,
        pagination: result.pagination
      }
    });

  } catch (error) {
    console.error('获取消息列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取消息列表失败',
      error: error.message
    });
  }
});

// 获取消息详情
router.get('/detail/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const message = await messageDao.getMessageById(id);
    
    if (!message) {
      return res.status(404).json({
        code: 404,
        message: '消息不存在'
      });
    }

    const formattedMessage = {
      id: message.messageId,
      senderId: message.senderId,
      senderName: message.senderName,
      content: message.messageContent,
      channelContent: message.channelContent,
      type: message.messageType,
      urgencyLevel: message.urgencyLevel,
      receiverId: message.receiverId,
      receiverType: message.receiverType,
      receiverContacts: message.receiverContacts,
      extInfo: message.extInfo,
      status: message.messageStatus,
      channelSendStatus: message.channelSendStatus,
      templateId: message.templateId,
      templateVariables: message.templateVariables,
      matchedRuleId: message.matchedRuleId,
      callbackConfig: message.callbackConfig,
      isRecalled: message.isRecalled,
      recallTime: message.recallTime,
      createdAt: message.createdTime,
      updatedAt: message.updatedTime,
      // 关联数据
      sender: message.sender,
      template: message.template,
      matchedRule: message.matchedRule,
      sendLogs: message.messageSendLogs || []
    };

    res.json({
      code: 200,
      message: '获取消息详情成功',
      data: formattedMessage
    });

  } catch (error) {
    console.error('获取消息详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取消息详情失败',
      error: error.message
    });
  }
});

// 创建消息
router.post('/create', async (req, res) => {
  try {
    const messageData = req.body;
    
    // 验证必填字段
    if (!messageData.sender_id || !messageData.sender_name || 
        !messageData.message_content || !messageData.message_type ||
        !messageData.urgency_level || !messageData.receiver_id ||
        !messageData.receiver_type || !messageData.receiver_contacts) {
      return res.status(400).json({
        code: 400,
        message: '缺少必填字段'
      });
    }

    const result = await messageDao.createMessage(messageData);

    res.json({
      code: 200,
      message: '创建消息成功',
      data: {
        messageId: result.messageId,
        createdTime: result.createdTime
      }
    });

  } catch (error) {
    console.error('创建消息失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建消息失败',
      error: error.message
    });
  }
});

// 更新消息状态
router.put('/status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, channelStatus } = req.body;

    if (!status) {
      return res.status(400).json({
        code: 400,
        message: '缺少状态参数'
      });
    }

    const updatedMessage = await messageDao.updateMessageStatus(id, status, channelStatus);

    res.json({
      code: 200,
      message: '更新消息状态成功',
      data: {
        id: updatedMessage.messageId,
        status: updatedMessage.messageStatus,
        channelSendStatus: updatedMessage.channelSendStatus
      }
    });

  } catch (error) {
    console.error('更新消息状态失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新消息状态失败',
      error: error.message
    });
  }
});

// 撤回消息
router.post('/recall/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const recalledMessage = await messageDao.recallMessage(id);

    res.json({
      code: 200,
      message: '撤回消息成功',
      data: {
        id: recalledMessage.messageId,
        isRecalled: recalledMessage.isRecalled,
        recallTime: recalledMessage.recallTime
      }
    });

  } catch (error) {
    console.error('撤回消息失败:', error);
    res.status(500).json({
      code: 500,
      message: '撤回消息失败',
      error: error.message
    });
  }
});

// 获取消息统计
router.get('/stats', async (req, res) => {
  try {
    const { startTime, endTime } = req.query;
    
    const filters = {};
    if (startTime) filters.start_time = startTime;
    if (endTime) filters.end_time = endTime;

    const stats = await messageDao.getMessageStats(filters);

    res.json({
      code: 200,
      message: '获取消息统计成功',
      data: stats
    });

  } catch (error) {
    console.error('获取消息统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取消息统计失败',
      error: error.message
    });
  }
});

// 获取发送日志统计
router.get('/send-logs/stats', async (req, res) => {
  try {
    const { channelId, sendStatus, startTime, endTime } = req.query;
    
    const filters = {};
    if (channelId) filters.channel_id = channelId;
    if (sendStatus) filters.send_status = sendStatus;
    if (startTime) filters.start_time = startTime;
    if (endTime) filters.end_time = endTime;

    const stats = await sendLogDao.getSendLogStats(filters);

    res.json({
      code: 200,
      message: '获取发送日志统计成功',
      data: stats
    });

  } catch (error) {
    console.error('获取发送日志统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取发送日志统计失败',
      error: error.message
    });
  }
});

// 获取失败记录
router.get('/send-logs/failed', async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const failedLogs = await sendLogDao.getFailedLogs(parseInt(limit));

    const formattedLogs = failedLogs.map(log => ({
      id: log.logId,
      messageId: log.messageId,
      channelId: log.channelId,
      channelType: log.channelType,
      status: log.sendStatus,
      content: log.sendContent,
      retryCount: log.retryCount,
      errorMessage: log.errorMessage,
      createdAt: log.createdTime,
      // 关联数据
      message: null,
      channel: null
    }));

    res.json({
      code: 200,
      message: '获取失败记录成功',
      data: formattedLogs
    });

  } catch (error) {
    console.error('获取失败记录失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取失败记录失败',
      error: error.message
    });
  }
});

// 获取待重试记录
router.get('/send-logs/retryable', async (req, res) => {
  try {
    const retryableLogs = await sendLogDao.getRetryableLogs();

    const formattedLogs = retryableLogs.map(log => ({
      id: log.logId,
      messageId: log.messageId,
      channelId: log.channelId,
      channelType: log.channelType,
      status: log.sendStatus,
      content: log.sendContent,
      retryCount: log.retryCount,
      maxRetryCount: log.maxRetryCount,
      errorMessage: log.errorMessage,
      createdAt: log.createdTime,
      // 关联数据
      message: null,
      channel: null
    }));

    res.json({
      code: 200,
      message: '获取待重试记录成功',
      data: formattedLogs
    });

  } catch (error) {
    console.error('获取待重试记录失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取待重试记录失败',
      error: error.message
    });
  }
});

// 获取发送日志
router.get('/send-logs/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;

    const sendLogs = await sendLogDao.getSendLogsByMessageId(messageId);

    const formattedLogs = sendLogs.map(log => ({
      id: log.logId,
      messageId: log.messageId,
      channelId: log.channelId,
      channelType: log.channelType,
      status: log.sendStatus,
      content: log.sendContent,
      retryCount: log.retryCount,
      maxRetryCount: log.maxRetryCount,
      timeoutMs: log.timeoutMs,
      sendTime: log.sendTime,
      responseTime: log.responseTime,
      responseData: log.responseData,
      errorMessage: log.errorMessage,
      createdAt: log.createdTime,
      updatedAt: log.updatedTime,
      // 关联数据
      channel: null
    }));

    res.json({
      code: 200,
      message: '获取发送日志成功',
      data: formattedLogs
    });

  } catch (error) {
    console.error('获取发送日志失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取发送日志失败',
      error: error.message
    });
  }
});

module.exports = router;
