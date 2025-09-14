const { Database } = require('../config/database');
const fs = require('fs');
const path = require('path');

async function restoreBackupData() {
  try {
    console.log('开始恢复备份数据...');

    const backupDir = path.join(__dirname, '../backup');
    
    // 1. 恢复通道数据
    console.log('恢复通道数据...');
    const channelsBackup = fs.readFileSync(path.join(backupDir, 'channels_backup_2025-08-14T08-05-04-863Z.json'), 'utf8');
    const channels = JSON.parse(channelsBackup);
    
    for (const channel of channels) {
      await Database.query(`
        INSERT INTO channels (
          channel_id, channel_name, channel_type, channel_status, vendor,
          connection_config, format_limits, allowed_systems, priority_level,
          cost_per_message, current_balance, monthly_budget, balance_alert_threshold
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (channel_id) DO NOTHING
      `, [
        channel.channel_id,
        channel.channel_name,
        channel.channel_type,
        channel.channel_status,
        channel.vendor,
        JSON.stringify(channel.connection_config),
        JSON.stringify(channel.format_limits),
        channel.allowed_systems,
        channel.priority_level,
        channel.cost_per_message || 0.00,
        channel.current_balance || 0.00,
        channel.monthly_budget || 0.00,
        channel.balance_alert_threshold || 0.00
      ]);
    }
    console.log(`✅ 恢复了 ${channels.length} 个通道`);

    // 2. 恢复消息模板数据
    console.log('恢复消息模板数据...');
    const templatesBackup = fs.readFileSync(path.join(backupDir, 'message_templates_backup_2025-08-14T08-05-04-863Z.json'), 'utf8');
    const templates = JSON.parse(templatesBackup);
    
    for (const template of templates) {
      await Database.query(`
        INSERT INTO message_templates (
          template_id, template_name, template_type, applicable_scenario,
          template_content, template_variables, template_status, creator_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (template_id) DO NOTHING
      `, [
        template.template_id,
        template.template_name,
        template.template_type,
        template.applicable_scenario || template.template_type,
        JSON.stringify(template.template_content),
        JSON.stringify(template.template_variables),
        template.template_status,
        template.creator_id
      ]);
    }
    console.log(`✅ 恢复了 ${templates.length} 个消息模板`);

    // 3. 恢复分发规则数据
    console.log('恢复分发规则数据...');
    const rulesBackup = fs.readFileSync(path.join(backupDir, 'distribution_rules_backup_2025-08-14T08-05-04-863Z.json'), 'utf8');
    const rules = JSON.parse(rulesBackup);
    
    for (const rule of rules) {
      await Database.query(`
        INSERT INTO distribution_rules (
          rule_id, rule_name, rule_status, match_conditions,
          execution_strategy, format_conversion, priority_level, is_default
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (rule_id) DO NOTHING
      `, [
        rule.rule_id,
        rule.rule_name,
        rule.rule_status,
        JSON.stringify(rule.match_conditions),
        JSON.stringify(rule.execution_strategy),
        JSON.stringify(rule.format_conversion),
        rule.priority_level,
        rule.is_default
      ]);
    }
    console.log(`✅ 恢复了 ${rules.length} 个分发规则`);

    // 4. 恢复业务系统数据
    console.log('恢复业务系统数据...');
    const systemsBackup = fs.readFileSync(path.join(backupDir, 'business_systems_backup_2025-08-14T08-05-04-863Z.json'), 'utf8');
    const systems = JSON.parse(systemsBackup);
    
    for (const system of systems) {
      await Database.query(`
        INSERT INTO business_systems (
          system_id, system_name, system_description, access_status,
          allowed_interfaces, api_key, callback_config
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (system_id) DO NOTHING
      `, [
        system.system_id,
        system.system_name,
        system.system_description,
        system.access_status,
        system.allowed_interfaces,
        system.api_key,
        JSON.stringify(system.callback_config)
      ]);
    }
    console.log(`✅ 恢复了 ${systems.length} 个业务系统`);

    // 5. 恢复消息数据（如果有的话）
    console.log('恢复消息数据...');
    const messagesBackup = fs.readFileSync(path.join(backupDir, 'messages_backup_2025-08-14T08-05-04-863Z.json'), 'utf8');
    const messages = JSON.parse(messagesBackup);
    
    if (messages.length > 0) {
      for (const message of messages) {
        await Database.query(`
          INSERT INTO messages (
            message_id, sender_id, sender_name, message_content, message_type,
            urgency_level, receiver_id, receiver_type, receiver_contacts,
            ext_info, template_id, template_variables, message_status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
          ON CONFLICT (message_id) DO NOTHING
        `, [
          message.message_id,
          message.sender_id,
          message.sender_name,
          message.message_content,
          message.message_type,
          message.urgency_level,
          message.receiver_id,
          message.receiver_type,
          JSON.stringify(message.receiver_contacts),
          message.ext_info ? JSON.stringify(message.ext_info) : null,
          message.template_id,
          message.template_variables ? JSON.stringify(message.template_variables) : null,
          message.message_status || 'pending'
        ]);
      }
      console.log(`✅ 恢复了 ${messages.length} 条消息`);
    } else {
      console.log('⚠️ 没有消息数据需要恢复');
    }

    // 6. 创建一些示例供应商余额数据
    console.log('创建供应商余额数据...');
    const vendorBalances = [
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

    for (const balance of vendorBalances) {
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
    console.log(`✅ 创建了 ${vendorBalances.length} 个供应商余额`);

    console.log('🎉 备份数据恢复完成！');

  } catch (error) {
    console.error('❌ 恢复备份数据失败:', error);
  } finally {
    process.exit(0);
  }
}

restoreBackupData();
