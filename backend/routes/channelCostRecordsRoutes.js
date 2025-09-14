const express = require('express');
const { Pool } = require('pg');
const router = express.Router();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// GET /api/channel-cost-records/query - 查询费用记录
router.get('/query', async (req, res) => {
  try {
    const {
      channelId,
      vendor,
      operationType,
      startDate,
      endDate,
      messageId,
      channelName,
      minAmount,
      maxAmount,
      pageNum = 1,
      pageSize = 20,
      sortBy = 'created_time',
      sortOrder = 'DESC'
    } = req.query;

    // 构建查询条件
    const whereConditions = [];
    const queryParams = [];
    let paramIndex = 1;

    if (channelId) {
      whereConditions.push(`channel_id = $${paramIndex}`);
      queryParams.push(channelId);
      paramIndex++;
    }

    if (vendor) {
      whereConditions.push(`vendor = $${paramIndex}`);
      queryParams.push(vendor);
      paramIndex++;
    }

    if (operationType) {
      whereConditions.push(`operation_type = $${paramIndex}`);
      queryParams.push(operationType);
      paramIndex++;
    }

    if (startDate) {
      whereConditions.push(`created_time >= $${paramIndex}`);
      queryParams.push(startDate);
      paramIndex++;
    }

    if (endDate) {
      whereConditions.push(`created_time <= $${paramIndex}`);
      queryParams.push(endDate);
      paramIndex++;
    }

    if (messageId) {
      whereConditions.push(`message_id ILIKE $${paramIndex}`);
      queryParams.push(`%${messageId}%`);
      paramIndex++;
    }

    if (channelName) {
      whereConditions.push(`channel_name ILIKE $${paramIndex}`);
      queryParams.push(`%${channelName}%`);
      paramIndex++;
    }

    if (minAmount !== undefined && minAmount !== '') {
      whereConditions.push(`amount >= $${paramIndex}`);
      queryParams.push(parseFloat(minAmount));
      paramIndex++;
    }

    if (maxAmount !== undefined && maxAmount !== '') {
      whereConditions.push(`amount <= $${paramIndex}`);
      queryParams.push(parseFloat(maxAmount));
      paramIndex++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // 查询总数
    const countQuery = `
      SELECT COUNT(*) as total
      FROM channel_cost_records
      ${whereClause}
    `;
    const countResult = await pool.query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].total);

    // 查询数据
    const dataQuery = `
      SELECT 
        record_id as id,
        channel_id as "channelId",
        channel_name as "channelName",
        operation_type as "operationType",
        amount,
        balance_before as "balanceBefore",
        balance_after as "balanceAfter",
        description,
        message_id as "messageId",
        message_type as "messageType",
        message_count as "messageCount",
        cost_per_message as "costPerMessage",
        operator_id as "operatorId",
        operator_name as "operatorName",
        vendor,
        vendor_balance_before as "vendorBalanceBefore",
        vendor_balance_after as "vendorBalanceAfter",
        created_time as "createdAt",
        updated_time as "updatedAt"
      FROM channel_cost_records
      ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const offset = (pageNum - 1) * pageSize;
    const dataResult = await pool.query(dataQuery, [...queryParams, pageSize, offset]);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        list: dataResult.rows,
        pagination: {
          pageNum: parseInt(pageNum),
          pageSize: parseInt(pageSize),
          total: total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });
  } catch (error) {
    console.error('查询费用记录失败:', error);
    res.status(500).json({
      code: 500,
      message: '查询费用记录失败',
      data: null
    });
  }
});

// POST /api/channel-cost-records/create - 创建费用记录
router.post('/create', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      channelId,
      channelName,
      operationType,
      amount,
      description,
      messageId,
      messageType,
      messageCount,
      costPerMessage,
      operatorId,
      operatorName
    } = req.body;

    // 验证必填字段
    if (!channelId || !channelName || !operationType || amount === undefined) {
      return res.status(400).json({
        code: 400,
        message: '缺少必填字段',
        data: null
      });
    }

    // 获取当前通道余额
    const channelQuery = 'SELECT current_balance, vendor FROM channels WHERE channel_id = $1';
    const channelResult = await client.query(channelQuery, [channelId]);
    
    if (channelResult.rows.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在',
        data: null
      });
    }

    const balanceBefore = parseFloat(channelResult.rows[0].current_balance) || 0;
    const balanceAfter = balanceBefore + parseFloat(amount);
    const vendor = channelResult.rows[0].vendor;

    // 获取当前供应商余额
    let vendorBalanceBefore = 0;
    let vendorBalanceAfter = 0;
    
    if (vendor) {
      const vendorQuery = 'SELECT current_balance FROM vendor_balances WHERE vendor_id = $1';
      const vendorResult = await client.query(vendorQuery, [vendor]);
      
      if (vendorResult.rows.length > 0) {
        vendorBalanceBefore = parseFloat(vendorResult.rows[0].current_balance) || 0;
        vendorBalanceAfter = vendorBalanceBefore + parseFloat(amount);
        
        // 更新供应商余额
        const updateVendorQuery = `
          UPDATE vendor_balances 
          SET current_balance = $1, last_balance_update = NOW()
          WHERE vendor_id = $2
        `;
        await client.query(updateVendorQuery, [vendorBalanceAfter, vendor]);
      }
    }

    // 插入费用记录
    const insertQuery = `
      INSERT INTO channel_cost_records (
        channel_id, channel_name, operation_type, amount, balance_before, balance_after,
        description, message_id, message_type, message_count, cost_per_message,
        operator_id, operator_name, vendor, vendor_balance_before, vendor_balance_after
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *
    `;

    const insertResult = await client.query(insertQuery, [
      channelId, channelName, operationType, amount, balanceBefore, balanceAfter,
      description, messageId, messageType, messageCount, costPerMessage,
      operatorId, operatorName, vendor, vendorBalanceBefore, vendorBalanceAfter
    ]);

    // 更新通道余额
    const updateChannelQuery = `
      UPDATE channels 
      SET current_balance = $1, last_balance_update = NOW()
      WHERE channel_id = $2
    `;
    await client.query(updateChannelQuery, [balanceAfter, channelId]);

    await client.query('COMMIT');

    res.json({
      code: 200,
      message: '费用记录创建成功',
      data: insertResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('创建费用记录失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建费用记录失败',
      data: null
    });
  } finally {
    client.release();
  }
});

// GET /api/channel-cost-records/statistics - 获取费用统计
router.get('/statistics', async (req, res) => {
  try {
    const { channelId, startDate, endDate } = req.query;

    let whereClause = '';
    const queryParams = [];
    let paramIndex = 1;

    if (channelId) {
      whereClause = `WHERE channel_id = $${paramIndex}`;
      queryParams.push(channelId);
      paramIndex++;
    }

    if (startDate) {
      whereClause += whereClause ? ' AND' : 'WHERE';
      whereClause += ` created_time >= $${paramIndex}`;
      queryParams.push(startDate);
      paramIndex++;
    }

    if (endDate) {
      whereClause += whereClause ? ' AND' : 'WHERE';
      whereClause += ` created_time <= $${paramIndex}`;
      queryParams.push(endDate);
      paramIndex++;
    }

    const statisticsQuery = `
      SELECT 
        COUNT(*) as total_operations,
        COUNT(CASE WHEN operation_type = 'deposit' THEN 1 END) as deposit_count,
        COUNT(CASE WHEN operation_type = 'usage' THEN 1 END) as usage_count,
        COUNT(CASE WHEN operation_type = 'withdraw' THEN 1 END) as withdraw_count,
        COUNT(CASE WHEN operation_type = 'refund' THEN 1 END) as refund_count,
        SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END) as total_expense,
        SUM(amount) as net_amount,
        SUM(CASE WHEN operation_type = 'usage' THEN message_count ELSE 0 END) as total_messages,
        MAX(created_time) as last_operation_time
      FROM channel_cost_records
      ${whereClause}
    `;

    const result = await pool.query(statisticsQuery, queryParams);
    const statistics = result.rows[0];

    res.json({
      code: 200,
      message: '获取统计成功',
      data: {
        totalOperations: parseInt(statistics.total_operations) || 0,
        depositCount: parseInt(statistics.deposit_count) || 0,
        usageCount: parseInt(statistics.usage_count) || 0,
        withdrawCount: parseInt(statistics.withdraw_count) || 0,
        refundCount: parseInt(statistics.refund_count) || 0,
        totalIncome: parseFloat(statistics.total_income) || 0,
        totalExpense: parseFloat(statistics.total_expense) || 0,
        netAmount: parseFloat(statistics.net_amount) || 0,
        totalMessages: parseInt(statistics.total_messages) || 0,
        lastOperationTime: statistics.last_operation_time
      }
    });
  } catch (error) {
    console.error('获取费用统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取费用统计失败',
      data: null
    });
  }
});

// GET /api/channel-cost-records/monthly-statistics - 获取月度统计
router.get('/monthly-statistics', async (req, res) => {
  try {
    const { channelId, year, month } = req.query;

    let whereClause = '';
    const queryParams = [];
    let paramIndex = 1;

    if (channelId) {
      whereClause = `WHERE channel_id = $${paramIndex}`;
      queryParams.push(channelId);
      paramIndex++;
    }

    if (year) {
      whereClause += whereClause ? ' AND' : 'WHERE';
      whereClause += ` EXTRACT(YEAR FROM created_time) = $${paramIndex}`;
      queryParams.push(year);
      paramIndex++;
    }

    if (month) {
      whereClause += whereClause ? ' AND' : 'WHERE';
      whereClause += ` EXTRACT(MONTH FROM created_time) = $${paramIndex}`;
      queryParams.push(month);
      paramIndex++;
    }

    const monthlyQuery = `
      SELECT 
        channel_id as "channelId",
        channel_name as "channelName",
        DATE_TRUNC('month', created_time) as month,
        COUNT(*) as total_operations,
        COUNT(CASE WHEN operation_type = 'usage' THEN 1 END) as message_count,
        SUM(CASE WHEN operation_type = 'usage' THEN ABS(amount) ELSE 0 END) as usage_cost,
        SUM(CASE WHEN operation_type = 'deposit' THEN amount ELSE 0 END) as total_deposit,
        SUM(amount) as net_amount
      FROM channel_cost_records
      ${whereClause}
      GROUP BY channel_id, channel_name, DATE_TRUNC('month', created_time)
      ORDER BY channel_id, month DESC
    `;

    const result = await pool.query(monthlyQuery, queryParams);

    res.json({
      code: 200,
      message: '获取月度统计成功',
      data: result.rows.map(row => ({
        channelId: row.channelId,
        channelName: row.channelName,
        month: row.month,
        totalOperations: parseInt(row.total_operations) || 0,
        messageCount: parseInt(row.message_count) || 0,
        usageCost: parseFloat(row.usage_cost) || 0,
        totalDeposit: parseFloat(row.total_deposit) || 0,
        netAmount: parseFloat(row.net_amount) || 0
      }))
    });
  } catch (error) {
    console.error('获取月度统计失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取月度统计失败',
      data: null
    });
  }
});

// POST /api/channel-cost-records/recalculate-balances - 重新计算所有余额
router.post('/recalculate-balances', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('🔄 开始重新计算所有余额...');

    // 1. 重新计算所有通道余额
    const recalculateChannelsQuery = `
      UPDATE channels 
      SET current_balance = (
        SELECT COALESCE(SUM(amount), 0)
        FROM channel_cost_records 
        WHERE channel_id = channels.channel_id
      ),
      last_balance_update = NOW()
    `;
    await client.query(recalculateChannelsQuery);
    console.log('✅ 通道余额重新计算完成');

    // 2. 重新计算所有供应商余额
    const recalculateVendorsQuery = `
      UPDATE vendor_balances 
      SET current_balance = (
        SELECT COALESCE(SUM(amount), 0)
        FROM channel_cost_records 
        WHERE vendor = vendor_balances.vendor_id
      ),
      last_balance_update = NOW()
    `;
    await client.query(recalculateVendorsQuery);
    console.log('✅ 供应商余额重新计算完成');

    // 3. 更新所有费用记录的余额字段
    const updateRecordsQuery = `
      UPDATE channel_cost_records 
      SET 
        balance_before = (
          SELECT COALESCE(SUM(amount), 0) - amount
          FROM channel_cost_records ccr2
          WHERE ccr2.channel_id = channel_cost_records.channel_id
          AND ccr2.created_time < channel_cost_records.created_time
        ),
        balance_after = (
          SELECT COALESCE(SUM(amount), 0)
          FROM channel_cost_records ccr3
          WHERE ccr3.channel_id = channel_cost_records.channel_id
          AND ccr3.created_time <= channel_cost_records.created_time
        ),
        vendor_balance_before = (
          SELECT COALESCE(SUM(amount), 0) - amount
          FROM channel_cost_records ccr4
          WHERE ccr4.vendor = channel_cost_records.vendor
          AND ccr4.created_time < channel_cost_records.created_time
        ),
        vendor_balance_after = (
          SELECT COALESCE(SUM(amount), 0)
          FROM channel_cost_records ccr5
          WHERE ccr5.vendor = channel_cost_records.vendor
          AND ccr5.created_time <= channel_cost_records.created_time
        )
    `;
    await client.query(updateRecordsQuery);
    console.log('✅ 费用记录余额字段更新完成');

    await client.query('COMMIT');

    res.json({
      code: 200,
      message: '余额重新计算完成',
      data: {
        message: '所有通道和供应商余额已重新计算并更新'
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ 重新计算余额失败:', error);
    res.status(500).json({
      code: 500,
      message: '重新计算余额失败',
      data: null
    });
  } finally {
    client.release();
  }
});

module.exports = router;

