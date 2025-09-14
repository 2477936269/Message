import { apiClient } from '../config/netConfig';
import {
  ChannelConfig,
  ChannelConfigQueryParams,
  CreateChannelConfigParams,
  UpdateChannelConfigParams,
} from '../types/channelConfig';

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
 * 通道配置服务类
 */
export class ChannelConfigService {
  /**
   * 获取通道配置列表
   */
  static async getChannelConfigs(params: ChannelConfigQueryParams = {}): Promise<PaginatedResponse<ChannelConfig>> {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<ChannelConfig>>>('/channel-configs/query', {
        params: {
          pageNum: params.pageNum || 1,
          pageSize: params.pageSize || 10,
          ...params
        }
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取通道配置列表失败');
      }
    } catch (error) {
      console.error('获取通道配置列表失败:', error);
      throw error;
    }
  }

  /**
   * 创建通道配置
   */
  static async createChannelConfig(params: CreateChannelConfigParams): Promise<ChannelConfig> {
    try {
      const response = await apiClient.post<ApiResponse<ChannelConfig>>('/channel-configs/create', params);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '创建通道配置失败');
      }
    } catch (error) {
      console.error('创建通道配置失败:', error);
      throw error;
    }
  }

  /**
   * 更新通道配置
   */
  static async updateChannelConfig(params: UpdateChannelConfigParams): Promise<ChannelConfig> {
    try {
      const { id, ...updateData } = params;
      const response = await apiClient.put<ApiResponse<ChannelConfig>>(`/channel-configs/${id}`, updateData);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '更新通道配置失败');
      }
    } catch (error) {
      console.error('更新通道配置失败:', error);
      throw error;
    }
  }

  /**
   * 删除通道配置
   */
  static async deleteChannelConfig(id: string): Promise<boolean> {
    try {
      const response = await apiClient.delete<ApiResponse<null>>(`/channel-configs/${id}`);

      if (response.data.code === 200) {
        return true;
      } else {
        throw new Error(response.data.message || '删除通道配置失败');
      }
    } catch (error) {
      console.error('删除通道配置失败:', error);
      throw error;
    }
  }

  /**
   * 获取通道配置详情
   */
  static async getChannelConfigDetail(id: string): Promise<ChannelConfig> {
    try {
      const response = await apiClient.get<ApiResponse<ChannelConfig>>(`/channel-configs/${id}`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取通道配置详情失败');
      }
    } catch (error) {
      console.error('获取通道配置详情失败:', error);
      throw error;
    }
  }

  /**
   * 复制通道配置
   */
  static async copyChannelConfig(id: string, newConfigName: string): Promise<ChannelConfig> {
    try {
      const response = await apiClient.post<ApiResponse<ChannelConfig>>(`/channel-configs/${id}/copy`, {
        newConfigName
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '复制通道配置失败');
      }
    } catch (error) {
      console.error('复制通道配置失败:', error);
      throw error;
    }
  }

  /**
   * 测试通道配置
   */
  static async testChannelConfig(id: string): Promise<any> {
    try {
      const response = await apiClient.post<ApiResponse<any>>(`/channel-configs/${id}/test`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '测试通道配置失败');
      }
    } catch (error) {
      console.error('测试通道配置失败:', error);
      throw error;
    }
  }
}

export default ChannelConfigService;






