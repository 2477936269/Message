// 测试服务器进程中的环境变量
const { spawn } = require('child_process');

console.log('🔍 测试服务器进程环境变量...');

// 启动一个简单的Node.js进程来测试环境变量
const child = spawn('node', ['-e', `
  require('dotenv').config();
  console.log('DATABASE_URL:', process.env.DATABASE_URL ? '已设置' : '未设置');
  if (process.env.DATABASE_URL) {
    console.log('数据库URL长度:', process.env.DATABASE_URL.length);
  }
`], {
  cwd: process.cwd(),
  stdio: 'pipe'
});

child.stdout.on('data', (data) => {
  console.log('子进程输出:', data.toString());
});

child.stderr.on('data', (data) => {
  console.error('子进程错误:', data.toString());
});

child.on('close', (code) => {
  console.log('子进程退出码:', code);
});
