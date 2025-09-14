-- 为通道费用记录表添加供应商相关字段
-- 支持按供应商管理余额

-- 1. 添加供应商字段到通道费用记录表
ALTER TABLE channel_cost_records 
ADD COLUMN IF NOT EXISTS vendor VARCHAR(50),
ADD COLUMN IF NOT EXISTS vendor_balance_before DECIMAL(12,4),
ADD COLUMN IF NOT EXISTS vendor_balance_after DECIMAL(12,4);

-- 2. 更新现有记录的供应商信息
UPDATE channel_cost_records 
SET vendor = (
    SELECT vendor 
    FROM channels 
    WHERE channels.channel_id = channel_cost_records.channel_id
)
WHERE vendor IS NULL;

-- 3. 创建供应商余额表（用于存储每个供应商的当前余额）
CREATE TABLE IF NOT EXISTS vendor_balances (
    vendor_id VARCHAR(50) PRIMARY KEY,
    vendor_name VARCHAR(100) NOT NULL,
    current_balance DECIMAL(12,4) DEFAULT 0.0000,
    monthly_budget DECIMAL(12,4) DEFAULT 0.0000,
    balance_alert_threshold DECIMAL(12,4) DEFAULT 100.0000,
    balance_alert_enabled BOOLEAN DEFAULT TRUE,
    monthly_usage_count INTEGER DEFAULT 0,
    monthly_usage_amount DECIMAL(12,4) DEFAULT 0.0000,
    last_balance_update TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_vendor_balances_updated_time()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_time = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_vendor_balances_updated_time 
    BEFORE UPDATE ON vendor_balances 
    FOR EACH ROW 
    EXECUTE FUNCTION update_vendor_balances_updated_time();

-- 5. 初始化供应商余额数据
INSERT INTO vendor_balances (vendor_id, vendor_name, current_balance, monthly_budget, balance_alert_threshold)
SELECT DISTINCT 
    vendor,
    vendor,
    COALESCE(MAX(vendor_balance_after), 0.0000) as current_balance,
    1000.0000 as monthly_budget,
    100.0000 as balance_alert_threshold
FROM channel_cost_records 
WHERE vendor IS NOT NULL
GROUP BY vendor
ON CONFLICT (vendor_id) DO UPDATE SET
    current_balance = EXCLUDED.current_balance,
    updated_time = CURRENT_TIMESTAMP;

-- 6. 创建索引
CREATE INDEX IF NOT EXISTS idx_channel_cost_records_vendor ON channel_cost_records(vendor);
CREATE INDEX IF NOT EXISTS idx_vendor_balances_status ON vendor_balances(status);

-- 7. 显示迁移结果
SELECT 
    '迁移完成' as status,
    COUNT(*) as total_vendors,
    '供应商余额表已初始化' as message
FROM vendor_balances;

