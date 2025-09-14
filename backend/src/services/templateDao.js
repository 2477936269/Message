const prismaService = require('./prismaService');

class TemplateDao {
  constructor() {
    this.prisma = prismaService.getClient();
  }

  /**
   * 获取所有模板
   */
  async getAllTemplates() {
    try {
      const templates = await this.prisma.messageTemplate.findMany({
        orderBy: { createdTime: 'desc' }
      });

      return templates;
    } catch (error) {
      console.error('获取模板列表失败:', error);
      throw error;
    }
  }

  /**
   * 根据ID获取模板
   */
  async getTemplateById(templateId) {
    try {
      const template = await this.prisma.messageTemplate.findUnique({
        where: { templateId }
      });

      return template;
    } catch (error) {
      console.error('获取模板详情失败:', error);
      throw error;
    }
  }

  /**
   * 根据类型获取模板
   */
  async getTemplatesByType(templateType) {
    try {
      const templates = await this.prisma.messageTemplate.findMany({
        where: { 
          templateType,
          templateStatus: 'enabled'
        },
        orderBy: { createdTime: 'desc' }
      });

      return templates;
    } catch (error) {
      console.error('根据类型获取模板失败:', error);
      throw error;
    }
  }

  /**
   * 创建模板
   */
  async createTemplate(templateData) {
    try {
      const template = await this.prisma.messageTemplate.create({
        data: {
          templateId: templateData.template_id,
          templateName: templateData.template_name,
          templateType: templateData.template_type,
          applicableScenario: templateData.applicable_scenario,
          templateContent: templateData.template_content,
          templateVariables: templateData.template_variables,
          templateStatus: templateData.template_status || 'enabled',
          version: templateData.version || 1.0,
          creatorId: templateData.creator_id
        }
      });

      return template;
    } catch (error) {
      console.error('创建模板失败:', error);
      throw error;
    }
  }

  /**
   * 更新模板
   */
  async updateTemplate(templateId, updateData) {
    try {
      const template = await this.prisma.messageTemplate.update({
        where: { templateId },
        data: updateData
      });

      return template;
    } catch (error) {
      console.error('更新模板失败:', error);
      throw error;
    }
  }

  /**
   * 删除模板
   */
  async deleteTemplate(templateId) {
    try {
      await this.prisma.messageTemplate.delete({
        where: { templateId }
      });

      return { success: true };
    } catch (error) {
      console.error('删除模板失败:', error);
      throw error;
    }
  }

  /**
   * 创建变量映射
   */
  async createVariableMapping(mappingData) {
    try {
      const mapping = await this.prisma.variableMapping.create({
        data: {
          mappingId: mappingData.mapping_id,
          templateId: mappingData.template_id,
          sourcePattern: mappingData.source_pattern,
          targetVariable: mappingData.target_variable,
          mappingType: mappingData.mapping_type || 'exact',
          priority: mappingData.priority || 0
        }
      });

      return mapping;
    } catch (error) {
      console.error('创建变量映射失败:', error);
      throw error;
    }
  }

  /**
   * 创建模板测试记录
   */
  async createTemplateTest(testData) {
    try {
      const test = await this.prisma.templateTest.create({
        data: {
          testId: testData.test_id,
          templateId: testData.template_id,
          testData: testData.test_data,
          testResult: testData.test_result,
          channelResults: testData.channel_results,
          testStatus: testData.test_status || 'pending',
          errorMessage: testData.error_message
        }
      });

      return test;
    } catch (error) {
      console.error('创建模板测试记录失败:', error);
      throw error;
    }
  }

  /**
   * 更新模板测试状态
   */
  async updateTemplateTest(testId, updateData) {
    try {
      const test = await this.prisma.templateTest.update({
        where: { testId },
        data: updateData
      });

      return test;
    } catch (error) {
      console.error('更新模板测试状态失败:', error);
      throw error;
    }
  }

  /**
   * 获取模板统计
   */
  async getTemplateStats() {
    try {
      const [
        totalTemplates,
        enabledTemplates,
        disabledTemplates,
        templatesByType,
        templatesByStatus
      ] = await Promise.all([
        this.prisma.messageTemplate.count(),
        this.prisma.messageTemplate.count({ where: { templateStatus: 'enabled' } }),
        this.prisma.messageTemplate.count({ where: { templateStatus: 'disabled' } }),
        this.prisma.messageTemplate.groupBy({
          by: ['templateType'],
          _count: { templateId: true }
        }),
        this.prisma.messageTemplate.groupBy({
          by: ['templateStatus'],
          _count: { templateId: true }
        })
      ]);

      return {
        totalTemplates,
        enabledTemplates,
        disabledTemplates,
        templatesByType,
        templatesByStatus
      };
    } catch (error) {
      console.error('获取模板统计失败:', error);
      throw error;
    }
  }

  /**
   * 搜索模板
   */
  async searchTemplates(searchTerm, filters = {}) {
    try {
      const where = {};

      if (searchTerm) {
        where.OR = [
          { templateName: { contains: searchTerm, mode: 'insensitive' } },
          { applicableScenario: { contains: searchTerm, mode: 'insensitive' } }
        ];
      }

      if (filters.template_type) {
        where.templateType = filters.template_type;
      }

      if (filters.template_status) {
        where.templateStatus = filters.template_status;
      }

      const templates = await this.prisma.messageTemplate.findMany({
        where,
        orderBy: { createdTime: 'desc' }
      });

      return templates;
    } catch (error) {
      console.error('搜索模板失败:', error);
      throw error;
    }
  }
}

module.exports = TemplateDao;
