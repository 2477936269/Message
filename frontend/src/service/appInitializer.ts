import { message } from '../utils/message';
import { dateConfig } from '../config';
import axios from 'axios';

// 防止重复初始化的标志
let isInitializing = false;
let initializationPromise: Promise<BackendStatus> | null = null;

/**
 * 应用初始化结果接口
 */
export interface InitResult {
  success: boolean;
  error?: string;
  backendStatus?: 'connected' | 'disconnected';
}

/**
 * 后端连接状态
 */
export interface BackendStatus {
  isConnected: boolean;
  url: string;
  responseTime?: number;
  error?: string;
}

/**
 * 检查后端连接状态
 */
export async function checkBackendConnection(): Promise<BackendStatus> {
  // 如果正在初始化，返回现有的Promise
  if (isInitializing && initializationPromise) {
    console.log('🔄 后端检查正在进行中，等待结果...');
    return initializationPromise;
  }

  // 如果已经初始化过，直接返回结果
  if (initializationPromise) {
    console.log('📋 使用缓存的后端检查结果');
    return initializationPromise;
  }

  isInitializing = true;
  initializationPromise = performBackendCheck();

  try {
    const result = await initializationPromise;
    return result;
  } finally {
    isInitializing = false;
  }
}

/**
 * 执行实际的后端检查
 */
async function performBackendCheck(): Promise<BackendStatus> {
  const backendUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:50033';
  const healthUrl = `${backendUrl}/api/health`;

  try {
    console.log('🔍 检查后端连接状态...');
    console.log('📍 后端地址:', backendUrl);

    const startTime = Date.now();
    const response = await axios.get(healthUrl, {
      timeout: 5000, // 5秒超时
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const responseTime = Date.now() - startTime;

    if (response.status === 200 && response.data.status === 'ok') {
      console.log('✅ 后端连接正常，响应时间:', responseTime + 'ms');
      return {
        isConnected: true,
        url: backendUrl,
        responseTime
      };
    } else {
      console.warn('⚠️ 后端响应异常:', response.data);
      return {
        isConnected: false,
        url: backendUrl,
        error: '后端响应异常'
      };
    }
  } catch (error) {
    console.warn('❌ 后端连接失败:', error);
    let errorMessage = '连接失败';

    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        errorMessage = '连接超时';
      } else if (error.response) {
        errorMessage = `HTTP ${error.response.status}: ${error.response.statusText}`;
      } else if (error.request) {
        errorMessage = '网络连接失败';
      } else {
        errorMessage = error.message;
      }
    }

    return {
      isConnected: false,
      url: backendUrl,
      error: errorMessage
    };
  }
}

/**
 * 设置API基础配置
 */
function setupApiConfig(backendStatus: BackendStatus): void {
  if (backendStatus.isConnected) {
    // 设置真实API基础URL
    axios.defaults.baseURL = backendStatus.url;
    console.log('🔗 使用真实API:', backendStatus.url);

    // 设置请求拦截器
    axios.interceptors.request.use(
      (config) => {
        console.log('📤 API请求:', config.method?.toUpperCase(), config.url);
        return config;
      },
      (error) => {
        console.error('❌ 请求拦截器错误:', error);
        return Promise.reject(error);
      }
    );

    // 设置响应拦截器
    axios.interceptors.response.use(
      (response) => {
        console.log('📥 API响应:', response.status, response.config.url);
        return response;
      },
      (error) => {
        console.error('❌ 响应拦截器错误:', error);
        // 暂时注释掉自动跳转逻辑，避免循环
        // if (axios.isAxiosError(error) && error.response?.status === 401) {
        //   // 处理未授权错误
        //   message.error('登录已过期，请重新登录');
        //   localStorage.removeItem('token');
        //   window.location.href = '/login';
        // }
        return Promise.reject(error);
      }
    );
  } else {
    // 使用Mock模式
    console.log('🎭 使用Mock模式，后端连接失败:', backendStatus.error);
    message.warning('后端服务不可用，使用演示数据模式');
  }

  // 设置全局axios配置
  axios.defaults.timeout = 10000; // 10秒超时
  axios.defaults.headers.common['Content-Type'] = 'application/json';
}

/**
 * 应用初始化函数
 * 处理全局配置、API设置以及其他环境初始化
 */
export async function initializeApp(): Promise<InitResult> {
  try {
    console.log('🔧 开始初始化应用...');

    // 初始化日期配置
    dateConfig.setup();

    // 检查后端连接状态
    const backendStatus = await checkBackendConnection();

    // 设置API配置
    setupApiConfig(backendStatus);

    // 设置其他全局环境
    setupGlobalEnvironment();

    // 根据后端状态决定数据模式
    if (backendStatus.isConnected) {
      console.log('✅ 应用初始化完成（真实API模式）');
      return {
        success: true,
        backendStatus: 'connected'
      };
    } else {
      console.log('✅ 应用初始化完成（演示数据模式）');
      return {
        success: true,
        backendStatus: 'disconnected'
      };
    }
  } catch (error) {
    console.error('❌ 应用初始化失败:', error);
    let errorMessage = '应用初始化失败';

    if (error instanceof Error) {
      errorMessage = `${errorMessage}: ${error.message}`;
    }

    return {
      success: false,
      error: errorMessage
    };
  }
}

/**
 * 设置其他全局环境
 */
function setupGlobalEnvironment(): void {
  // 设置全局错误处理
  window.onerror = (message, source, lineno, colno, error) => {
    console.error('全局错误:', { message, source, lineno, colno, error });
    // 可以将错误发送到监控系统
    return false; // 允许默认的错误处理
  };

  // 其他全局设置...
  console.log('🌐 全局环境设置完成');
}

/**
 * 加载初始数据
 */
// async function loadInitialData(): Promise<void> {
//   try {
//     // 这里可以加载应用初始需要的数据
//     // 例如: 用户信息、权限、系统配置等
//
//     // const userInfo = await axios.get('/user/info');
//     // const permissions = await axios.get('/user/permissions');
//     // const sysConfig = await axios.get('/system/config');
//
//     // 可以将这些数据存储到全局状态中
//
//   } catch (error) {
//     console.error('加载初始数据失败:', error);
//     throw error; // 重新抛出错误让上层处理
//   }
// }