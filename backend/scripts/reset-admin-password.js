const bcrypt = require('bcrypt');
const { Database } = require('../config/database');

async function resetAdminPassword() {
  try {
    console.log('🔧 开始重置admin用户密码...');
    
    // 生成新的密码哈希
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash('admin123', saltRounds);
    
    // 更新admin用户的密码
    const result = await Database.query(
      'UPDATE users SET password_hash = $1 WHERE username = $2 RETURNING id, username, status',
      [passwordHash, 'admin']
    );
    
    if (result.rows.length > 0) {
      console.log('✅ admin用户密码重置成功:', result.rows[0]);
      console.log('📝 新的登录信息:');
      console.log('   用户名: admin');
      console.log('   密码: admin123');
    } else {
      console.log('⚠️ admin用户不存在');
    }
    
  } catch (error) {
    console.error('❌ 重置admin用户密码失败:', error.message);
  } finally {
    await Database.close();
    process.exit(0);
  }
}

// 运行脚本
resetAdminPassword();


