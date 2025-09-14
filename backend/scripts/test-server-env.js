require('dotenv').config();

console.log('🔍 服务器环境变量检查...');
console.log('DATABASE_URL:', process.env.DATABASE_URL ? '已设置' : '未设置');

if (process.env.DATABASE_URL) {
  console.log('数据库URL长度:', process.env.DATABASE_URL.length);
}

// 测试Prisma服务
const prismaService = require('../src/services/prismaService');

async function testPrismaService() {
  try {
    console.log('🧪 测试Prisma服务...');
    const healthCheck = await prismaService.healthCheck();
    console.log('健康检查结果:', healthCheck);
    
    if (healthCheck.status === 'healthy') {
      console.log('✅ Prisma服务正常');
    } else {
      console.log('❌ Prisma服务异常:', healthCheck.error);
    }
  } catch (error) {
    console.error('❌ Prisma服务测试失败:', error.message);
  }
}

testPrismaService();
