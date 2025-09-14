require('dotenv').config();

console.log('🔍 检查环境变量...');
console.log('DATABASE_URL:', process.env.DATABASE_URL ? '已设置' : '未设置');

if (process.env.DATABASE_URL) {
  console.log('数据库URL长度:', process.env.DATABASE_URL.length);
  console.log('数据库URL前缀:', process.env.DATABASE_URL.substring(0, 20) + '...');
}

console.log('NODE_ENV:', process.env.NODE_ENV || '未设置');
console.log('PORT:', process.env.PORT || '未设置');

// 测试Prisma客户端初始化
try {
  const { PrismaClient } = require('../src/generated/prisma');
  console.log('✅ Prisma客户端可以正常导入');
  
  const prisma = new PrismaClient();
  console.log('✅ Prisma客户端实例创建成功');
  
  // 测试连接
  prisma.$queryRaw`SELECT 1`
    .then(() => {
      console.log('✅ 数据库连接测试成功');
      return prisma.$disconnect();
    })
    .catch(error => {
      console.error('❌ 数据库连接测试失败:', error.message);
      return prisma.$disconnect();
    });
    
} catch (error) {
  console.error('❌ Prisma客户端初始化失败:', error.message);
}
