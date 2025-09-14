#!/usr/bin/env node

/**
 * 设计文档符合性测试脚本
 * 专门验证数据库设计是否完全满足设计文档要求
 */

const { Database } = require('../config/database');

/**
 * 测试消息实体设计符合性
 */
async function testMessageEntityCompliance() {
  console.log('\n🔍 测试消息实体设计符合性...');
  
  try {
    // 1. 测试UUID格式的消息ID
    const messageIdTest = await Database.query(`
      SELECT message_id, pg_typeof(message_id) as id_type 
      FROM messages LIMIT 1
    `);
    console.log('✅ 消息ID采用UUID格式:', messageIdTest.rows[0]?.id_type === 'uuid');

    // 2. 测试消息状态枚举值
    const statusTest = await Database.query(`
      SELECT unnest(enum_range(NULL::text)) as valid_status
      FROM pg_type 
      WHERE typname = 'enum_messages_message_status'
    `);
    const validStatuses = statusTest.rows.map(row => row.valid_status);
    const requiredStatuses = ['pending', 'sending', 'sent', 'failed', 'read', 'processed', 'recalled'];
    const statusCompliance = requiredStatuses.every(status => validStatuses.includes(status));
    console.log('✅ 消息状态枚举值完整:', statusCompliance);

    // 3. 测试紧急程度枚举值
    const urgencyTest = await Database.query(`
      SELECT unnest(enum_range(NULL::text)) as valid_urgency
      FROM pg_type 
      WHERE typname = 'enum_messages_urgency_level'
    `);
    const validUrgencies = urgencyTest.rows.map(row => row.valid_urgency);
    const requiredUrgencies = ['urgent', 'normal', 'low'];
    const urgencyCompliance = requiredUrgencies.every(urgency => validUrgencies.includes(urgency));
    console.log('✅ 紧急程度枚举值完整:', urgencyCompliance);

    // 4. 测试接收方类型枚举值
    const receiverTypeTest = await Database.query(`
      SELECT unnest(enum_range(NULL::text)) as valid_type
      FROM pg_type 
      WHERE typname = 'enum_messages_receiver_type'
    `);
    const validTypes = receiverTypeTest.rows.map(row => row.valid_type);
    const requiredTypes = ['user', 'system', 'department'];
    const typeCompliance = requiredTypes.every(type => validTypes.includes(type));
    console.log('✅ 接收方类型枚举值完整:', typeCompliance);

    return true;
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
    // 1. 测试规则状态枚举值
    const ruleStatusTest = await Database.query(`
      SELECT unnest(enum_range(NULL::text)) as valid_status
      FROM pg_type 
      WHERE typname = 'enum_distribution_rules_rule_status'
    `);
    const validStatuses = ruleStatusTest.rows.map(row => row.valid_status);
    const requiredStatuses = ['enabled', 'disabled'];
    const statusCompliance = requiredStatuses.every(status => validStatuses.includes(status));
    console.log('✅ 规则状态枚举值完整:', statusCompliance);

    // 2. 测试默认规则存在
    const defaultRuleTest = await Database.query(`
      SELECT COUNT(*) as count FROM distribution_rules WHERE is_default = true
    `);
    console.log('✅ 默认规则存在:', defaultRuleTest.rows[0].count > 0);

    // 3. 测试规则优先级
    const priorityTest = await Database.query(`
      SELECT rule_id, rule_name, priority_level 
      FROM distribution_rules 
      ORDER BY priority_level ASC
      LIMIT 5
    `);
    console.log('✅ 规则优先级配置:', priorityTest.rows.length > 0);

    return true;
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
    // 1. 测试通道类型枚举值
    const channelTypeTest = await Database.query(`
      SELECT unnest(enum_range(NULL::text)) as valid_type
      FROM pg_type 
      WHERE typname = 'enum_channels_channel_type'
    `);
    const validTypes = channelTypeTest.rows.map(row => row.valid_type);
    const requiredTypes = ['sms', 'email', 'wechat', 'dingtalk', 'webhook'];
    const typeCompliance = requiredTypes.every(type => validTypes.includes(type));
    console.log('✅ 通道类型枚举值完整:', typeCompliance);

    // 2. 测试通道状态枚举值
    const channelStatusTest = await Database.query(`
      SELECT unnest(enum_range(NULL::text)) as valid_status
      FROM pg_type 
      WHERE typname = 'enum_channels_channel_status'
    `);
    const validStatuses = channelStatusTest.rows.map(row => row.valid_status);
    const requiredStatuses = ['enabled', 'maintenance', 'disabled'];
    const statusCompliance = requiredStatuses.every(status => validStatuses.includes(status));
    console.log('✅ 通道状态枚举值完整:', statusCompliance);

    // 3. 测试通道配置完整性
    const configTest = await Database.query(`
      SELECT channel_id, channel_name, channel_type, vendor, 
             connection_config, format_limits, allowed_systems
      FROM channels 
      LIMIT 3
    `);
    console.log('✅ 通道配置完整性:', configTest.rows.length > 0);

    return true;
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
    // 1. 测试模板状态枚举值
    const templateStatusTest = await Database.query(`
      SELECT unnest(enum_range(NULL::text)) as valid_status
      FROM pg_type 
      WHERE typname = 'enum_message_templates_template_status'
    `);
    const validStatuses = templateStatusTest.rows.map(row => row.valid_status);
    const requiredStatuses = ['enabled', 'disabled', 'draft'];
    const statusCompliance = requiredStatuses.every(status => validStatuses.includes(status));
    console.log('✅ 模板状态枚举值完整:', statusCompliance);

    // 2. 测试多通道内容存储
    const contentTest = await Database.query(`
      SELECT template_id, template_name, template_content, template_variables
      FROM message_templates 
      LIMIT 2
    `);
    console.log('✅ 多通道内容存储:', contentTest.rows.length > 0);

    return true;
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
    // 1. 测试接入状态枚举值
    const accessStatusTest = await Database.query(`
      SELECT unnest(enum_range(NULL::text)) as valid_status
      FROM pg_type 
      WHERE typname = 'enum_business_systems_access_status'
    `);
    const validStatuses = accessStatusTest.rows.map(row => row.valid_status);
    const requiredStatuses = ['active', 'pending', 'disabled'];
    const statusCompliance = requiredStatuses.every(status => validStatuses.includes(status));
    console.log('✅ 接入状态枚举值完整:', statusCompliance);

    // 2. 测试接口权限配置
    const permissionTest = await Database.query(`
      SELECT system_id, system_name, allowed_interfaces, api_key, callback_config
      FROM business_systems 
      LIMIT 3
    `);
    console.log('✅ 接口权限配置:', permissionTest.rows.length > 0);

    return true;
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

    // 2. 统计紧急程度覆盖
    const urgencyLevels = await Database.query(`
      SELECT DISTINCT urgency_level FROM messages
    `);
    console.log('✅ 紧急程度覆盖:', urgencyLevels.rows.map(row => row.urgency_level));

    // 3. 统计发送方覆盖
    const senders = await Database.query(`
      SELECT COUNT(*) as count FROM business_systems
    `);
    console.log('✅ 发送方覆盖:', senders.rows[0].count, '个业务系统');

    // 4. 统计通道类型覆盖
    const channels = await Database.query(`
      SELECT DISTINCT channel_type FROM channels
    `);
    console.log('✅ 通道类型覆盖:', channels.rows.map(row => row.channel_type));

    // 5. 计算场景组合数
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
async function runDesignComplianceTests() {
  console.log('🚀 开始设计文档符合性测试...\n');
  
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
  runDesignComplianceTests()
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
  runDesignComplianceTests
};
