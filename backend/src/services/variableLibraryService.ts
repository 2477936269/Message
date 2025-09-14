import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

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
  created_time: Date;
  updated_time: Date;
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
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  // 创建变量
  async createVariable(params: CreateVariableParams): Promise<VariableLibrary> {
    const variable_id = uuidv4();
    const query = `
      INSERT INTO variable_library (
        variable_id, variable_name, source_fields, description, 
        data_type, example_value, related_types, category, is_system
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const values = [
      variable_id,
      params.variable_name,
      JSON.stringify(params.source_fields),
      params.description,
      params.data_type,
      params.example_value,
      JSON.stringify(params.related_types || []),
      params.category || 'uncategorized',
      params.is_system || false
    ];

    const result = await this.pool.query(query, values);
    return this.mapRowToVariable(result.rows[0]);
  }

  // 更新变量
  async updateVariable(params: UpdateVariableParams): Promise<VariableLibrary> {
    const updateFields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (params.variable_name !== undefined) {
      updateFields.push(`variable_name = $${paramIndex++}`);
      values.push(params.variable_name);
    }
    if (params.source_fields !== undefined) {
      updateFields.push(`source_fields = $${paramIndex++}`);
      values.push(JSON.stringify(params.source_fields));
    }
    if (params.description !== undefined) {
      updateFields.push(`description = $${paramIndex++}`);
      values.push(params.description);
    }
    if (params.data_type !== undefined) {
      updateFields.push(`data_type = $${paramIndex++}`);
      values.push(params.data_type);
    }
    if (params.example_value !== undefined) {
      updateFields.push(`example_value = $${paramIndex++}`);
      values.push(params.example_value);
    }
    if (params.related_types !== undefined) {
      updateFields.push(`related_types = $${paramIndex++}`);
      values.push(JSON.stringify(params.related_types));
    }
    if (params.category !== undefined) {
      updateFields.push(`category = $${paramIndex++}`);
      values.push(params.category);
    }
    if (params.is_system !== undefined) {
      updateFields.push(`is_system = $${paramIndex++}`);
      values.push(params.is_system);
    }

    updateFields.push(`updated_time = CURRENT_TIMESTAMP`);
    values.push(params.variable_id);

    const query = `
      UPDATE variable_library 
      SET ${updateFields.join(', ')}
      WHERE variable_id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.pool.query(query, values);
    if (result.rows.length === 0) {
      throw new Error('变量不存在');
    }
    return this.mapRowToVariable(result.rows[0]);
  }

  // 获取变量列表
  async getVariables(filters?: {
    category?: string;
    related_types?: string[];
    search?: string;
  }): Promise<VariableLibrary[]> {
    let query = 'SELECT * FROM variable_library WHERE 1=1';
    const values: any[] = [];
    let paramIndex = 1;

    if (filters?.category) {
      query += ` AND category = $${paramIndex++}`;
      values.push(filters.category);
    }

    if (filters?.related_types && filters.related_types.length > 0) {
      query += ` AND related_types && $${paramIndex++}`;
      values.push(JSON.stringify(filters.related_types));
    }

    if (filters?.search) {
      query += ` AND (variable_name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
      values.push(`%${filters.search}%`);
    }

    query += ' ORDER BY occurrence_count DESC, variable_name ASC';

    const result = await this.pool.query(query, values);
    return result.rows.map(row => this.mapRowToVariable(row));
  }

  // 智能字段分析
  async analyzeFields(messageData: any): Promise<VariableSuggestion[]> {
    const suggestions: VariableSuggestion[] = [];
    const existingVariables = await this.getVariables();

    // 递归分析对象字段
    const analyzeObject = (obj: any, prefix = ''): void => {
      for (const [key, value] of Object.entries(obj)) {
        const fieldName = prefix ? `${prefix}.${key}` : key;
        
        // 推断数据类型
        const dataType = this.inferDataType(value);
        
        // 查找相似变量
        const similarVariable = this.findSimilarVariable(key, existingVariables);
        
        if (similarVariable) {
          suggestions.push({
            field_name: fieldName,
            suggested_variable: similarVariable.variable_name,
            confidence: 0.8,
            reason: `与现有变量"${similarVariable.variable_name}"相似`
          });
        } else {
          // 生成新变量建议
          const suggestedVariable = this.generateVariableName(key, dataType);
          suggestions.push({
            field_name: fieldName,
            suggested_variable: suggestedVariable,
            confidence: 0.6,
            reason: `基于字段名"${key}"生成的新变量`
          });
        }

        // 递归处理嵌套对象
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          analyzeObject(value, fieldName);
        }
      }
    };

    analyzeObject(messageData);
    return suggestions;
  }

  // 推断数据类型
  private inferDataType(value: any): 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object' {
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'object' && value !== null) return 'object';
    if (typeof value === 'boolean') return 'boolean';
    if (typeof value === 'number') return 'number';
    if (typeof value === 'string') {
      // 尝试判断是否为日期
      if (/^\d{4}-\d{2}-\d{2}/.test(value) || /^\d{4}\/\d{2}\/\d{2}/.test(value)) {
        return 'date';
      }
      return 'string';
    }
    return 'string';
  }

  // 查找相似变量
  private findSimilarVariable(fieldName: string, variables: VariableLibrary[]): VariableLibrary | null {
    const normalizedFieldName = fieldName.toLowerCase().replace(/[_-]/g, '');
    
    for (const variable of variables) {
      for (const sourceField of variable.source_fields) {
        const normalizedSourceField = sourceField.toLowerCase().replace(/[_-]/g, '');
        if (normalizedFieldName === normalizedSourceField) {
          return variable;
        }
      }
    }
    return null;
  }

  // 生成变量名
  private generateVariableName(fieldName: string, dataType: string): string {
    // 简单的变量名生成规则
    const normalized = fieldName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
    
    return normalized;
  }

  // 增加变量使用次数
  async incrementOccurrence(variableName: string): Promise<void> {
    const query = `
      UPDATE variable_library 
      SET occurrence_count = occurrence_count + 1, updated_time = CURRENT_TIMESTAMP
      WHERE variable_name = $1
    `;
    await this.pool.query(query, [variableName]);
  }

  // 删除变量
  async deleteVariable(variableId: string): Promise<void> {
    const query = 'DELETE FROM variable_library WHERE variable_id = $1';
    const result = await this.pool.query(query, [variableId]);
    if (result.rowCount === 0) {
      throw new Error('变量不存在');
    }
  }

  // 数据映射
  private mapRowToVariable(row: any): VariableLibrary {
    return {
      variable_id: row.variable_id,
      variable_name: row.variable_name,
      source_fields: JSON.parse(row.source_fields),
      description: row.description,
      data_type: row.data_type,
      example_value: row.example_value,
      occurrence_count: row.occurrence_count,
      related_types: JSON.parse(row.related_types || '[]'),
      category: row.category,
      is_system: row.is_system,
      created_time: row.created_time,
      updated_time: row.updated_time
    };
  }
}

export default VariableLibraryService;




