-- 添加wecom通道类型支持
-- 执行时间: 2024-01-15

-- 1. 更新通道表的channel_type约束，添加wecom类型
ALTER TABLE channels DROP CONSTRAINT IF EXISTS channels_channel_type_check;
ALTER TABLE channels ADD CONSTRAINT channels_channel_type_check 
CHECK (channel_type IN ('sms', 'email', 'wechat', 'wecom', 'dingtalk', 'webhook'));

-- 2. 验证更新
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'channels' AND column_name = 'channel_type';

-- 3. 显示当前支持的通道类型
SELECT DISTINCT channel_type FROM channels ORDER BY channel_type;



