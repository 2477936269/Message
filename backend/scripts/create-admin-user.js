const bcrypt = require('bcrypt');
const { Database } = require('../config/database');

async function createAdminUser() {
  try {
    console.log('🔧 开始创建admin用户...');
    
    // 检查admin用户是否已存在
    const existingUser = await Database.query(
      'SELECT id, username FROM users WHERE username = $1',
      ['admin']
    );
    
    if (existingUser.rows.length > 0) {
      console.log('⚠️ admin用户已存在:', existingUser.rows[0]);
      return;
    }
    
    // 生成密码哈希
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash('admin123', saltRounds);
    
    // 创建admin用户
    const result = await Database.query(`
      INSERT INTO users (
        username, 
        email, 
        password_hash, 
        name, 
        status, 
        created_at, 
        updated_at
      ) VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) 
      RETURNING id, username, email, name, status
    `, [
      'admin',
      'admin@example.com',
      passwordHash,
      '系统管理员',
      'active'
    ]);
    
    console.log('✅ admin用户创建成功:', result.rows[0]);
    console.log('📝 登录信息:');
    console.log('   用户名: admin');
    console.log('   密码: admin123');
    
  } catch (error) {
    console.error('❌ 创建admin用户失败:', error.message);
    console.error('详细错误:', error);
  } finally {
    await Database.close();
    process.exit(0);
  }
}

// 运行脚本
createAdminUser();


