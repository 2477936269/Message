// 模拟服务器环境
require('dotenv').config();

console.log('🔍 调试服务器环境...');
console.log('当前工作目录:', process.cwd());
console.log('DATABASE_URL:', process.env.DATABASE_URL ? '已设置' : '未设置');

if (process.env.DATABASE_URL) {
  console.log('数据库URL长度:', process.env.DATABASE_URL.length);
  console.log('数据库URL前缀:', process.env.DATABASE_URL.substring(0, 30) + '...');
}

// 测试Prisma服务
const prismaService = require('../src/services/prismaService');

async function debugPrisma() {
  try {
    console.log('\n🧪 测试Prisma服务...');
    
    // 获取Prisma客户端
    const client = prismaService.getClient();
    console.log('✅ Prisma客户端获取成功');
    
    // 测试连接
    console.log('🔗 测试数据库连接...');
    const result = await client.$queryRaw`SELECT 1 as test`;
    console.log('✅ 数据库查询成功:', result);
    
    // 健康检查
    console.log('🏥 执行健康检查...');
    const health = await prismaService.healthCheck();
    console.log('健康检查结果:', JSON.stringify(health, null, 2));
    
    // 断开连接
    await prismaService.disconnect();
    console.log('✅ 连接已断开');
    
  } catch (error) {
    console.error('❌ 调试失败:', error.message);
    console.error('错误详情:', error);
  }
}

debugPrisma();
