const express = require('express');
const { Database } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

/**
 * 获取仪表板统计数据
 * GET /api/statistics/dashboard
 */
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    // 获取消息统计
    const messageStatsQuery = `
      SELECT 
        COUNT(*) as total_messages,
        COUNT(CASE WHEN message_status = 'sent' THEN 1 END) as sent_messages,
        COUNT(CASE WHEN message_status = 'failed' THEN 1 END) as failed_messages,
        COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_messages
      FROM messages
    `;
    
    const messageStats = await Database.query(messageStatsQuery);

    // 获取通道统计
    const channelStatsQuery = `
      SELECT 
        COUNT(*) as total_channels,
        COUNT(CASE WHEN channel_status = 'enabled' THEN 1 END) as active_channels,
        COUNT(CASE WHEN cost_per_message > 0 THEN 1 END) as paid_channels,
        COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_channels
      FROM channels
    `;
    
    const channelStats = await Database.query(channelStatsQuery);

    // 获取费用统计
    const costStatsQuery = `
      SELECT 
        COALESCE(SUM(CASE WHEN operation_type IN ('deposit', 'refund') THEN amount ELSE 0 END), 0) as total_income,
        COALESCE(SUM(CASE WHEN operation_type IN ('withdraw', 'usage') THEN ABS(amount) ELSE 0 END), 0) as total_expense,
        COUNT(*) as total_records,
        COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_records
      FROM channel_cost_records
    `;
    
    const costStats = await Database.query(costStatsQuery);

    // 获取用户统计
    const userStatsQuery = `
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_users
      FROM users
    `;
    
    const userStats = await Database.query(userStatsQuery);

    res.json({
      success: true,
      message: '获取仪表板统计数据成功',
      data: {
        messageStats: {
          totalMessages: parseInt(messageStats.rows[0]?.total_messages || 0),
          sentMessages: parseInt(messageStats.rows[0]?.sent_messages || 0),
          failedMessages: parseInt(messageStats.rows[0]?.failed_messages || 0),
          recentMessages: parseInt(messageStats.rows[0]?.recent_messages || 0)
        },
        channelStats: {
          totalChannels: parseInt(channelStats.rows[0]?.total_channels || 0),
          activeChannels: parseInt(channelStats.rows[0]?.active_channels || 0),
          paidChannels: parseInt(channelStats.rows[0]?.paid_channels || 0),
          recentChannels: parseInt(channelStats.rows[0]?.recent_channels || 0)
        },
        costStats: {
          totalIncome: parseFloat(costStats.rows[0]?.total_income || 0),
          totalExpense: parseFloat(costStats.rows[0]?.total_expense || 0),
          totalRecords: parseInt(costStats.rows[0]?.total_records || 0),
          recentRecords: parseInt(costStats.rows[0]?.recent_records || 0)
        },
        userStats: {
          totalUsers: parseInt(userStats.rows[0]?.total_users || 0),
          activeUsers: parseInt(userStats.rows[0]?.active_users || 0),
          recentUsers: parseInt(userStats.rows[0]?.recent_users || 0)
        }
      }
    });

  } catch (error) {
    console.error('获取仪表板统计数据错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

/**
 * 获取消息统计数据
 * GET /api/statistics/messages
 */
router.get('/messages', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        COUNT(*) as total_messages,
        COUNT(CASE WHEN message_status = 'sent' THEN 1 END) as sent_messages,
        COUNT(CASE WHEN message_status = 'failed' THEN 1 END) as failed_messages,
        COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_messages
      FROM messages
    `;
    
    const result = await Database.query(query);

    res.json({
      success: true,
      message: '获取消息统计数据成功',
      data: {
        totalMessages: parseInt(result.rows[0]?.total_messages || 0),
        sentMessages: parseInt(result.rows[0]?.sent_messages || 0),
        failedMessages: parseInt(result.rows[0]?.failed_messages || 0),
        recentMessages: parseInt(result.rows[0]?.recent_messages || 0)
      }
    });

  } catch (error) {
    console.error('获取消息统计数据错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

/**
 * 获取通道统计数据
 * GET /api/statistics/channels
 */
router.get('/channels', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        COUNT(*) as total_channels,
        COUNT(CASE WHEN channel_status = 'normal' THEN 1 END) as active_channels,
        COUNT(CASE WHEN cost_per_message > 0 THEN 1 END) as paid_channels,
        COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_channels
      FROM channels
    `;
    
    const result = await Database.query(query);

    res.json({
      success: true,
      message: '获取通道统计数据成功',
      data: {
        totalChannels: parseInt(result.rows[0]?.total_channels || 0),
        activeChannels: parseInt(result.rows[0]?.active_channels || 0),
        paidChannels: parseInt(result.rows[0]?.paid_channels || 0),
        recentChannels: parseInt(result.rows[0]?.recent_channels || 0)
      }
    });

  } catch (error) {
    console.error('获取通道统计数据错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

/**
 * 获取费用统计数据
 * GET /api/statistics/costs
 */
router.get('/costs', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        COALESCE(SUM(CASE WHEN operation_type IN ('deposit', 'refund') THEN amount ELSE 0 END), 0) as total_income,
        COALESCE(SUM(CASE WHEN operation_type IN ('withdraw', 'usage') THEN ABS(amount) ELSE 0 END), 0) as total_expense,
        COUNT(*) as total_records,
        COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_records
      FROM channel_cost_records
    `;
    
    const result = await Database.query(query);

    res.json({
      success: true,
      message: '获取费用统计数据成功',
      data: {
        totalIncome: parseFloat(result.rows[0]?.total_income || 0),
        totalExpense: parseFloat(result.rows[0]?.total_expense || 0),
        totalRecords: parseInt(result.rows[0]?.total_records || 0),
        recentRecords: parseInt(result.rows[0]?.recent_records || 0)
      }
    });

  } catch (error) {
    console.error('获取费用统计数据错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

/**
 * 获取用户统计数据
 * GET /api/statistics/users
 */
router.get('/users', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_users
      FROM users
    `;
    
    const result = await Database.query(query);

    res.json({
      success: true,
      message: '获取用户统计数据成功',
      data: {
        totalUsers: parseInt(result.rows[0]?.total_users || 0),
        activeUsers: parseInt(result.rows[0]?.active_users || 0),
        recentUsers: parseInt(result.rows[0]?.recent_users || 0)
      }
    });

  } catch (error) {
    console.error('获取用户统计数据错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

module.exports = router;
