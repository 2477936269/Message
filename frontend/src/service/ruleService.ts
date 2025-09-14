import { apiClient } from '../config/netConfig';

// 规则接口类型定义
export interface Rule {
  id: string;
  name: string;
  description: string;
  messageTypes: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  channels: string[];
  conditions: any[];
  actions: any[];
  isActive: boolean;
  hitCount: number;
  createdAt: string;
  updatedAt: string;
}

// 规则查询参数
export interface RuleQueryParams {
  pageNum?: number;
  pageSize?: number;
  nameContains?: string;
  messageType?: string;
  priority?: string;
  isActive?: string;
  startTime?: string;
  endTime?: string;
  dateRange?: any[]; // 前端搜索表单兼容
}

// 规则创建参数
export interface CreateRuleParams {
  name: string;
  description?: string;
  messageTypes: string[];
  priority: string;
  channels: string[];
  conditions?: any[];
  actions?: any[];
  isActive?: boolean;
}

// 规则更新参数
export interface UpdateRuleParams extends CreateRuleParams {
  id: string;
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
 * 规则服务类
 */
export class RuleService {
  /**
   * 获取规则列表
   */
  static async getRules(params: RuleQueryParams = {}): Promise<PaginatedResponse<Rule>> {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Rule>>>('/rule/query', {
        params: {
          pageNum: params.pageNum || 1,
          pageSize: params.pageSize || 10,
          ...params
        }
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取规则列表失败');
      }
    } catch (error) {
      console.error('获取规则列表失败:', error);
      throw error;
    }
  }

  /**
   * 创建规则
   */
  static async createRule(params: CreateRuleParams): Promise<Rule> {
    try {
      const response = await apiClient.post<ApiResponse<Rule>>('/rule/create', params);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '创建规则失败');
      }
    } catch (error) {
      console.error('创建规则失败:', error);
      throw error;
    }
  }

  /**
   * 更新规则
   */
  static async updateRule(params: UpdateRuleParams): Promise<Rule> {
    try {
      const { id, ...updateData } = params;
      const response = await apiClient.put<ApiResponse<Rule>>(`/rule/${id}`, updateData);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '更新规则失败');
      }
    } catch (error) {
      console.error('更新规则失败:', error);
      throw error;
    }
  }

  /**
   * 删除规则
   */
  static async deleteRule(id: string): Promise<boolean> {
    try {
      const response = await apiClient.delete<ApiResponse<null>>(`/rule/${id}`);

      if (response.data.code === 200) {
        return true;
      } else {
        throw new Error(response.data.message || '删除规则失败');
      }
    } catch (error) {
      console.error('删除规则失败:', error);
      throw error;
    }
  }

  /**
   * 获取规则详情
   */
  static async getRuleDetail(id: string): Promise<Rule> {
    try {
      const response = await apiClient.get<ApiResponse<Rule>>(`/rule/${id}`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取规则详情失败');
      }
    } catch (error) {
      console.error('获取规则详情失败:', error);
      throw error;
    }
  }

  /**
   * 复制规则
   */
  static async copyRule(id: string): Promise<Rule> {
    try {
      const response = await apiClient.post<ApiResponse<Rule>>(`/rule/${id}/copy`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '复制规则失败');
      }
    } catch (error) {
      console.error('复制规则失败:', error);
      throw error;
    }
  }

  /**
   * 切换规则状态
   */
  static async toggleRuleStatus(id: string, isActive: boolean): Promise<Rule> {
    try {
      const response = await apiClient.put<ApiResponse<Rule>>(`/rule/${id}/status`, { isActive });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '切换规则状态失败');
      }
    } catch (error) {
      console.error('切换规则状态失败:', error);
      throw error;
    }
  }
}

export default RuleService;
