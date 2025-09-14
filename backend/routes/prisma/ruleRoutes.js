const express = require('express');
const router = express.Router();
const RuleDao = require('../../src/services/ruleDao');

const ruleDao = new RuleDao();

// 获取规则列表
router.get('/query', async (req, res) => {
  try {
    const {
      pageNum = 1,
      pageSize = 10,
      nameContains,
      status,
      isDefault
    } = req.query;

    // 构建搜索条件
    const searchTerm = nameContains || '';
    const filters = {};
    
    if (status) {
      filters.rule_status = status;
    }
    
    if (isDefault !== undefined) {
      filters.is_default = isDefault === 'true';
    }

    // 获取规则列表
    const rules = await ruleDao.searchRules(searchTerm, filters);

    // 分页处理
    const total = rules.length;
    const startIndex = (pageNum - 1) * pageSize;
    const endIndex = startIndex + parseInt(pageSize);
    const paginatedRules = rules.slice(startIndex, endIndex);

    // 格式化响应数据
    const formattedRules = paginatedRules.map(rule => ({
      id: rule.ruleId,
      name: rule.ruleName,
      status: rule.ruleStatus,
      matchConditions: rule.matchConditions,
      executionStrategy: rule.executionStrategy,
      formatConversion: rule.formatConversion,
      priorityLevel: rule.priorityLevel,
      isDefault: rule.isDefault,
      hitCount: rule.hitCount,
      avgExecutionTime: rule.avgExecutionTime,
      createdAt: rule.createdTime,
      updatedAt: rule.updatedTime,
      // 关联数据
      ruleChangeLogs: rule.ruleChangeLogs || []
    }));

    res.json({
      code: 200,
      message: '获取规则列表成功',
      data: {
        list: formattedRules,
        pagination: {
          pageNum: parseInt(pageNum),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });

  } catch (error) {
    console.error('获取规则列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取规则列表失败',
      error: error.message
    });
  }
});

// 获取规则详情
router.get('/detail/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const rule = await ruleDao.getRuleById(id);
    
    if (!rule) {
      return res.status(404).json({
        code: 404,
        message: '规则不存在'
      });
    }

    const formattedRule = {
      id: rule.ruleId,
      name: rule.ruleName,
      status: rule.ruleStatus,
      matchConditions: rule.matchConditions,
      executionStrategy: rule.executionStrategy,
      formatConversion: rule.formatConversion,
      priorityLevel: rule.priorityLevel,
      isDefault: rule.isDefault,
      hitCount: rule.hitCount,
      avgExecutionTime: rule.avgExecutionTime,
      createdAt: rule.createdTime,
      updatedAt: rule.updatedTime,
      // 关联数据
      ruleChangeLogs: rule.ruleChangeLogs || [],
      messages: rule.messages || []
    };

    res.json({
      code: 200,
      message: '获取规则详情成功',
      data: formattedRule
    });

  } catch (error) {
    console.error('获取规则详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取规则详情失败',
      error: error.message
    });
  }
});

// 创建规则
router.post('/create', async (req, res) => {
  try {
    const ruleData = req.body;
    
    // 验证必填字段
    if (!ruleData.rule_id || !ruleData.rule_name || 
        !ruleData.match_conditions || !ruleData.execution_strategy) {
      return res.status(400).json({
        code: 400,
        message: '缺少必填字段'
      });
    }

    const newRule = await ruleDao.createRule(ruleData);

    res.json({
      code: 200,
      message: '创建规则成功',
      data: {
        id: newRule.ruleId,
        name: newRule.ruleName,
        status: newRule.ruleStatus
      }
    });

  } catch (error) {
    console.error('创建规则失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建规则失败',
      error: error.message
    });
  }
});

// 更新规则
router.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedRule = await ruleDao.updateRule(id, updateData);

    res.json({
      code: 200,
      message: '更新规则成功',
      data: {
        id: updatedRule.ruleId,
        name: updatedRule.ruleName,
        status: updatedRule.ruleStatus
      }
    });

  } catch (error) {
    console.error('更新规则失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新规则失败',
      error: error.message
    });
  }
});

// 删除规则
router.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await ruleDao.deleteRule(id);

    res.json({
      code: 200,
      message: '删除规则成功'
    });

  } catch (error) {
    console.error('删除规则失败:', error);
    res.status(500).json({
      code: 500,
      message: '删除规则失败',
      error: error.message
    });
  }
});

// 获取规则统计
router.get('/stats', async (req, res) => {
  try {
    const stats = await ruleDao.getRuleStats();

    res.json({
      code: 200,
      message: '获取规则统计成功',
      data: stats
    });

  } catch (error) {
    console.error('获取规则统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取规则统计失败',
      error: error.message
    });
  }
});

// 获取热门规则
router.get('/top', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const topRules = await ruleDao.getTopRules(parseInt(limit));

    const formattedRules = topRules.map(rule => ({
      id: rule.ruleId,
      name: rule.ruleName,
      status: rule.ruleStatus,
      priorityLevel: rule.priorityLevel,
      hitCount: rule.hitCount,
      avgExecutionTime: rule.avgExecutionTime,
      createdAt: rule.createdTime,
      // 关联数据
      messages: rule.messages || []
    }));

    res.json({
      code: 200,
      message: '获取热门规则成功',
      data: formattedRules
    });

  } catch (error) {
    console.error('获取热门规则失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取热门规则失败',
      error: error.message
    });
  }
});

// 获取匹配的规则
router.post('/match', async (req, res) => {
  try {
    const { messageType, urgencyLevel, senderId } = req.body;

    if (!messageType || !urgencyLevel || !senderId) {
      return res.status(400).json({
        code: 400,
        message: '缺少必填参数'
      });
    }

    const matchingRules = await ruleDao.getMatchingRules(messageType, urgencyLevel, senderId);

    const formattedRules = matchingRules.map(rule => ({
      id: rule.ruleId,
      name: rule.ruleName,
      status: rule.ruleStatus,
      matchConditions: rule.matchConditions,
      executionStrategy: rule.executionStrategy,
      formatConversion: rule.formatConversion,
      priorityLevel: rule.priorityLevel,
      hitCount: rule.hitCount,
      avgExecutionTime: rule.avgExecutionTime
    }));

    res.json({
      code: 200,
      message: '获取匹配规则成功',
      data: formattedRules
    });

  } catch (error) {
    console.error('获取匹配规则失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取匹配规则失败',
      error: error.message
    });
  }
});

// 更新规则统计
router.post('/stats/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { executionTime } = req.body;

    if (executionTime === undefined) {
      return res.status(400).json({
        code: 400,
        message: '缺少执行时间参数'
      });
    }

    const updatedRule = await ruleDao.updateRuleStats(id, parseInt(executionTime));

    res.json({
      code: 200,
      message: '更新规则统计成功',
      data: {
        id: updatedRule.ruleId,
        hitCount: updatedRule.hitCount,
        avgExecutionTime: updatedRule.avgExecutionTime
      }
    });

  } catch (error) {
    console.error('更新规则统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新规则统计失败',
      error: error.message
    });
  }
});

// 创建规则变更日志
router.post('/change-log', async (req, res) => {
  try {
    const logData = req.body;
    
    // 验证必填字段
    if (!logData.rule_id || !logData.change_type || !logData.change_content) {
      return res.status(400).json({
        code: 400,
        message: '缺少必填字段'
      });
    }

    const log = await ruleDao.createRuleChangeLog(logData);

    res.json({
      code: 200,
      message: '创建规则变更日志成功',
      data: log
    });

  } catch (error) {
    console.error('创建规则变更日志失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建规则变更日志失败',
      error: error.message
    });
  }
});

module.exports = router;
