const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || 'pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'message',
  user: process.env.DB_USER || 'dms_user_001',
  password: process.env.DB_PASSWORD || 'password_123'
};

class UserAuthService {
  constructor() {
    this.pool = new Pool(dbConfig);
  }

  /**
   * 用户登录验证
   * @param {Object} credentials 登录凭据
   * @returns {Promise<Object>} 登录结果
   */
  async login(credentials) {
    const { username, email, phone, password } = credentials;
    
    try {
      // 构建查询条件
      let query = `
        SELECT u.*, r.code as role_code, r.display_name as role_name
        FROM users u
        LEFT JOIN user_roles ur ON u.id = ur.user_id
        LEFT JOIN roles r ON ur.role_id = r.id
        WHERE u.status = 'active'
      `;
      
      const params = [];
      let paramIndex = 1;
      
      if (username) {
        query += ` AND u.username = $${paramIndex}`;
        params.push(username);
        paramIndex++;
      } else if (email) {
        query += ` AND u.email = $${paramIndex}`;
        params.push(email);
        paramIndex++;
      } else if (phone) {
        query += ` AND u.phone = $${paramIndex}`;
        params.push(phone);
        paramIndex++;
      } else {
        return {
          success: false,
          message: '请提供用户名、邮箱或手机号'
        };
      }

      const result = await this.pool.query(query, params);
      
      if (result.rows.length === 0) {
        return {
          success: false,
          message: '用户不存在'
        };
      }

      const user = result.rows[0];

      // 检查账户是否被锁定
      if (user.locked_until && new Date() < new Date(user.locked_until)) {
        return {
          success: false,
          message: '账户已被锁定，请稍后再试'
        };
      }

      // 验证密码
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      
      if (!isPasswordValid) {
        // 更新登录失败次数
        await this.updateLoginAttempts(user.id, user.login_attempts + 1);
        
        // 如果失败次数超过5次，锁定账户30分钟
        if (user.login_attempts >= 4) {
          const lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30分钟
          await this.lockUser(user.id, lockUntil);
          return {
            success: false,
            message: '密码错误次数过多，账户已被锁定30分钟'
          };
        }
        
        return {
          success: false,
          message: '密码错误'
        };
      }

      // 登录成功，重置登录失败次数
      await this.updateLoginAttempts(user.id, 0);
      
      // 更新最后登录时间
      await this.updateLastLogin(user.id);

      // 生成JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          username: user.username,
          role: user.role_code
        },
        process.env.JWT_SECRET || 'your-secret-key',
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
        role: user.role_code,
        roleName: user.role_name,
        avatar: user.avatar,
        emailVerified: user.email_verified,
        phoneVerified: user.phone_verified,
        lastLoginAt: user.last_login_at
      };

      return {
        success: true,
        data: {
          token,
          user: userInfo,
          expiresIn: 86400 // 24小时
        },
        message: '登录成功'
      };

    } catch (error) {
      console.error('登录验证失败:', error);
      return {
        success: false,
        message: '登录失败，请稍后重试'
      };
    }
  }

  /**
   * 更新登录失败次数
   * @param {number} userId 用户ID
   * @param {number} attempts 失败次数
   */
  async updateLoginAttempts(userId, attempts) {
    try {
      await this.pool.query(
        'UPDATE users SET login_attempts = $1 WHERE id = $2',
        [attempts, userId]
      );
    } catch (error) {
      console.error('更新登录失败次数失败:', error);
    }
  }

  /**
   * 锁定用户账户
   * @param {number} userId 用户ID
   * @param {Date} lockUntil 锁定截止时间
   */
  async lockUser(userId, lockUntil) {
    try {
      await this.pool.query(
        'UPDATE users SET locked_until = $1 WHERE id = $2',
        [lockUntil, userId]
      );
    } catch (error) {
      console.error('锁定用户失败:', error);
    }
  }

  /**
   * 更新最后登录时间
   * @param {number} userId 用户ID
   */
  async updateLastLogin(userId) {
    try {
      await this.pool.query(
        'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
        [userId]
      );
    } catch (error) {
      console.error('更新最后登录时间失败:', error);
    }
  }

  /**
   * 验证JWT token
   * @param {string} token JWT token
   * @returns {Promise<Object>} 验证结果
   */
  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      
      // 检查用户是否仍然存在且状态正常
      const result = await this.pool.query(
        'SELECT id, username, status FROM users WHERE id = $1 AND status = $2',
        [decoded.userId, 'active']
      );

      if (result.rows.length === 0) {
        return {
          success: false,
          message: '用户不存在或已被禁用'
        };
      }

      return {
        success: true,
        data: decoded
      };

    } catch (error) {
      return {
        success: false,
        message: 'Token无效或已过期'
      };
    }
  }

  /**
   * 获取用户信息
   * @param {number} userId 用户ID
   * @returns {Promise<Object>} 用户信息
   */
  async getUserById(userId) {
    try {
      const result = await this.pool.query(`
        SELECT u.*, r.code as role_code, r.display_name as role_name
        FROM users u
        LEFT JOIN user_roles ur ON u.id = ur.user_id
        LEFT JOIN roles r ON ur.role_id = r.id
        WHERE u.id = $1
      `, [userId]);

      if (result.rows.length === 0) {
        return {
          success: false,
          message: '用户不存在'
        };
      }

      const user = result.rows[0];
      
      // 返回用户信息（不包含密码）
      const userInfo = {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        name: user.name,
        status: user.status,
        role: user.role_code,
        roleName: user.role_name,
        avatar: user.avatar,
        emailVerified: user.email_verified,
        phoneVerified: user.phone_verified,
        lastLoginAt: user.last_login_at,
        createdAt: user.created_at,
        updatedAt: user.updated_at
      };

      return {
        success: true,
        data: userInfo
      };

    } catch (error) {
      console.error('获取用户信息失败:', error);
      return {
        success: false,
        message: '获取用户信息失败'
      };
    }
  }

  /**
   * 更改密码
   * @param {number} userId 用户ID
   * @param {string} currentPassword 当前密码
   * @param {string} newPassword 新密码
   * @returns {Promise<Object>} 更改结果
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      // 获取用户当前密码
      const result = await this.pool.query(
        'SELECT password_hash FROM users WHERE id = $1',
        [userId]
      );

      if (result.rows.length === 0) {
        return {
          success: false,
          message: '用户不存在'
        };
      }

      const user = result.rows[0];

      // 验证当前密码
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
      
      if (!isCurrentPasswordValid) {
        return {
          success: false,
          message: '当前密码错误'
        };
      }

      // 检查新密码是否与当前密码相同
      if (currentPassword === newPassword) {
        return {
          success: false,
          message: '新密码不能与当前密码相同'
        };
      }

      // 加密新密码
      const newPasswordHash = await bcrypt.hash(newPassword, 10);

      // 更新密码
      await this.pool.query(
        'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [newPasswordHash, userId]
      );

      return {
        success: true,
        message: '密码修改成功'
      };

    } catch (error) {
      console.error('更改密码失败:', error);
      return {
        success: false,
        message: '密码修改失败'
      };
    }
  }

  /**
   * 用户注销
   * @returns {Promise<Object>} 注销结果
   */
  async logout() {
    try {
      // 这里可以添加注销逻辑，比如记录注销日志、清除会话等
      console.log('用户注销成功');
      
      return {
        success: true,
        message: '注销成功'
      };
    } catch (error) {
      console.error('注销失败:', error);
      return {
        success: false,
        message: '注销失败'
      };
    }
  }

  /**
   * 关闭数据库连接
   */
  async close() {
    await this.pool.end();
  }
}

module.exports = UserAuthService;
