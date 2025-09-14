const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

// 数据库连接配置
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// 查询供应商余额列表
router.get('/query', async (req, res) => {
  try {
    const { page = 1, pageSize = 20, vendorId, status } = req.query;
    const offset = (page - 1) * pageSize;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (vendorId) {
      params.push(vendorId);
      whereClause += ` AND vendor_id = $${params.length}`;
    }

    if (status) {
      params.push(status);
      whereClause += ` AND status = $${params.length}`;
    }

    // 查询总数
    const countQuery = `SELECT COUNT(*) FROM vendor_balances ${whereClause}`;
    const countResult = await pool.query(countQuery, params);

    // 查询数据
    const dataQuery = `
      SELECT 
        vendor_id as "vendorId",
        vendor_name as "vendorName",
        current_balance as "currentBalance",
        monthly_budget as "monthlyBudget",
        balance_alert_threshold as "balanceAlertThreshold",
        balance_alert_enabled as "balanceAlertEnabled",
        monthly_usage_count as "monthlyUsageCount",
        monthly_usage_amount as "monthlyUsageAmount",
        last_balance_update as "lastBalanceUpdate",
        status,
        created_time as "createdAt",
        updated_time as "updatedAt"
      FROM vendor_balances 
      ${whereClause}
      ORDER BY created_time DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(parseInt(pageSize), offset);
    const dataResult = await pool.query(dataQuery, params);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: dataResult.rows.map(row => ({
          ...row,
          currentBalance: parseFloat(row.currentBalance),
          monthlyBudget: parseFloat(row.monthlyBudget),
          balanceAlertThreshold: parseFloat(row.balanceAlertThreshold),
          monthlyUsageCount: parseInt(row.monthlyUsageCount),
          monthlyUsageAmount: parseFloat(row.monthlyUsageAmount)
        })),
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('查询供应商余额失败:', error);
    res.status(500).json({
      code: 500,
      message: '查询供应商余额失败',
      error: error.message
    });
  }
});

// 获取供应商余额详情
router.get('/detail/:vendorId', async (req, res) => {
  try {
    const { vendorId } = req.params;

    const query = `
      SELECT 
        vendor_id as "vendorId",
        vendor_name as "vendorName",
        current_balance as "currentBalance",
        monthly_budget as "monthlyBudget",
        balance_alert_threshold as "balanceAlertThreshold",
        balance_alert_enabled as "balanceAlertEnabled",
        monthly_usage_count as "monthlyUsageCount",
        monthly_usage_amount as "monthlyUsageAmount",
        last_balance_update as "lastBalanceUpdate",
        status,
        created_time as "createdAt",
        updated_time as "updatedAt"
      FROM vendor_balances 
      WHERE vendor_id = $1
    `;

    const result = await pool.query(query, [vendorId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '供应商余额不存在'
      });
    }

    const vendorBalance = result.rows[0];
    res.json({
      code: 200,
      message: '查询成功',
      data: {
        ...vendorBalance,
        currentBalance: parseFloat(vendorBalance.currentBalance),
        monthlyBudget: parseFloat(vendorBalance.monthlyBudget),
        balanceAlertThreshold: parseFloat(vendorBalance.balanceAlertThreshold),
        monthlyUsageCount: parseInt(vendorBalance.monthlyUsageCount),
        monthlyUsageAmount: parseFloat(vendorBalance.monthlyUsageAmount)
      }
    });
  } catch (error) {
    console.error('查询供应商余额详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '查询供应商余额详情失败',
      error: error.message
    });
  }
});

// 更新供应商余额
router.put('/update/:vendorId', async (req, res) => {
  try {
    const { vendorId } = req.params;
    const {
      currentBalance,
      monthlyBudget,
      balanceAlertThreshold,
      balanceAlertEnabled,
      status
    } = req.body;

    const updateFields = [];
    const params = [];
    let paramIndex = 1;

    if (currentBalance !== undefined) {
      updateFields.push(`current_balance = $${paramIndex++}`);
      params.push(currentBalance);
    }

    if (monthlyBudget !== undefined) {
      updateFields.push(`monthly_budget = $${paramIndex++}`);
      params.push(monthlyBudget);
    }

    if (balanceAlertThreshold !== undefined) {
      updateFields.push(`balance_alert_threshold = $${paramIndex++}`);
      params.push(balanceAlertThreshold);
    }

    if (balanceAlertEnabled !== undefined) {
      updateFields.push(`balance_alert_enabled = $${paramIndex++}`);
      params.push(balanceAlertEnabled);
    }

    if (status !== undefined) {
      updateFields.push(`status = $${paramIndex++}`);
      params.push(status);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        code: 400,
        message: '没有提供要更新的字段'
      });
    }

    updateFields.push(`updated_time = CURRENT_TIMESTAMP`);
    params.push(vendorId);

    const query = `
      UPDATE vendor_balances 
      SET ${updateFields.join(', ')}
      WHERE vendor_id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '供应商余额不存在'
      });
    }

    res.json({
      code: 200,
      message: '更新成功',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('更新供应商余额失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新供应商余额失败',
      error: error.message
    });
  }
});

// 执行供应商余额操作（充值、扣费等）
router.post('/operation', async (req, res) => {
  try {
    const {
      vendorId,
      operationType,
      amount,
      description,
      operatorName
    } = req.body;

    // 验证操作类型
    const validOperations = ['deposit', 'withdraw', 'usage', 'refund', 'reset'];
    if (!validOperations.includes(operationType)) {
      return res.status(400).json({
        code: 400,
        message: '无效的操作类型'
      });
    }

    // 开始事务
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 获取当前供应商余额
      const balanceQuery = 'SELECT current_balance FROM vendor_balances WHERE vendor_id = $1';
      const balanceResult = await client.query(balanceQuery, [vendorId]);

      if (balanceResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({
          code: 404,
          message: '供应商余额不存在'
        });
      }

      const currentBalance = parseFloat(balanceResult.rows[0].current_balance);
      let newBalance = currentBalance;
      let operationAmount = parseFloat(amount);

      // 根据操作类型计算新余额
      switch (operationType) {
        case 'deposit':
        case 'refund':
          newBalance += operationAmount;
          break;
        case 'withdraw':
        case 'usage':
          if (currentBalance < operationAmount) {
            await client.query('ROLLBACK');
            return res.status(400).json({
              code: 400,
              message: '余额不足'
            });
          }
          newBalance -= operationAmount;
          operationAmount = -operationAmount; // 负数表示扣费
          break;
        case 'reset':
          newBalance = 0;
          operationAmount = -currentBalance; // 负数表示扣费
          break;
      }

      // 更新供应商余额
      const updateBalanceQuery = `
        UPDATE vendor_balances 
        SET current_balance = $1, last_balance_update = CURRENT_TIMESTAMP
        WHERE vendor_id = $2
      `;
      await client.query(updateBalanceQuery, [newBalance, vendorId]);

      // 记录操作到通道费用记录表
      const insertRecordQuery = `
        INSERT INTO channel_cost_records (
          channel_id, channel_name, operation_type, amount, 
          balance_before, balance_after, description, 
          vendor, vendor_balance_before, vendor_balance_after,
          operator_name
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
        )
      `;

      // 获取供应商下的第一个通道作为记录
      const channelQuery = 'SELECT channel_id, channel_name FROM channels WHERE vendor = $1 LIMIT 1';
      const channelResult = await client.query(channelQuery, [vendorId]);
      
      if (channelResult.rows.length > 0) {
        const channel = channelResult.rows[0];
        await client.query(insertRecordQuery, [
          channel.channel_id,
          channel.channel_name,
          operationType,
          Math.abs(operationAmount),
          currentBalance,
          newBalance,
          description || `${operationType}操作`,
          vendorId,
          currentBalance,
          newBalance,
          operatorName || '系统'
        ]);
      }

      await client.query('COMMIT');

      res.json({
        code: 200,
        message: '操作成功',
        data: {
          vendorId,
          operationType,
          amount: Math.abs(operationAmount),
          balanceBefore: currentBalance,
          balanceAfter: newBalance
        }
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('执行供应商余额操作失败:', error);
    res.status(500).json({
      code: 500,
      message: '执行供应商余额操作失败',
      error: error.message
    });
  }
});

// 重新计算供应商余额和消息数量
router.post('/recalculate', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('🔄 开始重新计算供应商余额和消息数量...');

    // 获取所有供应商
    const vendorsQuery = 'SELECT vendor_id, vendor_name FROM vendor_balances';
    const vendorsResult = await client.query(vendorsQuery);
    const vendors = vendorsResult.rows;

    for (const vendor of vendors) {
      console.log(`📊 处理供应商: ${vendor.vendor_name}`);

      // 获取该供应商的所有费用记录
      const recordsQuery = `
        SELECT 
          operation_type,
          amount,
          message_count,
          created_time
        FROM channel_cost_records 
        WHERE vendor = $1 
        ORDER BY created_time ASC
      `;
      const recordsResult = await client.query(recordsQuery, [vendor.vendor_id]);
      const records = recordsResult.rows;

      // 计算当前余额
      let currentBalance = 0;
      let monthlyUsageCount = 0;
      let monthlyUsageAmount = 0;

      // 获取当前月份的开始时间
      const now = new Date();
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      for (const record of records) {
        const amount = parseFloat(record.amount) || 0;
        const messageCount = parseInt(record.message_count) || 0;
        const createdAt = new Date(record.created_time);

        // 累计余额
        currentBalance += amount;

        // 如果是当前月份的使用记录，累计月度使用量
        if (createdAt >= currentMonthStart && record.operation_type === 'usage') {
          monthlyUsageCount += messageCount;
          monthlyUsageAmount += Math.abs(amount);
        }
      }

      // 更新供应商余额
      const updateQuery = `
        UPDATE vendor_balances 
        SET 
          current_balance = $1,
          monthly_usage_count = $2,
          monthly_usage_amount = $3,
          last_balance_update = NOW(),
          updated_time = NOW()
        WHERE vendor_id = $4
      `;
      await client.query(updateQuery, [
        currentBalance,
        monthlyUsageCount,
        monthlyUsageAmount,
        vendor.vendor_id
      ]);

      console.log(`✅ ${vendor.vendor_name}: 余额=${currentBalance}, 消息数=${monthlyUsageCount}, 使用量=${monthlyUsageAmount}`);
    }

    await client.query('COMMIT');

    console.log('🎉 供应商余额和消息数量重新计算完成');

    res.json({
      code: 200,
      message: '供应商余额和消息数量重新计算成功',
      data: {
        processedVendors: vendors.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ 重新计算供应商余额失败:', error);
    res.status(500).json({
      code: 500,
      message: '重新计算供应商余额失败',
      error: error.message
    });
  } finally {
    client.release();
  }
});

module.exports = router;

