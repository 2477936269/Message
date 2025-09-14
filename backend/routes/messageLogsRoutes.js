const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const config = require('../config/database');

const pool = new Pool(config);

// 获取实时统计数据
router.get('/realtime-stats', async (req, res) => {
  try {
    const client = await pool.connect();
    
    // 获取今日发送总数
    const todayStatsQuery = `
      SELECT 
        COUNT(*) as total_sent,
        COUNT(CASE WHEN status = 'success' THEN 1 END) as success_count,
        COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count,
        AVG(CASE WHEN response_time IS NOT NULL THEN response_time END) as avg_response_time,
        SUM(CASE WHEN cost IS NOT NULL THEN cost ELSE 0 END) as total_cost
      FROM message_send_logs 
      WHERE DATE(created_at) = CURRENT_DATE
    `;
    
    const todayStats = await client.query(todayStatsQuery);
    
    // 获取最近1小时的发送趋势
    const hourlyTrendQuery = `
      SELECT 
        DATE_TRUNC('hour', created_at) as hour,
        COUNT(*) as count,
        COUNT(CASE WHEN status = 'success' THEN 1 END) as success_count
      FROM message_send_logs 
      WHERE created_at >= NOW() - INTERVAL '24 hours'
      GROUP BY DATE_TRUNC('hour', created_at)
      ORDER BY hour DESC
      LIMIT 24
    `;
    
    const hourlyTrend = await client.query(hourlyTrendQuery);
    
    client.release();
    
    const stats = todayStats.rows[0];
    const successRate = stats.total_sent > 0 ? (stats.success_count / stats.total_sent * 100).toFixed(2) : 0;
    
    res.json({
      success: true,
      data: {
        totalSent: parseInt(stats.total_sent) || 0,
        successCount: parseInt(stats.success_count) || 0,
        failedCount: parseInt(stats.failed_count) || 0,
        pendingCount: parseInt(stats.pending_count) || 0,
        successRate: parseFloat(successRate),
        avgResponseTime: parseFloat(stats.avg_response_time) || 0,
        totalCost: parseFloat(stats.total_cost) || 0,
        hourlyTrend: hourlyTrend.rows.map(row => ({
          hour: row.hour,
          count: parseInt(row.count),
          successCount: parseInt(row.success_count)
        }))
      }
    });
  } catch (error) {
    console.error('获取实时统计数据失败:', error);
    res.status(500).json({ success: false, message: '获取实时统计数据失败' });
  }
});

// 获取通道性能统计
router.get('/channel-performance', async (req, res) => {
  try {
    const client = await pool.connect();
    
    const query = `
      SELECT 
        c.id as channel_id,
        c.name as channel_name,
        c.type as channel_type,
        c.vendor,
        COUNT(msl.id) as total_send_count,
        COUNT(CASE WHEN msl.status = 'success' THEN 1 END) as success_count,
        AVG(CASE WHEN msl.response_time IS NOT NULL THEN msl.response_time END) as avg_response_time,
        AVG(CASE WHEN msl.cost IS NOT NULL THEN msl.cost ELSE 0 END) as avg_cost
      FROM channels c
      LEFT JOIN message_send_logs msl ON c.id = msl.channel_id
      WHERE msl.created_at >= NOW() - INTERVAL '7 days'
      GROUP BY c.id, c.name, c.type, c.vendor
      ORDER BY success_count DESC
    `;
    
    const result = await client.query(query);
    client.release();
    
    const performanceData = result.rows.map(row => {
      const successRate = row.total_send_count > 0 ? 
        (row.success_count / row.total_send_count * 100).toFixed(2) : 0;
      
      return {
        channelId: row.channel_id,
        channelName: row.channel_name,
        channelType: row.channel_type,
        vendor: row.vendor,
        totalSendCount: parseInt(row.total_send_count) || 0,
        successCount: parseInt(row.success_count) || 0,
        successRate: parseFloat(successRate),
        avgResponseTime: parseFloat(row.avg_response_time) || 0,
        avgCost: parseFloat(row.avg_cost) || 0
      };
    });
    
    res.json({
      success: true,
      data: performanceData
    });
  } catch (error) {
    console.error('获取通道性能统计失败:', error);
    res.status(500).json({ success: false, message: '获取通道性能统计失败' });
  }
});

// 获取供应商成本分析
router.get('/vendor-cost-analysis', async (req, res) => {
  try {
    const client = await pool.connect();
    
    const query = `
      SELECT 
        c.vendor,
        COUNT(msl.id) as total_send_count,
        COUNT(CASE WHEN msl.status = 'success' THEN 1 END) as success_count,
        AVG(CASE WHEN msl.response_time IS NOT NULL THEN msl.response_time END) as avg_response_time,
        SUM(CASE WHEN msl.cost IS NOT NULL THEN msl.cost ELSE 0 END) as total_cost,
        AVG(CASE WHEN msl.cost IS NOT NULL THEN msl.cost ELSE 0 END) as avg_cost
      FROM channels c
      LEFT JOIN message_send_logs msl ON c.id = msl.channel_id
      WHERE msl.created_at >= NOW() - INTERVAL '30 days'
      GROUP BY c.vendor
      ORDER BY total_cost ASC
    `;
    
    const result = await client.query(query);
    client.release();
    
    const vendorData = result.rows.map(row => {
      const successRate = row.total_send_count > 0 ? 
        (row.success_count / row.total_send_count * 100).toFixed(2) : 0;
      
      // 计算性价比评分 (成功率 * 0.4 + 响应时间评分 * 0.3 + 成本评分 * 0.3)
      const responseTimeScore = Math.max(0, 100 - (row.avg_response_time || 0) / 10);
      const costScore = Math.max(0, 100 - (row.avg_cost || 0) * 100);
      const valueScore = (parseFloat(successRate) * 0.4 + responseTimeScore * 0.3 + costScore * 0.3).toFixed(2);
      
      return {
        vendor: row.vendor,
        totalSendCount: parseInt(row.total_send_count) || 0,
        successCount: parseInt(row.success_count) || 0,
        successRate: parseFloat(successRate),
        avgResponseTime: parseFloat(row.avg_response_time) || 0,
        totalCost: parseFloat(row.total_cost) || 0,
        avgCost: parseFloat(row.avg_cost) || 0,
        valueScore: parseFloat(valueScore)
      };
    });
    
    res.json({
      success: true,
      data: vendorData
    });
  } catch (error) {
    console.error('获取供应商成本分析失败:', error);
    res.status(500).json({ success: false, message: '获取供应商成本分析失败' });
  }
});

// 获取队列状态监控
router.get('/queue-status', async (req, res) => {
  try {
    const client = await pool.connect();
    
    // 模拟队列状态数据（实际项目中需要从消息队列系统获取）
    const queueStatus = [
      {
        queueName: 'pending_queue',
        queueType: 'pending',
        currentSize: Math.floor(Math.random() * 100),
        maxSize: 1000,
        processingRatePerMinute: Math.floor(Math.random() * 50) + 10,
        avgWaitTimeMs: Math.floor(Math.random() * 5000) + 1000,
        status: 'normal',
        utilizationPercentage: Math.floor(Math.random() * 30) + 5,
        alertLevel: 'normal'
      },
      {
        queueName: 'retry_queue',
        queueType: 'retry',
        currentSize: Math.floor(Math.random() * 50),
        maxSize: 500,
        processingRatePerMinute: Math.floor(Math.random() * 20) + 5,
        avgWaitTimeMs: Math.floor(Math.random() * 10000) + 5000,
        status: 'normal',
        utilizationPercentage: Math.floor(Math.random() * 20) + 5,
        alertLevel: 'normal'
      },
      {
        queueName: 'priority_queue',
        queueType: 'priority',
        currentSize: Math.floor(Math.random() * 20),
        maxSize: 200,
        processingRatePerMinute: Math.floor(Math.random() * 30) + 15,
        avgWaitTimeMs: Math.floor(Math.random() * 2000) + 500,
        status: 'normal',
        utilizationPercentage: Math.floor(Math.random() * 15) + 5,
        alertLevel: 'normal'
      }
    ];
    
    client.release();
    
    res.json({
      success: true,
      data: queueStatus
    });
  } catch (error) {
    console.error('获取队列状态失败:', error);
    res.status(500).json({ success: false, message: '获取队列状态失败' });
  }
});

// 获取失败原因分析
router.get('/failure-analysis', async (req, res) => {
  try {
    const client = await pool.connect();
    
    const query = `
      SELECT 
        error_message,
        COUNT(*) as failure_count,
        DATE_TRUNC('day', created_at) as failure_date
      FROM message_send_logs 
      WHERE status = 'failed' 
        AND created_at >= NOW() - INTERVAL '7 days'
      GROUP BY error_message, DATE_TRUNC('day', created_at)
      ORDER BY failure_count DESC
      LIMIT 20
    `;
    
    const result = await client.query(query);
    client.release();
    
    // 按失败原因分组统计
    const failureReasons = {};
    const failureTrend = {};
    
    result.rows.forEach(row => {
      const reason = row.error_message || '未知错误';
      const date = row.failure_date.toISOString().split('T')[0];
      
      if (!failureReasons[reason]) {
        failureReasons[reason] = 0;
      }
      failureReasons[reason] += parseInt(row.failure_count);
      
      if (!failureTrend[date]) {
        failureTrend[date] = 0;
      }
      failureTrend[date] += parseInt(row.failure_count);
    });
    
    const failureAnalysis = Object.entries(failureReasons).map(([reason, count]) => ({
      reason,
      count,
      percentage: ((count / Object.values(failureReasons).reduce((a, b) => a + b, 0)) * 100).toFixed(2)
    }));
    
    const trendData = Object.entries(failureTrend).map(([date, count]) => ({
      date,
      count
    })).sort((a, b) => a.date.localeCompare(b.date));
    
    res.json({
      success: true,
      data: {
        failureReasons: failureAnalysis,
        failureTrend: trendData
      }
    });
  } catch (error) {
    console.error('获取失败原因分析失败:', error);
    res.status(500).json({ success: false, message: '获取失败原因分析失败' });
  }
});

// 获取智能推荐
router.get('/intelligent-recommendations', async (req, res) => {
  try {
    const client = await pool.connect();
    
    // 获取最佳通道推荐
    const bestChannelQuery = `
      SELECT 
        c.id as channel_id,
        c.name as channel_name,
        c.type as channel_type,
        c.vendor,
        COUNT(msl.id) as total_send_count,
        COUNT(CASE WHEN msl.status = 'success' THEN 1 END) as success_count,
        AVG(CASE WHEN msl.response_time IS NOT NULL THEN msl.response_time END) as avg_response_time,
        AVG(CASE WHEN msl.cost IS NOT NULL THEN msl.cost ELSE 0 END) as avg_cost
      FROM channels c
      LEFT JOIN message_send_logs msl ON c.id = msl.channel_id
      WHERE msl.created_at >= NOW() - INTERVAL '7 days'
      GROUP BY c.id, c.name, c.type, c.vendor
      HAVING COUNT(msl.id) > 0
      ORDER BY (COUNT(CASE WHEN msl.status = 'success' THEN 1 END)::float / COUNT(msl.id)) DESC,
               AVG(CASE WHEN msl.response_time IS NOT NULL THEN msl.response_time END) ASC
      LIMIT 3
    `;
    
    const bestChannels = await client.query(bestChannelQuery);
    
    // 获取成本效益最佳的供应商
    const bestVendorQuery = `
      SELECT 
        c.vendor,
        COUNT(msl.id) as total_send_count,
        COUNT(CASE WHEN msl.status = 'success' THEN 1 END) as success_count,
        AVG(CASE WHEN msl.cost IS NOT NULL THEN msl.cost ELSE 0 END) as avg_cost
      FROM channels c
      LEFT JOIN message_send_logs msl ON c.id = msl.channel_id
      WHERE msl.created_at >= NOW() - INTERVAL '30 days'
      GROUP BY c.vendor
      HAVING COUNT(msl.id) > 0
      ORDER BY (COUNT(CASE WHEN msl.status = 'success' THEN 1 END)::float / COUNT(msl.id)) DESC,
               AVG(CASE WHEN msl.cost IS NOT NULL THEN msl.cost ELSE 0 END) ASC
      LIMIT 3
    `;
    
    const bestVendors = await client.query(bestVendorQuery);
    
    client.release();
    
    const recommendations = {
      bestChannels: bestChannels.rows.map(row => {
        const successRate = (row.success_count / row.total_send_count * 100).toFixed(2);
        const score = (parseFloat(successRate) * 0.6 + (100 - (row.avg_response_time || 0) / 10) * 0.4).toFixed(2);
        
        return {
          channelId: row.channel_id,
          channelName: row.channel_name,
          channelType: row.channel_type,
          vendor: row.vendor,
          successRate: parseFloat(successRate),
          avgResponseTime: parseFloat(row.avg_response_time) || 0,
          avgCost: parseFloat(row.avg_cost) || 0,
          score: parseFloat(score),
          reason: `成功率${successRate}%，平均响应时间${parseFloat(row.avg_response_time || 0).toFixed(0)}ms`
        };
      }),
      bestVendors: bestVendors.rows.map(row => {
        const successRate = (row.success_count / row.total_send_count * 100).toFixed(2);
        const score = (parseFloat(successRate) * 0.7 + (100 - (row.avg_cost || 0) * 100) * 0.3).toFixed(2);
        
        return {
          vendor: row.vendor,
          successRate: parseFloat(successRate),
          avgCost: parseFloat(row.avg_cost) || 0,
          score: parseFloat(score),
          reason: `成功率${successRate}%，平均成本${parseFloat(row.avg_cost || 0).toFixed(4)}元`
        };
      }),
      optimizationSuggestions: [
        {
          type: 'performance',
          title: '性能优化建议',
          description: '建议优化高延迟通道的配置，提升整体响应速度',
          priority: 'medium'
        },
        {
          type: 'cost',
          title: '成本优化建议',
          description: '建议使用成本效益更高的供应商，降低运营成本',
          priority: 'high'
        },
        {
          type: 'reliability',
          title: '可靠性提升建议',
          description: '建议增加失败重试机制，提升消息发送成功率',
          priority: 'high'
        }
      ]
    };
    
    res.json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('获取智能推荐失败:', error);
    res.status(500).json({ success: false, message: '获取智能推荐失败' });
  }
});

// 获取消息发送日志列表（数据库版本）
router.get('/db-query', async (req, res) => {
  try {
    const { pageNum = 1, pageSize = 20, status, channelType, vendor, startDate, endDate } = req.query;
    const offset = (pageNum - 1) * pageSize;
    
    const client = await pool.connect();
    
    let whereConditions = [];
    let queryParams = [];
    let paramIndex = 1;
    
    if (status && status !== 'all') {
      whereConditions.push(`msl.status = $${paramIndex++}`);
      queryParams.push(status);
    }
    
    if (channelType && channelType !== 'all') {
      whereConditions.push(`c.type = $${paramIndex++}`);
      queryParams.push(channelType);
    }
    
    if (vendor && vendor !== 'all') {
      whereConditions.push(`c.vendor = $${paramIndex++}`);
      queryParams.push(vendor);
    }
    
    if (startDate && endDate) {
      whereConditions.push(`msl.created_at >= $${paramIndex++} AND msl.created_at <= $${paramIndex++}`);
      queryParams.push(startDate, endDate);
    }
    
    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    
    const query = `
      SELECT 
        msl.id as log_id,
        msl.message_id,
        msl.channel_id,
        c.name as channel_name,
        c.type as channel_type,
        c.vendor,
        msl.status as send_status,
        msl.send_content,
        msl.retry_count,
        msl.response_time,
        msl.error_message,
        msl.cost,
        msl.priority,
        msl.created_at,
        msl.updated_at
      FROM message_send_logs msl
      LEFT JOIN channels c ON msl.channel_id = c.id
      ${whereClause}
      ORDER BY msl.created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `;
    
    queryParams.push(parseInt(pageSize), offset);
    
    const result = await client.query(query, queryParams);
    
    // 获取总数
    const countQuery = `
      SELECT COUNT(*) as total
      FROM message_send_logs msl
      LEFT JOIN channels c ON msl.channel_id = c.id
      ${whereClause}
    `;
    
    const countResult = await client.query(countQuery, queryParams.slice(0, -2));
    
    client.release();
    
    res.json({
      code: 200,
      message: '获取消息日志成功',
      data: {
        list: result.rows.map(row => ({
          id: row.log_id,
          messageId: row.message_id,
          channelId: row.channel_id,
          channelName: row.channel_name,
          channelType: row.channel_type,
          vendor: row.vendor,
          status: row.send_status,
          content: row.send_content,
          retryCount: parseInt(row.retry_count) || 0,
          responseTime: parseFloat(row.response_time) || 0,
          errorMessage: row.error_message,
          cost: parseFloat(row.cost) || 0,
          priority: row.priority,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        })),
        pagination: {
          pageNum: parseInt(pageNum),
          pageSize: parseInt(pageSize),
          total: parseInt(countResult.rows[0].total),
          totalPages: Math.ceil(parseInt(countResult.rows[0].total) / parseInt(pageSize))
        }
      }
    });
  } catch (error) {
    console.error('获取消息日志失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取消息日志失败',
      error: error.message
    });
  }
});

// 获取消息发送日志列表（原路由）
router.get('/message-logs', async (req, res) => {
  try {
    const { page = 1, pageSize = 20, status, channelType, vendor, startDate, endDate } = req.query;
    const offset = (page - 1) * pageSize;
    
    const client = await pool.connect();
    
    let whereConditions = [];
    let queryParams = [];
    let paramIndex = 1;
    
    if (status && status !== 'all') {
      whereConditions.push(`msl.status = $${paramIndex++}`);
      queryParams.push(status);
    }
    
    if (channelType && channelType !== 'all') {
      whereConditions.push(`c.type = $${paramIndex++}`);
      queryParams.push(channelType);
    }
    
    if (vendor && vendor !== 'all') {
      whereConditions.push(`c.vendor = $${paramIndex++}`);
      queryParams.push(vendor);
    }
    
    if (startDate && endDate) {
      whereConditions.push(`msl.created_at >= $${paramIndex++} AND msl.created_at <= $${paramIndex++}`);
      queryParams.push(startDate, endDate);
    }
    
    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    
    const query = `
      SELECT 
        msl.id as log_id,
        msl.message_id,
        msl.channel_id,
        c.name as channel_name,
        c.type as channel_type,
        c.vendor,
        msl.status as send_status,
        msl.send_content,
        msl.retry_count,
        msl.response_time,
        msl.error_message,
        msl.cost,
        msl.priority,
        msl.created_at,
        msl.updated_at
      FROM message_send_logs msl
      LEFT JOIN channels c ON msl.channel_id = c.id
      ${whereClause}
      ORDER BY msl.created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `;
    
    queryParams.push(parseInt(pageSize), offset);
    
    const result = await client.query(query, queryParams);
    
    // 获取总数
    const countQuery = `
      SELECT COUNT(*) as total
      FROM message_send_logs msl
      LEFT JOIN channels c ON msl.channel_id = c.id
      ${whereClause}
    `;
    
    const countResult = await client.query(countQuery, queryParams.slice(0, -2));
    
    client.release();
    
    res.json({
      success: true,
      data: {
        logs: result.rows.map(row => ({
          logId: row.log_id,
          messageId: row.message_id,
          channelId: row.channel_id,
          channelName: row.channel_name,
          channelType: row.channel_type,
          vendor: row.vendor,
          sendStatus: row.send_status,
          sendContent: row.send_content,
          retryCount: parseInt(row.retry_count) || 0,
          responseTime: parseFloat(row.response_time) || 0,
          errorMessage: row.error_message,
          cost: parseFloat(row.cost) || 0,
          priority: row.priority,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        })),
        pagination: {
          current: parseInt(page),
          pageSize: parseInt(pageSize),
          total: parseInt(countResult.rows[0].total)
        }
      }
    });
  } catch (error) {
    console.error('获取消息日志失败:', error);
    res.status(500).json({ success: false, message: '获取消息日志失败' });
  }
});

module.exports = router;

