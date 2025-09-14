import { apiClient } from '../config/netConfig';
import { Channel, ChannelQueryParams, CreateChannelParams, UpdateChannelParams } from '../types/channel';

// 重新导出类型，保持向后兼容
export type { Channel, ChannelQueryParams, CreateChannelParams, UpdateChannelParams } from '../types/channel';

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
 * 通道服务类
 */
export class ChannelService {
  /**
   * 获取通道列表
   */
  static async getChannels(params: ChannelQueryParams = {}): Promise<PaginatedResponse<Channel>> {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Channel>>>('/channel/query', {
        params: {
          pageNum: params.pageNum || 1,
          pageSize: params.pageSize || 10,
          ...params
        }
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取通道列表失败');
      }
    } catch (error) {
      console.error('获取通道列表失败:', error);
      throw error;
    }
  }

  /**
   * 获取收费通道列表（用于费用管理）
   */
  static async getCostChannels(): Promise<PaginatedResponse<Channel>> {
    try {
      const response = await this.getChannels({
        hasCostTag: true,
        status: 'normal',
        pageSize: 100
      });

      return response;
    } catch (error) {
      console.error('获取收费通道列表失败:', error);
      throw error;
    }
  }

  /**
   * 创建通道
   */
  static async createChannel(params: CreateChannelParams): Promise<Channel> {
    try {
      const response = await apiClient.post<ApiResponse<Channel>>('/channel/create', params);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '创建通道失败');
      }
    } catch (error) {
      console.error('创建通道失败:', error);
      throw error;
    }
  }

  /**
   * 更新通道
   */
  static async updateChannel(params: UpdateChannelParams): Promise<Channel> {
    try {
      const { id, ...updateData } = params;
      const response = await apiClient.put<ApiResponse<Channel>>(`/channel/${id}`, updateData);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '更新通道失败');
      }
    } catch (error) {
      console.error('更新通道失败:', error);
      throw error;
    }
  }

  /**
   * 删除通道
   */
  static async deleteChannel(id: string): Promise<boolean> {
    try {
      const response = await apiClient.delete<ApiResponse<null>>(`/channel/${id}`);

      if (response.data.code === 200) {
        return true;
      } else {
        throw new Error(response.data.message || '删除通道失败');
      }
    } catch (error) {
      console.error('删除通道失败:', error);
      throw error;
    }
  }

  /**
   * 获取通道详情
   */
  static async getChannelDetail(id: string): Promise<Channel> {
    try {
      const response = await apiClient.get<ApiResponse<Channel>>(`/channel/${id}`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取通道详情失败');
      }
    } catch (error) {
      console.error('获取通道详情失败:', error);
      throw error;
    }
  }

  /**
   * 测试通道连接
   */
  static async testChannelConnection(id: string): Promise<any> {
    try {
      const response = await apiClient.post<ApiResponse<any>>(`/channel/${id}/test/connection`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '连接测试失败');
      }
    } catch (error) {
      console.error('连接测试失败:', error);
      throw error;
    }
  }

  /**
   * 测试通道模板
   */
  static async testChannelTemplate(id: string, templateId: string, variables: Record<string, any>): Promise<any> {
    try {
      const response = await apiClient.post<ApiResponse<any>>(`/channel/${id}/test/template`, {
        templateId,
        variables
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '模板测试失败');
      }
    } catch (error) {
      console.error('模板测试失败:', error);
      throw error;
    }
  }

  /**
   * 测试完整流程
   */
  static async testChannelFullFlow(id: string, templateId: string, variables: Record<string, any>, receiverInfo: any): Promise<any> {
    try {
      const response = await apiClient.post<ApiResponse<any>>(`/channel/${id}/test/full`, {
        templateId,
        variables,
        receiverInfo
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '完整测试失败');
      }
    } catch (error) {
      console.error('完整测试失败:', error);
      throw error;
    }
  }

  /**
   * 测试通道（兼容旧接口）
   */
  static async testChannel(id: string): Promise<any> {
    return this.testChannelConnection(id);
  }
}

export default ChannelService;

// 优化说明：
// 1. 移除了Channel接口中的vendor字段
// 2. 移除了ChannelQueryParams中的vendor筛选参数
// 3. 移除了CreateChannelParams中的vendor字段
// 4. 供应商信息完全由配置表管理
// 5. 通道只关注类型和状态，配置关注具体的供应商和参数
