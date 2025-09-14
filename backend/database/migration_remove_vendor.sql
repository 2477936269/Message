-- 数据库迁移脚本：移除通道表中的vendor字段
-- 执行时间：2025-01-13
-- 目的：优化供应商字段重复问题，统一由配置表管理供应商信息

-- 1. 备份现有数据
CREATE TABLE IF NOT EXISTS channels_backup_20250113 AS 
SELECT * FROM channels;

-- 2. 验证备份数据
SELECT COUNT(*) as backup_count FROM channels_backup_20250113;

-- 3. 移除vendor字段
-- 注意：PostgreSQL中移除字段的语法
ALTER TABLE channels DROP COLUMN IF EXISTS vendor;

-- 4. 验证字段移除
-- 检查channels表结构，确认vendor字段已被移除
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'channels' 
ORDER BY ordinal_position;

-- 5. 更新相关索引（如果有基于vendor的索引）
-- 注意：移除字段时，相关的索引会自动删除

-- 6. 验证数据完整性
SELECT 
    channel_id, 
    channel_name, 
    channel_type, 
    channel_status,
    created_time,
    updated_time
FROM channels 
LIMIT 10;

-- 7. 检查外键约束
SELECT 
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name='channels';

-- 8. 验证配置表结构保持不变
SELECT 
    column_name, 
    data_type, 
    is_nullable 
FROM information_schema.columns 
WHERE table_name = 'channel_configs' 
  AND column_name = 'supplier'
ORDER BY ordinal_position;

-- 迁移完成确认
SELECT 'Migration completed successfully' as status;

