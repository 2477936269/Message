const axios = require('axios');

// API基础URL
const BASE_URL = 'http://localhost:50033/api';

// 测试数据
const testUser = {
  username: 'testuser2',
  password: 'test123456',
  email: 'test2@example.com',
  phone: '13800138005'
};

let authToken = '';

// 测试函数
async function testAPI() {
  console.log('🚀 开始API测试...\n');

  try {
    // 1. 测试用户注册
    console.log('1. 测试用户注册');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testUser);
    console.log('✅ 注册成功:', registerResponse.data.message);
    console.log('用户ID:', registerResponse.data.data.user.id);
    console.log('');

    // 2. 测试用户登录
    console.log('2. 测试用户登录');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      username: testUser.username,
      password: testUser.password
    });
    console.log('✅ 登录成功:', loginResponse.data.message);
    authToken = loginResponse.data.data.token;
    console.log('Token:', authToken.substring(0, 20) + '...');
    console.log('');

    // 3. 测试获取当前用户信息
    console.log('3. 测试获取当前用户信息');
    const meResponse = await axios.get(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取用户信息成功:', meResponse.data.data.user.username);
    console.log('');

    // 4. 测试获取用户列表
    console.log('4. 测试获取用户列表');
    const usersResponse = await axios.get(`${BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取用户列表成功');
    console.log('用户数量:', usersResponse.data.data.length);
    console.log('');

    // 5. 测试用户搜索
    console.log('5. 测试用户搜索');
    const searchResponse = await axios.get(`${BASE_URL}/users?username=${testUser.username}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 用户搜索成功');
    console.log('搜索结果数量:', searchResponse.data.data.length);
    console.log('');

    // 6. 测试获取用户统计
    console.log('6. 测试获取用户统计');
    const statsResponse = await axios.get(`${BASE_URL}/users/stats/overview`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取用户统计成功');
    console.log('总用户数:', statsResponse.data.data.totalUsers);
    console.log('活跃用户数:', statsResponse.data.data.activeUsers);
    console.log('');

    // 7. 测试获取仪表板数据
    console.log('7. 测试获取仪表板数据');
    const dashboardResponse = await axios.get(`${BASE_URL}/dashboard/stats`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取仪表板数据成功');
    console.log('总用户数:', dashboardResponse.data.data.totalUsers);
    console.log('活跃用户数:', dashboardResponse.data.data.activeUsers);
    console.log('');

    // 8. 测试获取系统概览
    console.log('8. 测试获取系统概览');
    const overviewResponse = await axios.get(`${BASE_URL}/dashboard/overview`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取系统概览成功');
    console.log('系统信息:', overviewResponse.data.data.systemInfo);
    console.log('');

    // 9. 测试刷新token
    console.log('9. 测试刷新token');
    const refreshResponse = await axios.post(`${BASE_URL}/auth/refresh`, {}, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Token刷新成功');
    const newToken = refreshResponse.data.data.token;
    console.log('新Token:', newToken.substring(0, 20) + '...');
    console.log('');

    // 10. 测试用户登出
    console.log('10. 测试用户登出');
    const logoutResponse = await axios.post(`${BASE_URL}/auth/logout`, {}, {
      headers: { Authorization: `Bearer ${newToken}` }
    });
    console.log('✅ 登出成功:', logoutResponse.data.message);
    console.log('');

    console.log('🎉 所有API测试通过！');

  } catch (error) {
    console.error('❌ API测试失败:', error.response?.data || error.message);
    
    if (error.response) {
      console.error('状态码:', error.response.status);
      console.error('错误信息:', error.response.data);
    }
  }
}

// 运行测试
if (require.main === module) {
  testAPI();
}

module.exports = { testAPI };
