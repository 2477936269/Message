const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message',
  ssl: false
});

async function initCostChannels() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    console.log('🔄 开始初始化收费通道...');

    // 1. 检查当前收费通道
    console.log('📊 检查当前收费通道...');
    const channelsResult = await client.query(`
      SELECT channel_id, channel_name, channel_type, vendor, has_cost_tag 
      FROM channels 
      ORDER BY channel_name
    `);
    
    console.log('📋 当前通道配置:');
    channelsResult.rows.forEach(row => {
      const costTag = row.has_cost_tag ? '💰 收费' : '🆓 免费';
      console.log(`  ${row.channel_name} (${row.channel_type}) -> ${row.vendor} - ${costTag}`);
    });

    // 2. 获取收费通道的供应商
    const costVendorsResult = await client.query(`
      SELECT DISTINCT vendor 
      FROM channels 
      WHERE has_cost_tag = true AND vendor IS NOT NULL
    `);
    
    console.log('\n💰 收费通道供应商:');
    costVendorsResult.rows.forEach(row => {
      console.log(`  ${row.vendor}`);
    });

    // 3. 确保收费供应商在vendor_balances表中存在
    console.log('\n📊 初始化收费供应商余额...');
    for (const vendorRow of costVendorsResult.rows) {
      const vendor = vendorRow.vendor;
      
      // 检查供应商是否已存在
      const existingResult = await client.query(`
        SELECT vendor_id FROM vendor_balances WHERE vendor_id = $1
      `, [vendor]);
      
      if (existingResult.rows.length === 0) {
        // 创建新的供应商余额记录
        await client.query(`
          INSERT INTO vendor_balances (
            vendor_id, vendor_name, current_balance, monthly_budget, 
            balance_alert_threshold, balance_alert_enabled, 
            monthly_usage_count, monthly_usage_amount, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `, [
          vendor, vendor, 0, 1000, 100, true, 0, 0, 'active'
        ]);
        console.log(`✅ 创建供应商: ${vendor}`);
      } else {
        console.log(`ℹ️ 供应商已存在: ${vendor}`);
      }
    }

    // 4. 显示最终的收费通道配置
    console.log('\n📊 最终收费通道配置:');
    const finalResult = await client.query(`
      SELECT 
        c.channel_name,
        c.channel_type,
        c.vendor,
        vb.current_balance,
        vb.monthly_usage_count
      FROM channels c
      LEFT JOIN vendor_balances vb ON c.vendor = vb.vendor_id
      WHERE c.has_cost_tag = true
      ORDER BY c.channel_name
    `);
    
    finalResult.rows.forEach(row => {
      console.log(`  ${row.channel_name} (${row.channel_type}) -> ${row.vendor} - 余额: ¥${parseFloat(row.current_balance || 0).toFixed(2)}, 使用次数: ${row.monthly_usage_count || 0}`);
    });

    await client.query('COMMIT');
    console.log('\n🎉 收费通道初始化完成！');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ 初始化收费通道失败:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

initCostChannels();
