-- 添加has_cost_tag字段到channels表
ALTER TABLE channels ADD COLUMN IF NOT EXISTS has_cost_tag BOOLEAN DEFAULT FALSE;

-- 添加注释
COMMENT ON COLUMN channels.has_cost_tag IS '是否为收费通道';
