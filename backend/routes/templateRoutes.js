const express = require('express');
const router = express.Router();

// 模板管理相关API路由

/**
 * 获取模板列表
 * GET /api/templates
 */
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      pageSize = 10, 
      templateType, 
      templateStatus, 
      keyword,
      scenario 
    } = req.query;

    // 构建查询条件
    const whereClause = {};
    if (templateType) whereClause.template_type = templateType;
    if (templateStatus) whereClause.template_status = templateStatus;
    if (scenario) whereClause.applicable_scenario = scenario;
    if (keyword) {
      whereClause.template_name = { $like: `%${keyword}%` };
    }

    // 执行查询
    const offset = (page - 1) * pageSize;
    const templates = await db.query(`
      SELECT 
        mt.*,
        COUNT(tc.id) as channel_count,
        COUNT(tv.id) as variable_count
      FROM message_templates mt
      LEFT JOIN template_contents tc ON mt.template_id = tc.template_id
      LEFT JOIN template_variables tv ON mt.template_id = tv.template_id
      WHERE ${buildWhereClause(whereClause)}
      GROUP BY mt.id
      ORDER BY mt.updated_at DESC
      LIMIT ? OFFSET ?
    `, [pageSize, offset]);

    const total = await db.query(`
      SELECT COUNT(*) as count FROM message_templates 
      WHERE ${buildWhereClause(whereClause)}
    `);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: templates,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total: total[0].count,
          totalPages: Math.ceil(total[0].count / pageSize)
        }
      }
    });
  } catch (error) {
    console.error('获取模板列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

/**
 * 获取模板详情
 * GET /api/templates/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 获取模板基本信息
    const template = await db.query(`
      SELECT * FROM message_templates WHERE template_id = ?
    `, [id]);

    if (!template[0]) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在',
        data: null
      });
    }

    // 获取模板内容
    const contents = await db.query(`
      SELECT * FROM template_contents WHERE template_id = ?
    `, [id]);

    // 获取模板变量
    const variables = await db.query(`
      SELECT * FROM template_variables WHERE template_id = ?
    `, [id]);

    // 获取版本历史
    const versions = await db.query(`
      SELECT * FROM template_versions WHERE template_id = ?
      ORDER BY version DESC LIMIT 10
    `, [id]);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        ...template[0],
        contents: contents,
        variables: variables,
        versions: versions
      }
    });
  } catch (error) {
    console.error('获取模板详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

/**
 * 创建模板
 * POST /api/templates
 */
router.post('/', async (req, res) => {
  try {
    const {
      templateName,
      templateType,
      applicableScenario,
      contents,
      variables
    } = req.body;

    // 验证必填字段
    if (!templateName || !templateType || !contents) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数',
        data: null
      });
    }

    // 生成模板ID
    const templateId = `tpl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 开启事务
    await db.beginTransaction();

    try {
      // 插入模板基本信息
      await db.query(`
        INSERT INTO message_templates (
          template_id, template_name, template_type, applicable_scenario, 
          template_status, version, creator_id
        ) VALUES (?, ?, ?, ?, 'draft', 1.0, ?)
      `, [templateId, templateName, templateType, applicableScenario, req.user.id]);

      // 插入模板内容
      for (const content of contents) {
        await db.query(`
          INSERT INTO template_contents (
            template_id, channel_type, content_type, content, 
            signature, jump_url, jump_type, style_config
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          templateId,
          content.channelType,
          content.contentType,
          content.content,
          content.signature || null,
          content.jumpUrl || null,
          content.jumpType || null,
          content.styleConfig ? JSON.stringify(content.styleConfig) : null
        ]);
      }

      // 插入模板变量
      if (variables && variables.length > 0) {
        for (const variable of variables) {
          await db.query(`
            INSERT INTO template_variables (
              template_id, variable_name, variable_type, description,
              default_value, is_required, validation_rule
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [
            templateId,
            variable.variableName,
            variable.variableType,
            variable.description || null,
            variable.defaultValue || null,
            variable.isRequired || false,
            variable.validationRule || null
          ]);
        }
      }

      // 创建版本记录
      await db.query(`
        INSERT INTO template_versions (
          template_id, version, content_snapshot, change_log, created_by
        ) VALUES (?, 1.0, ?, '初始版本', ?)
      `, [templateId, JSON.stringify({ contents, variables }), req.user.id]);

      await db.commit();

      res.json({
        code: 200,
        message: '创建成功',
        data: { templateId }
      });
    } catch (error) {
      await db.rollback();
      throw error;
    }
  } catch (error) {
    console.error('创建模板失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

/**
 * 更新模板
 * PUT /api/templates/:id
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      templateName,
      applicableScenario,
      templateStatus,
      contents,
      variables,
      changeLog
    } = req.body;

    // 检查模板是否存在
    const template = await db.query(`
      SELECT * FROM message_templates WHERE template_id = ?
    `, [id]);

    if (!template[0]) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在',
        data: null
      });
    }

    // 开启事务
    await db.beginTransaction();

    try {
      // 更新模板基本信息
      await db.query(`
        UPDATE message_templates SET
          template_name = ?,
          applicable_scenario = ?,
          template_status = ?,
          version = version + 0.1,
          updated_at = CURRENT_TIMESTAMP
        WHERE template_id = ?
      `, [templateName, applicableScenario, templateStatus, id]);

      // 删除旧的内容和变量
      await db.query('DELETE FROM template_contents WHERE template_id = ?', [id]);
      await db.query('DELETE FROM template_variables WHERE template_id = ?', [id]);

      // 插入新的内容
      for (const content of contents) {
        await db.query(`
          INSERT INTO template_contents (
            template_id, channel_type, content_type, content, 
            signature, jump_url, jump_type, style_config
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          id,
          content.channelType,
          content.contentType,
          content.content,
          content.signature || null,
          content.jumpUrl || null,
          content.jumpType || null,
          content.styleConfig ? JSON.stringify(content.styleConfig) : null
        ]);
      }

      // 插入新的变量
      if (variables && variables.length > 0) {
        for (const variable of variables) {
          await db.query(`
            INSERT INTO template_variables (
              template_id, variable_name, variable_type, description,
              default_value, is_required, validation_rule
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [
            id,
            variable.variableName,
            variable.variableType,
            variable.description || null,
            variable.defaultValue || null,
            variable.isRequired || false,
            variable.validationRule || null
          ]);
        }
      }

      // 创建新版本记录
      const newVersion = template[0].version + 0.1;
      await db.query(`
        INSERT INTO template_versions (
          template_id, version, content_snapshot, change_log, created_by
        ) VALUES (?, ?, ?, ?, ?)
      `, [id, newVersion, JSON.stringify({ contents, variables }), changeLog, req.user.id]);

      await db.commit();

      res.json({
        code: 200,
        message: '更新成功',
        data: { templateId: id, version: newVersion }
      });
    } catch (error) {
      await db.rollback();
      throw error;
    }
  } catch (error) {
    console.error('更新模板失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

/**
 * 删除模板
 * DELETE /api/templates/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 检查模板是否存在
    const template = await db.query(`
      SELECT * FROM message_templates WHERE template_id = ?
    `, [id]);

    if (!template[0]) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在',
        data: null
      });
    }

    // 开启事务
    await db.beginTransaction();

    try {
      // 删除相关数据（外键约束会自动删除）
      await db.query('DELETE FROM message_templates WHERE template_id = ?', [id]);

      await db.commit();

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error) {
      await db.rollback();
      throw error;
    }
  } catch (error) {
    console.error('删除模板失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

/**
 * 测试模板
 * POST /api/templates/:id/test
 */
router.post('/:id/test', async (req, res) => {
  try {
    const { id } = req.params;
    const { testType, testData, receiverInfo } = req.body;

    // 获取模板信息
    const template = await db.query(`
      SELECT mt.*, tc.*, tv.*
      FROM message_templates mt
      LEFT JOIN template_contents tc ON mt.template_id = tc.template_id
      LEFT JOIN template_variables tv ON mt.template_id = tv.template_id
      WHERE mt.template_id = ?
    `, [id]);

    if (!template[0]) {
      return res.status(404).json({
        code: 404,
        message: '模板不存在',
        data: null
      });
    }

    // 记录测试
    await db.query(`
      INSERT INTO template_test_records (
        template_id, test_type, test_data, receiver_info, 
        test_result, created_by
      ) VALUES (?, ?, ?, ?, 'success', ?)
    `, [id, testType, JSON.stringify(testData), JSON.stringify(receiverInfo), req.user.id]);

    // 模拟测试发送
    const testResult = await simulateTemplateTest(template, testData, receiverInfo);

    res.json({
      code: 200,
      message: '测试成功',
      data: testResult
    });
  } catch (error) {
    console.error('测试模板失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

/**
 * 获取模板版本历史
 * GET /api/templates/:id/versions
 */
router.get('/:id/versions', async (req, res) => {
  try {
    const { id } = req.params;

    const versions = await db.query(`
      SELECT * FROM template_versions 
      WHERE template_id = ?
      ORDER BY version DESC
    `, [id]);

    res.json({
      code: 200,
      message: '查询成功',
      data: versions
    });
  } catch (error) {
    console.error('获取版本历史失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

/**
 * 获取模板使用统计
 * GET /api/templates/:id/stats
 */
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    let whereClause = 'template_id = ?';
    const params = [id];

    if (startDate && endDate) {
      whereClause += ' AND stat_date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    const stats = await db.query(`
      SELECT * FROM template_usage_stats 
      WHERE ${whereClause}
      ORDER BY stat_date DESC
    `, params);

    res.json({
      code: 200,
      message: '查询成功',
      data: stats
    });
  } catch (error) {
    console.error('获取使用统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 辅助函数
function buildWhereClause(conditions) {
  const clauses = [];
  const values = [];

  for (const [key, value] of Object.entries(conditions)) {
    if (value !== undefined && value !== null) {
      if (typeof value === 'object' && value.$like) {
        clauses.push(`${key} LIKE ?`);
        values.push(value.$like);
      } else {
        clauses.push(`${key} = ?`);
        values.push(value);
      }
    }
  }

  return clauses.length > 0 ? clauses.join(' AND ') : '1=1';
}

async function simulateTemplateTest(template, testData, receiverInfo) {
  // 模拟模板测试逻辑
  return {
    success: true,
    message: '测试消息发送成功',
    renderedContent: {
      wechat: '测试微信消息内容',
      sms: '测试短信内容',
      wecom: '测试企业微信内容',
      dingtalk: '测试钉钉内容'
    },
    testTime: new Date().toISOString()
  };
}

module.exports = router;

