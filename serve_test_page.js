/**
 * 简单的HTTP服务器来提供企业微信配置测试页面
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;

const server = http.createServer((req, res) => {
    // 设置CORS头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.url === '/' || req.url === '/index.html') {
        // 读取测试页面文件
        const filePath = path.join(__dirname, 'test_wecom_frontend.html');
        
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error loading test page');
                return;
            }
            
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(data);
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`🚀 测试页面服务器启动成功！`);
    console.log(`📍 服务地址: http://localhost:${PORT}`);
    console.log(`🔍 企业微信配置测试页面: http://localhost:${PORT}`);
    console.log(`⏰ 启动时间: ${new Date().toLocaleString()}`);
    console.log('');
    console.log('📖 使用说明:');
    console.log('1. 在浏览器中访问: http://localhost:8080');
    console.log('2. 页面会自动测试企业微信通道配置');
    console.log('3. 查看测试结果和配置详情');
    console.log('');
    console.log('🔧 确保以下服务正在运行:');
    console.log('   - 后端服务: http://localhost:50033');
    console.log('   - 前端服务: http://localhost:30033');
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n🛑 正在关闭测试页面服务器...');
    server.close(() => {
        console.log('✅ 测试页面服务器已关闭');
        process.exit(0);
    });
});




