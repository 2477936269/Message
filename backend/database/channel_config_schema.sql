-- 通道配置表设计
-- 用于存储不同类型通道的差异化参数配置

CREATE TABLE IF NOT EXISTS channel_configs (
    id VARCHAR(50) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    config_name VARCHAR(100) NOT NULL COMMENT '配置名称，如"阿里云短信配置"',
    channel_id VARCHAR(50) NOT NULL COMMENT '关联通道ID',
    supplier VARCHAR(50) COMMENT '供应商名称',
    params JSONB NOT NULL DEFAULT '{}' COMMENT '动态参数配置，键值对形式',
    status VARCHAR(20) DEFAULT 'enabled' CHECK (status IN ('enabled', 'disabled')) COMMENT '配置状态：启用/禁用',
    remark TEXT COMMENT '备注说明',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- 外键约束
    CONSTRAINT fk_channel_configs_channel_id FOREIGN KEY (channel_id) REFERENCES channels(channel_id) ON DELETE CASCADE,
    
    -- 索引
    CONSTRAINT uk_channel_configs_name UNIQUE (config_name)
);

-- 创建索引
CREATE INDEX idx_channel_configs_channel_id ON channel_configs(channel_id);
CREATE INDEX idx_channel_configs_supplier ON channel_configs(supplier);
CREATE INDEX idx_channel_configs_status ON channel_configs(status);
CREATE INDEX idx_channel_configs_created_at ON channel_configs(created_at);

-- 插入示例数据
INSERT INTO channel_configs (config_name, channel_id, supplier, params, status, remark) VALUES
('阿里云短信配置', 'sms_001', '阿里云', '{"accessKeyId": "LTAI_xxx", "accessKeySecret": "xxx", "signName": "企业通知", "templateCode": "SMS_123456"}', 'enabled', '阿里云短信服务配置'),
('腾讯云短信配置', 'sms_002', '腾讯云', '{"secretId": "xxx", "secretKey": "xxx", "sdkAppId": "xxx", "signName": "企业通知"}', 'enabled', '腾讯云短信服务配置'),
('企业邮箱配置', 'email_001', '自建', '{"smtpHost": "smtp.company.com", "smtpPort": 465, "username": "notice@company.com", "password": "xxx", "ssl": true}', 'disabled', '企业自建邮件服务器配置'),
('SendGrid邮件配置', 'email_002', 'SendGrid', '{"apiKey": "xxx", "fromEmail": "marketing@company.com", "fromName": "企业营销"}', 'enabled', 'SendGrid营销邮件配置'),
('企业微信配置', 'wechat_001', '企业微信', '{"corpId": "ww_xxx", "agentId": "1000001", "secret": "xxx", "apiUrl": "https://qyapi.weixin.qq.com"}', 'enabled', '企业微信应用配置'),
('钉钉配置', 'dingtalk_001', '钉钉', '{"appKey": "xxx", "appSecret": "xxx", "agentId": "xxx", "apiUrl": "https://oapi.dingtalk.com"}', 'enabled', '钉钉应用配置');

-- 更新触发器
CREATE OR REPLACE FUNCTION update_channel_configs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_channel_configs_updated_at
    BEFORE UPDATE ON channel_configs
    FOR EACH ROW
    EXECUTE FUNCTION update_channel_configs_updated_at();






