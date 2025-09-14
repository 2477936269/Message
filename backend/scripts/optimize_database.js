#!/usr/bin/env node

/**
 * 数据库优化执行脚本
 * 作者: Message Distribution Team
 * 版本: 1.0.0
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// 数据库连接配置
const dbConfig = {
  host: process.env.DB_HOST || 'pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'message',
  user: process.env.DB_USER || 'dms_user_001',
  password: process.env.DB_PASSWORD || 'password_123',
  schema: process.env.DB_SCHEMA || 'public',
  max: 20, // 连接池最大连接数
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

// 创建数据库连接池
const pool = new Pool(dbConfig);

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logInfo(message) {
  log(`[INFO] ${message}`, 'blue');
}

function logSuccess(message) {
  log(`[SUCCESS] ${message}`, 'green');
}

function logWarning(message) {
  log(`[WARNING] ${message}`, 'yellow');
}

function logError(message) {
  log(`[ERROR] ${message}`, 'red');
}

// 执行SQL文件
async function executeSqlFile(filePath) {
  try {
    logInfo(`执行SQL文件: ${filePath}`);
    
    const sqlContent = fs.readFileSync(filePath, 'utf8');
    const client = await pool.connect();
    
    try {
      // 分割SQL语句（按分号分割，但忽略字符串中的分号）
      const statements = sqlContent
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
      
      let successCount = 0;
      let errorCount = 0;
      
      for (const statement of statements) {
        try {
          await client.query(statement);
          successCount++;
        } catch (error) {
          // 如果是索引已存在的错误，忽略
          if (error.message.includes('already exists')) {
            logWarning(`索引已存在，跳过: ${statement.substring(0, 50)}...`);
          } else {
            logError(`执行SQL失败: ${error.message}`);
            logError(`SQL: ${statement.substring(0, 100)}...`);
            errorCount++;
          }
        }
      }
      
      logSuccess(`SQL文件执行完成: 成功 ${successCount} 条，失败 ${errorCount} 条`);
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    logError(`读取或执行SQL文件失败: ${error.message}`);
    throw error;
  }
}

// 检查数据库连接
async function checkDatabaseConnection() {
  try {
    logInfo('检查数据库连接...');
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    logSuccess('数据库连接正常');
    return true;
  } catch (error) {
    logError(`数据库连接失败: ${error.message}`);
    return false;
  }
}

// 获取数据库统计信息
async function getDatabaseStats() {
  try {
    logInfo('获取数据库统计信息...');
    const client = await pool.connect();
    
    const stats = {};
    
    // 获取表大小信息
    const tableSizes = await client.query(`
      SELECT 
        schemaname,
        tablename,
        pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
        pg_total_relation_size(schemaname||'.'||tablename) as size_bytes
      FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
    `);
    
    stats.tableSizes = tableSizes.rows;
    
    // 获取索引信息
    const indexInfo = await client.query(`
      SELECT 
        schemaname,
        tablename,
        indexname,
        pg_size_pretty(pg_relation_size(schemaname||'.'||indexname)) as size
      FROM pg_indexes 
      WHERE schemaname = 'public'
      ORDER BY pg_relation_size(schemaname||'.'||indexname) DESC
    `);
    
    stats.indexInfo = indexInfo.rows;
    
    // 获取慢查询信息
    const slowQueries = await client.query(`
      SELECT 
        query,
        calls,
        total_time,
        mean_time,
        rows
      FROM pg_stat_statements 
      ORDER BY mean_time DESC 
      LIMIT 10
    `);
    
    stats.slowQueries = slowQueries.rows;
    
    client.release();
    
    return stats;
    
  } catch (error) {
    logWarning(`获取统计信息失败: ${error.message}`);
    return null;
  }
}

// 显示优化建议
function showOptimizationSuggestions(stats) {
  if (!stats) return;
  
  logInfo('数据库优化建议:');
  console.log('');
  
  // 分析表大小
  logInfo('📊 表大小分析:');
  stats.tableSizes.forEach(table => {
    const sizeMB = Math.round(table.size_bytes / 1024 / 1024);
    if (sizeMB > 100) {
      logWarning(`  ${table.tablename}: ${table.size} (建议分区或归档)`);
    } else if (sizeMB > 10) {
      logInfo(`  ${table.tablename}: ${table.size} (监控增长)`);
    } else {
      logSuccess(`  ${table.tablename}: ${table.size}`);
    }
  });
  
  console.log('');
  
  // 分析索引
  logInfo('🔍 索引分析:');
  const indexCounts = {};
  stats.indexInfo.forEach(index => {
    indexCounts[index.tablename] = (indexCounts[index.tablename] || 0) + 1;
  });
  
  Object.entries(indexCounts).forEach(([table, count]) => {
    if (count > 10) {
      logWarning(`  ${table}: ${count} 个索引 (建议优化)`);
    } else if (count > 5) {
      logInfo(`  ${table}: ${count} 个索引`);
    } else {
      logSuccess(`  ${table}: ${count} 个索引`);
    }
  });
  
  console.log('');
  
  // 分析慢查询
  if (stats.slowQueries.length > 0) {
    logInfo('🐌 慢查询分析:');
    stats.slowQueries.forEach((query, index) => {
      if (query.mean_time > 100) {
        logWarning(`  ${index + 1}. 平均时间: ${query.mean_time.toFixed(2)}ms`);
        logInfo(`     调用次数: ${query.calls}, 总时间: ${query.total_time.toFixed(2)}ms`);
      }
    });
  }
}

// 主函数
async function main() {
  try {
    log('🚀 数据库优化脚本开始执行', 'bright');
    log('================================', 'bright');
    console.log('');
    
    // 检查数据库连接
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      process.exit(1);
    }
    
    console.log('');
    
    // 获取优化前的统计信息
    logInfo('获取优化前的统计信息...');
    const beforeStats = await getDatabaseStats();
    
    console.log('');
    
    // 执行索引优化
    const optimizeIndexesPath = path.join(__dirname, '../database/optimize_indexes.sql');
    if (fs.existsSync(optimizeIndexesPath)) {
      await executeSqlFile(optimizeIndexesPath);
    } else {
      logError(`索引优化文件不存在: ${optimizeIndexesPath}`);
    }
    
    console.log('');
    
    // 获取优化后的统计信息
    logInfo('获取优化后的统计信息...');
    const afterStats = await getDatabaseStats();
    
    console.log('');
    
    // 显示优化建议
    showOptimizationSuggestions(afterStats);
    
    console.log('');
    logSuccess('🎉 数据库优化完成！');
    
    // 显示优化效果
    if (beforeStats && afterStats) {
      const beforeIndexCount = beforeStats.indexInfo.length;
      const afterIndexCount = afterStats.indexInfo.length;
      const newIndexCount = afterIndexCount - beforeIndexCount;
      
      if (newIndexCount > 0) {
        logSuccess(`新增了 ${newIndexCount} 个索引`);
      }
    }
    
  } catch (error) {
    logError(`脚本执行失败: ${error.message}`);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// 执行主函数
if (require.main === module) {
  main();
}

module.exports = {
  executeSqlFile,
  checkDatabaseConnection,
  getDatabaseStats,
  showOptimizationSuggestions
};



