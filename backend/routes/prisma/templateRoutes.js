const express = require('express');
const router = express.Router();
const TemplateDao = require('../../src/services/templateDao');

const templateDao = new TemplateDao();

// 获取模板列表
router.get('/query', async (req, res) => {
  try {
    const {
      pageNum = 1,
      pageSize = 10,
      nameContains,
      type,
      status,
      scenario
    } = req.query;

    // 构建搜索条件
    const searchTerm = nameContains || '';
    const filters = {};
    
    if (type) {
      filters.template_type = type;
    }
    
    if (status) {
      filters.template_status = status;
    }

    // 获取模板列表
    const templates = await templateDao.searchTemplates(searchTerm, filters);
    
    // 应用场景过滤
    let filteredTemplates = templates;
    if (scenario) {
      filteredTemplates = filteredTemplates.filter(template => 
        template.applicableScenario === scenario
      );
    }

    // 分页处理
    const total = filteredTemplates.length;
    const startIndex = (pageNum - 1) * pageSize;
    const endIndex = startIndex + parseInt(pageSize);
    const paginatedTemplates = filteredTemplates.slice(startIndex, endIndex);

    // 格式化响应数据
    const formattedTemplates = paginatedTemplates.map(template => ({
      id: template.templateId,
      name: template.templateName,
      type: template.templateType,
      scenario: template.applicableScenario,
      status: template.templateStatus,
      version: template.version,
      creatorId: template.creatorId,
      createdAt: template.createdTime,
      updatedAt: template.updatedTime,
      // 模板内容（简化显示）
      content: template.templateContent,
      variables: template.templateVariables
    }));

    res.json({
      code: 200,
      message: '获取模板列表成功',
      data: {
        list: formattedTemplates,
        pagination: {
          pageNum: parseInt(pageNum),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });

  } catch (error) {
    console.error('获取模板列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取模板列表失败',
      error: error.message
    });
  }
});

// 获取模板详情
router.get('/detail/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const template = await templateDao.getTemplateById(id);
    
    if (!template) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在'
      });
    }

    const formattedTemplate = {
      id: template.templateId,
      name: template.templateName,
      type: template.templateType,
      scenario: template.applicableScenario,
      status: template.templateStatus,
      version: template.version,
      creatorId: template.creatorId,
      content: template.templateContent,
      variables: template.templateVariables,
      createdAt: template.createdTime,
      updatedAt: template.updatedTime,
      // 关联数据
      variableMappings: [],
      templateTests: [],
      messages: []
    };

    res.json({
      code: 200,
      message: '获取模板详情成功',
      data: formattedTemplate
    });

  } catch (error) {
    console.error('获取模板详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取模板详情失败',
      error: error.message
    });
  }
});

// 创建模板
router.post('/create', async (req, res) => {
  try {
    const templateData = req.body;
    
    // 验证必填字段
    if (!templateData.template_id || !templateData.template_name || 
        !templateData.template_type || !templateData.applicable_scenario) {
      return res.status(400).json({
        code: 400,
        message: '缺少必填字段'
      });
    }

    const newTemplate = await templateDao.createTemplate(templateData);

    res.json({
      code: 200,
      message: '创建模板成功',
      data: {
        id: newTemplate.templateId,
        name: newTemplate.templateName,
        type: newTemplate.templateType
      }
    });

  } catch (error) {
    console.error('创建模板失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建模板失败',
      error: error.message
    });
  }
});

// 更新模板
router.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedTemplate = await templateDao.updateTemplate(id, updateData);

    res.json({
      code: 200,
      message: '更新模板成功',
      data: {
        id: updatedTemplate.templateId,
        name: updatedTemplate.templateName,
        type: updatedTemplate.templateType
      }
    });

  } catch (error) {
    console.error('更新模板失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新模板失败',
      error: error.message
    });
  }
});

// 删除模板
router.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await templateDao.deleteTemplate(id);

    res.json({
      code: 200,
      message: '删除模板成功'
    });

  } catch (error) {
    console.error('删除模板失败:', error);
    res.status(500).json({
      code: 500,
      message: '删除模板失败',
      error: error.message
    });
  }
});

// 获取模板统计
router.get('/stats', async (req, res) => {
  try {
    const stats = await templateDao.getTemplateStats();

    res.json({
      code: 200,
      message: '获取模板统计成功',
      data: stats
    });

  } catch (error) {
    console.error('获取模板统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取模板统计失败',
      error: error.message
    });
  }
});

// 创建变量映射
router.post('/:id/variable-mapping', async (req, res) => {
  try {
    const { id } = req.params;
    const mappingData = {
      ...req.body,
      template_id: id
    };

    const mapping = await templateDao.createVariableMapping(mappingData);

    res.json({
      code: 200,
      message: '创建变量映射成功',
      data: mapping
    });

  } catch (error) {
    console.error('创建变量映射失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建变量映射失败',
      error: error.message
    });
  }
});

// 创建模板测试
router.post('/:id/test', async (req, res) => {
  try {
    const { id } = req.params;
    const testData = {
      ...req.body,
      template_id: id
    };

    const test = await templateDao.createTemplateTest(testData);

    res.json({
      code: 200,
      message: '创建模板测试成功',
      data: test
    });

  } catch (error) {
    console.error('创建模板测试失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建模板测试失败',
      error: error.message
    });
  }
});

// 更新模板测试状态
router.put('/test/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    const updateData = req.body;

    const test = await templateDao.updateTemplateTest(testId, updateData);

    res.json({
      code: 200,
      message: '更新模板测试状态成功',
      data: test
    });

  } catch (error) {
    console.error('更新模板测试状态失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新模板测试状态失败',
      error: error.message
    });
  }
});

// 根据类型获取模板
router.get('/by-type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    
    const templates = await templateDao.getTemplatesByType(type);

    const formattedTemplates = templates.map(template => ({
      id: template.templateId,
      name: template.templateName,
      type: template.templateType,
      scenario: template.applicableScenario,
      status: template.templateStatus,
      version: template.version,
      createdAt: template.createdTime
    }));

    res.json({
      code: 200,
      message: '获取模板列表成功',
      data: formattedTemplates
    });

  } catch (error) {
    console.error('根据类型获取模板失败:', error);
    res.status(500).json({
      code: 500,
      message: '根据类型获取模板失败',
      error: error.message
    });
  }
});

module.exports = router;
