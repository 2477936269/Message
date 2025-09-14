#!/usr/bin/env node

/**
 * 修复验证测试脚本
 */

const axios = require('axios');

async function testNetworkConnection() {
  console.log('🔍 测试网络连接...');
  
  try {
    const response = await axios.get('http://localhost:50033/api/wecom/test-connection', {
      timeout: 10000
    });
    
    console.log('✅ 网络连接测试成功:', response.data);
  } catch (error) {
    console.error('❌ 网络连接测试失败:', error.response?.data || error.message);
  }
}

async function testWecomValidation() {
  console.log('🔍 测试企业微信验证...');
  
  try {
    const response = await axios.post('http://localhost:50033/api/wecom/validate-token', {
      corpId: 'test_corp_id',
      secret: 'test_secret'
    }, {
      timeout: 10000
    });
    
    console.log('✅ 企业微信验证测试成功:', response.data);
  } catch (error) {
    console.error('❌ 企业微信验证测试失败:', error.response?.data || error.message);
  }
}

async function runTests() {
  console.log('🚀 开始运行修复验证测试...');
  
  await testNetworkConnection();
  console.log('');
  await testWecomValidation();
  
  console.log('✅ 测试完成');
}

runTests().catch(console.error);

