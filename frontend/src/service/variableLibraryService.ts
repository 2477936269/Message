import { apiClient } from '../config/netConfig';

export interface VariableLibrary {
  variable_id: string;
  variable_name: string;
  source_fields: string[];
  description?: string;
  data_type: 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object';
  example_value?: string;
  occurrence_count: number;
  related_types: string[];
  category: string;
  is_system: boolean;
  created_time: string;
  updated_time: string;
}

export interface CreateVariableParams {
  variable_name: string;
  source_fields: string[];
  description?: string;
  data_type: 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object';
  example_value?: string;
  related_types?: string[];
  category?: string;
  is_system?: boolean;
}

export interface UpdateVariableParams {
  variable_id: string;
  variable_name?: string;
  source_fields?: string[];
  description?: string;
  data_type?: 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object';
  example_value?: string;
  related_types?: string[];
  category?: string;
  is_system?: boolean;
}

export interface VariableSuggestion {
  field_name: string;
  suggested_variable: string;
  confidence: number;
  reason: string;
}

class VariableLibraryService {
  // 获取变量列表
  static async getVariables(filters?: {
    category?: string;
    related_types?: string[];
    search?: string;
  }): Promise<VariableLibrary[]> {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.related_types && filters.related_types.length > 0) {
      filters.related_types.forEach(type => params.append('related_types', type));
    }

    const response = await apiClient.get(`/variables?${params.toString()}`);
    return response.data.data || [];
  }

  // 创建变量
  static async createVariable(params: CreateVariableParams): Promise<VariableLibrary> {
    const response = await apiClient.post('/variables', params);
    return response.data.data;
  }

  // 更新变量
  static async updateVariable(params: UpdateVariableParams): Promise<VariableLibrary> {
    const response = await apiClient.put(`/variables/${params.variable_id}`, params);
    return response.data.data;
  }

  // 删除变量
  static async deleteVariable(variableId: string): Promise<void> {
    await apiClient.delete(`/variables/${variableId}`);
  }

  // 智能字段分析
  static async analyzeFields(messageData: any): Promise<VariableSuggestion[]> {
    const response = await apiClient.post('/variables/analyze', { messageData });
    return response.data.data || [];
  }

  // 增加变量使用次数
  static async incrementOccurrence(variableName: string): Promise<void> {
    await apiClient.post(`/variables/${variableName}/increment`);
  }

  // 获取变量详情
  static async getVariableById(variableId: string): Promise<VariableLibrary> {
    const response = await apiClient.get(`/variables/${variableId}`);
    return response.data.data;
  }

  // 批量创建变量
  static async batchCreateVariables(variables: CreateVariableParams[]): Promise<VariableLibrary[]> {
    const response = await apiClient.post('/variables/batch', { variables });
    return response.data.data || [];
  }

  // 合并相似变量
  static async mergeVariables(sourceIds: string[], targetId: string): Promise<void> {
    await apiClient.post('/variables/merge', { sourceIds, targetId });
  }

  // 获取变量统计信息
  static async getVariableStats(): Promise<{
    total: number;
    byCategory: Record<string, number>;
    byDataType: Record<string, number>;
    mostUsed: VariableLibrary[];
  }> {
    const response = await apiClient.get('/variables/stats');
    return response.data.data;
  }
}

export default VariableLibraryService;
