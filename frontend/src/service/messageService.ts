import { apiClient } from '../config/netConfig';

// 消息接口类型定义
export interface Message {
  id: string;
  title: string;
  content: string;
  messageType: 'notification' | 'alert' | 'reminder' | 'marketing';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'sending' | 'sent' | 'failed';
  channels: string[];
  targetAudience: string[];
  sentTime?: string;
  createdAt: string;
  updatedAt: string;
}

// 消息查询参数
export interface MessageQueryParams {
  pageNum?: number;
  pageSize?: number;
  titleContains?: string;
  messageType?: string;
  priority?: string;
  status?: string;
  dateRange?: any[];
  startTime?: string;
  endTime?: string;
}

// 消息创建参数
export interface CreateMessageParams {
  title: string;
  content: string;
  messageType: string;
  priority: string;
  channels: string[];
  targetAudience: string[];
}

// 消息更新参数
export interface UpdateMessageParams extends CreateMessageParams {
  id: string;
  status?: string;
}

// API响应格式
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 分页响应格式
interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    pageNum: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/**
 * 消息服务类
 */
export class MessageService {
  /**
   * 获取消息列表
   */
  static async getMessages(params: MessageQueryParams = {}): Promise<PaginatedResponse<Message>> {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Message>>>('/message/query', {
        params: {
          pageNum: params.pageNum || 1,
          pageSize: params.pageSize || 10,
          ...params
        }
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取消息列表失败');
      }
    } catch (error) {
      console.error('获取消息列表失败:', error);
      throw error;
    }
  }

  /**
   * 创建消息
   */
  static async createMessage(params: CreateMessageParams): Promise<Message> {
    try {
      // 转换参数格式以匹配后端API要求
      const requestData = {
        senderInfo: { senderId: 'system' },
        messageContent: params.content,
        receiverInfo: { receiverId: params.targetAudience.join(',') },
        messageType: params.messageType,
        urgencyLevel: params.priority,
        channels: params.channels
      };

      const response = await apiClient.post<ApiResponse<Message>>('/message/send', requestData);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '创建消息失败');
      }
    } catch (error) {
      console.error('创建消息失败:', error);
      throw error;
    }
  }

  /**
   * 更新消息
   */
  static async updateMessage(params: UpdateMessageParams): Promise<Message> {
    try {
      const { id, ...updateData } = params;

      // 确保包含所有必要参数
      const requestData = {
        title: updateData.title,
        content: updateData.content,
        messageType: updateData.messageType,
        priority: updateData.priority,
        channels: updateData.channels,
        targetAudience: updateData.targetAudience
      };

      const response = await apiClient.put<ApiResponse<Message>>(`/message/${id}`, requestData);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '更新消息失败');
      }
    } catch (error) {
      console.error('更新消息失败:', error);
      throw error;
    }
  }

  /**
   * 删除消息
   */
  static async deleteMessage(id: string): Promise<boolean> {
    try {
      const response = await apiClient.delete<ApiResponse<null>>(`/message/${id}`);

      if (response.data.code === 200) {
        return true;
      } else {
        throw new Error(response.data.message || '删除消息失败');
      }
    } catch (error) {
      console.error('删除消息失败:', error);
      throw error;
    }
  }
}

export default MessageService;
