-- 模板管理数据库表结构

-- 模板基本信息表
CREATE TABLE message_templates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  template_id VARCHAR(50) UNIQUE NOT NULL COMMENT '模板唯一标识',
  template_name VARCHAR(100) NOT NULL COMMENT '模板名称',
  template_type ENUM('wechat', 'sms', 'wecom', 'dingtalk') NOT NULL COMMENT '模板类型',
  applicable_scenario VARCHAR(100) COMMENT '适用场景',
  template_status ENUM('enabled', 'disabled', 'draft') DEFAULT 'draft' COMMENT '模板状态',
  version DECIMAL(3, 1) DEFAULT 1.0 COMMENT '模板版本',
  creator_id VARCHAR(50) COMMENT '创建人ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_template_type (template_type),
  INDEX idx_template_status (template_status),
  INDEX idx_creator_id (creator_id)
);

-- 模板内容表（支持多通道内容）
CREATE TABLE template_contents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  template_id VARCHAR(50) NOT NULL COMMENT '关联模板ID',
  channel_type ENUM('wechat', 'sms', 'wecom', 'dingtalk') NOT NULL COMMENT '通道类型',
  content_type ENUM('text', 'html', 'json', 'rich_text') NOT NULL COMMENT '内容类型',
  content TEXT NOT NULL COMMENT '模板内容',
  signature VARCHAR(50) COMMENT '短信签名',
  jump_url VARCHAR(500) COMMENT '跳转链接',
  jump_type ENUM('internal', 'external', 'miniprogram') COMMENT '跳转类型',
  style_config JSON COMMENT '样式配置',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (template_id) REFERENCES message_templates(template_id) ON DELETE CASCADE,
  UNIQUE KEY uk_template_channel (template_id, channel_type),
  INDEX idx_channel_type (channel_type)
);

-- 模板变量表
CREATE TABLE template_variables (
  id INT PRIMARY KEY AUTO_INCREMENT,
  template_id VARCHAR(50) NOT NULL COMMENT '关联模板ID',
  variable_name VARCHAR(50) NOT NULL COMMENT '变量名称',
  variable_type ENUM('string', 'number', 'date', 'datetime', 'boolean') NOT NULL COMMENT '变量类型',
  description VARCHAR(200) COMMENT '变量描述',
  default_value VARCHAR(200) COMMENT '默认值',
  is_required BOOLEAN DEFAULT FALSE COMMENT '是否必填',
  validation_rule VARCHAR(200) COMMENT '验证规则',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (template_id) REFERENCES message_templates(template_id) ON DELETE CASCADE,
  UNIQUE KEY uk_template_variable (template_id, variable_name),
  INDEX idx_variable_type (variable_type)
);

-- 模板版本历史表
CREATE TABLE template_versions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  template_id VARCHAR(50) NOT NULL COMMENT '关联模板ID',
  version DECIMAL(3, 1) NOT NULL COMMENT '版本号',
  content_snapshot JSON NOT NULL COMMENT '内容快照',
  change_log TEXT COMMENT '变更日志',
  created_by VARCHAR(50) COMMENT '创建人',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (template_id) REFERENCES message_templates(template_id) ON DELETE CASCADE,
  UNIQUE KEY uk_template_version (template_id, version),
  INDEX idx_created_at (created_at)
);

-- 模板测试记录表
CREATE TABLE template_test_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  template_id VARCHAR(50) NOT NULL COMMENT '关联模板ID',
  test_type ENUM('preview', 'send') NOT NULL COMMENT '测试类型',
  test_data JSON COMMENT '测试数据',
  receiver_info JSON COMMENT '接收人信息',
  test_result ENUM('success', 'failed') COMMENT '测试结果',
  error_message TEXT COMMENT '错误信息',
  test_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by VARCHAR(50) COMMENT '测试人',
  FOREIGN KEY (template_id) REFERENCES message_templates(template_id) ON DELETE CASCADE,
  INDEX idx_template_id (template_id),
  INDEX idx_test_time (test_time)
);

-- 短信签名表
CREATE TABLE sms_signatures (
  id INT PRIMARY KEY AUTO_INCREMENT,
  signature VARCHAR(50) UNIQUE NOT NULL COMMENT '短信签名',
  signature_type ENUM('company', 'product', 'service') NOT NULL COMMENT '签名类型',
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  approval_time TIMESTAMP NULL COMMENT '审核时间',
  created_by VARCHAR(50) COMMENT '创建人',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_signature_type (signature_type)
);

-- 短链接表
CREATE TABLE short_links (
  id INT PRIMARY KEY AUTO_INCREMENT,
  original_url VARCHAR(500) NOT NULL COMMENT '原始链接',
  short_code VARCHAR(20) UNIQUE NOT NULL COMMENT '短链接码',
  short_url VARCHAR(100) NOT NULL COMMENT '短链接',
  expire_time TIMESTAMP NULL COMMENT '过期时间',
  click_count INT DEFAULT 0 COMMENT '点击次数',
  status ENUM('active', 'expired', 'disabled') DEFAULT 'active' COMMENT '状态',
  created_by VARCHAR(50) COMMENT '创建人',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_short_code (short_code),
  INDEX idx_status (status),
  INDEX idx_expire_time (expire_time)
);

-- 模板使用统计表
CREATE TABLE template_usage_stats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  template_id VARCHAR(50) NOT NULL COMMENT '关联模板ID',
  channel_type ENUM('wechat', 'sms', 'wecom', 'dingtalk') NOT NULL COMMENT '通道类型',
  send_count INT DEFAULT 0 COMMENT '发送次数',
  success_count INT DEFAULT 0 COMMENT '成功次数',
  fail_count INT DEFAULT 0 COMMENT '失败次数',
  last_send_time TIMESTAMP NULL COMMENT '最后发送时间',
  stat_date DATE NOT NULL COMMENT '统计日期',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (template_id) REFERENCES message_templates(template_id) ON DELETE CASCADE,
  UNIQUE KEY uk_template_channel_date (template_id, channel_type, stat_date),
  INDEX idx_stat_date (stat_date),
  INDEX idx_channel_type (channel_type)
);

