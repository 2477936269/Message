// 消息队列服务

// 队列项接口
export interface QueueItem {
  id: string;
  messageId: string;
  queueName: string;
  queueType: 'pending' | 'retry' | 'priority' | 'dead_letter';
  priority: 'urgent' | 'high' | 'normal' | 'low';
  status: 'waiting' | 'processing' | 'completed' | 'failed' | 'retrying';
  messageType: string;
  channelType: 'sms' | 'email' | 'wechat' | 'dingtalk' | 'webhook' | 'multi';
  content: string;
  retryCount: number;
  maxRetryCount: number;
  createdAt: string;
  estimatedWaitTime: number;
  sender: string;
  recipient: string;
  processingTime?: string;
  completedTime?: string;
  errorMessage?: string;
  processingDuration?: number;
  // 新增：多通道状态跟踪
  channelPriority?: number; // 通道优先级
  overallStatus?: 'success' | 'partial_failed' | 'failed' | 'pending'; // 整体状态
  channelStatuses?: Record<string, string>; // 各通道状态
  successChannels?: string[]; // 成功的通道
  failedChannels?: string[]; // 失败的通道
  pendingChannels?: string[]; // 等待的通道
}

// 队列统计接口
export interface QueueStats {
  totalItems: number;
  waitingItems: number;
  processingItems: number;
  completedItems: number;
  failedItems: number;
  avgWaitTime: number;
  throughputPerMinute: number;
  errorRate: number;
}

// 队列配置接口
export interface QueueConfig {
  queueName: string;
  maxSize: number;
  currentSize: number;
  processingRate: number;
  status: 'active' | 'paused' | 'stopped';
  autoRetry: boolean;
  maxRetryCount: number;
  retryInterval: number;
  priority: boolean;
  // 新增：死信队列配置
  deadLetterEnabled: boolean;
  deadLetterThreshold: number; // 重试次数阈值
  deadLetterQueueName: string; // 死信队列名称
  deadLetterRetentionDays: number; // 死信保留天数
}

// API响应接口
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  code?: number;
}

class MessageQueueService {
  private baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:50033';

  // 获取队列项列表
  async getQueueItems(params?: {
    page?: number;
    pageSize?: number;
    status?: string;
    priority?: string;
    queueType?: string;
    channelType?: string;
    messageId?: string;
    messageType?: string;
    sender?: string;
    recipient?: string;
    retryCount?: number;
    startTime?: string;
    endTime?: string;
  }): Promise<ApiResponse<{ items: QueueItem[]; total: number }>> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());
      if (params?.status) queryParams.append('status', params.status);
      if (params?.priority) queryParams.append('priority', params.priority);
      if (params?.queueType) queryParams.append('queueType', params.queueType);
      if (params?.channelType) queryParams.append('channelType', params.channelType);
      if (params?.messageId) queryParams.append('messageId', params.messageId);
      if (params?.messageType) queryParams.append('messageType', params.messageType);
      if (params?.sender) queryParams.append('sender', params.sender);
      if (params?.recipient) queryParams.append('recipient', params.recipient);
      if (params?.retryCount !== undefined) queryParams.append('retryCount', params.retryCount.toString());
      if (params?.startTime) queryParams.append('startTime', params.startTime);
      if (params?.endTime) queryParams.append('endTime', params.endTime);

      const response = await fetch(`${this.baseUrl}/api/queue/items?${queryParams}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取队列项列表失败:', error);
      throw error;
    }
  }

  // 获取队列统计信息
  async getQueueStats(): Promise<ApiResponse<QueueStats>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/queue/stats`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取队列统计信息失败:', error);
      throw error;
    }
  }

  // 获取队列配置
  async getQueueConfigs(): Promise<ApiResponse<QueueConfig[]>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/queue/configs`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取队列配置失败:', error);
      throw error;
    }
  }

  // 获取队列项详情
  async getQueueItemDetail(id: string): Promise<ApiResponse<QueueItem>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/queue/items/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取队列项详情失败:', error);
      throw error;
    }
  }

  // 重试失败的队列项
  async retryQueueItem(id: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/queue/items/${id}/retry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('重试队列项失败:', error);
      throw error;
    }
  }

  // 删除队列项
  async deleteQueueItem(id: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/queue/items/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('删除队列项失败:', error);
      throw error;
    }
  }

  // 清空队列
  async clearQueue(queueType: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/queue/${queueType}/clear`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('清空队列失败:', error);
      throw error;
    }
  }

  // 暂停/恢复队列
  async toggleQueueStatus(queueType: string, status: 'active' | 'paused'): Promise<ApiResponse<boolean>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/queue/${queueType}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('切换队列状态失败:', error);
      throw error;
    }
  }

  // 更新队列配置
  async updateQueueConfig(config: QueueConfig): Promise<ApiResponse<QueueConfig>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/queue/configs/${config.queueName}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(config)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('更新队列配置失败:', error);
      throw error;
    }
  }

  // 模拟数据（开发环境使用）
  getMockQueueItems(): QueueItem[] {
    return [
      // 多通道消息示例1：紧急系统告警
      {
        id: 'q_001',
        messageId: 'msg_1234567890',
        queueName: '紧急队列',
        queueType: 'priority',
        priority: 'urgent',
        status: 'processing',
        messageType: '系统告警',
        channelType: 'multi', // 多通道
        content: '系统检测到异常登录活动，请及时检查账户安全。',
        retryCount: 0,
        maxRetryCount: 3,
        createdAt: '2024-01-15T10:30:00Z',
        estimatedWaitTime: 2000,
        sender: 'security_system',
        recipient: 'admin@company.com',
        channelPriority: 1,
        overallStatus: 'partial_failed',
        channelStatuses: {
          'sms': 'success',
          'email': 'failed',
          'wechat': 'pending',
          'dingtalk': 'success'
        },
        successChannels: ['sms', 'dingtalk'],
        failedChannels: ['email'],
        pendingChannels: ['wechat']
      },
      // 多通道消息示例2：会议提醒
      {
        id: 'q_002',
        messageId: 'msg_1234567891',
        queueName: '重试队列',
        queueType: 'retry',
        priority: 'high',
        status: 'retrying',
        messageType: '会议提醒',
        channelType: 'multi',
        content: '明天上午10:00有重要会议，请准时参加。',
        retryCount: 2,
        maxRetryCount: 3,
        createdAt: '2024-01-15T09:15:00Z',
        estimatedWaitTime: 15000,
        sender: 'calendar_system',
        recipient: 'team@company.com',
        errorMessage: '部分通道发送失败',
        channelPriority: 2,
        overallStatus: 'failed',
        channelStatuses: {
          'email': 'failed',
          'wechat': 'failed',
          'sms': 'failed'
        },
        successChannels: [],
        failedChannels: ['email', 'wechat', 'sms'],
        pendingChannels: []
      },
      // 多通道消息示例3：营销通知
      {
        id: 'q_003',
        messageId: 'msg_1234567892',
        queueName: '待处理队列',
        queueType: 'pending',
        priority: 'normal',
        status: 'waiting',
        messageType: '营销通知',
        channelType: 'multi',
        content: '双11大促销活动开始啦！全场商品8折优惠，限时抢购。',
        retryCount: 0,
        maxRetryCount: 3,
        createdAt: '2024-01-15T11:00:00Z',
        estimatedWaitTime: 8000,
        sender: 'marketing_system',
        recipient: 'vip_users',
        channelPriority: 3,
        overallStatus: 'pending',
        channelStatuses: {
          'email': 'pending',
          'wechat': 'pending',
          'sms': 'pending'
        },
        successChannels: [],
        failedChannels: [],
        pendingChannels: ['email', 'wechat', 'sms']
      },
      // 多通道消息示例4：订单确认
      {
        id: 'q_004',
        messageId: 'msg_1234567893',
        queueName: '待处理队列',
        queueType: 'pending',
        priority: 'high',
        status: 'completed',
        messageType: '订单确认',
        channelType: 'multi',
        content: '您的订单已确认，订单号：ORD20240115001，预计3-5个工作日送达。',
        retryCount: 0,
        maxRetryCount: 3,
        createdAt: '2024-01-15T08:45:00Z',
        estimatedWaitTime: 0,
        sender: 'order_system',
        recipient: 'customer_001',
        processingTime: '2024-01-15T08:45:30Z',
        completedTime: '2024-01-15T08:46:15Z',
        processingDuration: 45000,
        channelPriority: 2,
        overallStatus: 'success',
        channelStatuses: {
          'email': 'success',
          'sms': 'success',
          'wechat': 'success'
        },
        successChannels: ['email', 'sms', 'wechat'],
        failedChannels: [],
        pendingChannels: []
      },
      // 单通道消息示例：验证码
      {
        id: 'q_005',
        messageId: 'msg_1234567894',
        queueName: '待处理队列',
        queueType: 'pending',
        priority: 'urgent',
        status: 'completed',
        messageType: '验证码',
        channelType: 'sms',
        content: '您的验证码是：123456，5分钟内有效，请勿泄露给他人。',
        retryCount: 0,
        maxRetryCount: 3,
        createdAt: '2024-01-15T10:15:00Z',
        estimatedWaitTime: 0,
        sender: 'auth_system',
        recipient: 'user_001',
        processingTime: '2024-01-15T10:15:10Z',
        completedTime: '2024-01-15T10:15:25Z',
        processingDuration: 15000,
        overallStatus: 'success',
        channelStatuses: {
          'sms': 'success'
        },
        successChannels: ['sms'],
        failedChannels: [],
        pendingChannels: []
      },
      // 死信队列示例：超过重试次数的消息
      {
        id: 'q_006',
        messageId: 'msg_1234567895',
        queueName: '死信队列',
        queueType: 'dead_letter',
        priority: 'normal',
        status: 'failed',
        messageType: '系统通知',
        channelType: 'email',
        content: '系统维护通知：今晚22:00-24:00进行系统维护，期间服务可能暂时不可用。',
        retryCount: 5,
        maxRetryCount: 3,
        createdAt: '2024-01-15T08:00:00Z',
        estimatedWaitTime: 0,
        sender: 'system_admin',
        recipient: 'all_users',
        errorMessage: '邮件服务器连接失败，已达到最大重试次数',
        overallStatus: 'failed',
        channelStatuses: {
          'email': 'failed'
        },
        successChannels: [],
        failedChannels: ['email'],
        pendingChannels: []
      }
    ];
  }

  getMockQueueStats(): QueueStats {
    return {
      totalItems: 157,
      waitingItems: 45,
      processingItems: 12,
      completedItems: 98,
      failedItems: 2, // 包含死信队列中的消息
      avgWaitTime: 2500,
      throughputPerMinute: 120,
      errorRate: 1.27 // 更新错误率
    };
  }

  getMockQueueConfigs(): QueueConfig[] {
    return [
      {
        queueName: '待处理队列',
        maxSize: 1000,
        currentSize: 45,
        processingRate: 120,
        status: 'active',
        autoRetry: true,
        maxRetryCount: 3,
        retryInterval: 5000,
        priority: false,
        // 待处理队列不需要死信配置，失败后移入重试队列
        deadLetterEnabled: false,
        deadLetterThreshold: 0,
        deadLetterQueueName: '',
        deadLetterRetentionDays: 0
      },
      {
        queueName: '重试队列',
        maxSize: 100,
        currentSize: 8,
        processingRate: 15,
        status: 'active',
        autoRetry: true,
        maxRetryCount: 3,
        retryInterval: 15000,
        priority: false,
        // 重试队列配置死信，重试失败后移入死信队列
        deadLetterEnabled: true,
        deadLetterThreshold: 3,
        deadLetterQueueName: '死信队列',
        deadLetterRetentionDays: 30
      },
      {
        queueName: '优先级队列',
        maxSize: 50,
        currentSize: 3,
        processingRate: 30,
        status: 'active',
        autoRetry: true,
        maxRetryCount: 3,
        retryInterval: 5000,
        priority: true,
        // 优先级队列失败后也移入死信队列
        deadLetterEnabled: true,
        deadLetterThreshold: 3,
        deadLetterQueueName: '死信队列',
        deadLetterRetentionDays: 30
      },
      {
        queueName: '死信队列',
        maxSize: 200,
        currentSize: 1,
        processingRate: 0,
        status: 'active',
        autoRetry: false,
        maxRetryCount: 0,
        retryInterval: 0,
        priority: false,
        // 死信队列本身不需要死信配置
        deadLetterEnabled: false,
        deadLetterThreshold: 0,
        deadLetterQueueName: '',
        deadLetterRetentionDays: 30
      }
    ];
  }
}

export default new MessageQueueService();
