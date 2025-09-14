import { apiClient } from '../config/netConfig';
import { templateExamples } from '../pages/template-management/data/templateExamples';

// API响应接口
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 模板接口定义
export interface MessageTemplate {
  template_id: string;
  template_name: string;
  template_type: string;
  applicable_scenario: string;
  template_content: Record<string, any>;
  template_variables: Array<{
    name: string;
    type: string;
    desc: string;
  }>;
  template_status: 'enabled' | 'disabled' | 'draft';
  version: number;
  created_time: string;
  updated_time: string;
}

// 模板查询参数
export interface TemplateQueryParams {
  pageNum?: number;
  pageSize?: number;
  template_type?: string;
  template_status?: string;
  template_name?: string;
  applicable_scenario?: string;
}

// 创建模板参数
export interface CreateTemplateParams {
  template_name: string;
  template_type: string;
  applicable_scenario: string;
  template_content: Record<string, any>;
  template_variables?: Array<{
    name: string;
    type: string;
    desc: string;
  }>;
  template_status?: 'enabled' | 'disabled' | 'draft';
  version?: number;
}

// 更新模板参数
export interface UpdateTemplateParams extends CreateTemplateParams {
  template_id: string;
}

// 分页响应接口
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
 * 模板服务类
 */
export class TemplateService {
  /**
   * 获取模板列表
   */
  static async getTemplates(params: TemplateQueryParams = {}): Promise<PaginatedResponse<MessageTemplate>> {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<MessageTemplate>>>('/template/query', {
        params: {
          pageNum: params.pageNum || 1,
          pageSize: params.pageSize || 100,
          ...params
        }
      });

      if (response.data.code === 200) {
        // 合并模板案例到返回的数据中
        const apiTemplates = response.data.data.list || [];
        const allTemplates = [...templateExamples, ...apiTemplates];

        // 应用过滤条件
        let filteredTemplates = allTemplates;

        if (params.template_type) {
          filteredTemplates = filteredTemplates.filter(template =>
            template.template_type === params.template_type
          );
        }

        if (params.template_status) {
          filteredTemplates = filteredTemplates.filter(template =>
            template.template_status === params.template_status
          );
        }

        if (params.template_name) {
          filteredTemplates = filteredTemplates.filter(template =>
            template.template_name.toLowerCase().includes(params.template_name!.toLowerCase())
          );
        }

        if (params.applicable_scenario) {
          filteredTemplates = filteredTemplates.filter(template =>
            template.applicable_scenario.toLowerCase().includes(params.applicable_scenario!.toLowerCase())
          );
        }

        // 计算分页
        const pageNum = params.pageNum || 1;
        const pageSize = params.pageSize || 100;
        const total = filteredTemplates.length;
        const startIndex = (pageNum - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedTemplates = filteredTemplates.slice(startIndex, endIndex);

        return {
          list: paginatedTemplates,
          pagination: {
            pageNum,
            pageSize,
            total,
            totalPages: Math.ceil(total / pageSize)
          }
        };
      } else {
        throw new Error(response.data.message || '获取模板列表失败');
      }
    } catch (error) {
      console.error('获取模板列表失败:', error);
      // 如果API调用失败，返回模板案例作为备用数据
      const pageNum = params.pageNum || 1;
      const pageSize = params.pageSize || 100;
      const total = templateExamples.length;
      const startIndex = (pageNum - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedTemplates = templateExamples.slice(startIndex, endIndex);

      return {
        list: paginatedTemplates,
        pagination: {
          pageNum,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      };
    }
  }

  /**
   * 获取模板详情
   */
  static async getTemplateDetail(id: string): Promise<MessageTemplate> {
    try {
      const response = await apiClient.get<ApiResponse<MessageTemplate>>(`/template/${id}`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取模板详情失败');
      }
    } catch (error) {
      console.error('获取模板详情失败:', error);
      throw error;
    }
  }

  /**
   * 渲染模板
   */
  static async renderTemplate(templateId: string, variables: Record<string, any>): Promise<Record<string, any>> {
    try {
      const response = await apiClient.post<ApiResponse<Record<string, any>>>('/template/render', {
        templateId,
        variables
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '模板渲染失败');
      }
    } catch (error) {
      console.error('模板渲染失败:', error);
      throw error;
    }
  }

  /**
   * 创建模板
   */
  static async createTemplate(params: CreateTemplateParams): Promise<MessageTemplate> {
    try {
      const response = await apiClient.post<ApiResponse<MessageTemplate>>('/template/create', params);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '创建模板失败');
      }
    } catch (error) {
      console.error('创建模板失败:', error);
      throw error;
    }
  }

  /**
   * 更新模板
   */
  static async updateTemplate(params: UpdateTemplateParams): Promise<MessageTemplate> {
    try {
      const response = await apiClient.put<ApiResponse<MessageTemplate>>(`/template/${params.template_id}`, params);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '更新模板失败');
      }
    } catch (error) {
      console.error('更新模板失败:', error);
      throw error;
    }
  }

  /**
   * 删除模板
   */
  static async deleteTemplate(templateId: string): Promise<void> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(`/template/${templateId}`);

      if (response.data.code !== 200) {
        throw new Error(response.data.message || '删除模板失败');
      }
    } catch (error) {
      console.error('删除模板失败:', error);
      throw error;
    }
  }
}

export default TemplateService;
