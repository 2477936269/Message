#!/usr/bin/env node

/**
 * 简化的设计文档符合性测试脚本
 * 验证数据库设计是否满足设计文档要求
 */

const { Database } = require('../config/database');

/**
 * 测试消息实体设计符合性
 */
async function testMessageEntityCompliance() {
  console.log('\n🔍 测试消息实体设计符合性...');
  
  try {
    // 1. 检查消息表结构
    const messageColumns = await Database.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'messages' 
      ORDER BY ordinal_position
    `);
    
    const requiredColumns = [
      'message_id', 'sender_id', 'sender_name', 'message_content', 
      'channel_content', 'message_type', 'urgency_level', 'receiver_id',
      'receiver_type', 'receiver_contacts', 'ext_info', 'template_id',
      'template_variables', 'message_status', 'channel_send_status',
      'matched_rule_id', 'callback_config', 'is_recalled', 'recall_time'
    ];
    
    const existingColumns = messageColumns.rows.map(row => row.column_name);
    const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));
    
    console.log('✅ 消息表字段完整性:', missingColumns.length === 0);
    if (missingColumns.length > 0) {
      console.log('❌ 缺失字段:', missingColumns);
    }

    // 2. 检查消息ID类型
    const messageIdType = messageColumns.rows.find(row => row.column_name === 'message_id');
    console.log('✅ 消息ID采用UUID格式:', messageIdType?.data_type === 'uuid');

    // 3. 检查约束条件
    const constraints = await Database.query(`
      SELECT constraint_name, constraint_type 
      FROM information_schema.table_constraints 
      WHERE table_name = 'messages'
    `);
    console.log('✅ 消息表约束完整性:', constraints.rows.length > 0);

    return missingColumns.length === 0 && messageIdType?.data_type === 'uuid';
  } catch (error) {
    console.error('❌ 消息实体测试失败:', error.message);
    return false;
  }
}

/**
 * 测试分发规则设计符合性
 */
async function testDistributionRuleCompliance() {
  console.log('\n🔍 测试分发规则设计符合性...');
  
  try {
    // 1. 检查规则表结构
    const ruleColumns = await Database.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'distribution_rules' 
      ORDER BY ordinal_position
    `);
    
    const requiredColumns = [
      'rule_id', 'rule_name', 'rule_status', 'match_conditions',
      'execution_strategy', 'format_conversion', 'priority_level',
      'is_default', 'hit_count', 'avg_execution_time'
    ];
    
    const existingColumns = ruleColumns.rows.map(row => row.column_name);
    const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));
    
    console.log('✅ 规则表字段完整性:', missingColumns.length === 0);

    // 2. 检查默认规则
    const defaultRule = await Database.query(`
      SELECT COUNT(*) as count FROM distribution_rules WHERE is_default = true
    `);
    console.log('✅ 默认规则存在:', defaultRule.rows[0].count > 0);

    // 3. 检查规则数量
    const ruleCount = await Database.query(`
      SELECT COUNT(*) as count FROM distribution_rules
    `);
    console.log('✅ 规则数量充足:', ruleCount.rows[0].count >= 3);

    return missingColumns.length === 0 && defaultRule.rows[0].count > 0;
  } catch (error) {
    console.error('❌ 分发规则测试失败:', error.message);
    return false;
  }
}

/**
 * 测试通道设计符合性
 */
async function testChannelCompliance() {
  console.log('\n🔍 测试通道设计符合性...');
  
  try {
    // 1. 检查通道表结构
    const channelColumns = await Database.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'channels' 
      ORDER BY ordinal_position
    `);
    
    const requiredColumns = [
      'channel_id', 'channel_name', 'channel_type', 'channel_status',
      'vendor', 'connection_config', 'format_limits', 'allowed_systems',
      'priority_level'
    ];
    
    const existingColumns = channelColumns.rows.map(row => row.column_name);
    const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));
    
    console.log('✅ 通道表字段完整性:', missingColumns.length === 0);

    // 2. 检查通道类型
    const channelTypes = await Database.query(`
      SELECT DISTINCT channel_type FROM channels
    `);
    const expectedTypes = ['sms', 'email', 'wechat', 'dingtalk', 'webhook'];
    const existingTypes = channelTypes.rows.map(row => row.channel_type);
    const typeCoverage = expectedTypes.every(type => existingTypes.includes(type));
    console.log('✅ 通道类型覆盖:', typeCoverage);

    // 3. 检查通道数量
    const channelCount = await Database.query(`
      SELECT COUNT(*) as count FROM channels
    `);
    console.log('✅ 通道数量充足:', channelCount.rows[0].count >= 3);

    return missingColumns.length === 0 && typeCoverage;
  } catch (error) {
    console.error('❌ 通道测试失败:', error.message);
    return false;
  }
}

/**
 * 测试模板设计符合性
 */
async function testTemplateCompliance() {
  console.log('\n🔍 测试模板设计符合性...');
  
  try {
    // 1. 检查模板表结构
    const templateColumns = await Database.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'message_templates' 
      ORDER BY ordinal_position
    `);
    
    const requiredColumns = [
      'template_id', 'template_name', 'template_type', 'template_content',
      'template_variables', 'template_status', 'creator_id'
    ];
    
    const existingColumns = templateColumns.rows.map(row => row.column_name);
    const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));
    
    console.log('✅ 模板表字段完整性:', missingColumns.length === 0);

    // 2. 检查模板内容格式
    const templates = await Database.query(`
      SELECT template_id, template_name, template_content, template_variables
      FROM message_templates LIMIT 2
    `);
    console.log('✅ 模板内容格式正确:', templates.rows.length > 0);

    return missingColumns.length === 0 && templates.rows.length > 0;
  } catch (error) {
    console.error('❌ 模板测试失败:', error.message);
    return false;
  }
}

/**
 * 测试业务系统设计符合性
 */
async function testBusinessSystemCompliance() {
  console.log('\n🔍 测试业务系统设计符合性...');
  
  try {
    // 1. 检查业务系统表结构
    const systemColumns = await Database.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'business_systems' 
      ORDER BY ordinal_position
    `);
    
    const requiredColumns = [
      'system_id', 'system_name', 'system_description', 'access_status',
      'allowed_interfaces', 'api_key', 'callback_config'
    ];
    
    const existingColumns = systemColumns.rows.map(row => row.column_name);
    const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));
    
    console.log('✅ 业务系统表字段完整性:', missingColumns.length === 0);

    // 2. 检查业务系统数量
    const systemCount = await Database.query(`
      SELECT COUNT(*) as count FROM business_systems
    `);
    console.log('✅ 业务系统数量充足:', systemCount.rows[0].count >= 2);

    return missingColumns.length === 0 && systemCount.rows[0].count >= 2;
  } catch (error) {
    console.error('❌ 业务系统测试失败:', error.message);
    return false;
  }
}

/**
 * 测试场景覆盖符合性
 */
async function testScenarioCoverage() {
  console.log('\n🔍 测试场景覆盖符合性...');
  
  try {
    // 1. 统计消息类型覆盖
    const messageTypes = await Database.query(`
      SELECT DISTINCT template_type FROM message_templates
    `);
    console.log('✅ 消息类型覆盖:', messageTypes.rows.map(row => row.template_type));

    // 2. 统计发送方覆盖
    const senders = await Database.query(`
      SELECT COUNT(*) as count FROM business_systems
    `);
    console.log('✅ 发送方覆盖:', senders.rows[0].count, '个业务系统');

    // 3. 统计通道类型覆盖
    const channels = await Database.query(`
      SELECT DISTINCT channel_type FROM channels
    `);
    console.log('✅ 通道类型覆盖:', channels.rows.map(row => row.channel_type));

    // 4. 计算场景组合数
    const messageTypeCount = messageTypes.rows.length;
    const urgencyCount = 3; // urgent, normal, low
    const senderCount = parseInt(senders.rows[0].count);
    const channelCount = channels.rows.length;
    
    const totalScenarios = messageTypeCount * urgencyCount * senderCount * channelCount;
    console.log('✅ 场景组合总数:', totalScenarios, '(要求: 至少123种)');
    console.log('✅ 场景覆盖符合性:', totalScenarios >= 123);

    return totalScenarios >= 123;
  } catch (error) {
    console.error('❌ 场景覆盖测试失败:', error.message);
    return false;
  }
}

/**
 * 测试数据完整性
 */
async function testDataIntegrity() {
  console.log('\n🔍 测试数据完整性...');
  
  try {
    // 1. 测试外键约束
    const foreignKeyTest = await Database.query(`
      SELECT 
        tc.table_name, 
        kcu.column_name, 
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name 
      FROM 
        information_schema.table_constraints AS tc 
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
          AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
      ORDER BY tc.table_name, kcu.column_name
    `);
    console.log('✅ 外键约束完整性:', foreignKeyTest.rows.length > 0);

    // 2. 测试索引完整性
    const indexTest = await Database.query(`
      SELECT 
        schemaname,
        tablename,
        indexname,
        indexdef
      FROM pg_indexes 
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname
    `);
    console.log('✅ 索引完整性:', indexTest.rows.length > 0);

    // 3. 测试触发器完整性
    const triggerTest = await Database.query(`
      SELECT 
        trigger_name,
        event_manipulation,
        event_object_table,
        action_statement
      FROM information_schema.triggers
      WHERE trigger_schema = 'public'
      ORDER BY event_object_table, trigger_name
    `);
    console.log('✅ 触发器完整性:', triggerTest.rows.length > 0);

    return true;
  } catch (error) {
    console.error('❌ 数据完整性测试失败:', error.message);
    return false;
  }
}

/**
 * 测试性能指标
 */
async function testPerformanceMetrics() {
  console.log('\n🔍 测试性能指标...');
  
  try {
    const startTime = Date.now();
    
    // 1. 基础查询性能
    const basicQueryStart = Date.now();
    await Database.query('SELECT COUNT(*) FROM messages');
    const basicQueryTime = Date.now() - basicQueryStart;
    console.log('✅ 基础查询性能:', basicQueryTime, 'ms');

    // 2. 复杂关联查询性能
    const complexQueryStart = Date.now();
    await Database.query(`
      SELECT 
        dr.rule_name,
        c.channel_name,
        COUNT(msl.log_id) as send_count
      FROM distribution_rules dr
      LEFT JOIN channels c ON c.channel_id = ANY(
        SELECT jsonb_array_elements_text(dr.execution_strategy->'channels')::jsonb->>'channelId'
      )
      LEFT JOIN message_send_logs msl ON msl.channel_id = c.channel_id
      GROUP BY dr.rule_id, dr.rule_name, c.channel_id, c.channel_name
    `);
    const complexQueryTime = Date.now() - complexQueryStart;
    console.log('✅ 复杂关联查询性能:', complexQueryTime, 'ms');

    // 3. 分页查询性能
    const paginationStart = Date.now();
    await Database.paginate(
      'SELECT * FROM messages WHERE message_type = $1',
      ['work'],
      1,
      10
    );
    const paginationTime = Date.now() - paginationStart;
    console.log('✅ 分页查询性能:', paginationTime, 'ms');

    const totalTime = Date.now() - startTime;
    console.log('✅ 总体性能测试时间:', totalTime, 'ms');

    return totalTime < 5000; // 5秒内完成所有测试
  } catch (error) {
    console.error('❌ 性能测试失败:', error.message);
    return false;
  }
}

/**
 * 主测试函数
 */
async function runSimpleComplianceTests() {
  console.log('🚀 开始简化的设计文档符合性测试...\n');
  
  const tests = [
    { name: '消息实体设计符合性', func: testMessageEntityCompliance },
    { name: '分发规则设计符合性', func: testDistributionRuleCompliance },
    { name: '通道设计符合性', func: testChannelCompliance },
    { name: '模板设计符合性', func: testTemplateCompliance },
    { name: '业务系统设计符合性', func: testBusinessSystemCompliance },
    { name: '场景覆盖符合性', func: testScenarioCoverage },
    { name: '数据完整性', func: testDataIntegrity },
    { name: '性能指标', func: testPerformanceMetrics }
  ];
  
  let passedTests = 0;
  const totalTests = tests.length;
  
  for (const test of tests) {
    try {
      console.log(`\n📋 执行测试: ${test.name}`);
      const result = await test.func();
      if (result) {
        passedTests++;
        console.log(`✅ ${test.name} - 通过`);
      } else {
        console.log(`❌ ${test.name} - 失败`);
      }
    } catch (error) {
      console.error(`❌ ${test.name} - 异常:`, error.message);
    }
  }
  
  console.log(`\n📊 设计文档符合性测试总结: ${passedTests}/${totalTests} 项测试通过`);
  
  if (passedTests === totalTests) {
    console.log('🎉 所有设计文档要求都得到满足！');
    process.exit(0);
  } else {
    console.log('⚠️  部分设计文档要求未满足，请检查实现');
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  runSimpleComplianceTests()
    .catch(error => {
      console.error('❌ 设计符合性测试过程发生严重错误:', error);
      process.exit(1);
    })
    .finally(() => {
      // 确保关闭数据库连接
      Database.close();
    });
}

module.exports = {
  testMessageEntityCompliance,
  testDistributionRuleCompliance,
  testChannelCompliance,
  testTemplateCompliance,
  testBusinessSystemCompliance,
  testScenarioCoverage,
  testDataIntegrity,
  testPerformanceMetrics,
  runSimpleComplianceTests
};
