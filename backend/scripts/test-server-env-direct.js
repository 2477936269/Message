// 直接测试服务器环境变量
require('dotenv').config();

console.log('🔍 直接测试服务器环境变量...');
console.log('当前工作目录:', process.cwd());
console.log('DATABASE_URL:', process.env.DATABASE_URL ? '已设置' : '未设置');

if (process.env.DATABASE_URL) {
  console.log('数据库URL长度:', process.env.DATABASE_URL.length);
  console.log('数据库URL前缀:', process.env.DATABASE_URL.substring(0, 30) + '...');
}

// 检查.env文件
const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env');
console.log('\n📁 检查.env文件...');
console.log('文件路径:', envPath);
console.log('文件存在:', fs.existsSync(envPath));

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  console.log('文件大小:', content.length);
  console.log('文件前100字符:', content.substring(0, 100));
  
  if (content.includes('DATABASE_URL')) {
    console.log('✅ .env文件包含DATABASE_URL');
    const lines = content.split('\n');
    const dbUrlLine = lines.find(line => line.startsWith('DATABASE_URL'));
    if (dbUrlLine) {
      console.log('DATABASE_URL行:', dbUrlLine.substring(0, 50) + '...');
    }
  } else {
    console.log('❌ .env文件不包含DATABASE_URL');
  }
}

// 测试Prisma服务
const prismaService = require('../src/services/prismaService');

async function testPrismaService() {
  try {
    console.log('\n🧪 测试Prisma服务...');
    const healthCheck = await prismaService.healthCheck();
    console.log('健康检查结果:', JSON.stringify(healthCheck, null, 2));
    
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
