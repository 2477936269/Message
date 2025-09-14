#!/usr/bin/env node

/**
 * 数据库初始化脚本
 * 用于创建数据库表结构和初始数据
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// 数据库连接配置
const dbConfig = {
  connectionString: process.env.DATABASE_URL || "postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public",
  ssl: false // 禁用SSL连接
};

const pool = new Pool(dbConfig);

/**
 * 执行SQL文件
 * @param {string} filePath SQL文件路径
 */
async function executeSqlFile(filePath) {
  try {
    console.log(`正在执行SQL文件: ${filePath}`);
    
    const sql = fs.readFileSync(filePath, 'utf8');
    const client = await pool.connect();
    
    try {
      await client.query(sql);
      console.log(`✅ SQL文件执行成功: ${filePath}`);
    } catch (error) {
      console.error(`❌ SQL文件执行失败: ${filePath}`, error.message);
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('执行SQL文件时发生错误:', error);
    throw error;
  }
}

/**
 * 检查数据库连接
 */
async function checkConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    console.log('✅ 数据库连接成功，当前时间:', result.rows[0].now);
    return true;
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
    return false;
  }
}

/**
 * 检查表是否存在
 * @param {string} tableName 表名
 * @returns {boolean} 表是否存在
 */
async function tableExists(tableName) {
  try {
    const client = await pool.connect();
    const result = await client.query(
      `SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = $1
      )`,
      [tableName]
    );
    client.release();
    return result.rows[0].exists;
  } catch (error) {
    console.error('检查表存在性时发生错误:', error);
    return false;
  }
}

/**
 * 备份现有数据
 */
async function backupExistingData() {
  try {
    const tables = [
      'business_systems',
      'channels', 
      'message_templates',
      'distribution_rules',
      'messages',
      'message_send_logs'
    ];

    const backupDir = path.join(__dirname, '../backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    for (const table of tables) {
      const exists = await tableExists(table);
      if (exists) {
        console.log(`正在备份表: ${table}`);
        
        const client = await pool.connect();
        const result = await client.query(`SELECT * FROM ${table}`);
        client.release();
        
        const backupFile = path.join(backupDir, `${table}_backup_${timestamp}.json`);
        fs.writeFileSync(backupFile, JSON.stringify(result.rows, null, 2));
        
        console.log(`✅ 表 ${table} 备份完成: ${backupFile}`);
      }
    }
  } catch (error) {
    console.error('备份数据时发生错误:', error);
    throw error;
  }
}

/**
 * 主函数
 */
async function main() {
  console.log('🚀 开始初始化消息分发系统数据库...\n');

  try {
    // 1. 检查数据库连接
    console.log('1. 检查数据库连接...');
    const connected = await checkConnection();
    if (!connected) {
      process.exit(1);
    }

    // 2. 检查是否需要备份
    console.log('\n2. 检查现有数据...');
    const hasData = await tableExists('messages');
    if (hasData) {
      console.log('检测到现有数据，正在备份...');
      await backupExistingData();
    }

    // 3. 执行数据库schema
    console.log('\n3. 创建数据库表结构...');
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    if (fs.existsSync(schemaPath)) {
      await executeSqlFile(schemaPath);
    } else {
      console.error('❌ 找不到schema.sql文件');
      process.exit(1);
    }

    // 4. 验证表创建
    console.log('\n4. 验证表创建...');
    const requiredTables = [
      'business_systems',
      'channels',
      'message_templates', 
      'distribution_rules',
      'messages',
      'message_send_logs',
      'rule_change_logs',
      'system_configs'
    ];

    for (const table of requiredTables) {
      const exists = await tableExists(table);
      if (exists) {
        console.log(`✅ 表 ${table} 创建成功`);
      } else {
        console.error(`❌ 表 ${table} 创建失败`);
      }
    }

    console.log('\n🎉 数据库初始化完成！');
    
  } catch (error) {
    console.error('\n❌ 数据库初始化失败:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  main,
  checkConnection,
  executeSqlFile,
  tableExists
};
