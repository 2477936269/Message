const { Database } = require('../config/database');
const bcrypt = require('bcryptjs');

async function initUsers() {
  try {
    console.log('开始初始化用户数据...');

    // 检查是否已有用户
    const existingUsers = await Database.query('SELECT COUNT(*) as count FROM users');
    if (existingUsers.rows[0].count > 0) {
      console.log('用户数据已存在，跳过初始化');
      return;
    }

    // 创建admin用户
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = {
      id: 'admin_001',
      username: 'admin',
      email: 'admin@example.com',
      phone: '13800138000',
      name: '系统管理员',
      password: adminPassword,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    };

    await Database.query(`
      INSERT INTO users (username, email, phone, name, password_hash, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [
      adminUser.username,
      adminUser.email,
      adminUser.phone,
      adminUser.name,
      adminUser.password,
      adminUser.status,
      adminUser.created_at,
      adminUser.updated_at
    ]);

    console.log('✅ admin用户创建成功');
    console.log('用户名: admin');
    console.log('密码: admin123');

    // 创建测试用户
    const testPassword = await bcrypt.hash('test123', 10);
    const testUser = {
      id: 'user_001',
      username: 'test',
      email: 'test@example.com',
      phone: '13800138001',
      name: '测试用户',
      password: testPassword,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    };

    await Database.query(`
      INSERT INTO users (username, email, phone, name, password_hash, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [
      testUser.username,
      testUser.email,
      testUser.phone,
      testUser.name,
      testUser.password,
      testUser.status,
      testUser.created_at,
      testUser.updated_at
    ]);

    console.log('✅ test用户创建成功');
    console.log('用户名: test');
    console.log('密码: test123');

    console.log('🎉 用户数据初始化完成！');

  } catch (error) {
    console.error('❌ 初始化用户数据失败:', error);
  } finally {
    process.exit(0);
  }
}

initUsers();
