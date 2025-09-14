const express = require('express');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const router = express.Router();

// 数据库连接配置
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

/**
 * 获取用户列表
 * GET /api/users
 */
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, phone, status } = req.query;
    
    let query = `
      SELECT 
        u.id, u.username, u.phone, u.status, u.email, u.name, 
        u.email_verified, u.phone_verified, u.last_login_at,
        u.created_at, u.updated_at,
        ARRAY_AGG(r.name) FILTER (WHERE r.name IS NOT NULL) as roles
      FROM users u
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.id
      WHERE 1=1
    `;
    
    const params = [];
    let paramIndex = 1;
    
    // 添加搜索条件
    if (username) {
      query += ` AND username ILIKE $${paramIndex}`;
      params.push(`%${username}%`);
      paramIndex++;
    }
    
    if (phone) {
      query += ` AND phone ILIKE $${paramIndex}`;
      params.push(`%${phone}%`);
      paramIndex++;
    }
    
    if (status) {
      query += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    query += ` GROUP BY u.id, u.username, u.phone, u.status, u.email, u.name, u.email_verified, u.phone_verified, u.last_login_at, u.created_at, u.updated_at ORDER BY u.created_at DESC`;
    
    const result = await pool.query(query, params);
    
    res.json({
      success: true,
      data: result.rows,
      message: '获取用户列表成功'
    });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取用户列表失败',
      message: error.message
    });
  }
});

/**
 * 根据ID获取用户详情
 * GET /api/users/:id
 */
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        id, username, phone, status, email, name, 
        email_verified, phone_verified, last_login_at,
        created_at, updated_at
      FROM users 
      WHERE id = $1
    `;
    
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: '用户不存在',
        message: '未找到指定用户'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0],
      message: '获取用户详情成功'
    });
  } catch (error) {
    console.error('获取用户详情失败:', error);
    res.status(500).json({
      success: false,
      error: '获取用户详情失败',
      message: error.message
    });
  }
});

/**
 * 创建用户
 * POST /api/users
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, phone, password, status = 'active', email, name } = req.body;
    
    // 验证必填字段
    if (!username || !phone || !password) {
      return res.status(400).json({
        success: false,
        error: '缺少必填字段',
        message: '用户名、手机号和密码为必填项'
      });
    }
    
    // 验证用户名长度
    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({
        success: false,
        error: '用户名长度不符合要求',
        message: '用户名长度必须在3-20个字符之间'
      });
    }
    
    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        error: '手机号格式不正确',
        message: '请输入正确的手机号格式'
      });
    }
    
    // 验证密码长度
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: '密码长度不符合要求',
        message: '密码长度至少6个字符'
      });
    }
    
    // 检查用户名是否已存在
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE username = $1 OR phone = $2',
      [username, phone]
    );
    
    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: '用户已存在',
        message: '用户名或手机号已存在'
      });
    }
    
    // 加密密码
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    // 插入用户数据
    const insertQuery = `
      INSERT INTO users (username, phone, password_hash, status, email, name)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, username, phone, status, email, name, created_at, updated_at
    `;
    
    const result = await pool.query(insertQuery, [
      username, phone, passwordHash, status, email || null, name || null
    ]);
    
    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: '用户创建成功'
    });
  } catch (error) {
    console.error('创建用户失败:', error);
    res.status(500).json({
      success: false,
      error: '创建用户失败',
      message: error.message
    });
  }
});

/**
 * 更新用户
 * PUT /api/users/:id
 */
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { username, phone, password, status, email, name } = req.body;
    
    // 检查用户是否存在
    const existingUser = await pool.query('SELECT id FROM users WHERE id = $1', [id]);
    if (existingUser.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: '用户不存在',
        message: '未找到指定用户'
      });
    }
    
    // 构建更新字段
    const updateFields = [];
    const updateValues = [];
    let paramIndex = 1;
    
    if (username !== undefined) {
      // 验证用户名长度
      if (username.length < 3 || username.length > 20) {
        return res.status(400).json({
          success: false,
          error: '用户名长度不符合要求',
          message: '用户名长度必须在3-20个字符之间'
        });
      }
      updateFields.push(`username = $${paramIndex}`);
      updateValues.push(username);
      paramIndex++;
    }
    
    if (phone !== undefined) {
      // 验证手机号格式
      const phoneRegex = /^1[3-9]\d{9}$/;
      if (!phoneRegex.test(phone)) {
        return res.status(400).json({
          success: false,
          error: '手机号格式不正确',
          message: '请输入正确的手机号格式'
        });
      }
      updateFields.push(`phone = $${paramIndex}`);
      updateValues.push(phone);
      paramIndex++;
    }
    
    if (password !== undefined && password !== '') {
      // 验证密码长度
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: '密码长度不符合要求',
          message: '密码长度至少6个字符'
        });
      }
      // 加密密码
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);
      updateFields.push(`password_hash = $${paramIndex}`);
      updateValues.push(passwordHash);
      paramIndex++;
    }
    
    if (status !== undefined) {
      updateFields.push(`status = $${paramIndex}`);
      updateValues.push(status);
      paramIndex++;
    }
    
    if (email !== undefined) {
      updateFields.push(`email = $${paramIndex}`);
      updateValues.push(email);
      paramIndex++;
    }
    
    if (name !== undefined) {
      updateFields.push(`name = $${paramIndex}`);
      updateValues.push(name);
      paramIndex++;
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: '没有要更新的字段',
        message: '请提供要更新的字段'
      });
    }
    
    // 检查用户名和手机号唯一性（排除当前用户）
    if (username !== undefined || phone !== undefined) {
      const checkQuery = `
        SELECT id FROM users 
        WHERE (username = $1 OR phone = $2) AND id != $3
      `;
      const checkValues = [
        username || (await pool.query('SELECT username FROM users WHERE id = $1', [id])).rows[0].username,
        phone || (await pool.query('SELECT phone FROM users WHERE id = $1', [id])).rows[0].phone,
        id
      ];
      
      const duplicateCheck = await pool.query(checkQuery, checkValues);
      if (duplicateCheck.rows.length > 0) {
        return res.status(400).json({
          success: false,
          error: '用户已存在',
          message: '用户名或手机号已存在'
        });
      }
    }
    
    // 执行更新
    updateValues.push(id);
    const updateQuery = `
      UPDATE users 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramIndex}
      RETURNING id, username, phone, status, email, name, created_at, updated_at
    `;
    
    const result = await pool.query(updateQuery, updateValues);
    
    res.json({
      success: true,
      data: result.rows[0],
      message: '用户更新成功'
    });
  } catch (error) {
    console.error('更新用户失败:', error);
    res.status(500).json({
      success: false,
      error: '更新用户失败',
      message: error.message
    });
  }
});

/**
 * 删除用户
 * DELETE /api/users/:id
 */
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // 检查用户是否存在
    const existingUser = await pool.query('SELECT id, username FROM users WHERE id = $1', [id]);
    if (existingUser.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: '用户不存在',
        message: '未找到指定用户'
      });
    }
    
    // 删除用户
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    
    res.json({
      success: true,
      message: `用户 "${existingUser.rows[0].username}" 删除成功`
    });
  } catch (error) {
    console.error('删除用户失败:', error);
    res.status(500).json({
      success: false,
      error: '删除用户失败',
      message: error.message
    });
  }
});

/**
 * 获取用户统计信息
 * GET /api/users/stats/overview
 */
router.get('/stats/overview', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const statsQuery = `
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_users,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_users
      FROM users
    `;
    
    const result = await pool.query(statsQuery);
    
    res.json({
      success: true,
      data: result.rows[0],
      message: '获取用户统计信息成功'
    });
  } catch (error) {
    console.error('获取用户统计信息失败:', error);
    res.status(500).json({
      success: false,
      error: '获取用户统计信息失败',
      message: error.message
    });
  }
});

module.exports = router;
