const { Database } = require('../config/database');

async function addMissingData() {
  try {
    console.log('开始添加缺失的数据...');

    // 检查业务系统
    const existingSystems = await Database.query('SELECT COUNT(*) as count FROM business_systems');
    if (existingSystems.rows[0].count === 0) {
      console.log('创建业务系统...');
      
      // 创建业务系统1
      await Database.query(`
        INSERT INTO business_systems (
          system_id, system_name, system_description, access_status,
          allowed_interfaces, api_key, callback_config
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        'system1',
        '用户管理系统',
        '负责用户注册、登录、权限管理等功能',
        'active',
        ['user.create', 'user.update', 'user.delete'],
        'system1_api_key_123456',
        JSON.stringify({
          url: 'https://system1.example.com/webhook',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-System-Token': 'system1_token'
          }
        })
      ]);

      // 创建业务系统2
      await Database.query(`
        INSERT INTO business_systems (
          system_id, system_name, system_description, access_status,
          allowed_interfaces, api_key, callback_config
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        'system2',
        '订单管理系统',
        '负责订单创建、支付、发货等功能',
        'active',
        ['order.create', 'order.update', 'payment.notify'],
        'system2_api_key_789012',
        JSON.stringify({
          url: 'https://system2.example.com/webhook',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-System-Token': 'system2_token'
          }
        })
      ]);

      console.log('✅ 业务系统创建成功');
    } else {
      console.log('业务系统已存在，跳过创建');
    }

    // 检查供应商余额
    const existingBalances = await Database.query('SELECT COUNT(*) as count FROM vendor_balances');
    if (existingBalances.rows[0].count === 0) {
      console.log('创建供应商余额...');
      
      // 创建邮件服务商余额
      await Database.query(`
        INSERT INTO vendor_balances (
          vendor_id, vendor_name, current_balance, monthly_budget,
          balance_alert_threshold, balance_alert_enabled,
          monthly_usage_count, monthly_usage_amount, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        'email_vendor_001',
        '邮件服务商',
        1000.00,
        5000.00,
        100.00,
        true,
        0,
        0.00,
        'active'
      ]);

      // 创建短信服务商余额
      await Database.query(`
        INSERT INTO vendor_balances (
          vendor_id, vendor_name, current_balance, monthly_budget,
          balance_alert_threshold, balance_alert_enabled,
          monthly_usage_count, monthly_usage_amount, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        'sms_vendor_001',
        '短信服务商',
        500.00,
        2000.00,
        50.00,
        true,
        0,
        0.00,
        'active'
      ]);

      console.log('✅ 供应商余额创建成功');
    } else {
      console.log('供应商余额已存在，跳过创建');
    }

    console.log('🎉 缺失数据添加完成！');

  } catch (error) {
    console.error('❌ 添加缺失数据失败:', error);
  } finally {
    process.exit(0);
  }
}

addMissingData();
