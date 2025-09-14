const express = require('express');
const { Pool } = require('pg');
const router = express.Router();

// 数据库连接配置
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// 获取通道列表
router.get('/query', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      pageNum = 1,
      pageSize = 10,
      nameContains,
      type,
      status,
      vendor,
      hasCostTag
    } = req.query;

    let whereConditions = ['1=1'];
    let queryParams = [];
    let paramIndex = 1;

    if (nameContains) {
      whereConditions.push(`channel_name ILIKE $${paramIndex}`);
      queryParams.push(`%${nameContains}%`);
      paramIndex++;
    }

    if (type) {
      whereConditions.push(`channel_type = $${paramIndex}`);
      queryParams.push(type);
      paramIndex++;
    }

    if (status) {
      whereConditions.push(`channel_status = $${paramIndex}`);
      queryParams.push(status);
      paramIndex++;
    }

    if (vendor) {
      whereConditions.push(`vendor = $${paramIndex}`);
      queryParams.push(vendor);
      paramIndex++;
    }

    if (hasCostTag !== undefined) {
      whereConditions.push(`has_cost_tag = $${paramIndex}`);
      queryParams.push(hasCostTag === 'true');
      paramIndex++;
    }

    const offset = (pageNum - 1) * pageSize;

    // 查询总数
    const countQuery = `
      SELECT COUNT(*) as total
      FROM channels
      WHERE ${whereConditions.join(' AND ')}
    `;
    const countResult = await client.query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].total);

    // 查询数据
    const dataQuery = `
      SELECT 
        channel_id as id,
        channel_name as name,
        channel_type as type,
        channel_status as status,
        vendor,
        has_cost_tag as "hasCostTag",
        connection_config as config,
        created_time as "createdAt",
        updated_time as "updatedAt"
      FROM channels
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY created_time DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    
    const dataResult = await client.query(dataQuery, [...queryParams, pageSize, offset]);

    res.json({
      code: 200,
      message: '获取通道列表成功',
      data: {
        list: dataResult.rows.map(row => ({
          ...row,
          config: row.config ? JSON.parse(row.config) : {}
        })),
        pagination: {
          pageNum: parseInt(pageNum),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });
  } catch (error) {
    console.error('获取通道列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取通道列表失败',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// 创建通道
router.post('/create', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      name,
      type,
      vendor,
      status = 'normal',
      hasCostTag = false, // 添加hasCostTag字段
      config = {}
    } = req.body;

    if (!name || !type || !vendor) {
      return res.status(400).json({
        code: 400,
        message: '通道名称、类型和供应商为必填项'
      });
    }

    const query = `
      INSERT INTO channels (
        channel_id, channel_name, channel_type, vendor, channel_status, has_cost_tag, connection_config, created_time, updated_time
      ) VALUES (
        uuid_generate_v4(), $1, $2, $3, $4, $5, $6, NOW(), NOW()
      ) RETURNING *
    `;

    const values = [
      name,
      type,
      vendor,
      status,
      hasCostTag, // 添加hasCostTag值
      JSON.stringify(config)
    ];

    const result = await client.query(query, values);
    const newChannel = result.rows[0];

    res.json({
      code: 200,
      message: '创建通道成功',
      data: {
        id: newChannel.channel_id,
        name: newChannel.channel_name,
        type: newChannel.channel_type,
        status: newChannel.channel_status,
        vendor: newChannel.vendor,
        hasCostTag: newChannel.has_cost_tag, // 返回hasCostTag字段
        config: JSON.parse(newChannel.connection_config || '{}'),
        createdAt: newChannel.created_time,
        updatedAt: newChannel.updated_time
      }
    });
  } catch (error) {
    console.error('创建通道失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建通道失败',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// 更新通道
router.put('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    console.log('收到更新请求体:', req.body);
    const {
      name,
      type,
      vendor,
      status,
      hasCostTag,
      config
    } = req.body;

    // 检查通道是否存在
    const checkQuery = 'SELECT channel_id FROM channels WHERE channel_id = $1';
    const checkResult = await client.query(checkQuery, [id]);
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在'
      });
    }

    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updateFields.push(`channel_name = $${paramIndex}`);
      values.push(name);
      paramIndex++;
    }

    if (type !== undefined) {
      updateFields.push(`channel_type = $${paramIndex}`);
      values.push(type);
      paramIndex++;
    }

    if (vendor !== undefined) {
      updateFields.push(`vendor = $${paramIndex}`);
      values.push(vendor);
      paramIndex++;
    }

    if (status !== undefined) {
      updateFields.push(`channel_status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }

    if (hasCostTag !== undefined) {
      updateFields.push(`has_cost_tag = $${paramIndex}`);
      values.push(hasCostTag);
      paramIndex++;
    }

    if (config !== undefined) {
      updateFields.push(`connection_config = $${paramIndex}`);
      values.push(JSON.stringify(config));
      paramIndex++;
    }

    updateFields.push(`updated_time = NOW()`);

    const query = `
      UPDATE channels 
      SET ${updateFields.join(', ')}
      WHERE channel_id = $${paramIndex}
      RETURNING *
    `;

    console.log('更新查询:', query);
    console.log('更新参数:', values);
    console.log('通道ID:', id);
    values.push(id);
    const result = await client.query(query, values);
    console.log('更新结果:', result.rows[0]);
    const updatedChannel = result.rows[0];

    res.json({
      code: 200,
      message: '更新通道成功',
      data: {
        id: updatedChannel.channel_id,
        name: updatedChannel.channel_name,
        type: updatedChannel.channel_type,
        status: updatedChannel.channel_status,
        vendor: updatedChannel.vendor,
        hasCostTag: updatedChannel.has_cost_tag,
        config: JSON.parse(updatedChannel.connection_config || '{}'),
        createdAt: updatedChannel.created_time,
        updatedAt: updatedChannel.updated_time
      }
    });
  } catch (error) {
    console.error('更新通道失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新通道失败',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// 删除通道
router.delete('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;

    // 检查通道是否存在
    const checkQuery = 'SELECT channel_id FROM channels WHERE channel_id = $1';
    const checkResult = await client.query(checkQuery, [id]);
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在'
      });
    }

    const query = 'DELETE FROM channels WHERE channel_id = $1';
    await client.query(query, [id]);

    res.json({
      code: 200,
      message: '删除通道成功',
      data: null
    });
  } catch (error) {
    console.error('删除通道失败:', error);
    res.status(500).json({
      code: 500,
      message: '删除通道失败',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// 获取通道详情
router.get('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        channel_id as id,
        channel_name as name,
        channel_type as type,
        channel_status as status,
        vendor,
        has_cost_tag as "hasCostTag",
        connection_config as config,
        created_time as "createdAt",
        updated_time as "updatedAt"
      FROM channels
      WHERE channel_id = $1
    `;

    const result = await client.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '通道不存在'
      });
    }

    const channel = result.rows[0];

    res.json({
      code: 200,
      message: '获取通道详情成功',
      data: {
        id: channel.id,
        name: channel.name,
        type: channel.type,
        status: channel.status,
        vendor: channel.vendor,
        hasCostTag: channel.hasCostTag,
        config: JSON.parse(channel.config || '{}'),
        createdAt: channel.createdAt,
        updatedAt: channel.updatedAt
      }
    });
  } catch (error) {
    console.error('获取通道详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取通道详情失败',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// 测试通道连接
router.post('/:id/test/connection', async (req, res) => {
  try {
    const { id } = req.params;
    
    // 模拟连接测试
    res.json({
      code: 200,
      message: '连接测试成功',
      data: {
        success: true,
        responseTime: Math.random() * 100 + 50,
        message: '通道连接正常'
      }
    });
  } catch (error) {
    console.error('连接测试失败:', error);
    res.status(500).json({
      code: 500,
      message: '连接测试失败',
      error: error.message
    });
  }
});

module.exports = router;
