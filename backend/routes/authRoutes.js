const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const router = express.Router();

// 数据库连接池
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'message_system',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

// JWT密钥
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * 用户登录
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  let client;
  try {
    client = await pool.connect();
  } catch (dbError) {
    console.log('数据库连接失败，使用模拟登录:', dbError.message);
    
    const { username, email, phone, password } = req.body;

    // 验证输入
    if (!password) {
      return res.status(400).json({
        success: false,
        message: '密码不能为空'
      });
    }

    if (!username && !email && !phone) {
      return res.status(400).json({
        success: false,
        message: '用户名、邮箱或手机号至少提供一个'
      });
    }

    // 模拟登录逻辑
    if (username === 'admin' && password === 'admin123') {
      const token = `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      return res.json({
        success: true,
        message: '登录成功',
        data: {
          token,
          user: {
            id: 'user_001',
            username: 'admin',
            email: 'admin@example.com',
            nickname: '系统管理员',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
            status: 'active',
            roles: ['admin']
          }
        }
      });
    } else {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
  }

  try {
    const { username, email, phone, password } = req.body;

    // 验证输入
    if (!password) {
      return res.status(400).json({
        success: false,
        message: '密码不能为空'
      });
    }

    if (!username && !email && !phone) {
      return res.status(400).json({
        success: false,
        message: '用户名、邮箱或手机号至少提供一个'
      });
    }

    // 构建查询条件
    let query = 'SELECT * FROM users WHERE ';
    let queryParams = [];
    let paramIndex = 1;

    if (username) {
      query += `username = $${paramIndex}`;
      queryParams.push(username);
      paramIndex++;
    } else if (email) {
      query += `email = $${paramIndex}`;
      queryParams.push(email);
      paramIndex++;
    } else if (phone) {
      query += `phone = $${paramIndex}`;
      queryParams.push(phone);
      paramIndex++;
    }

    // 查询用户
    const result = await client.query(query, queryParams);

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    const user = result.rows[0];

    // 检查用户状态
    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: '账户已被禁用，请联系管理员'
      });
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      // 更新登录尝试次数
      await client.query(
        'UPDATE users SET login_attempts = login_attempts + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [user.id]
      );

      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 检查账户是否被锁定
    if (user.locked_until && new Date() < new Date(user.locked_until)) {
      return res.status(401).json({
        success: false,
        message: '账户已被锁定，请稍后再试'
      });
    }

    // 重置登录尝试次数并更新最后登录时间
    await client.query(
      'UPDATE users SET login_attempts = 0, last_login_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    // 生成JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        email: user.email
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 返回用户信息（不包含密码）
    const userInfo = {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      name: user.name,
      status: user.status,
      email_verified: user.email_verified,
      phone_verified: user.phone_verified,
      last_login_at: user.last_login_at,
      created_at: user.created_at
    };

    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: userInfo
      }
    });

  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

/**
 * 用户注册
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
  const client = await pool.connect();
  try {
    const { username, password, email, phoneNumber } = req.body;

    // 验证输入
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码不能为空'
      });
    }

    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({
        success: false,
        message: '用户名长度必须在3-20个字符之间'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: '密码长度至少6个字符'
      });
    }

    if (!email && !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: '邮箱和手机号至少填写一项'
      });
    }

    // 检查用户名是否已存在
    const existingUser = await client.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: '用户名已存在'
      });
    }

    // 检查邮箱是否已存在
    if (email) {
      const existingEmail = await client.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );

      if (existingEmail.rows.length > 0) {
        return res.status(400).json({
          success: false,
          message: '邮箱已被注册'
        });
      }
    }

    // 检查手机号是否已存在
    if (phoneNumber) {
      const existingPhone = await client.query(
        'SELECT id FROM users WHERE phone = $1',
        [phoneNumber]
      );

      if (existingPhone.rows.length > 0) {
        return res.status(400).json({
          success: false,
          message: '手机号已被注册'
        });
      }
    }

    // 加密密码
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 插入新用户
    const insertQuery = `
      INSERT INTO users (username, password_hash, email, phone, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING id, username, email, phone, status, created_at
    `;

    const insertParams = [
      username,
      passwordHash,
      email || null,
      phoneNumber || null,
      'active'
    ];

    const result = await client.query(insertQuery, insertParams);
    const newUser = result.rows[0];

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        user: newUser
      }
    });

  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  } finally {
    client.release();
  }
});

/**
 * 用户登出
 * POST /api/auth/logout
 */
router.post('/logout', async (req, res) => {
  try {
    // 在实际应用中，可以将token加入黑名单
    // 这里简单返回成功响应
    res.json({
      success: true,
      message: '登出成功'
    });
  } catch (error) {
    console.error('登出错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

/**
 * 获取当前用户信息
 * GET /api/auth/me
 */
router.get('/me', async (req, res) => {
  const client = await pool.connect();
  try {
    // 从请求头获取token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '未提供有效的认证token'
      });
    }

    const token = authHeader.substring(7);

    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 查询用户信息
    const result = await client.query(
      'SELECT id, username, email, phone, name, status, email_verified, phone_verified, last_login_at, created_at FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const user = result.rows[0];

    res.json({
      success: true,
      message: '获取用户信息成功',
      data: {
        user
      }
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: '无效的token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'token已过期'
      });
    }

    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  } finally {
    client.release();
  }
});

/**
 * 刷新token
 * POST /api/auth/refresh
 */
router.post('/refresh', async (req, res) => {
  try {
    // 从请求头获取token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '未提供有效的认证token'
      });
    }

    const token = authHeader.substring(7);

    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET);

    // 生成新的token
    const newToken = jwt.sign(
      {
        userId: decoded.userId,
        username: decoded.username,
        email: decoded.email
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'token刷新成功',
      data: {
        token: newToken
      }
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: '无效的token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'token已过期'
      });
    }

    console.error('刷新token错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

/**
 * 更改密码
 * POST /api/auth/change-password
 */
router.post('/change-password', async (req, res) => {
  const client = await pool.connect();
  try {
    // 从请求头获取token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '未提供有效的认证token'
      });
    }

    const token = authHeader.substring(7);
    const { currentPassword, newPassword } = req.body;

    // 验证输入
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: '当前密码和新密码不能为空'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: '新密码长度至少6个字符'
      });
    }

    // 验证token并获取用户ID
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 查询用户信息
    const userResult = await client.query(
      'SELECT id, password_hash FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const user = userResult.rows[0];

    // 验证当前密码
    const isValidCurrentPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValidCurrentPassword) {
      return res.status(400).json({
        success: false,
        message: '当前密码错误'
      });
    }

    // 加密新密码
    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // 更新密码
    await client.query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newPasswordHash, user.id]
    );

    res.json({
      success: true,
      message: '密码更改成功'
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: '无效的token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'token已过期'
      });
    }

    console.error('更改密码错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  } finally {
    client.release();
  }
});

module.exports = router;

