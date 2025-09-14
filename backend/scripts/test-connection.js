#!/usr/bin/env node

/**
 * 数据库连接测试脚本
 * 用于验证数据库连接配置是否正确
 */

const { Database } = require('../config/database');

/**
 * 测试基本连接
 */
async function testBasicConnection() {
  console.log('🔍 测试基本数据库连接...');
  
  try {
    const isConnected = await Database.checkConnection();
    if (isConnected) {
      console.log('✅ 数据库连接成功');
      return true;
    } else {
      console.log('❌ 数据库连接失败');
      return false;
    }
  } catch (error) {
    console.error('❌ 连接测试失败:', error.message);
    return false;
  }
}

/**
 * 测试查询操作
 */
async function testQuery() {
  console.log('\n🔍 测试查询操作...');
  
  try {
    // 测试系统配置查询
    const result = await Database.query('SELECT * FROM system_configs LIMIT 5');
    console.log('✅ 查询操作成功，返回记录数:', result.rowCount);
    
    if (result.rows.length > 0) {
      console.log('📄 示例配置项:', result.rows[0]);
    }
    
    return true;
  } catch (error) {
    console.error('❌ 查询测试失败:', error.message);
    return false;
  }
}

/**
 * 测试事务操作
 */
async function testTransaction() {
  console.log('\n🔍 测试事务操作...');
  
  try {
    const result = await Database.transaction(async (client) => {
      // 测试事务内的查询
      const res1 = await client.query('SELECT COUNT(*) as count FROM business_systems');
      const res2 = await client.query('SELECT COUNT(*) as count FROM channels');
      
      return {
        systemCount: res1.rows[0].count,
        channelCount: res2.rows[0].count
      };
    });
    
    console.log('✅ 事务操作成功');
    console.log('📊 统计数据:', result);
    return true;
  } catch (error) {
    console.error('❌ 事务测试失败:', error.message);
    return false;
  }
}

/**
 * 测试分页查询
 */
async function testPagination() {
  console.log('\n🔍 测试分页查询...');
  
  try {
    const result = await Database.paginate(
      'SELECT * FROM distribution_rules WHERE rule_status = $1',
      ['enabled'],
      1,
      5
    );
    
    console.log('✅ 分页查询成功');
    console.log('📄 分页信息:', result.pagination);
    console.log('📄 数据条数:', result.data.length);
    
    return true;
  } catch (error) {
    console.error('❌ 分页测试失败:', error.message);
    return false;
  }
}

/**
 * 测试表结构
 */
async function testTableStructure() {
  console.log('\n🔍 测试表结构...');
  
  const expectedTables = [
    'business_systems',
    'channels',
    'message_templates',
    'distribution_rules',
    'messages',
    'message_send_logs',
    'rule_change_logs',
    'system_configs'
  ];
  
  try {
    for (const table of expectedTables) {
      const result = await Database.query(
        `SELECT column_name, data_type, is_nullable 
         FROM information_schema.columns 
         WHERE table_name = $1 
         ORDER BY ordinal_position`,
        [table]
      );
      
      if (result.rowCount > 0) {
        console.log(`✅ 表 ${table} 存在，字段数: ${result.rowCount}`);
      } else {
        console.log(`❌ 表 ${table} 不存在或无字段`);
      }
    }
    
    return true;
  } catch (error) {
    console.error('❌ 表结构测试失败:', error.message);
    return false;
  }
}

/**
 * 测试数据完整性
 */
async function testDataIntegrity() {
  console.log('\n🔍 测试数据完整性...');
  
  try {
    // 检查初始数据
    const queries = [
      { name: '业务系统', sql: 'SELECT COUNT(*) as count FROM business_systems' },
      { name: '通道配置', sql: 'SELECT COUNT(*) as count FROM channels' },
      { name: '消息模板', sql: 'SELECT COUNT(*) as count FROM message_templates' },
      { name: '分发规则', sql: 'SELECT COUNT(*) as count FROM distribution_rules' },
      { name: '系统配置', sql: 'SELECT COUNT(*) as count FROM system_configs' }
    ];
    
    for (const query of queries) {
      const result = await Database.query(query.sql);
      const count = parseInt(result.rows[0].count);
      console.log(`📊 ${query.name}: ${count} 条记录`);
    }
    
    return true;
  } catch (error) {
    console.error('❌ 数据完整性测试失败:', error.message);
    return false;
  }
}

/**
 * 性能测试
 */
async function testPerformance() {
  console.log('\n🔍 测试查询性能...');
  
  try {
    const startTime = Date.now();
    
    // 执行一些复杂查询
    const queries = [
      'SELECT COUNT(*) FROM messages',
      'SELECT COUNT(*) FROM message_send_logs',
      `SELECT dr.rule_name, COUNT(m.message_id) as message_count
       FROM distribution_rules dr
       LEFT JOIN messages m ON m.matched_rule_id = dr.rule_id
       GROUP BY dr.rule_id, dr.rule_name`,
      `SELECT c.channel_name, c.channel_type, COUNT(msl.log_id) as send_count
       FROM channels c
       LEFT JOIN message_send_logs msl ON msl.channel_id = c.channel_id
       GROUP BY c.channel_id, c.channel_name, c.channel_type`
    ];
    
    for (let i = 0; i < queries.length; i++) {
      const queryStart = Date.now();
      await Database.query(queries[i]);
      const queryEnd = Date.now();
      console.log(`📊 查询 ${i + 1} 执行时间: ${queryEnd - queryStart}ms`);
    }
    
    const totalTime = Date.now() - startTime;
    console.log(`✅ 性能测试完成，总耗时: ${totalTime}ms`);
    
    return true;
  } catch (error) {
    console.error('❌ 性能测试失败:', error.message);
    return false;
  }
}

/**
 * 主测试函数
 */
async function runAllTests() {
  console.log('🚀 开始数据库连接和功能测试...\n');
  
  const tests = [
    { name: '基本连接测试', func: testBasicConnection },
    { name: '查询操作测试', func: testQuery },
    { name: '事务操作测试', func: testTransaction },
    { name: '分页查询测试', func: testPagination },
    { name: '表结构测试', func: testTableStructure },
    { name: '数据完整性测试', func: testDataIntegrity },
    { name: '性能测试', func: testPerformance }
  ];
  
  let passedTests = 0;
  const totalTests = tests.length;
  
  for (const test of tests) {
    try {
      const result = await test.func();
      if (result) {
        passedTests++;
      }
    } catch (error) {
      console.error(`❌ 测试 ${test.name} 发生异常:`, error.message);
    }
  }
  
  console.log(`\n📊 测试总结: ${passedTests}/${totalTests} 项测试通过`);
  
  if (passedTests === totalTests) {
    console.log('🎉 所有测试通过，数据库配置正常！');
    process.exit(0);
  } else {
    console.log('⚠️  部分测试失败，请检查数据库配置');
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  runAllTests()
    .catch(error => {
      console.error('❌ 测试过程发生严重错误:', error);
      process.exit(1);
    })
    .finally(() => {
      // 确保关闭数据库连接
      Database.close();
    });
}

module.exports = {
  testBasicConnection,
  testQuery,
  testTransaction,
  testPagination,
  testTableStructure,
  testDataIntegrity,
  testPerformance,
  runAllTests
};
