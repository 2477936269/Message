const express = require('express');
const { Pool } = require('pg');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// 数据库连接池
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'message_system',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

/**
 * 获取仪表板统计数据
 * GET /api/dashboard/stats
 */
router.get('/stats', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    // 获取用户统计
    const userStatsQuery = `
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_users,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_users
      FROM users
    `;
    
    const userStats = await client.query(userStatsQuery);

    // 获取角色统计
    const roleStatsQuery = `
      SELECT COUNT(*) as total_roles FROM roles
    `;
    
    const roleStats = await client.query(roleStatsQuery);

    // 获取最近登录用户
    const recentLoginsQuery = `
      SELECT 
        id, username, email, name, status, last_login_at
      FROM users 
      WHERE last_login_at IS NOT NULL 
      ORDER BY last_login_at DESC 
      LIMIT 10
    `;
    
    const recentLogins = await client.query(recentLoginsQuery);

    // 获取用户增长数据（最近30天）
    const growthQuery = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as new_users
      FROM users 
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `;
    
    const growthData = await client.query(growthQuery);

    res.json({
      success: true,
      message: '获取仪表板数据成功',
      data: {
        totalUsers: parseInt(userStats.rows[0].total_users),
        activeUsers: parseInt(userStats.rows[0].active_users),
        inactiveUsers: parseInt(userStats.rows[0].inactive_users),
        recentUsers: parseInt(userStats.rows[0].recent_users),
        totalRoles: parseInt(roleStats.rows[0].total_roles),
        recentLogins: recentLogins.rows.map(user => ({
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          status: user.status,
          lastLoginAt: user.last_login_at
        })),
        userGrowthData: growthData.rows.map(item => ({
          date: item.date,
          newUsers: parseInt(item.new_users)
        }))
      }
    });

  } catch (error) {
    console.error('获取仪表板数据错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  } finally {
    client.release();
  }
});

/**
 * 获取系统概览信息
 * GET /api/dashboard/overview
 */
router.get('/overview', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    // 获取系统基本信息
    const systemInfoQuery = `
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM roles) as total_roles,
        (SELECT COUNT(*) FROM permissions) as total_permissions,
        (SELECT COUNT(*) FROM users WHERE last_login_at >= CURRENT_DATE - INTERVAL '24 hours') as active_today
    `;
    
    const systemInfo = await client.query(systemInfoQuery);

    // 获取最近活动
    const recentActivityQuery = `
      SELECT 
        'user_created' as type,
        username as description,
        created_at as timestamp
      FROM users 
      WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
      UNION ALL
      SELECT 
        'user_login' as type,
        username as description,
        last_login_at as timestamp
      FROM users 
      WHERE last_login_at >= CURRENT_DATE - INTERVAL '7 days'
      ORDER BY timestamp DESC
      LIMIT 20
    `;
    
    const recentActivity = await client.query(recentActivityQuery);

    res.json({
      success: true,
      message: '获取系统概览成功',
      data: {
        systemInfo: {
          totalUsers: parseInt(systemInfo.rows[0].total_users),
          totalRoles: parseInt(systemInfo.rows[0].total_roles),
          totalPermissions: parseInt(systemInfo.rows[0].total_permissions),
          activeToday: parseInt(systemInfo.rows[0].active_today)
        },
        recentActivity: recentActivity.rows.map(activity => ({
          type: activity.type,
          description: activity.description,
          timestamp: activity.timestamp
        }))
      }
    });

  } catch (error) {
    console.error('获取系统概览错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  } finally {
    client.release();
  }
});

module.exports = router;
