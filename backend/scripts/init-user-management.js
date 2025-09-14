const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// 数据库连接配置
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

/**
 * 初始化用户管理系统数据库
 */
async function initUserManagement() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 开始初始化用户管理系统数据库...');
    
    // 读取用户管理Schema文件
    const schemaPath = path.join(__dirname, '../database/user_management_schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📖 读取用户管理Schema文件...');
    
    // 执行SQL脚本
    console.log('🚀 执行用户管理数据库初始化...');
    await client.query(schemaSQL);
    
    console.log('✅ 用户管理系统数据库初始化完成！');
    console.log('📋 已创建以下表：');
    console.log('   - users (用户表)');
    console.log('   - roles (角色表)');
    console.log('   - permissions (权限表)');
    console.log('   - user_roles (用户角色关联表)');
    console.log('   - role_permissions (角色权限关联表)');
    console.log('   - user_permissions (用户权限关联表)');
    console.log('   - user_permissions_view (用户权限视图)');
    console.log('   - user_roles_view (用户角色视图)');
    
    // 验证表是否创建成功
    console.log('\n🔍 验证表创建状态...');
    const tables = ['users', 'roles', 'permissions', 'user_roles', 'role_permissions', 'user_permissions'];
    
    for (const table of tables) {
      const result = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        );
      `, [table]);
      
      if (result.rows[0].exists) {
        console.log(`   ✅ ${table} 表创建成功`);
      } else {
        console.log(`   ❌ ${table} 表创建失败`);
      }
    }
    
    // 验证初始数据
    console.log('\n🔍 验证初始数据...');
    const userCount = await client.query('SELECT COUNT(*) FROM users');
    const roleCount = await client.query('SELECT COUNT(*) FROM roles');
    const permissionCount = await client.query('SELECT COUNT(*) FROM permissions');
    
    console.log(`   📊 用户数量: ${userCount.rows[0].count}`);
    console.log(`   📊 角色数量: ${roleCount.rows[0].count}`);
    console.log(`   📊 权限数量: ${permissionCount.rows[0].count}`);
    
    // 显示测试用户信息
    console.log('\n👥 测试用户信息：');
    const testUsers = await client.query(`
      SELECT username, phone, status, email, name 
      FROM users 
      ORDER BY created_at
    `);
    
    testUsers.rows.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.username} (${user.phone}) - ${user.status}`);
      console.log(`      邮箱: ${user.email || '未设置'}`);
      console.log(`      姓名: ${user.name || '未设置'}`);
    });
    
    console.log('\n🎉 用户管理系统数据库初始化完成！');
    console.log('🔗 前端可以通过以下API访问：');
    console.log('   - GET /api/users - 获取用户列表');
    console.log('   - POST /api/users - 创建用户');
    console.log('   - PUT /api/users/:id - 更新用户');
    console.log('   - DELETE /api/users/:id - 删除用户');
    console.log('   - GET /api/users/stats/overview - 获取用户统计');
    
  } catch (error) {
    console.error('❌ 用户管理系统数据库初始化失败:', error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * 测试数据库连接
 */
async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('✅ 数据库连接成功');
    client.release();
    return true;
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
    return false;
  }
}

/**
 * 主函数
 */
async function main() {
  try {
    console.log('🚀 开始用户管理系统数据库初始化...\n');
    
    // 测试数据库连接
    const connected = await testConnection();
    if (!connected) {
      console.error('❌ 无法连接到数据库，请检查配置');
      process.exit(1);
    }
    
    // 初始化用户管理系统
    await initUserManagement();
    
    console.log('\n✨ 所有操作完成！');
    
  } catch (error) {
    console.error('❌ 初始化过程中发生错误:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main();
}

module.exports = {
  initUserManagement,
  testConnection
};
