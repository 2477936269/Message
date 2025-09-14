const bcrypt = require('bcrypt');

/**
 * 密码加密工具类
 */
class PasswordUtils {
  /**
   * 加密密码
   * @param {string} password 明文密码
   * @param {number} saltRounds 加密轮数，默认10
   * @returns {Promise<string>} 加密后的密码哈希
   */
  static async hashPassword(password, saltRounds = 10) {
    try {
      const salt = await bcrypt.genSalt(saltRounds);
      const hash = await bcrypt.hash(password, salt);
      return hash;
    } catch (error) {
      console.error('密码加密失败:', error);
      throw new Error('密码加密失败');
    }
  }

  /**
   * 验证密码
   * @param {string} password 明文密码
   * @param {string} hash 密码哈希
   * @returns {Promise<boolean>} 验证结果
   */
  static async verifyPassword(password, hash) {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      console.error('密码验证失败:', error);
      return false;
    }
  }

  /**
   * 生成测试用户的密码哈希
   * @returns {Promise<void>}
   */
  static async generateTestPasswordHashes() {
    const testPasswords = {
      'admin': 'admin123',
      'user001': 'user123',
      'user002': 'user123',
      'manager001': 'manager123'
    };

    console.log('🔐 生成测试用户密码哈希...');
    
    for (const [username, password] of Object.entries(testPasswords)) {
      const hash = await this.hashPassword(password);
      console.log(`${username}: ${hash}`);
    }
  }

  /**
   * 验证密码强度
   * @param {string} password 密码
   * @returns {object} 验证结果
   */
  static validatePasswordStrength(password) {
    const result = {
      isValid: true,
      errors: [],
      score: 0
    };

    // 检查长度
    if (password.length < 6) {
      result.errors.push('密码长度至少6个字符');
      result.isValid = false;
    } else if (password.length >= 8) {
      result.score += 1;
    }

    // 检查是否包含数字
    if (!/\d/.test(password)) {
      result.errors.push('密码必须包含数字');
      result.isValid = false;
    } else {
      result.score += 1;
    }

    // 检查是否包含小写字母
    if (!/[a-z]/.test(password)) {
      result.errors.push('密码必须包含小写字母');
      result.isValid = false;
    } else {
      result.score += 1;
    }

    // 检查是否包含大写字母
    if (!/[A-Z]/.test(password)) {
      result.errors.push('密码必须包含大写字母');
      result.isValid = false;
    } else {
      result.score += 1;
    }

    // 检查特殊字符（可选）
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      result.score += 1;
    }

    return result;
  }
}

module.exports = PasswordUtils;

