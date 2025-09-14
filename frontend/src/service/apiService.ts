import axios, { AxiosResponse, AxiosRequestConfig } from 'axios';

// API响应接口
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  code?: number;
}

// 创建axios实例
const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:50033',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 从localStorage或sessionStorage获取token
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log('API请求:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      data: config.data,
      headers: config.headers
    });

    return config;
  },
  (error) => {
    console.error('请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    console.log('API响应:', {
      status: response.status,
      data: response.data,
      url: response.config.url
    });

    return response;
  },
  (error) => {
    console.error('API响应错误:', {
      status: error.response?.status,
      message: error.message,
      data: error.response?.data,
      url: error.config?.url
    });

    // 如果是401或403错误，清除token并跳转到登录页
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.log('认证失败，清除token并跳转到登录页');
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('user');

      // 如果不是在登录页，则跳转到登录页
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// API服务类
class ApiService {
  /**
   * GET请求
   */
  static async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      console.log('🚀 API GET请求:', url);
      const response = await apiClient.get<ApiResponse<T>>(url, config);
      console.log('✅ API GET响应成功:', {
        url: response.config.url,
        status: response.status,
        dataLength: response.data ? Object.keys(response.data).length : 0
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ API GET请求失败:', {
        url,
        status: error.response?.status,
        message: error.message,
        data: error.response?.data
      });

      // 如果是404错误，提供更详细的错误信息
      if (error.response?.status === 404) {
        console.warn('⚠️ 404错误 - 请检查API路径是否正确:', url);
      }

      return {
        success: false,
        message: error.response?.data?.message || error.message || '请求失败',
        code: error.response?.status
      };
    }
  }

  /**
   * POST请求
   */
  static async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.post<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || error.message || '请求失败',
        code: error.response?.status
      };
    }
  }

  /**
   * PUT请求
   */
  static async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.put<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || error.message || '请求失败',
        code: error.response?.status
      };
    }
  }

  /**
   * DELETE请求
   */
  static async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.delete<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || error.message || '请求失败',
        code: error.response?.status
      };
    }
  }

  /**
   * PATCH请求
   */
  static async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.patch<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || error.message || '请求失败',
        code: error.response?.status
      };
    }
  }

  /**
   * 上传文件
   */
  static async upload<T = any>(url: string, file: File, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<ApiResponse<T>>(url, formData, {
        ...config,
        headers: {
          'Content-Type': 'multipart/form-data',
          ...config?.headers
        }
      });

      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || error.message || '文件上传失败',
        code: error.response?.status
      };
    }
  }

  /**
   * 下载文件
   */
  static async download(url: string, filename?: string, config?: AxiosRequestConfig): Promise<void> {
    try {
      const response = await apiClient.get(url, {
        ...config,
        responseType: 'blob'
      });

      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error: any) {
      console.error('文件下载失败:', error);
      throw error;
    }
  }
}

export { ApiService };
export default ApiService;
