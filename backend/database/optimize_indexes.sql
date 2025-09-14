-- 消息分发系统数据库索引优化脚本
-- 作者: Message Distribution Team
-- 版本: 1.0.0

-- 1. 消息表索引优化
-- 复合索引：按发送方、消息类型、创建时间查询
CREATE INDEX IF NOT EXISTS idx_messages_sender_type_time 
ON messages(sender_id, message_type, created_time);

-- 复合索引：按接收方、状态、创建时间查询
CREATE INDEX IF NOT EXISTS idx_messages_receiver_status_time 
ON messages(receiver_id, message_status, created_time);

-- 复合索引：按模板、状态查询
CREATE INDEX IF NOT EXISTS idx_messages_template_status 
ON messages(template_id, message_status);

-- 复合索引：按规则、创建时间查询
CREATE INDEX IF NOT EXISTS idx_messages_rule_time 
ON messages(matched_rule_id, created_time);

-- 2. 消息发送日志表索引优化
-- 复合索引：按消息ID、通道ID、状态查询
CREATE INDEX IF NOT EXISTS idx_send_logs_message_channel_status 
ON message_send_logs(message_id, channel_id, send_status);

-- 复合索引：按通道ID、发送时间查询
CREATE INDEX IF NOT EXISTS idx_send_logs_channel_time 
ON message_send_logs(channel_id, send_time);

-- 复合索引：按状态、发送时间查询
CREATE INDEX IF NOT EXISTS idx_send_logs_status_time 
ON message_send_logs(send_status, send_time);

-- 3. 通道表索引优化
-- 复合索引：按类型、状态查询
CREATE INDEX IF NOT EXISTS idx_channels_type_status 
ON channels(channel_type, channel_status);

-- 复合索引：按供应商、状态查询
CREATE INDEX IF NOT EXISTS idx_channels_vendor_status 
ON channels(vendor, channel_status);

-- 复合索引：按余额、警报状态查询
CREATE INDEX IF NOT EXISTS idx_channels_balance_alert 
ON channels(current_balance, balance_alert_enabled);

-- 复合索引：按优先级、状态查询
CREATE INDEX IF NOT EXISTS idx_channels_priority_status 
ON channels(priority_level, channel_status);

-- 4. 消息模板表索引优化
-- 复合索引：按类型、状态查询
CREATE INDEX IF NOT EXISTS idx_templates_type_status 
ON message_templates(template_type, template_status);

-- 复合索引：按创建者、状态查询
CREATE INDEX IF NOT EXISTS idx_templates_creator_status 
ON message_templates(creator_id, template_status);

-- 复合索引：按版本、创建时间查询
CREATE INDEX IF NOT EXISTS idx_templates_version_time 
ON message_templates(version, created_time);

-- 5. 分发规则表索引优化
-- 复合索引：按状态、优先级查询
CREATE INDEX IF NOT EXISTS idx_rules_status_priority 
ON distribution_rules(rule_status, priority_level);

-- 复合索引：按命中次数、更新时间查询
CREATE INDEX IF NOT EXISTS idx_rules_hits_updated 
ON distribution_rules(hit_count, updated_time);

-- 6. 业务系统表索引优化
-- 复合索引：按状态、创建时间查询
CREATE INDEX IF NOT EXISTS idx_business_systems_status_time 
ON business_systems(access_status, created_time);

-- 7. 余额监控日志表索引优化
-- 复合索引：按通道ID、操作类型、时间查询
CREATE INDEX IF NOT EXISTS idx_balance_monitor_channel_type_time 
ON balance_monitor_logs(channel_id, balance_type, created_time);

-- 复合索引：按操作人、时间查询
CREATE INDEX IF NOT EXISTS idx_balance_monitor_operator_time 
ON balance_monitor_logs(operator_id, created_time);

-- 8. 余额警报日志表索引优化
-- 复合索引：按通道ID、警报类型、解决状态查询
CREATE INDEX IF NOT EXISTS idx_balance_alert_channel_type_resolved 
ON balance_alert_logs(channel_id, alert_type, is_resolved);

-- 复合索引：按解决状态、创建时间查询
CREATE INDEX IF NOT EXISTS idx_balance_alert_resolved_time 
ON balance_alert_logs(is_resolved, created_time);

-- 9. 模板测试记录表索引优化
-- 复合索引：按模板ID、测试状态查询
CREATE INDEX IF NOT EXISTS idx_template_tests_template_status 
ON template_tests(template_id, test_status);

-- 复合索引：按测试状态、创建时间查询
CREATE INDEX IF NOT EXISTS idx_template_tests_status_time 
ON template_tests(test_status, created_time);

-- 10. 变量库表索引优化
-- 复合索引：按分类、系统变量查询
CREATE INDEX IF NOT EXISTS idx_variable_library_category_system 
ON variable_library(category, is_system);

-- 复合索引：按数据类型、出现次数查询
CREATE INDEX IF NOT EXISTS idx_variable_library_type_occurrence 
ON variable_library(data_type, occurrence_count);

-- 11. 变量映射表索引优化
-- 复合索引：按模板ID、映射类型查询
CREATE INDEX IF NOT EXISTS idx_variable_mappings_template_type 
ON variable_mappings(template_id, mapping_type);

-- 复合索引：按优先级、创建时间查询
CREATE INDEX IF NOT EXISTS idx_variable_mappings_priority_time 
ON variable_mappings(priority, created_time);

-- 12. 消息样例库表索引优化
-- 复合索引：按消息类型、创建时间查询
CREATE INDEX IF NOT EXISTS idx_message_samples_type_time 
ON message_samples(message_type, created_time);

-- 13. 规则变更日志表索引优化
-- 复合索引：按规则ID、变更类型查询
CREATE INDEX IF NOT EXISTS idx_rule_change_logs_rule_type 
ON rule_change_logs(rule_id, change_type);

-- 复合索引：按操作人、时间查询
CREATE INDEX IF NOT EXISTS idx_rule_change_logs_operator_time 
ON rule_change_logs(operator_id, created_time);

-- 14. 系统配置表索引优化
-- 复合索引：按配置类型、键名查询
CREATE INDEX IF NOT EXISTS idx_system_configs_type_key 
ON system_configs(config_type, config_key);

-- 15. 部分索引（针对特定条件的优化）
-- 只对启用状态的规则创建索引
CREATE INDEX IF NOT EXISTS idx_rules_enabled_only 
ON distribution_rules(priority_level, hit_count) 
WHERE rule_status = 'enabled';

-- 只对启用状态的通道创建索引
CREATE INDEX IF NOT EXISTS idx_channels_enabled_only 
ON channels(priority_level, current_balance) 
WHERE channel_status = 'enabled';

-- 只对启用状态的模板创建索引
CREATE INDEX IF NOT EXISTS idx_templates_enabled_only 
ON message_templates(template_type, version) 
WHERE template_status = 'enabled';

-- 只对未解决状态的警报创建索引
CREATE INDEX IF NOT EXISTS idx_balance_alerts_unresolved_only 
ON balance_alert_logs(channel_id, alert_type, created_time) 
WHERE is_resolved = FALSE;

-- 16. 全文搜索索引（如果需要文本搜索功能）
-- 消息内容全文搜索索引
CREATE INDEX IF NOT EXISTS idx_messages_content_fulltext 
ON messages USING gin(to_tsvector('chinese', message_content));

-- 模板内容全文搜索索引
CREATE INDEX IF NOT EXISTS idx_templates_content_fulltext 
ON message_templates USING gin(to_tsvector('chinese', template_content::text));

-- 17. 统计查询优化索引
-- 按时间分组的统计查询索引
CREATE INDEX IF NOT EXISTS idx_messages_date_stats 
ON messages(date_trunc('day', created_time), message_status);

CREATE INDEX IF NOT EXISTS idx_send_logs_date_stats 
ON message_send_logs(date_trunc('day', send_time), send_status);

-- 18. 清理和优化
-- 分析表以更新统计信息
ANALYZE messages;
ANALYZE message_send_logs;
ANALYZE channels;
ANALYZE message_templates;
ANALYZE distribution_rules;
ANALYZE business_systems;
ANALYZE balance_monitor_logs;
ANALYZE balance_alert_logs;
ANALYZE template_tests;
ANALYZE variable_library;
ANALYZE variable_mappings;
ANALYZE message_samples;
ANALYZE rule_change_logs;
ANALYZE system_configs;

-- 显示索引创建结果
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public' 
AND tablename IN (
    'messages', 'message_send_logs', 'channels', 'message_templates',
    'distribution_rules', 'business_systems', 'balance_monitor_logs',
    'balance_alert_logs', 'template_tests', 'variable_library',
    'variable_mappings', 'message_samples', 'rule_change_logs', 'system_configs'
)
ORDER BY tablename, indexname;



