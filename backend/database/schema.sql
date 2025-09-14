-- 消息分发系统数据库Schema设计
-- 数据库连接: postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public

-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 删除现有表（如果存在）
DROP TABLE IF EXISTS message_send_logs CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS distribution_rules CASCADE;
DROP TABLE IF EXISTS message_templates CASCADE;
DROP TABLE IF EXISTS channels CASCADE;
DROP TABLE IF EXISTS business_systems CASCADE;
DROP TABLE IF EXISTS rule_change_logs CASCADE;
DROP TABLE IF EXISTS system_configs CASCADE;

-- 1. 业务系统表
CREATE TABLE business_systems (
    system_id VARCHAR(50) PRIMARY KEY,
    system_name VARCHAR(100) NOT NULL,
    system_description TEXT,
    access_status VARCHAR(20) DEFAULT 'active' CHECK (access_status IN ('active', 'pending', 'disabled')),
    allowed_interfaces JSONB, -- 可调用接口列表: ["message.send:full","rule.query:read"]
    api_key VARCHAR(255) NOT NULL, -- 加密存储的接口密钥
    callback_config JSONB, -- 回调配置: {"callbackUrl":"https://xxx.com/callback","signSecret":"xxx"}
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. 通道表
CREATE TABLE channels (
    channel_id VARCHAR(50) PRIMARY KEY,
    channel_name VARCHAR(100) NOT NULL,
    channel_type VARCHAR(20) NOT NULL CHECK (channel_type IN ('sms', 'email', 'wechat', 'dingtalk', 'webhook')),
    channel_status VARCHAR(20) DEFAULT 'enabled' CHECK (channel_status IN ('enabled', 'maintenance', 'disabled')),
    vendor VARCHAR(50), -- 厂商信息: "阿里云", "腾讯云"
    connection_config JSONB NOT NULL, -- 连接参数: {"apiUrl": "https://xxx", "accessKeyId": "xxx", "signature": "xxx"}
    format_limits JSONB, -- 格式限制: {"maxLength":70,"supportRichText":false,"fileSizeLimit":0}
    allowed_systems TEXT[], -- 允许使用该通道的业务系统ID列表
    priority_level INTEGER DEFAULT 0, -- 通道优先级，数字越小优先级越高
    -- 新增：价格和余额监控字段
    cost_per_message DECIMAL(10,4) DEFAULT 0.0000, -- 单条消息成本(元)
    monthly_budget DECIMAL(12,2) DEFAULT 0.00, -- 月度预算(元)
    current_balance DECIMAL(12,2) DEFAULT 0.00, -- 当前余额(元)
    balance_alert_threshold DECIMAL(12,2) DEFAULT 100.00, -- 余额警报阈值(元)
    balance_alert_enabled BOOLEAN DEFAULT TRUE, -- 是否启用余额警报
    monthly_usage_count INTEGER DEFAULT 0, -- 月度使用次数
    monthly_usage_amount DECIMAL(12,2) DEFAULT 0.00, -- 月度使用金额
    last_balance_update TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, -- 最后余额更新时间
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. 消息模板表（增强版）
CREATE TABLE message_templates (
    template_id VARCHAR(50) PRIMARY KEY,
    template_name VARCHAR(100) NOT NULL,
    template_type VARCHAR(50) NOT NULL CHECK (template_type IN ('wechat', 'sms', 'wecom', 'dingtalk', 'multi')), -- 新增multi类型
    applicable_scenario VARCHAR(100) NOT NULL,
    template_content JSONB NOT NULL, -- 按通道存储多版本内容
    template_variables JSONB, -- 变量列表: [{"name":"meetingName","type":"string","desc":"会议名称"}]
    template_status VARCHAR(20) DEFAULT 'enabled' CHECK (template_status IN ('enabled', 'disabled', 'draft')),
    version DECIMAL(3, 1) DEFAULT 1.0,
    creator_id VARCHAR(50),
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 新增：智能变量库表
CREATE TABLE variable_library (
    variable_id VARCHAR(50) PRIMARY KEY,
    variable_name VARCHAR(100) NOT NULL UNIQUE, -- 标准变量名，如userName
    source_fields JSONB NOT NULL, -- 来源字段集合: ["username", "user_name", "nickname"]
    description TEXT,
    data_type VARCHAR(20) NOT NULL CHECK (data_type IN ('string', 'number', 'boolean', 'date', 'array', 'object')),
    example_value TEXT,
    occurrence_count INTEGER DEFAULT 0, -- 出现次数
    related_types TEXT[], -- 关联消息类型: ["订单消息", "会员消息"]
    category VARCHAR(50) DEFAULT 'uncategorized', -- 变量分类
    is_system BOOLEAN DEFAULT FALSE, -- 是否为系统变量
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 新增：变量映射规则表
CREATE TABLE variable_mappings (
    mapping_id VARCHAR(50) PRIMARY KEY,
    template_id VARCHAR(50) NOT NULL REFERENCES message_templates(template_id) ON DELETE CASCADE,
    source_pattern VARCHAR(200) NOT NULL, -- 源字段模式，如"username|user_name|nickname"
    target_variable VARCHAR(100) NOT NULL, -- 目标变量名
    mapping_type VARCHAR(20) DEFAULT 'exact' CHECK (mapping_type IN ('exact', 'regex', 'semantic')),
    priority INTEGER DEFAULT 0, -- 映射优先级
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 新增：消息样例库表
CREATE TABLE message_samples (
    sample_id VARCHAR(50) PRIMARY KEY,
    message_type VARCHAR(50) NOT NULL, -- 消息类型
    sample_name VARCHAR(100) NOT NULL,
    sample_data JSONB NOT NULL, -- 样例数据
    extracted_fields JSONB, -- 提取的字段信息
    variable_suggestions JSONB, -- 变量建议
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 新增：余额监控记录表
CREATE TABLE balance_monitor_logs (
    log_id VARCHAR(50) PRIMARY KEY,
    channel_id VARCHAR(50) NOT NULL REFERENCES channels(channel_id) ON DELETE CASCADE,
    balance_type VARCHAR(20) NOT NULL CHECK (balance_type IN ('deposit', 'withdraw', 'alert', 'reset')), -- 余额操作类型
    amount DECIMAL(12,2) NOT NULL, -- 操作金额
    balance_before DECIMAL(12,2) NOT NULL, -- 操作前余额
    balance_after DECIMAL(12,2) NOT NULL, -- 操作后余额
    description TEXT, -- 操作描述
    operator_id VARCHAR(50), -- 操作人ID
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 新增：余额警报记录表
CREATE TABLE balance_alert_logs (
    alert_id VARCHAR(50) PRIMARY KEY,
    channel_id VARCHAR(50) NOT NULL REFERENCES channels(channel_id) ON DELETE CASCADE,
    alert_type VARCHAR(20) NOT NULL CHECK (alert_type IN ('low_balance', 'budget_exceeded', 'usage_warning')), -- 警报类型
    current_balance DECIMAL(12,2) NOT NULL, -- 当前余额
    threshold_value DECIMAL(12,2) NOT NULL, -- 阈值
    alert_message TEXT NOT NULL, -- 警报消息
    is_resolved BOOLEAN DEFAULT FALSE, -- 是否已解决
    resolved_time TIMESTAMP WITH TIME ZONE, -- 解决时间
    resolved_by VARCHAR(50), -- 解决人
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 新增：模板测试记录表
CREATE TABLE template_tests (
    test_id VARCHAR(50) PRIMARY KEY,
    template_id VARCHAR(50) NOT NULL REFERENCES message_templates(template_id) ON DELETE CASCADE,
    test_data JSONB NOT NULL, -- 测试数据
    test_result JSONB, -- 测试结果
    channel_results JSONB, -- 各渠道结果
    test_status VARCHAR(20) DEFAULT 'pending' CHECK (test_status IN ('pending', 'success', 'failed')),
    error_message TEXT,
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. 分发规则表
CREATE TABLE distribution_rules (
    rule_id VARCHAR(50) PRIMARY KEY,
    rule_name VARCHAR(100) NOT NULL,
    rule_status VARCHAR(20) DEFAULT 'enabled' CHECK (rule_status IN ('enabled', 'disabled')),
    match_conditions JSONB NOT NULL, -- 匹配条件: {"messageTypes":["work"],"urgencyLevels":["urgent"],"senderPatterns":["system_*"]}
    execution_strategy JSONB NOT NULL, -- 执行策略: {"channels":[{"channelId":"sms_001","priority":1,"retryTimes":3,"timeout":5000}]}
    format_conversion JSONB, -- 格式转换策略: {"sms":{"maxLength":70,"truncate":true},"email":{"addFooter":true,"footerText":"企业通知"}}
    priority_level INTEGER DEFAULT 0, -- 规则优先级，数字越小优先级越高
    is_default BOOLEAN DEFAULT FALSE, -- 是否为默认规则
    hit_count INTEGER DEFAULT 0, -- 命中次数统计
    avg_execution_time INTEGER DEFAULT 0, -- 平均执行时间(毫秒)
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. 消息主表
CREATE TABLE messages (
    message_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id VARCHAR(50) NOT NULL REFERENCES business_systems(system_id),
    sender_name VARCHAR(100) NOT NULL,
    message_content TEXT NOT NULL, -- 核心文本信息，支持富文本格式
    channel_content JSONB, -- 针对不同通道的适配内容: {"sms":"精简文本","email":"HTML内容","wechat":{"title":"标题","content":"内容"}}
    message_type VARCHAR(50) NOT NULL,
    urgency_level VARCHAR(20) NOT NULL CHECK (urgency_level IN ('urgent', 'normal', 'low')),
    receiver_id VARCHAR(50) NOT NULL,
    receiver_type VARCHAR(20) NOT NULL CHECK (receiver_type IN ('user', 'system', 'department')),
    receiver_contacts JSONB NOT NULL, -- 接收方联系方式: [{"contactType":"phone","contactValue":"13800138000"}]
    ext_info JSONB, -- 扩展信息
    template_id VARCHAR(50) REFERENCES message_templates(template_id),
    template_variables JSONB, -- 模板变量
    message_status VARCHAR(20) DEFAULT 'pending' CHECK (message_status IN ('pending', 'sending', 'sent', 'failed', 'read', 'processed', 'recalled')),
    channel_send_status JSONB, -- 各通道发送状态: {"sms":"success","wechat":"pending","email":"failed"}
    matched_rule_id VARCHAR(50) REFERENCES distribution_rules(rule_id),
    callback_config JSONB, -- 回调配置
    is_recalled BOOLEAN DEFAULT FALSE, -- 是否已撤回
    recall_time TIMESTAMP WITH TIME ZONE, -- 撤回时间
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. 消息发送记录表 (记录每个通道的发送详情)
CREATE TABLE message_send_logs (
    log_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL REFERENCES messages(message_id) ON DELETE CASCADE,
    channel_id VARCHAR(50) NOT NULL REFERENCES channels(channel_id),
    channel_type VARCHAR(20) NOT NULL,
    send_status VARCHAR(20) NOT NULL CHECK (send_status IN ('pending', 'sending', 'success', 'failed', 'timeout')),
    send_content TEXT, -- 发送的实际内容(可能经过格式转换)
    retry_count INTEGER DEFAULT 0,
    max_retry_count INTEGER DEFAULT 3,
    timeout_ms INTEGER DEFAULT 5000,
    send_time TIMESTAMP WITH TIME ZONE,
    response_time TIMESTAMP WITH TIME ZONE,
    response_data JSONB, -- 通道返回的响应数据
    error_message TEXT, -- 失败原因
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. 规则变更日志表
CREATE TABLE rule_change_logs (
    log_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_id VARCHAR(50) NOT NULL,
    change_type VARCHAR(20) NOT NULL CHECK (change_type IN ('create', 'update', 'delete', 'enable', 'disable')),
    change_content JSONB, -- 变更内容
    operator_id VARCHAR(50), -- 操作人ID
    operator_name VARCHAR(100), -- 操作人姓名
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. 系统配置表
CREATE TABLE system_configs (
    config_key VARCHAR(100) PRIMARY KEY,
    config_value JSONB NOT NULL,
    config_description TEXT,
    config_type VARCHAR(50) DEFAULT 'general',
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_message_type ON messages(message_type);
CREATE INDEX idx_messages_urgency_level ON messages(urgency_level);
CREATE INDEX idx_messages_status ON messages(message_status);
CREATE INDEX idx_messages_created_time ON messages(created_time);
CREATE INDEX idx_messages_receiver_id ON messages(receiver_id);

CREATE INDEX idx_send_logs_message_id ON message_send_logs(message_id);
CREATE INDEX idx_send_logs_channel_id ON message_send_logs(channel_id);
CREATE INDEX idx_send_logs_status ON message_send_logs(send_status);
CREATE INDEX idx_send_logs_send_time ON message_send_logs(send_time);

CREATE INDEX idx_distribution_rules_status ON distribution_rules(rule_status);
CREATE INDEX idx_distribution_rules_priority ON distribution_rules(priority_level);

-- 新增：余额监控相关索引
CREATE INDEX idx_channels_current_balance ON channels(current_balance);
CREATE INDEX idx_channels_balance_alert_enabled ON channels(balance_alert_enabled);
CREATE INDEX idx_balance_monitor_logs_channel_id ON balance_monitor_logs(channel_id);
CREATE INDEX idx_balance_monitor_logs_created_time ON balance_monitor_logs(created_time);
CREATE INDEX idx_balance_alert_logs_channel_id ON balance_alert_logs(channel_id);
CREATE INDEX idx_balance_alert_logs_is_resolved ON balance_alert_logs(is_resolved);
CREATE INDEX idx_balance_alert_logs_created_time ON balance_alert_logs(created_time);

CREATE INDEX idx_channels_type ON channels(channel_type);
CREATE INDEX idx_channels_status ON channels(channel_status);

CREATE INDEX idx_variable_library_category ON variable_library(category);
CREATE INDEX idx_variable_library_related_types ON variable_library USING GIN(related_types);
CREATE INDEX idx_variable_mappings_template_id ON variable_mappings(template_id);
CREATE INDEX idx_message_samples_message_type ON message_samples(message_type);
CREATE INDEX idx_template_tests_template_id ON template_tests(template_id);

-- 创建触发器函数用于更新 updated_time
CREATE OR REPLACE FUNCTION update_updated_time_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_time = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为需要的表创建触发器
CREATE TRIGGER update_business_systems_updated_time BEFORE UPDATE ON business_systems FOR EACH ROW EXECUTE FUNCTION update_updated_time_column();
CREATE TRIGGER update_channels_updated_time BEFORE UPDATE ON channels FOR EACH ROW EXECUTE FUNCTION update_updated_time_column();
CREATE TRIGGER update_message_templates_updated_time BEFORE UPDATE ON message_templates FOR EACH ROW EXECUTE FUNCTION update_updated_time_column();
CREATE TRIGGER update_distribution_rules_updated_time BEFORE UPDATE ON distribution_rules FOR EACH ROW EXECUTE FUNCTION update_updated_time_column();
CREATE TRIGGER update_messages_updated_time BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION update_updated_time_column();
CREATE TRIGGER update_message_send_logs_updated_time BEFORE UPDATE ON message_send_logs FOR EACH ROW EXECUTE FUNCTION update_updated_time_column();
CREATE TRIGGER update_system_configs_updated_time BEFORE UPDATE ON system_configs FOR EACH ROW EXECUTE FUNCTION update_updated_time_column();

-- 插入初始数据
INSERT INTO system_configs (config_key, config_value, config_description, config_type) VALUES
('default_retry_times', '3', '默认重试次数', 'message'),
('default_timeout_ms', '5000', '默认超时时间(毫秒)', 'message'),
('max_batch_size', '100', '批量发送最大数量', 'message'),
('callback_timeout_ms', '3000', '回调超时时间(毫秒)', 'callback'),
('max_message_length', '10000', '消息最大长度', 'message'),
('enable_message_recall', 'true', '是否启用消息撤回功能', 'message'),
('recall_timeout_hours', '24', '消息撤回超时时间(小时)', 'message'),
('enable_audit_log', 'true', '是否启用审计日志', 'system'),
('enable_rate_limit', 'true', '是否启用接口限流', 'system'),
('rate_limit_per_minute', '1000', '每分钟接口调用限制', 'system'),
('enable_ssl_verify', 'false', '是否启用SSL证书验证', 'system'),
('log_retention_days', '90', '日志保留天数', 'system');

-- 插入示例业务系统
INSERT INTO business_systems (system_id, system_name, system_description, allowed_interfaces, api_key, callback_config) VALUES
('system_001', '人事管理系统', '处理员工相关通知', '["message.send:full", "message.query:read"]', 'encrypted_key_001', '{"callbackUrl": "https://hr.company.com/callback", "signSecret": "hr_secret_001"}'),
('system_002', '财务系统', '财务相关通知', '["message.send:full"]', 'encrypted_key_002', '{"callbackUrl": "https://finance.company.com/callback", "signSecret": "finance_secret_001"}'),
('system_003', 'IT运维系统', '系统监控和告警', '["message.send:full", "message.query:read", "rule.query:read"]', 'encrypted_key_003', '{"callbackUrl": "https://it.company.com/callback", "signSecret": "it_secret_001"}'),
('system_004', '客户关系系统', '客户通知和营销', '["message.send:full"]', 'encrypted_key_004', '{"callbackUrl": "https://crm.company.com/callback", "signSecret": "crm_secret_001"}'),
('system_005', '供应链系统', '供应商和物流通知', '["message.send:full", "message.query:read"]', 'encrypted_key_005', '{"callbackUrl": "https://scm.company.com/callback", "signSecret": "scm_secret_001"}');

-- 插入示例通道
INSERT INTO channels (channel_id, channel_name, channel_type, vendor, connection_config, format_limits, allowed_systems) VALUES
('sms_001', '阿里云短信通道', 'sms', '阿里云', '{"apiUrl": "https://dysmsapi.aliyuncs.com", "accessKeyId": "LTAI_xxx", "accessKeySecret": "xxx", "signature": "企业通知"}', '{"maxLength": 70, "supportRichText": false, "fileSizeLimit": 0}', '{"system_001", "system_002", "system_003"}'),
('sms_002', '腾讯云短信通道', 'sms', '腾讯云', '{"apiUrl": "https://sms.tencentcloudapi.com", "secretId": "xxx", "secretKey": "xxx", "sdkAppId": "xxx", "signature": "企业通知"}', '{"maxLength": 70, "supportRichText": false, "fileSizeLimit": 0}', '{"system_004", "system_005"}'),
('email_001', '企业邮箱通道', 'email', '企业邮箱', '{"smtpHost": "smtp.company.com", "smtpPort": 465, "username": "notice@company.com", "password": "xxx", "ssl": true}', '{"maxLength": 10000, "supportRichText": true, "fileSizeLimit": 10485760}', '{"system_001", "system_002", "system_003", "system_004", "system_005"}'),
('email_002', '营销邮件通道', 'email', 'SendGrid', '{"apiUrl": "https://api.sendgrid.com/v3/mail/send", "apiKey": "xxx", "fromEmail": "marketing@company.com"}', '{"maxLength": 15000, "supportRichText": true, "fileSizeLimit": 20971520}', '{"system_004"}'),
('wechat_001', '企业微信通道', 'wechat', '企业微信', '{"corpId": "ww_xxx", "agentId": "1000001", "secret": "xxx", "apiUrl": "https://qyapi.weixin.qq.com"}', '{"maxLength": 2048, "supportRichText": true, "fileSizeLimit": 2097152}', '{"system_001", "system_002", "system_003", "system_004", "system_005"}'),
('dingtalk_001', '钉钉通道', 'dingtalk', '钉钉', '{"appKey": "xxx", "appSecret": "xxx", "agentId": "xxx", "apiUrl": "https://oapi.dingtalk.com"}', '{"maxLength": 5000, "supportRichText": true, "fileSizeLimit": 10485760}', '{"system_001", "system_002", "system_003"}'),
('webhook_001', 'Webhook通道', 'webhook', '自定义', '{"webhookUrl": "https://api.company.com/webhook", "method": "POST", "headers": {"Content-Type": "application/json"}}', '{"maxLength": 10000, "supportRichText": true, "fileSizeLimit": 0}', '{"system_003", "system_005"}');

-- 插入示例消息模板
INSERT INTO message_templates (template_id, template_name, template_type, applicable_scenario, template_content, template_variables) VALUES
('tpl_001', '会议通知模板', 'wechat', 'work', '{"sms": "【${signature}】会议提醒：${meetingName}将于${time}开始", "email": "<h3>会议提醒</h3><p>${meetingName}将于${time}开始</p><p>地点：${location}</p>", "wechat": {"title": "会议提醒", "content": "${meetingName}将于${time}开始", "url": "${link}"}}', '[{"name": "meetingName", "type": "string", "desc": "会议名称"}, {"name": "time", "type": "datetime", "desc": "会议时间"}, {"name": "location", "type": "string", "desc": "会议地点"}, {"name": "link", "type": "string", "desc": "会议链接"}]'),
('tpl_002', '系统告警模板', 'dingtalk', 'alert', '{"sms": "【${signature}】系统告警：${systemName}出现${alertType}异常", "email": "<h3>系统告警</h3><p>系统：${systemName}</p><p>告警类型：${alertType}</p><p>告警内容：${alertContent}</p><p>时间：${alertTime}</p>", "wechat": {"title": "系统告警", "content": "${systemName}出现${alertType}异常", "url": "${detailUrl}"}}', '[{"name": "systemName", "type": "string", "desc": "系统名称"}, {"name": "alertType", "type": "string", "desc": "告警类型"}, {"name": "alertContent", "type": "string", "desc": "告警内容"}, {"name": "alertTime", "type": "datetime", "desc": "告警时间"}, {"name": "detailUrl", "type": "string", "desc": "详情链接"}]'),
('tpl_003', '营销活动模板', 'wecom', 'marketing', '{"sms": "【${signature}】${activityName}活动开始啦！${description}，详情点击：${link}", "email": "<h3>${activityName}</h3><p>${description}</p><p>活动时间：${startTime} - ${endTime}</p><p><a href=\"${link}\">立即参与</a></p>", "wechat": {"title": "${activityName}", "content": "${description}", "url": "${link}"}}', '[{"name": "activityName", "type": "string", "desc": "活动名称"}, {"name": "description", "type": "string", "desc": "活动描述"}, {"name": "startTime", "type": "datetime", "desc": "开始时间"}, {"name": "endTime", "type": "datetime", "desc": "结束时间"}, {"name": "link", "type": "string", "desc": "活动链接"}]'),
('tpl_004', '订单通知模板', 'sms', 'order', '{"sms": "【${signature}】您的订单${orderNo}已${orderStatus}，金额：${amount}元", "email": "<h3>订单状态更新</h3><p>订单号：${orderNo}</p><p>状态：${orderStatus}</p><p>金额：${amount}元</p><p>时间：${updateTime}</p>", "wechat": {"title": "订单状态更新", "content": "订单${orderNo}已${orderStatus}", "url": "${orderUrl}"}}', '[{"name": "orderNo", "type": "string", "desc": "订单号"}, {"name": "orderStatus", "type": "string", "desc": "订单状态"}, {"name": "amount", "type": "decimal", "desc": "订单金额"}, {"name": "updateTime", "type": "datetime", "desc": "更新时间"}, {"name": "orderUrl", "type": "string", "desc": "订单详情链接"}]');

-- 插入示例分发规则
INSERT INTO distribution_rules (rule_id, rule_name, match_conditions, execution_strategy, format_conversion, priority_level, is_default) VALUES
-- 工作通知规则
('rule_001', '紧急工作通知规则', '{"messageTypes": ["work"], "urgencyLevels": ["urgent"]}', '{"channels": [{"channelId": "sms_001", "priority": 1, "retryTimes": 3, "timeout": 5000}, {"channelId": "wechat_001", "priority": 2, "retryTimes": 2, "timeout": 3000}, {"channelId": "email_001", "priority": 3, "retryTimes": 1, "timeout": 10000}]}', '{"sms": {"maxLength": 70, "truncate": true}, "email": {"addFooter": true, "footerText": "企业通知"}}', 1, false),
('rule_002', '一般工作通知规则', '{"messageTypes": ["work"], "urgencyLevels": ["normal"]}', '{"channels": [{"channelId": "wechat_001", "priority": 1, "retryTimes": 2, "timeout": 3000}, {"channelId": "email_001", "priority": 2, "retryTimes": 1, "timeout": 10000}]}', '{"email": {"addFooter": true, "footerText": "企业通知"}}', 2, false),
('rule_003', '低优先级工作通知规则', '{"messageTypes": ["work"], "urgencyLevels": ["low"]}', '{"channels": [{"channelId": "wechat_001", "priority": 1, "retryTimes": 1, "timeout": 3000}]}', '{}', 3, false),

-- 系统告警规则
('rule_004', '紧急系统告警规则', '{"messageTypes": ["alert"], "urgencyLevels": ["urgent"]}', '{"channels": [{"channelId": "sms_001", "priority": 1, "retryTimes": 3, "timeout": 5000}, {"channelId": "wechat_001", "priority": 2, "retryTimes": 2, "timeout": 3000}, {"channelId": "dingtalk_001", "priority": 3, "retryTimes": 2, "timeout": 3000}]}', '{"sms": {"maxLength": 70, "truncate": true}}', 1, false),
('rule_005', '一般系统告警规则', '{"messageTypes": ["alert"], "urgencyLevels": ["normal"]}', '{"channels": [{"channelId": "wechat_001", "priority": 1, "retryTimes": 2, "timeout": 3000}, {"channelId": "dingtalk_001", "priority": 2, "retryTimes": 1, "timeout": 3000}]}', '{}', 4, false),

-- 营销活动规则
('rule_006', '营销活动规则', '{"messageTypes": ["marketing"]}', '{"channels": [{"channelId": "email_002", "priority": 1, "retryTimes": 2, "timeout": 10000}, {"channelId": "wechat_001", "priority": 2, "retryTimes": 1, "timeout": 3000}]}', '{"email": {"addFooter": true, "footerText": "营销活动"}}', 5, false),

-- 订单通知规则
('rule_007', '订单通知规则', '{"messageTypes": ["order"]}', '{"channels": [{"channelId": "wechat_001", "priority": 1, "retryTimes": 2, "timeout": 3000}, {"channelId": "email_001", "priority": 2, "retryTimes": 1, "timeout": 10000}]}', '{"email": {"addFooter": true, "footerText": "订单通知"}}', 6, false),

-- 特定系统规则
('rule_008', 'IT系统专属规则', '{"messageTypes": ["alert"], "senderPatterns": ["system_003"]}', '{"channels": [{"channelId": "webhook_001", "priority": 1, "retryTimes": 3, "timeout": 5000}, {"channelId": "sms_001", "priority": 2, "retryTimes": 2, "timeout": 5000}]}', '{}', 2, false),
('rule_009', 'CRM系统专属规则', '{"messageTypes": ["marketing"], "senderPatterns": ["system_004"]}', '{"channels": [{"channelId": "email_002", "priority": 1, "retryTimes": 2, "timeout": 10000}, {"channelId": "sms_002", "priority": 2, "retryTimes": 1, "timeout": 5000}]}', '{"sms": {"maxLength": 70, "truncate": true}}', 3, false),

-- 默认规则
('rule_default', '默认通知规则', '{}', '{"channels": [{"channelId": "wechat_001", "priority": 1, "retryTimes": 1, "timeout": 3000}]}', '{}', 999, true);
