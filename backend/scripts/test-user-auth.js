const UserAuthService = require('../services/userAuthService');

async function testUserAuth() {
  const authService = new UserAuthService();
  
  try {
    console.log('🧪 开始测试用户认证服务...\n');

    // 测试1: 正确的用户名密码登录
    console.log('📝 测试1: 正确的用户名密码登录');
    const loginResult1 = await authService.login({
      username: 'admin',
      password: 'admin123'
    });
    console.log('结果:', loginResult1.success ? '✅ 成功' : '❌ 失败');
    console.log('消息:', loginResult1.message);
    if (loginResult1.success) {
      console.log('Token:', loginResult1.data.token.substring(0, 20) + '...');
    }
    console.log('');

    // 测试2: 错误的密码
    console.log('📝 测试2: 错误的密码');
    const loginResult2 = await authService.login({
      username: 'admin',
      password: 'wrongpassword'
    });
    console.log('结果:', loginResult2.success ? '✅ 成功' : '❌ 失败');
    console.log('消息:', loginResult2.message);
    console.log('');

    // 测试3: 不存在的用户
    console.log('📝 测试3: 不存在的用户');
    const loginResult3 = await authService.login({
      username: 'nonexistent',
      password: 'admin123'
    });
    console.log('结果:', loginResult3.success ? '✅ 成功' : '❌ 失败');
    console.log('消息:', loginResult3.message);
    console.log('');

    // 测试4: 邮箱登录
    console.log('📝 测试4: 邮箱登录');
    const loginResult4 = await authService.login({
      email: 'user001@example.com',
      password: 'user123'
    });
    console.log('结果:', loginResult4.success ? '✅ 成功' : '❌ 失败');
    console.log('消息:', loginResult4.message);
    console.log('');

    // 测试5: 手机号登录
    console.log('📝 测试5: 手机号登录');
    const loginResult5 = await authService.login({
      phone: '13800138003',
      password: 'manager123'
    });
    console.log('结果:', loginResult5.success ? '✅ 成功' : '❌ 失败');
    console.log('消息:', loginResult5.message);
    console.log('');

    // 测试6: 禁用用户登录
    console.log('📝 测试6: 禁用用户登录');
    const loginResult6 = await authService.login({
      username: 'user002',
      password: 'user123'
    });
    console.log('结果:', loginResult6.success ? '✅ 成功' : '❌ 失败');
    console.log('消息:', loginResult6.message);
    console.log('');

    // 测试7: Token验证
    if (loginResult1.success) {
      console.log('📝 测试7: Token验证');
      const tokenVerifyResult = await authService.verifyToken(loginResult1.data.token);
      console.log('结果:', tokenVerifyResult.success ? '✅ 成功' : '❌ 失败');
      console.log('消息:', tokenVerifyResult.message);
      console.log('');

      // 测试8: 获取用户信息
      console.log('📝 测试8: 获取用户信息');
      const userInfoResult = await authService.getUserById(loginResult1.data.user.id);
      console.log('结果:', userInfoResult.success ? '✅ 成功' : '❌ 失败');
      if (userInfoResult.success) {
        console.log('用户信息:', {
          username: userInfoResult.data.username,
          name: userInfoResult.data.name,
          role: userInfoResult.data.role,
          status: userInfoResult.data.status
        });
      }
      console.log('');

      // 测试9: 更改密码
      console.log('📝 测试9: 更改密码');
      const changePasswordResult = await authService.changePassword(
        loginResult1.data.user.id,
        'admin123',
        'newpassword123'
      );
      console.log('结果:', changePasswordResult.success ? '✅ 成功' : '❌ 失败');
      console.log('消息:', changePasswordResult.message);
      console.log('');

      // 测试10: 使用新密码登录
      console.log('📝 测试10: 使用新密码登录');
      const newLoginResult = await authService.login({
        username: 'admin',
        password: 'newpassword123'
      });
      console.log('结果:', newLoginResult.success ? '✅ 成功' : '❌ 失败');
      console.log('消息:', newLoginResult.message);
      console.log('');

      // 恢复原密码
      await authService.changePassword(
        loginResult1.data.user.id,
        'newpassword123',
        'admin123'
      );
    }

    console.log('🎉 用户认证服务测试完成！');

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error);
  } finally {
    await authService.close();
  }
}

// 运行测试
testUserAuth();

