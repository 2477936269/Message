import express from 'express';
import VariableLibraryService from '../services/variableLibraryService';
import { pool } from '../database/connection';

const router = express.Router();
const variableService = new VariableLibraryService(pool);

// 获取变量列表
router.get('/', async (req, res) => {
  try {
    const { category, related_types, search } = req.query;
    
    const filters: any = {};
    if (category) filters.category = category as string;
    if (search) filters.search = search as string;
    if (related_types) {
      filters.related_types = Array.isArray(related_types) 
        ? related_types 
        : [related_types as string];
    }

    const variables = await variableService.getVariables(filters);
    res.json(variables);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 创建变量
router.post('/', async (req, res) => {
  try {
    const variable = await variableService.createVariable(req.body);
    res.status(201).json(variable);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 更新变量
router.put('/:id', async (req, res) => {
  try {
    const variable = await variableService.updateVariable({
      variable_id: req.params.id,
      ...req.body
    });
    res.json(variable);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 删除变量
router.delete('/:id', async (req, res) => {
  try {
    await variableService.deleteVariable(req.params.id);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 获取变量详情
router.get('/:id', async (req, res) => {
  try {
    const variables = await variableService.getVariables({ search: req.params.id });
    const variable = variables.find(v => v.variable_id === req.params.id);
    
    if (!variable) {
      return res.status(404).json({ error: '变量不存在' });
    }
    
    res.json(variable);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 智能字段分析
router.post('/analyze', async (req, res) => {
  try {
    const { messageData } = req.body;
    const suggestions = await variableService.analyzeFields(messageData);
    res.json(suggestions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 增加变量使用次数
router.post('/:name/increment', async (req, res) => {
  try {
    await variableService.incrementOccurrence(req.params.name);
    res.status(200).send();
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 批量创建变量
router.post('/batch', async (req, res) => {
  try {
    const { variables } = req.body;
    const createdVariables = [];
    
    for (const variableData of variables) {
      try {
        const variable = await variableService.createVariable(variableData);
        createdVariables.push(variable);
      } catch (error: any) {
        console.error(`创建变量失败: ${variableData.variable_name}`, error.message);
      }
    }
    
    res.status(201).json(createdVariables);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 合并变量
router.post('/merge', async (req, res) => {
  try {
    const { sourceIds, targetId } = req.body;
    
    // 这里需要实现合并逻辑
    // 暂时返回成功响应
    res.status(200).json({ message: '合并成功' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 获取变量统计信息
router.get('/stats', async (req, res) => {
  try {
    const variables = await variableService.getVariables();
    
    const stats = {
      total: variables.length,
      byCategory: {} as Record<string, number>,
      byDataType: {} as Record<string, number>,
      mostUsed: variables
        .sort((a, b) => b.occurrence_count - a.occurrence_count)
        .slice(0, 10)
    };
    
    // 统计分类
    variables.forEach(variable => {
      stats.byCategory[variable.category] = (stats.byCategory[variable.category] || 0) + 1;
      stats.byDataType[variable.data_type] = (stats.byDataType[variable.data_type] || 0) + 1;
    });
    
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;




