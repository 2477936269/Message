import axios from 'axios';

// 配置axios基础URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:50033/api';

// 创建axios实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 统一错误处理
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    console.error('API请求失败:', error);
    return Promise.reject(error);
  }
);

export interface RealTimeStats {
  totalSent: number;
  successCount: number;
  failedCount: number;
  pendingCount: number;
  successRate: number;
  avgResponseTime: number;
  totalCost: number;
  hourlyTrend: Array<{
    hour: string;
    count: number;
    successCount: number;
  }>;
}

export interface ChannelPerformance {
  channelId: string;
  channelName: string;
  channelType: string;
  vendor: string;
  totalSendCount: number;
  successCount: number;
  successRate: number;
  avgResponseTime: number;
  avgCost: number;
}

export interface VendorAnalysis {
  vendor: string;
  totalSendCount: number;
  successCount: number;
  successRate: number;
  avgResponseTime: number;
  totalCost: number;
  avgCost: number;
  valueScore: number;
}

export interface QueueStatus {
  queueName: string;
  queueType: 'pending' | 'retry' | 'priority';
  currentSize: number;
  maxSize: number;
  processingRatePerMinute: number;
  avgWaitTimeMs: number;
  status: 'normal' | 'warning' | 'critical';
  utilizationPercentage: number;
  alertLevel: 'normal' | 'warning' | 'critical';
}

export interface FailureAnalysis {
  failureReasons: Array<{
    reason: string;
    count: number;
    percentage: string;
  }>;
  failureTrend: Array<{
    date: string;
    count: number;
  }>;
}

export interface IntelligentRecommendations {
  bestChannels: Array<{
    channelId: string;
    channelName: string;
    channelType: string;
    vendor: string;
    successRate: number;
    avgResponseTime: number;
    avgCost: number;
    score: number;
    reason: string;
  }>;
  bestVendors: Array<{
    vendor: string;
    successRate: number;
    avgCost: number;
    score: number;
    reason: string;
  }>;
  optimizationSuggestions: Array<{
    type: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
  }>;
}

export interface MessageLog {
  logId: string;
  messageId: string;
  channelId: string;
  channelName: string;
  channelType: string;
  vendor: string;
  sendStatus: string;
  sendContent: string;
  retryCount: number;
  responseTime: number;
  errorMessage: string;
  cost: number;
  priority: string;
  createdAt: string;
  updatedAt: string;
}

export interface MessageLogsResponse {
  logs: MessageLog[];
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface MessageLogsService {
  getRealTimeStats(): Promise<ApiResponse<RealTimeStats>>;
  getChannelPerformance(): Promise<ApiResponse<ChannelPerformance[]>>;
  getVendorCostAnalysis(): Promise<ApiResponse<VendorAnalysis[]>>;
  getQueueStatus(): Promise<ApiResponse<QueueStatus[]>>;
  getFailureAnalysis(): Promise<ApiResponse<FailureAnalysis>>;
  getIntelligentRecommendations(): Promise<ApiResponse<IntelligentRecommendations>>;
  getMessageLogs(params: {
    page?: number;
    pageSize?: number;
    status?: string;
    channelType?: string;
    vendor?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<MessageLogsResponse>>;
  exportLogs(params: any): Promise<Blob>;
}

class MessageLogsServiceImpl implements MessageLogsService {
  async getRealTimeStats(): Promise<ApiResponse<RealTimeStats>> {
    return apiClient.get('/message-logs/realtime-stats');
  }

  async getChannelPerformance(): Promise<ApiResponse<ChannelPerformance[]>> {
    return apiClient.get('/message-logs/channel-performance');
  }

  async getVendorCostAnalysis(): Promise<ApiResponse<VendorAnalysis[]>> {
    return apiClient.get('/message-logs/vendor-cost-analysis');
  }

  async getQueueStatus(): Promise<ApiResponse<QueueStatus[]>> {
    return apiClient.get('/message-logs/queue-status');
  }

  async getFailureAnalysis(): Promise<ApiResponse<FailureAnalysis>> {
    return apiClient.get('/message-logs/failure-analysis');
  }

  async getIntelligentRecommendations(): Promise<ApiResponse<IntelligentRecommendations>> {
    return apiClient.get('/message-logs/intelligent-recommendations');
  }

  async getMessageLogs(params: {
    page?: number;
    pageSize?: number;
    status?: string;
    channelType?: string;
    vendor?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<MessageLogsResponse>> {
    return apiClient.get('/message-logs/message-logs', { params });
  }

  async exportLogs(params: any): Promise<Blob> {
    const response = await apiClient.get('/message-logs/export', {
      params,
      responseType: 'blob',
    });
    return response as unknown as Blob;
  }
}

const messageLogsService: MessageLogsService = new MessageLogsServiceImpl();
export default messageLogsService;
