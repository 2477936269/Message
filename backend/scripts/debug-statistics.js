const { Database } = require('../config/database');

async function debugStatistics() {
  try {
    console.log('🔍 开始调试统计接口...');
    
    // 逐个测试每个查询
    console.log('\n📊 测试消息统计查询...');
    try {
      const messageStatsQuery = `
        SELECT 
          COUNT(*) as total_messages,
          COUNT(CASE WHEN message_status = 'sent' THEN 1 END) as sent_messages,
          COUNT(CASE WHEN message_status = 'failed' THEN 1 END) as failed_messages,
          COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_messages
        FROM messages
      `;
      
      const messageStats = await Database.query(messageStatsQuery);
      console.log('✅ 消息统计查询成功:', messageStats.rows[0]);
    } catch (error) {
      console.error('❌ 消息统计查询失败:', error.message);
    }

    console.log('\n📊 测试通道统计查询...');
    try {
      const channelStatsQuery = `
        SELECT 
          COUNT(*) as total_channels,
          COUNT(CASE WHEN channel_status = 'normal' THEN 1 END) as active_channels,
          COUNT(CASE WHEN cost_per_message > 0 THEN 1 END) as paid_channels,
          COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_channels
        FROM channels
      `;
      
      const channelStats = await Database.query(channelStatsQuery);
      console.log('✅ 通道统计查询成功:', channelStats.rows[0]);
    } catch (error) {
      console.error('❌ 通道统计查询失败:', error.message);
    }

    console.log('\n📊 测试费用统计查询...');
    try {
      const costStatsQuery = `
        SELECT 
          COALESCE(SUM(CASE WHEN operation_type IN ('deposit', 'refund') THEN amount ELSE 0 END), 0) as total_income,
          COALESCE(SUM(CASE WHEN operation_type IN ('withdraw', 'usage') THEN ABS(amount) ELSE 0 END), 0) as total_expense,
          COUNT(*) as total_records,
          COUNT(CASE WHEN created_time >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_records
        FROM channel_cost_records
      `;
      
      const costStats = await Database.query(costStatsQuery);
      console.log('✅ 费用统计查询成功:', costStats.rows[0]);
    } catch (error) {
      console.error('❌ 费用统计查询失败:', error.message);
    }

    console.log('\n📊 测试用户统计查询...');
    try {
      const userStatsQuery = `
        SELECT 
          COUNT(*) as total_users,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_users
        FROM users
      `;
      
      const userStats = await Database.query(userStatsQuery);
      console.log('✅ 用户统计查询成功:', userStats.rows[0]);
    } catch (error) {
      console.error('❌ 用户统计查询失败:', error.message);
    }

    console.log('\n🎉 调试完成！');
    
  } catch (error) {
    console.error('❌ 调试过程中发生错误:', error);
  } finally {
    await Database.close();
    process.exit(0);
  }
}

// 运行调试
debugStatistics();


