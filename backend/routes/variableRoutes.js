const express = require('express');
const router = express.Router();

// 模拟变量数据存储
let variables = [
  {
    variable_id: 'var_001',
    variable_name: 'user_name',
    source_fields: ['name', 'username', 'display_name'],
    description: '用户姓名变量',
    data_type: 'string',
    example_value: '张三',
    occurrence_count: 150,
    related_types: ['user', 'profile'],
    category: '用户信息',
    is_system: true,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-15T00:00:00Z'
  },
  {
    variable_id: 'var_002',
    variable_name: 'order_id',
    source_fields: ['id', 'order_number', 'transaction_id'],
    description: '订单编号变量',
    data_type: 'string',
    example_value: 'ORD202401150001',
    occurrence_count: 89,
    related_types: ['order', 'transaction'],
    category: '订单信息',
    is_system: true,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-15T00:00:00Z'
  },
  {
    variable_id: 'var_003',
    variable_name: 'amount',
    source_fields: ['price', 'total', 'sum'],
    description: '金额变量',
    data_type: 'number',
    example_value: '299.99',
    occurrence_count: 67,
    related_types: ['payment', 'finance'],
    category: '财务信息',
    is_system: true,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-15T00:00:00Z'
  }
];

// 获取变量列表
router.get('/', async (req, res) => {
  try {
    const { category, related_types, search } = req.query;
    
    let filteredVariables = [...variables];
    
    // 按分类过滤
    if (category) {
      filteredVariables = filteredVariables.filter(v => v.category === category);
    }
    
    // 按搜索关键词过滤
    if (search) {
      const searchLower = search.toLowerCase();
      filteredVariables = filteredVariables.filter(v => 
        v.variable_name.toLowerCase().includes(searchLower) ||
        v.description?.toLowerCase().includes(searchLower)
      );
    }
    
    // 按相关类型过滤
    if (related_types) {
      const types = Array.isArray(related_types) ? related_types : [related_types];
      filteredVariables = filteredVariables.filter(v => 
        v.related_types.some(type => types.includes(type))
      );
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: filteredVariables
    });
  } catch (error) {
    res.status(500).json({ 
      code: 500,
      message: error.message,
      data: null
    });
  }
});

// 创建变量
router.post('/', async (req, res) => {
  try {
    const newVariable = {
      variable_id: `var_${Date.now()}`,
      ...req.body,
      occurrence_count: 0,
      created_time: new Date().toISOString(),
      updated_time: new Date().toISOString()
    };
    
    variables.push(newVariable);
    
    res.status(201).json({
      code: 200,
      message: '创建成功',
      data: newVariable
    });
  } catch (error) {
    res.status(400).json({ 
      code: 400,
      message: error.message,
      data: null
    });
  }
});

// 更新变量
router.put('/:id', async (req, res) => {
  try {
    const index = variables.findIndex(v => v.variable_id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ 
        code: 404,
        message: '变量不存在',
        data: null
      });
    }
    
    variables[index] = {
      ...variables[index],
      ...req.body,
      updated_time: new Date().toISOString()
    };
    
    res.json({
      code: 200,
      message: '更新成功',
      data: variables[index]
    });
  } catch (error) {
    res.status(400).json({ 
      code: 400,
      message: error.message,
      data: null
    });
  }
});

// 删除变量
router.delete('/:id', async (req, res) => {
  try {
    const index = variables.findIndex(v => v.variable_id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ 
        code: 404,
        message: '变量不存在',
        data: null
      });
    }
    
    variables.splice(index, 1);
    
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ 
      code: 400,
      message: error.message,
      data: null
    });
  }
});

// 获取变量详情
router.get('/:id', async (req, res) => {
  try {
    const variable = variables.find(v => v.variable_id === req.params.id);
    
    if (!variable) {
      return res.status(404).json({ 
        code: 404,
        message: '变量不存在',
        data: null
      });
    }
    
    res.json({
      code: 200,
      message: '查询成功',
      data: variable
    });
  } catch (error) {
    res.status(500).json({ 
      code: 500,
      message: error.message,
      data: null
    });
  }
});

// 智能字段分析
router.post('/analyze', async (req, res) => {
  try {
    const { messageData } = req.body;
    
    // 模拟智能分析结果
    const suggestions = [
      {
        field_name: 'user_name',
        suggested_variable: 'user_name',
        confidence: 0.95,
        reason: '检测到用户姓名相关字段'
      },
      {
        field_name: 'order_number',
        suggested_variable: 'order_id',
        confidence: 0.88,
        reason: '检测到订单编号相关字段'
      }
    ];
    
    res.json({
      code: 200,
      message: '分析完成',
      data: suggestions
    });
  } catch (error) {
    res.status(500).json({ 
      code: 500,
      message: error.message,
      data: null
    });
  }
});

// 增加变量使用次数
router.post('/:name/increment', async (req, res) => {
  try {
    const variable = variables.find(v => v.variable_name === req.params.name);
    
    if (variable) {
      variable.occurrence_count += 1;
      variable.updated_time = new Date().toISOString();
    }
    
    res.status(200).json({
      code: 200,
      message: '更新成功',
      data: null
    });
  } catch (error) {
    res.status(400).json({ 
      code: 400,
      message: error.message,
      data: null
    });
  }
});

// 批量创建变量
router.post('/batch', async (req, res) => {
  try {
    const { variables: newVariables } = req.body;
    const createdVariables = [];
    
    for (const variableData of newVariables) {
      try {
        const newVariable = {
          variable_id: `var_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          ...variableData,
          occurrence_count: 0,
          created_time: new Date().toISOString(),
          updated_time: new Date().toISOString()
        };
        
        variables.push(newVariable);
        createdVariables.push(newVariable);
      } catch (error) {
        console.error(`创建变量失败: ${variableData.variable_name}`, error.message);
      }
    }
    
    res.status(201).json({
      code: 200,
      message: '批量创建完成',
      data: createdVariables
    });
  } catch (error) {
    res.status(400).json({ 
      code: 400,
      message: error.message,
      data: null
    });
  }
});

// 合并变量
router.post('/merge', async (req, res) => {
  try {
    const { sourceIds, targetId } = req.body;
    
    // 模拟合并逻辑
    res.status(200).json({ 
      code: 200,
      message: '合并成功',
      data: null
    });
  } catch (error) {
    res.status(400).json({ 
      code: 400,
      message: error.message,
      data: null
    });
  }
});

// 获取变量统计信息
router.get('/stats', async (req, res) => {
  try {
    const stats = {
      total: variables.length,
      byCategory: {},
      byDataType: {},
      mostUsed: variables
        .sort((a, b) => b.occurrence_count - a.occurrence_count)
        .slice(0, 10)
    };
    
    // 统计分类
    variables.forEach(variable => {
      stats.byCategory[variable.category] = (stats.byCategory[variable.category] || 0) + 1;
      stats.byDataType[variable.data_type] = (stats.byDataType[variable.data_type] || 0) + 1;
    });
    
    res.json({
      code: 200,
      message: '查询成功',
      data: stats
    });
  } catch (error) {
    res.status(500).json({ 
      code: 500,
      message: error.message,
      data: null
    });
  }
});

module.exports = router;


