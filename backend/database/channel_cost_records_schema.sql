-- 通道费用记录表
-- 用于记录所有通道的费用相关操作，包括消息发送扣费、充值、手动调整等

CREATE TABLE IF NOT EXISTS channel_cost_records (
    record_id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id VARCHAR(50) NOT NULL,
    channel_name VARCHAR(100) NOT NULL,
    operation_type VARCHAR(20) NOT NULL CHECK (operation_type IN ('deposit', 'withdraw', 'reset', 'usage', 'adjustment', 'refund')),
    amount DECIMAL(12,4) NOT NULL, -- 操作金额，正数表示增加，负数表示减少
    balance_before DECIMAL(12,4) NOT NULL, -- 操作前余额
    balance_after DECIMAL(12,4) NOT NULL, -- 操作后余额
    description TEXT, -- 操作说明
    message_id VARCHAR(50), -- 关联的消息ID（如果是消息发送扣费）
    message_type VARCHAR(20), -- 消息类型（sms, email, wechat等）
    message_count INTEGER DEFAULT 1, -- 消息数量
    cost_per_message DECIMAL(10,4), -- 单条消息成本
    operator_id VARCHAR(50), -- 操作人ID
    operator_name VARCHAR(100), -- 操作人姓名
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_channel_cost_records_channel_id ON channel_cost_records(channel_id);
CREATE INDEX IF NOT EXISTS idx_channel_cost_records_operation_type ON channel_cost_records(operation_type);
CREATE INDEX IF NOT EXISTS idx_channel_cost_records_created_time ON channel_cost_records(created_time);
CREATE INDEX IF NOT EXISTS idx_channel_cost_records_message_id ON channel_cost_records(message_id);

-- 添加外键约束（如果channels表存在）
-- ALTER TABLE channel_cost_records ADD CONSTRAINT fk_channel_cost_records_channel_id 
-- FOREIGN KEY (channel_id) REFERENCES channels(channel_id) ON DELETE CASCADE;

-- 创建触发器，自动更新updated_time
CREATE OR REPLACE FUNCTION update_channel_cost_records_updated_time()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_time = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_channel_cost_records_updated_time
    BEFORE UPDATE ON channel_cost_records
    FOR EACH ROW
    EXECUTE FUNCTION update_channel_cost_records_updated_time();

-- 插入一些示例数据
INSERT INTO channel_cost_records (
    channel_id, 
    channel_name, 
    operation_type, 
    amount, 
    balance_before, 
    balance_after, 
    description, 
    message_type, 
    message_count, 
    cost_per_message, 
    operator_name
) VALUES 
-- 阿里云短信通道的示例记录
('channel_sms_001', '阿里云短信通道', 'deposit', 1000.00, 0.00, 1000.00, '初始充值', NULL, NULL, NULL, '系统管理员'),
('channel_sms_001', '阿里云短信通道', 'usage', -0.05, 1000.00, 999.95, '发送验证码短信', 'sms', 1, 0.0500, '系统'),
('channel_sms_001', '阿里云短信通道', 'usage', -0.10, 999.95, 999.85, '发送通知短信', 'sms', 2, 0.0500, '系统'),
('channel_sms_001', '阿里云短信通道', 'deposit', 500.00, 999.85, 1499.85, '补充充值', NULL, NULL, NULL, '财务管理员'),

-- 腾讯云短信通道的示例记录
('channel_sms_002', '腾讯云短信通道', 'deposit', 1500.00, 0.00, 1500.00, '初始充值', NULL, NULL, NULL, '系统管理员'),
('channel_sms_002', '腾讯云短信通道', 'usage', -0.045, 1500.00, 1499.955, '发送营销短信', 'sms', 1, 0.0450, '系统'),
('channel_sms_002', '腾讯云短信通道', 'usage', -0.135, 1499.955, 1499.82, '批量发送通知', 'sms', 3, 0.0450, '系统'),
('channel_sms_002', '腾讯云短信通道', 'withdraw', -100.00, 1499.82, 1399.82, '手动扣费调整', NULL, NULL, NULL, '系统管理员'),

-- 企业微信通道的示例记录
('channel_wechat_001', '企业微信通道', 'deposit', 200.00, 0.00, 200.00, '初始充值', NULL, NULL, NULL, '系统管理员'),
('channel_wechat_001', '企业微信通道', 'usage', -0.02, 200.00, 199.98, '发送企业通知', 'wechat', 1, 0.0200, '系统'),
('channel_wechat_001', '企业微信通道', 'refund', 50.00, 199.98, 249.98, '费用退还', NULL, NULL, NULL, '系统管理员');

-- 创建视图，用于统计查询
CREATE OR REPLACE VIEW channel_cost_statistics AS
SELECT 
    channel_id,
    channel_name,
    COUNT(*) as total_operations,
    COUNT(CASE WHEN operation_type = 'deposit' THEN 1 END) as deposit_count,
    COUNT(CASE WHEN operation_type = 'usage' THEN 1 END) as usage_count,
    COUNT(CASE WHEN operation_type = 'withdraw' THEN 1 END) as withdraw_count,
    SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END) as total_income,
    SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END) as total_expense,
    SUM(amount) as net_amount,
    MAX(created_time) as last_operation_time
FROM channel_cost_records
GROUP BY channel_id, channel_name;

-- 创建月度统计视图
CREATE OR REPLACE VIEW channel_cost_monthly_statistics AS
SELECT 
    channel_id,
    channel_name,
    DATE_TRUNC('month', created_time) as month,
    COUNT(*) as total_operations,
    COUNT(CASE WHEN operation_type = 'usage' THEN 1 END) as message_count,
    SUM(CASE WHEN operation_type = 'usage' THEN ABS(amount) ELSE 0 END) as usage_cost,
    SUM(CASE WHEN operation_type = 'deposit' THEN amount ELSE 0 END) as total_deposit,
    SUM(amount) as net_amount
FROM channel_cost_records
GROUP BY channel_id, channel_name, DATE_TRUNC('month', created_time)
ORDER BY channel_id, month DESC;

