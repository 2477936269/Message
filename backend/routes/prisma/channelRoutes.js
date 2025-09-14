const express = require('express');
const router = express.Router();
const ChannelDao = require('../../src/services/channelDao');

const channelDao = new ChannelDao();

// 获取通道列表
router.get('/query', async (req, res) => {
  try {
    const {
      pageNum = 1,
      pageSize = 10,
      nameContains,
      type,
      status,
      vendor,
      hasCostTag
    } = req.query;

    // 构建过滤条件
    const filters = {};
    
    if (nameContains) {
      filters.nameContains = nameContains;
    }
    
    if (type) {
      filters.channelType = type;
    }
    
    if (status) {
      filters.channelStatus = status;
    }
    
    if (vendor) {
      filters.vendor = vendor;
    }

    // 构建查询选项
    const queryOptions = {
      pageNum: parseInt(pageNum),
      pageSize: parseInt(pageSize),
      channelType: filters.channelType,
      channelStatus: filters.channelStatus,
      vendor: filters.vendor,
      hasCostTag: hasCostTag === 'true' ? true : hasCostTag === 'false' ? false : undefined
    };

    // 获取通道列表（使用优化后的查询）
    const result = await channelDao.getAllChannels(queryOptions);
    
    // 如果需要在应用层过滤名称，可以在这里处理
    let filteredChannels = result.list;
    if (filters.nameContains) {
      filteredChannels = filteredChannels.filter(channel => 
        channel.channelName.toLowerCase().includes(filters.nameContains.toLowerCase())
      );
    }

    // 格式化响应数据
    const formattedChannels = filteredChannels.map(channel => ({
      id: channel.channelId,
      name: channel.channelName,
      type: channel.channelType,
      status: channel.channelStatus,
      vendor: channel.vendor,
      hasCostTag: channel.costPerMessage > 0, // 根据costPerMessage计算hasCostTag
      costPerMessage: channel.costPerMessage,
      monthlyBudget: channel.monthlyBudget,
      currentBalance: channel.currentBalance,
      balanceAlertThreshold: channel.balanceAlertThreshold,
      balanceAlertEnabled: channel.balanceAlertEnabled,
      monthlyUsageCount: channel.monthlyUsageCount,
      monthlyUsageAmount: channel.monthlyUsageAmount,
      lastBalanceUpdate: channel.lastBalanceUpdate,
      createdAt: channel.createdTime, // 映射到createdTime
      updatedAt: channel.updatedTime  // 映射到updatedTime
    }));

    res.json({
      code: 200,
      message: '获取通道列表成功',
      data: {
        list: formattedChannels,
        pagination: result.pagination
      }
    });

  } catch (error) {
    console.error('获取通道列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取通道列表失败',
      error: error.message
    });
  }
});

// 获取通道详情
router.get('/detail/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const channel = await channelDao.getChannelById(id);
    
    if (!channel) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在'
      });
    }

    const formattedChannel = {
      id: channel.channelId,
      name: channel.channelName,
      type: channel.channelType,
      status: channel.channelStatus,
      vendor: channel.vendor,
      config: channel.connectionConfig,
      formatLimits: channel.formatLimits,
      allowedSystems: channel.allowedSystems,
      priorityLevel: channel.priorityLevel,
      costPerMessage: channel.costPerMessage,
      monthlyBudget: channel.monthlyBudget,
      currentBalance: channel.currentBalance,
      balanceAlertEnabled: channel.balanceAlertEnabled,
      balanceAlertThreshold: channel.balanceAlertThreshold,
      monthlyUsageCount: channel.monthlyUsageCount,
      monthlyUsageAmount: channel.monthlyUsageAmount,
      lastBalanceUpdate: channel.lastBalanceUpdate,
      createdAt: channel.createdTime,
      updatedAt: channel.updatedTime
    };

    res.json({
      code: 200,
      message: '获取通道详情成功',
      data: formattedChannel
    });

  } catch (error) {
    console.error('获取通道详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取通道详情失败',
      error: error.message
    });
  }
});

// 创建通道
router.post('/create', async (req, res) => {
  try {
    const channelData = req.body;
    
    // 验证必填字段
    if (!channelData.channel_id || !channelData.channel_name || !channelData.channel_type) {
      return res.status(400).json({
        code: 400,
        message: '缺少必填字段'
      });
    }

    const newChannel = await channelDao.createChannel(channelData);

    res.json({
      code: 200,
      message: '创建通道成功',
      data: {
        id: newChannel.channelId,
        name: newChannel.channelName,
        type: newChannel.channelType
      }
    });

  } catch (error) {
    console.error('创建通道失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建通道失败',
      error: error.message
    });
  }
});

// 更新通道
router.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedChannel = await channelDao.updateChannel(id, updateData);

    res.json({
      code: 200,
      message: '更新通道成功',
      data: {
        id: updatedChannel.channelId,
        name: updatedChannel.channelName,
        type: updatedChannel.channelType
      }
    });

  } catch (error) {
    console.error('更新通道失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新通道失败',
      error: error.message
    });
  }
});

// 删除通道
router.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await channelDao.deleteChannel(id);

    res.json({
      code: 200,
      message: '删除通道成功'
    });

  } catch (error) {
    console.error('删除通道失败:', error);
    res.status(500).json({
      code: 500,
      message: '删除通道失败',
      error: error.message
    });
  }
});

// 获取通道统计
router.get('/stats', async (req, res) => {
  try {
    const stats = await channelDao.getChannelStats();

    res.json({
      code: 200,
      message: '获取通道统计成功',
      data: stats
    });

  } catch (error) {
    console.error('获取通道统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取通道统计失败',
      error: error.message
    });
  }
});

// 更新通道余额
router.post('/balance/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { newBalance, usageCount = 0, usageAmount = 0 } = req.body;

    if (newBalance === undefined) {
      return res.status(400).json({
        code: 400,
        message: '缺少余额参数'
      });
    }

    const updatedChannel = await channelDao.updateChannelBalance(
      id, 
      parseFloat(newBalance), 
      parseInt(usageCount), 
      parseFloat(usageAmount)
    );

    res.json({
      code: 200,
      message: '更新通道余额成功',
      data: {
        id: updatedChannel.channelId,
        currentBalance: updatedChannel.currentBalance,
        monthlyUsageCount: updatedChannel.monthlyUsageCount,
        monthlyUsageAmount: updatedChannel.monthlyUsageAmount,
        lastBalanceUpdate: updatedChannel.lastBalanceUpdate
      }
    });

  } catch (error) {
    console.error('更新通道余额失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新通道余额失败',
      error: error.message
    });
  }
});

// 获取低余额警报
router.get('/alerts/low-balance', async (req, res) => {
  try {
    const alerts = await channelDao.getLowBalanceAlerts();

    res.json({
      code: 200,
      message: '获取低余额警报成功',
      data: alerts
    });

  } catch (error) {
    console.error('获取低余额警报失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取低余额警报失败',
      error: error.message
    });
  }
});

module.exports = router;
