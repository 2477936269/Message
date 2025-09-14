// 消息分发系统数据库连接配置
const { Pool } = require('pg');

// 数据库连接配置
const dbConfig = {
  // 从环境变量或直接配置
  connectionString: process.env.DATABASE_URL || "postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public",
  
  // 连接池配置 - 优化连接参数
  max: 10, // 减少最大连接数，避免过多连接
  min: 2, // 保持最小连接数
  idleTimeoutMillis: 30000, // 空闲连接超时时间
  connectionTimeoutMillis: 5000, // 增加连接超时时间
  acquireTimeoutMillis: 10000, // 获取连接超时时间
  
  // SSL配置 (如果服务器不支持SSL则禁用)
  ssl: false, // 可以尝试设置为 false 或 { rejectUnauthorized: false }
  
  // 重试配置
  retryDelay: 1000, // 重试延迟
  maxRetries: 3 // 最大重试次数
};

// 创建连接池
const pool = new Pool(dbConfig);

// 连接池事件监听
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  // 不要立即退出进程，让应用继续运行
  // process.exit(-1);
});

pool.on('acquire', () => {
  console.log('🔗 Client acquired from pool');
});

pool.on('release', () => {
  console.log('🔓 Client released back to pool');
});

// 数据库操作封装类
class Database {
  
  /**
   * 执行查询 - 增加重试机制
   * @param {string} text SQL查询语句
   * @param {Array} params 查询参数
   * @returns {Promise} 查询结果
   */
  static async query(text, params) {
    const start = Date.now();
    let lastError;
    
    // 重试机制
    for (let attempt = 1; attempt <= dbConfig.maxRetries; attempt++) {
      let client;
      
      try {
        client = await pool.connect();
        const res = await client.query(text, params);
        const duration = Date.now() - start;
        
        console.log(`✅ Executed query (attempt ${attempt})`, { 
          text: text.substring(0, 100) + '...', 
          duration, 
          rows: res.rowCount 
        });
        
        return res;
        
      } catch (error) {
        lastError = error;
        console.error(`❌ Database query error (attempt ${attempt}):`, error.message);
        
        // 如果是连接相关错误，等待后重试
        if (error.code === 'ECONNRESET' || 
            error.code === 'ENOTFOUND' || 
            error.message.includes('Connection terminated') ||
            error.message.includes('timeout')) {
          
          if (attempt < dbConfig.maxRetries) {
            console.log(`🔄 Retrying query in ${dbConfig.retryDelay}ms...`);
            await new Promise(resolve => setTimeout(resolve, dbConfig.retryDelay));
            continue;
          }
        }
        
        // 其他错误或重试次数用完，直接抛出
        throw error;
        
      } finally {
        if (client) {
          client.release();
        }
      }
    }
    
    // 所有重试都失败了
    throw lastError;
  }

  /**
   * 执行事务
   * @param {Function} callback 事务回调函数
   * @returns {Promise} 事务结果
   */
  static async transaction(callback) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('❌ Transaction error:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * 批量插入
   * @param {string} table 表名
   * @param {Array} columns 列名数组
   * @param {Array} rows 数据行数组
   * @returns {Promise} 插入结果
   */
  static async batchInsert(table, columns, rows) {
    if (!rows || rows.length === 0) {
      return { rowCount: 0 };
    }

    const values = [];
    const placeholders = [];
    
    rows.forEach((row, rowIndex) => {
      const rowPlaceholders = [];
      columns.forEach((col, colIndex) => {
        const paramIndex = rowIndex * columns.length + colIndex + 1;
        rowPlaceholders.push(`$${paramIndex}`);
        values.push(row[col]);
      });
      placeholders.push(`(${rowPlaceholders.join(', ')})`);
    });

    const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${placeholders.join(', ')}`;
    
    return await this.query(sql, values);
  }

  /**
   * 分页查询
   * @param {string} baseQuery 基础查询SQL
   * @param {Array} baseParams 基础查询参数
   * @param {number} pageNum 页码(从1开始)
   * @param {number} pageSize 每页大小
   * @param {string} orderBy 排序字段
   * @returns {Promise} 分页结果
   */
  static async paginate(baseQuery, baseParams = [], pageNum = 1, pageSize = 20, orderBy = 'created_time DESC') {
    // 获取总数
    const countQuery = `SELECT COUNT(*) as total FROM (${baseQuery}) as count_query`;
    const countResult = await this.query(countQuery, baseParams);
    const total = parseInt(countResult.rows[0].total);

    // 分页查询
    const offset = (pageNum - 1) * pageSize;
    const dataQuery = `${baseQuery} ORDER BY ${orderBy} LIMIT $${baseParams.length + 1} OFFSET $${baseParams.length + 2}`;
    const dataResult = await this.query(dataQuery, [...baseParams, pageSize, offset]);

    return {
      data: dataResult.rows,
      pagination: {
        pageNum,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  /**
   * 检查连接状态
   * @returns {Promise<boolean>} 连接是否正常
   */
  static async checkConnection() {
    try {
      const result = await this.query('SELECT NOW()');
      return result.rows.length > 0;
    } catch (error) {
      console.error('❌ Database connection check failed:', error);
      return false;
    }
  }

  /**
   * 关闭连接池
   */
  static async close() {
    await pool.end();
    console.log('🔒 Database connection pool closed');
  }
}

// 消息相关数据库操作
class MessageDao {
  
  /**
   * 创建消息
   * @param {Object} messageData 消息数据
   * @returns {Promise} 创建结果
   */
  static async createMessage(messageData) {
    const {
      sender_id,
      sender_name,
      message_content,
      message_type,
      urgency_level,
      receiver_id,
      receiver_type,
      receiver_contacts,
      ext_info,
      template_id,
      template_variables,
      callback_config
    } = messageData;

    const sql = `
      INSERT INTO messages (
        sender_id, sender_name, message_content, message_type, urgency_level,
        receiver_id, receiver_type, receiver_contacts, ext_info, template_id,
        template_variables, callback_config
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING message_id, created_time
    `;

    const params = [
      sender_id, sender_name, message_content, message_type, urgency_level,
      receiver_id, receiver_type, JSON.stringify(receiver_contacts),
      ext_info ? JSON.stringify(ext_info) : null,
      template_id,
      template_variables ? JSON.stringify(template_variables) : null,
      callback_config ? JSON.stringify(callback_config) : null
    ];

    return await Database.query(sql, params);
  }

  /**
   * 更新消息状态
   * @param {string} messageId 消息ID
   * @param {string} status 新状态
   * @param {Object} channelStatus 通道状态
   * @returns {Promise} 更新结果
   */
  static async updateMessageStatus(messageId, status, channelStatus = null) {
    let sql = 'UPDATE messages SET message_status = $1, updated_time = CURRENT_TIMESTAMP';
    let params = [status];
    
    if (channelStatus) {
      sql += ', channel_send_status = $2';
      params.push(JSON.stringify(channelStatus));
    }
    
    sql += ' WHERE message_id = $' + (params.length + 1) + ' RETURNING *';
    params.push(messageId);

    return await Database.query(sql, params);
  }

  /**
   * 查询消息列表
   * @param {Object} filters 过滤条件
   * @param {number} pageNum 页码
   * @param {number} pageSize 每页大小
   * @returns {Promise} 查询结果
   */
  static async getMessages(filters = {}, pageNum = 1, pageSize = 20) {
    let whereClause = '1=1';
    let params = [];
    let paramIndex = 1;

    // 构建过滤条件
    if (filters.sender_id) {
      whereClause += ` AND sender_id = $${paramIndex++}`;
      params.push(filters.sender_id);
    }

    if (filters.message_type) {
      whereClause += ` AND message_type = $${paramIndex++}`;
      params.push(filters.message_type);
    }

    if (filters.urgency_level) {
      whereClause += ` AND urgency_level = $${paramIndex++}`;
      params.push(filters.urgency_level);
    }

    if (filters.message_status) {
      whereClause += ` AND message_status = $${paramIndex++}`;
      params.push(filters.message_status);
    }

    if (filters.start_time) {
      whereClause += ` AND created_time >= $${paramIndex++}`;
      params.push(filters.start_time);
    }

    if (filters.end_time) {
      whereClause += ` AND created_time <= $${paramIndex++}`;
      params.push(filters.end_time);
    }

    const baseQuery = `SELECT * FROM messages WHERE ${whereClause}`;
    
    return await Database.paginate(baseQuery, params, pageNum, pageSize);
  }
}

// 规则相关数据库操作
class RuleDao {
  
  /**
   * 获取匹配的规则
   * @param {string} messageType 消息类型
   * @param {string} urgencyLevel 紧急程度
   * @param {string} senderId 发送方ID
   * @returns {Promise} 匹配的规则
   */
  static async getMatchingRules(messageType, urgencyLevel, senderId) {
    const sql = `
      SELECT * FROM distribution_rules 
      WHERE rule_status = 'enabled'
      AND (
        match_conditions->>'messageTypes' IS NULL 
        OR match_conditions->'messageTypes' @> $1
      )
      AND (
        match_conditions->>'urgencyLevels' IS NULL 
        OR match_conditions->'urgencyLevels' @> $2
      )
      AND (
        match_conditions->>'senderPatterns' IS NULL 
        OR EXISTS (
          SELECT 1 FROM jsonb_array_elements_text(match_conditions->'senderPatterns') as pattern
          WHERE $3 LIKE pattern
        )
      )
      ORDER BY priority_level ASC, created_time ASC
    `;

    const params = [
      JSON.stringify([messageType]),
      JSON.stringify([urgencyLevel]),
      senderId
    ];

    return await Database.query(sql, params);
  }

  /**
   * 更新规则命中统计
   * @param {string} ruleId 规则ID
   * @param {number} executionTime 执行时间(毫秒)
   * @returns {Promise} 更新结果
   */
  static async updateRuleStats(ruleId, executionTime) {
    const sql = `
      UPDATE distribution_rules 
      SET hit_count = hit_count + 1,
          avg_execution_time = (avg_execution_time * hit_count + $2) / (hit_count + 1),
          updated_time = CURRENT_TIMESTAMP
      WHERE rule_id = $1
    `;

    return await Database.query(sql, [ruleId, executionTime]);
  }
}

// 发送记录相关数据库操作
class SendLogDao {
  
  /**
   * 创建发送记录
   * @param {Object} logData 发送记录数据
   * @returns {Promise} 创建结果
   */
  static async createSendLog(logData) {
    const {
      message_id,
      channel_id,
      channel_type,
      send_content,
      max_retry_count,
      timeout_ms
    } = logData;

    const sql = `
      INSERT INTO message_send_logs (
        message_id, channel_id, channel_type, send_content, 
        max_retry_count, timeout_ms, send_status
      ) VALUES ($1, $2, $3, $4, $5, $6, 'pending')
      RETURNING log_id, created_time
    `;

    const params = [message_id, channel_id, channel_type, send_content, max_retry_count, timeout_ms];

    return await Database.query(sql, params);
  }

  /**
   * 更新发送记录状态
   * @param {string} logId 记录ID
   * @param {string} status 状态
   * @param {Object} responseData 响应数据
   * @param {string} errorMessage 错误信息
   * @returns {Promise} 更新结果
   */
  static async updateSendLog(logId, status, responseData = null, errorMessage = null) {
    const sql = `
      UPDATE message_send_logs 
      SET send_status = $1,
          response_time = CURRENT_TIMESTAMP,
          response_data = $2,
          error_message = $3,
          updated_time = CURRENT_TIMESTAMP
      WHERE log_id = $4
      RETURNING *
    `;

    const params = [
      status,
      responseData ? JSON.stringify(responseData) : null,
      errorMessage,
      logId
    ];

    return await Database.query(sql, params);
  }
}

module.exports = {
  Database,
  MessageDao,
  RuleDao,
  SendLogDao,
  pool
};
