const jwt = require('jsonwebtoken');
const { Database } = require('../config/database');

// JWT密钥
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * JWT认证中间件
 * 验证请求头中的Bearer token
 */
const authenticateToken = async (req, res, next) => {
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
    
    // 查询用户信息 - 增加重试机制
    let result;
    try {
      result = await Database.query(
        'SELECT id, username, email, phone, name, status FROM users WHERE id = $1',
        [decoded.userId]
      );
    } catch (dbError) {
      console.error('❌ 数据库查询失败:', dbError.message);
      
      // 如果是连接错误，返回503服务不可用
      if (dbError.message.includes('Connection terminated') || 
          dbError.message.includes('timeout') ||
          dbError.code === 'ECONNRESET') {
        return res.status(503).json({
          success: false,
          message: '数据库连接暂时不可用，请稍后重试'
        });
      }
      
      // 其他数据库错误
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户不存在'
      });
    }

    const user = result.rows[0];

    // 检查用户状态
    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: '账户已被禁用'
      });
    }

    // 将用户信息添加到请求对象
    req.user = user;
    next();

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

    console.error('❌ 认证中间件错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

/**
 * 可选认证中间件
 * 如果提供了token就验证，没有提供就跳过
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // 没有token，跳过认证
      return next();
    }

    const token = authHeader.substring(7);

    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 查询用户信息
    try {
      const result = await Database.query(
        'SELECT id, username, email, phone, name, status FROM users WHERE id = $1',
        [decoded.userId]
      );

      if (result.rows.length > 0) {
        const user = result.rows[0];
        if (user.status === 'active') {
          req.user = user;
        }
      }
    } catch (dbError) {
      // 数据库错误不影响可选认证
      console.log('⚠️ 可选认证数据库查询失败:', dbError.message);
    }

    next();
  } catch (error) {
    // token验证失败，但不阻止请求继续
    console.log('⚠️ 可选认证失败:', error.message);
    next();
  }
};

/**
 * 管理员权限中间件
 * 检查用户是否具有管理员权限
 */
const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '需要登录'
      });
    }

    // 简单的管理员检查：用户名为admin或具有admin角色
    const isAdmin = req.user.username === 'admin';
    
    if (!isAdmin) {
      // 尝试查询数据库中的角色（如果表存在）
      try {
        const client = await pool.connect();
        try {
          const result = await client.query(`
            SELECT r.name as role_name 
            FROM user_roles ur 
            JOIN roles r ON ur.role_id = r.id 
            WHERE ur.user_id = $1
          `, [req.user.id]);

          const hasAdminRole = result.rows.some(row => 
            row.role_name === 'admin' || row.role_name === 'super_admin'
          );

          if (!hasAdminRole) {
            return res.status(403).json({
              success: false,
              message: '需要管理员权限'
            });
          }
        } finally {
          client.release();
        }
      } catch (roleError) {
        // 如果角色表不存在，只检查用户名
        if (req.user.username !== 'admin') {
          return res.status(403).json({
            success: false,
            message: '需要管理员权限'
          });
        }
      }
    }

    next();
  } catch (error) {
    console.error('❌ 管理员权限检查错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

module.exports = {
  authenticateToken,
  optionalAuth,
  requireAdmin
};
