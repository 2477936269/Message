import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import VariableLibraryService from './variableLibraryService';

export interface EnhancedTemplate {
  template_id: string;
  template_name: string;
  template_type: 'wechat' | 'sms' | 'wecom' | 'dingtalk' | 'multi';
  applicable_scenario: string;
  template_content: Record<string, any>;
  template_variables: any[];
  variable_mappings: VariableMapping[];
  default_values: Record<string, any>;
  template_status: 'enabled' | 'disabled' | 'draft';
  version: number;
  creator_id: string;
  created_time: Date;
  updated_time: Date;
}

export interface VariableMapping {
  source_pattern: string;
  target_variable: string;
  mapping_type: 'exact' | 'regex' | 'semantic';
  priority: number;
}

export interface CreateEnhancedTemplateParams {
  template_name: string;
  template_type: 'wechat' | 'sms' | 'wecom' | 'dingtalk' | 'multi';
  applicable_scenario: string;
  template_content: Record<string, any>;
  template_variables?: any[];
  variable_mappings?: VariableMapping[];
  default_values?: Record<string, any>;
  template_status?: 'enabled' | 'disabled' | 'draft';
  creator_id?: string;
}

export interface UpdateEnhancedTemplateParams {
  template_id: string;
  template_name?: string;
  template_type?: 'wechat' | 'sms' | 'wecom' | 'dingtalk' | 'multi';
  applicable_scenario?: string;
  template_content?: Record<string, any>;
  template_variables?: any[];
  variable_mappings?: VariableMapping[];
  default_values?: Record<string, any>;
  template_status?: 'enabled' | 'disabled' | 'draft';
}

export interface TemplateTestResult {
  channel: string;
  content: string;
  variables_used: string[];
  missing_variables: string[];
  errors?: string[];
}

class EnhancedTemplateService {
  private pool: Pool;
  private variableService: VariableLibraryService;

  constructor(pool: Pool) {
    this.pool = pool;
    this.variableService = new VariableLibraryService(pool);
  }

  // 创建增强模板
  async createTemplate(params: CreateEnhancedTemplateParams): Promise<EnhancedTemplate> {
    const template_id = uuidv4();
    
    // 开始事务
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // 插入模板主表
      const templateQuery = `
        INSERT INTO message_templates (
          template_id, template_name, template_type, applicable_scenario,
          template_content, template_variables, template_status, creator_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;
      
      const templateValues = [
        template_id,
        params.template_name,
        params.template_type,
        params.applicable_scenario,
        JSON.stringify(params.template_content),
        JSON.stringify(params.template_variables || []),
        params.template_status || 'draft',
        params.creator_id || 'system'
      ];

      const templateResult = await client.query(templateQuery, templateValues);
      const template = templateResult.rows[0];

      // 插入变量映射
      if (params.variable_mappings && params.variable_mappings.length > 0) {
        for (const mapping of params.variable_mappings) {
          const mappingQuery = `
            INSERT INTO variable_mappings (
              mapping_id, template_id, source_pattern, target_variable,
              mapping_type, priority
            ) VALUES ($1, $2, $3, $4, $5, $6)
          `;
          
          const mappingValues = [
            uuidv4(),
            template_id,
            mapping.source_pattern,
            mapping.target_variable,
            mapping.mapping_type,
            mapping.priority
          ];
          
          await client.query(mappingQuery, mappingValues);
        }
      }

      await client.query('COMMIT');
      return this.mapRowToTemplate(template, params.variable_mappings || [], params.default_values || {});
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // 更新模板
  async updateTemplate(params: UpdateEnhancedTemplateParams): Promise<EnhancedTemplate> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // 更新模板主表
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (params.template_name !== undefined) {
        updateFields.push(`template_name = $${paramIndex++}`);
        values.push(params.template_name);
      }
      if (params.template_type !== undefined) {
        updateFields.push(`template_type = $${paramIndex++}`);
        values.push(params.template_type);
      }
      if (params.applicable_scenario !== undefined) {
        updateFields.push(`applicable_scenario = $${paramIndex++}`);
        values.push(params.applicable_scenario);
      }
      if (params.template_content !== undefined) {
        updateFields.push(`template_content = $${paramIndex++}`);
        values.push(JSON.stringify(params.template_content));
      }
      if (params.template_variables !== undefined) {
        updateFields.push(`template_variables = $${paramIndex++}`);
        values.push(JSON.stringify(params.template_variables));
      }
      if (params.template_status !== undefined) {
        updateFields.push(`template_status = $${paramIndex++}`);
        values.push(params.template_status);
      }

      updateFields.push(`updated_time = CURRENT_TIMESTAMP`);
      values.push(params.template_id);

      const templateQuery = `
        UPDATE message_templates 
        SET ${updateFields.join(', ')}
        WHERE template_id = $${paramIndex}
        RETURNING *
      `;

      const templateResult = await client.query(templateQuery, values);
      if (templateResult.rows.length === 0) {
        throw new Error('模板不存在');
      }

      // 更新变量映射
      if (params.variable_mappings !== undefined) {
        // 删除现有映射
        await client.query('DELETE FROM variable_mappings WHERE template_id = $1', [params.template_id]);
        
        // 插入新映射
        for (const mapping of params.variable_mappings) {
          const mappingQuery = `
            INSERT INTO variable_mappings (
              mapping_id, template_id, source_pattern, target_variable,
              mapping_type, priority
            ) VALUES ($1, $2, $3, $4, $5, $6)
          `;
          
          const mappingValues = [
            uuidv4(),
            params.template_id,
            mapping.source_pattern,
            mapping.target_variable,
            mapping.mapping_type,
            mapping.priority
          ];
          
          await client.query(mappingQuery, mappingValues);
        }
      }

      await client.query('COMMIT');

      // 获取更新后的完整数据
      return await this.getTemplateById(params.template_id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // 获取模板列表
  async getTemplates(filters?: {
    template_type?: string;
    applicable_scenario?: string;
    template_status?: string;
    search?: string;
  }): Promise<EnhancedTemplate[]> {
    let query = 'SELECT * FROM message_templates WHERE 1=1';
    const values: any[] = [];
    let paramIndex = 1;

    if (filters?.template_type) {
      query += ` AND template_type = $${paramIndex++}`;
      values.push(filters.template_type);
    }

    if (filters?.applicable_scenario) {
      query += ` AND applicable_scenario = $${paramIndex++}`;
      values.push(filters.applicable_scenario);
    }

    if (filters?.template_status) {
      query += ` AND template_status = $${paramIndex++}`;
      values.push(filters.template_status);
    }

    if (filters?.search) {
      query += ` AND (template_name ILIKE $${paramIndex} OR applicable_scenario ILIKE $${paramIndex})`;
      values.push(`%${filters.search}%`);
    }

    query += ' ORDER BY created_time DESC';

    const result = await this.pool.query(query, values);
    const templates: EnhancedTemplate[] = [];

    for (const row of result.rows) {
      const variableMappings = await this.getVariableMappings(row.template_id);
      templates.push(this.mapRowToTemplate(row, variableMappings, {}));
    }

    return templates;
  }

  // 根据ID获取模板
  async getTemplateById(templateId: string): Promise<EnhancedTemplate> {
    const query = 'SELECT * FROM message_templates WHERE template_id = $1';
    const result = await this.pool.query(query, [templateId]);
    
    if (result.rows.length === 0) {
      throw new Error('模板不存在');
    }

    const variableMappings = await this.getVariableMappings(templateId);
    return this.mapRowToTemplate(result.rows[0], variableMappings, {});
  }

  // 获取变量映射
  private async getVariableMappings(templateId: string): Promise<VariableMapping[]> {
    const query = 'SELECT * FROM variable_mappings WHERE template_id = $1 ORDER BY priority ASC';
    const result = await this.pool.query(query, [templateId]);
    
    return result.rows.map(row => ({
      source_pattern: row.source_pattern,
      target_variable: row.target_variable,
      mapping_type: row.mapping_type,
      priority: row.priority
    }));
  }

  // 测试模板
  async testTemplate(templateId: string, testData: any): Promise<TemplateTestResult[]> {
    const template = await this.getTemplateById(templateId);
    const results: TemplateTestResult[] = [];

    // 应用变量映射
    const mappedData = this.applyVariableMappings(testData, template.variable_mappings);
    
    // 合并默认值
    const finalData = { ...template.default_values, ...mappedData };

    // 测试每个渠道
    for (const [channel, content] of Object.entries(template.template_content)) {
      try {
        const { processedContent, variablesUsed, missingVariables } = 
          this.processTemplateContent(content, finalData);
        
        results.push({
          channel,
          content: processedContent,
          variables_used: variablesUsed,
          missing_variables: missingVariables
        });
      } catch (error: any) {
        results.push({
          channel,
          content: '',
          variables_used: [],
          missing_variables: [],
          errors: [error.message]
        });
      }
    }

    return results;
  }

  // 应用变量映射
  private applyVariableMappings(data: any, mappings: VariableMapping[]): Record<string, any> {
    const result: Record<string, any> = {};
    
    for (const mapping of mappings) {
      const sourceFields = mapping.source_pattern.split('|');
      
      for (const sourceField of sourceFields) {
        const value = this.getNestedValue(data, sourceField);
        if (value !== undefined) {
          result[mapping.target_variable] = value;
          break;
        }
      }
    }
    
    return result;
  }

  // 获取嵌套对象值
  private getNestedValue(obj: any, path: string): any {
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return undefined;
      }
    }
    
    return current;
  }

  // 处理模板内容
  private processTemplateContent(content: any, data: Record<string, any>): {
    processedContent: string;
    variablesUsed: string[];
    missingVariables: string[];
  } {
    const variablesUsed: string[] = [];
    const missingVariables: string[] = [];
    
    let processedContent = JSON.stringify(content);
    
    // 查找所有变量占位符
    const variableRegex = /\{\{([^}]+)\}\}/g;
    const matches = processedContent.match(variableRegex) || [];
    
    for (const match of matches) {
      const variableName = match.slice(2, -2).trim();
      
      if (data[variableName] !== undefined) {
        processedContent = processedContent.replace(match, String(data[variableName]));
        variablesUsed.push(variableName);
      } else {
        missingVariables.push(variableName);
      }
    }
    
    return {
      processedContent: JSON.parse(processedContent),
      variablesUsed,
      missingVariables
    };
  }

  // 删除模板
  async deleteTemplate(templateId: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      // 删除变量映射
      await client.query('DELETE FROM variable_mappings WHERE template_id = $1', [templateId]);
      
      // 删除模板
      const result = await client.query('DELETE FROM message_templates WHERE template_id = $1', [templateId]);
      
      if (result.rowCount === 0) {
        throw new Error('模板不存在');
      }
      
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // 数据映射
  private mapRowToTemplate(row: any, variableMappings: VariableMapping[], defaultValues: Record<string, any>): EnhancedTemplate {
    return {
      template_id: row.template_id,
      template_name: row.template_name,
      template_type: row.template_type,
      applicable_scenario: row.applicable_scenario,
      template_content: JSON.parse(row.template_content),
      template_variables: JSON.parse(row.template_variables || '[]'),
      variable_mappings: variableMappings,
      default_values: defaultValues,
      template_status: row.template_status,
      version: parseFloat(row.version),
      creator_id: row.creator_id,
      created_time: row.created_time,
      updated_time: row.updated_time
    };
  }
}

export default EnhancedTemplateService;




