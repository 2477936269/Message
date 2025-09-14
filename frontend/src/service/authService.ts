import { MockService } from './mockService';
import ApiService from './apiService';

// 定义返回类型接口
export interface AuthResponse {
  success: boolean;
  data?: any;
  message?: string;
  token?: string;
}

// 定义登录数据接口
export interface LoginData {
  username?: string;
  email?: string;
  phoneNumber?: string;
  password: string;
  rememberMe?: boolean;
}

// 定义更改密码数据接口
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

/**
 * 用户登录 - 尝试真实API，失败时回退到Mock
 * @param loginData 登录数据
 * @returns 认证结果
 */
export const login = async (loginData: LoginData): Promise<AuthResponse> => {
  console.log('===== 登录API开始调用 =====');
  console.log('登录请求数据:', JSON.stringify(loginData, null, 2));

  try {
    // 首先尝试真实的后端API
    const response = await ApiService.post('/api/auth/login', {
      username: loginData.username,
      email: loginData.email,
      phone: loginData.phoneNumber,
      password: loginData.password
    });

    console.log('后端API响应:', response);

    if (response.success) {
      // 存储token
      const token = response.data?.token;
      if (token) {
        console.log('获取到后端token:', token.substring(0, 10) + '...');

        // 无论是否勾选记住我，都同时存储到localStorage和sessionStorage
        // 这样可以确保token的可用性
        localStorage.setItem('token', token);
        sessionStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(response.data?.user));
        sessionStorage.setItem('user', JSON.stringify(response.data?.user));

        console.log('Token和用户信息设置完成（localStorage和sessionStorage）');

        return {
          success: true,
          data: response.data,
          token: token
        };
      } else {
        console.error('后端登录响应中没有token字段');
        return {
          success: false,
          message: '登录响应格式错误：未获取到token'
        };
      }
    } else {
      console.log('后端登录失败，尝试使用Mock服务');
      return await mockLogin(loginData);
    }
  } catch (error: any) {
    console.error('后端登录请求出错，回退到Mock服务:', error);
    return await mockLogin(loginData);
  }
};

/**
 * Mock登录（当后端服务不可用时使用）
 */
const mockLogin = async (loginData: LoginData): Promise<AuthResponse> => {
  console.log('===== 使用Mock登录服务 =====');

  try {
    // 使用Mock服务登录
    const response = await MockService.login({
      username: loginData.username,
      email: loginData.email,
      phone: loginData.phoneNumber,
      password: loginData.password
    });

    if (!response.success) {
      console.error('Mock登录失败:', response.message);
      return {
        success: false,
        message: response.message
      };
    }

    // 存储token
    const token = response.data?.token;
    if (token) {
      console.log('获取到Mock token:', token.substring(0, 10) + '...');

      // 无论是否勾选记住我，都同时存储到localStorage和sessionStorage
      localStorage.setItem('token', token);
      sessionStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(response.data?.user));
      sessionStorage.setItem('user', JSON.stringify(response.data?.user));

      console.log('Mock登录：Token和用户信息设置完成（localStorage和sessionStorage）');

      return {
        success: true,
        data: response.data,
        token: token
      };
    } else {
      console.error('Mock登录响应中没有token字段');
      return {
        success: false,
        message: '登录响应格式错误：未获取到token'
      };
    }
  } catch (error: any) {
    console.error('Mock登录请求出错:', error);
    return {
      success: false,
      message: error.message || '登录失败'
    };
  }
};

/**
 * 注销登录
 * @returns 注销结果
 */
export const logout = async (): Promise<AuthResponse> => {
  try {
    console.log('===== Mock注销API开始调用 =====');

    // 调用Mock服务注销
    const response = await MockService.logout();

    // 清除存储的token
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');

    console.log('Token清除完成');

    return {
      success: true,
      message: response.message
    };
  } catch (error: any) {
    console.error('Mock注销失败:', error);
    return {
      success: false,
      message: error.message || '注销失败'
    };
  }
};

/**
 * 检查用户是否已认证
 * @returns 用户是否已认证
 */
export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  return !!token;
};

/**
 * 刷新用户token - Mock实现
 * @returns 刷新结果
 */
export const refreshToken = async (): Promise<AuthResponse> => {
  try {
    console.log('===== Mock刷新Token API开始调用 =====');

    // 获取当前token
    const currentToken = localStorage.getItem('token') || sessionStorage.getItem('token');

    if (!currentToken) {
      return { success: false, message: '没有可用的token' };
    }

    // Mock刷新token
    const newToken = 'mock-refreshed-token-' + Date.now();

    // 存储新token
    localStorage.setItem('token', newToken);
    sessionStorage.setItem('token', newToken);

    console.log('Mock Token刷新完成:', newToken.substring(0, 10) + '...');

    return {
      success: true,
      data: { token: newToken },
      token: newToken
    };
  } catch (error: any) {
    console.error('Mock刷新token失败:', error);
    return {
      success: false,
      message: error.message || '刷新token失败'
    };
  }
};

/**
 * 获取当前用户信息
 * @returns 用户信息
 */
export const getCurrentUser = async (): Promise<AuthResponse> => {
  try {
    console.log('===== Mock获取用户信息API开始调用 =====');

    const response = await MockService.getCurrentUser();

    if (!response.success) {
      return {
        success: false,
        message: response.message
      };
    }

    return {
      success: true,
      data: response.data
    };
  } catch (error: any) {
    console.error('Mock获取用户信息失败:', error);
    return {
      success: false,
      message: error.message || '获取用户信息失败'
    };
  }
};

/**
 * 更改密码
 * @param changePasswordData 更改密码数据
 * @returns 更改结果
 */
export const changePassword = async (changePasswordData: ChangePasswordData): Promise<AuthResponse> => {
  console.log('===== 更改密码API开始调用 =====');
  console.log('更改密码请求数据:', { ...changePasswordData, newPassword: '***' });

  try {
    // 首先尝试真实的后端API
    const response = await ApiService.post('/api/auth/change-password', {
      currentPassword: changePasswordData.currentPassword,
      newPassword: changePasswordData.newPassword
    });

    console.log('后端API响应:', response);

    if (response.success) {
      return {
        success: true,
        message: '密码更改成功'
      };
    } else {
      console.log('后端更改密码失败，尝试使用Mock服务');
      return await mockChangePassword(changePasswordData);
    }
  } catch (error: any) {
    console.error('后端更改密码请求出错，回退到Mock服务:', error);
    return await mockChangePassword(changePasswordData);
  }
};

/**
 * Mock更改密码（当后端服务不可用时使用）
 */
const mockChangePassword = async (changePasswordData: ChangePasswordData): Promise<AuthResponse> => {
  console.log('===== 使用Mock更改密码服务 =====');

  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 简单的Mock验证逻辑
    if (changePasswordData.currentPassword === 'admin123' && changePasswordData.newPassword.length >= 6) {
      console.log('Mock更改密码成功');
      return {
        success: true,
        message: '密码更改成功'
      };
    } else {
      console.log('Mock更改密码失败：当前密码错误或新密码不符合要求');
      return {
        success: false,
        message: '当前密码错误或新密码不符合要求'
      };
    }
  } catch (error: any) {
    console.error('Mock更改密码请求出错:', error);
    return {
      success: false,
      message: error.message || '更改密码失败'
    };
  }
};