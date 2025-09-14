const { Database } = require('../config/database');

async function addRemainingData() {
  try {
    console.log('开始添加剩余数据...');

    // 添加业务系统
    console.log('添加业务系统...');
    const systems = [
      {
        systemId: 'system_001',
        systemName: '用户管理系统',
        systemDescription: '负责用户注册、登录、权限管理等功能',
        accessStatus: 'active',
        allowedInterfaces: ['user.create', 'user.update', 'user.delete'],
        apiKey: 'system001_api_key',
        callbackConfig: { url: 'https://system001.example.com/webhook', method: 'POST' }
      },
      {
        systemId: 'system_002',
        systemName: '订单管理系统',
        systemDescription: '负责订单创建、支付、发货等功能',
        accessStatus: 'active',
        allowedInterfaces: ['order.create', 'order.update', 'payment.notify'],
        apiKey: 'system002_api_key',
        callbackConfig: { url: 'https://system002.example.com/webhook', method: 'POST' }
      },
      {
        systemId: 'system_003',
        systemName: '库存管理系统',
        systemDescription: '负责库存管理、入库出库等功能',
        accessStatus: 'active',
        allowedInterfaces: ['inventory.check', 'inventory.update'],
        apiKey: 'system003_api_key',
        callbackConfig: { url: 'https://system003.example.com/webhook', method: 'POST' }
      }
    ];

    for (const system of systems) {
      await Database.query(`
        INSERT INTO business_systems (
          system_id, system_name, system_description, access_status,
          allowed_interfaces, api_key, callback_config
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (system_id) DO NOTHING
      `, [
        system.systemId,
        system.systemName,
        system.systemDescription,
        system.accessStatus,
        system.allowedInterfaces,
        system.apiKey,
        JSON.stringify(system.callbackConfig)
      ]);
    }
    console.log(`✅ 添加了 ${systems.length} 个业务系统`);

    // 添加供应商余额
    console.log('添加供应商余额...');
    const balances = [
      {
        vendorId: 'aliyun_sms',
        vendorName: '阿里云短信',
        currentBalance: 1000.00,
        monthlyBudget: 5000.00,
        balanceAlertThreshold: 100.00,
        balanceAlertEnabled: true,
        monthlyUsageCount: 0,
        monthlyUsageAmount: 0.00,
        status: 'active'
      },
      {
        vendorId: 'tencent_sms',
        vendorName: '腾讯云短信',
        currentBalance: 800.00,
        monthlyBudget: 3000.00,
        balanceAlertThreshold: 80.00,
        balanceAlertEnabled: true,
        monthlyUsageCount: 0,
        monthlyUsageAmount: 0.00,
        status: 'active'
      },
      {
        vendorId: 'company_email',
        vendorName: '企业邮箱',
        currentBalance: 0.00,
        monthlyBudget: 0.00,
        balanceAlertThreshold: 0.00,
        balanceAlertEnabled: false,
        monthlyUsageCount: 0,
        monthlyUsageAmount: 0.00,
        status: 'active'
      }
    ];

    for (const balance of balances) {
      await Database.query(`
        INSERT INTO vendor_balances (
          vendor_id, vendor_name, current_balance, monthly_budget,
          balance_alert_threshold, balance_alert_enabled,
          monthly_usage_count, monthly_usage_amount, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (vendor_id) DO NOTHING
      `, [
        balance.vendorId,
        balance.vendorName,
        balance.currentBalance,
        balance.monthlyBudget,
        balance.balanceAlertThreshold,
        balance.balanceAlertEnabled,
        balance.monthlyUsageCount,
        balance.monthlyUsageAmount,
        balance.status
      ]);
    }
    console.log(`✅ 添加了 ${balances.length} 个供应商余额`);

    console.log('🎉 剩余数据添加完成！');

  } catch (error) {
    console.error('❌ 添加剩余数据失败:', error);
  } finally {
    process.exit(0);
  }
}

addRemainingData();
