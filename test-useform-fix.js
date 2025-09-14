#!/usr/bin/env node

/**
 * 测试 useForm 修复效果的脚本
 */

const puppeteer = require('puppeteer');

async function testUseFormFix() {
  console.log('🧪 开始测试 useForm 修复效果...');
  
  let browser;
  try {
    // 启动浏览器
    browser = await puppeteer.launch({ 
      headless: false,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // 监听控制台消息
    const warnings = [];
    page.on('console', msg => {
      if (msg.type() === 'warning' && msg.text().includes('useForm')) {
        warnings.push(msg.text());
        console.log('⚠️ 发现 useForm 警告:', msg.text());
      }
    });
    
    // 访问前端页面
    console.log('🌐 访问前端页面...');
    await page.goto('http://localhost:30033', { waitUntil: 'networkidle0' });
    
    // 等待页面加载
    await page.waitForTimeout(3000);
    
    // 尝试访问通道管理页面
    console.log('🔍 尝试访问通道管理页面...');
    try {
      await page.goto('http://localhost:30033/channel-management', { waitUntil: 'networkidle0' });
      await page.waitForTimeout(2000);
    } catch (error) {
      console.log('⚠️ 无法直接访问通道管理页面，可能需要登录');
    }
    
    // 检查是否有 useForm 警告
    if (warnings.length === 0) {
      console.log('✅ 未发现 useForm 警告！');
    } else {
      console.log(`❌ 发现 ${warnings.length} 个 useForm 警告`);
      warnings.forEach((warning, index) => {
        console.log(`   ${index + 1}. ${warning}`);
      });
    }
    
    console.log('✅ 测试完成');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// 检查是否安装了 puppeteer
try {
  require('puppeteer');
  testUseFormFix();
} catch (error) {
  console.log('📦 未安装 puppeteer，跳过自动化测试');
  console.log('💡 请手动访问 http://localhost:30033 测试修复效果');
  console.log('🔍 检查浏览器控制台是否还有 useForm 警告');
}
