-- 用户管理系统数据库Schema设计
-- 基于前端用户管理页面的表单字段设计

-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 删除现有表（如果存在）
DROP TABLE IF EXISTS user_permissions CASCADE;
DROP TABLE IF EXISTS role_permissions CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. 用户表（根据前端表单字段优化）
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL, -- 用户名（必填，3-20字符）
    phone VARCHAR(20) UNIQUE NOT NULL, -- 手机号（必填，11位手机号格式）
    password_hash VARCHAR(255) NOT NULL, -- 加密存储的密码（必填，最少6字符）
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')), -- 状态（活跃/禁用）
    email VARCHAR(100), -- 邮箱（可选）
    name VARCHAR(100), -- 姓名（可选）
    avatar VARCHAR(255), -- 头像URL（可选）
    email_verified BOOLEAN DEFAULT FALSE, -- 邮箱验证状态
    phone_verified BOOLEAN DEFAULT FALSE, -- 手机号验证状态
    last_login_at TIMESTAMP WITH TIME ZONE, -- 最后登录时间
    login_attempts INTEGER DEFAULT 0, -- 登录尝试次数
    locked_until TIMESTAMP WITH TIME ZONE, -- 账户锁定时间
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. 角色表
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. 权限表
CREATE TABLE permissions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    code VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    module VARCHAR(50) NOT NULL, -- 所属模块
    action VARCHAR(50) NOT NULL, -- 操作类型
    resource VARCHAR(100), -- 资源类型
    type VARCHAR(20) DEFAULT 'FUNCTION' CHECK (type IN ('FUNCTION', 'DATA', 'API')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. 用户角色关联表
CREATE TABLE user_roles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    assigned_by INTEGER REFERENCES users(id),
    UNIQUE(user_id, role_id)
);

-- 5. 角色权限关联表
CREATE TABLE role_permissions (
    id SERIAL PRIMARY KEY,
    role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    granted_by INTEGER REFERENCES users(id),
    UNIQUE(role_id, permission_id)
);

-- 6. 用户权限关联表（直接权限，绕过角色）
CREATE TABLE user_permissions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    granted_by INTEGER REFERENCES users(id),
    UNIQUE(user_id, permission_id)
);

-- 创建索引
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_roles_code ON roles(code);
CREATE INDEX idx_permissions_code ON permissions(code);
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(user_id);
CREATE INDEX idx_role_permissions_role_id ON role_permissions(role_id);
CREATE INDEX idx_role_permissions_permission_id ON role_permissions(permission_id);

-- 创建触发器函数，自动更新updated_at字段
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为相关表创建触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_permissions_updated_at BEFORE UPDATE ON permissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 插入初始数据

-- 插入角色数据
INSERT INTO roles (name, code, display_name, description) VALUES
('admin', 'ADMIN', '系统管理员', '拥有系统所有权限'),
('manager', 'MANAGER', '管理员', '拥有用户管理权限'),
('user', 'USER', '普通用户', '基础用户权限'),
('editor', 'EDITOR', '编辑者', '内容编辑权限');

-- 插入权限数据
INSERT INTO permissions (name, code, display_name, description, module, action, resource) VALUES
-- 用户管理权限
('user:create', 'user:create', '创建用户', '创建新用户', 'user', 'create', 'user'),
('user:read', 'user:read', '查看用户', '查看用户信息', 'user', 'read', 'user'),
('user:update', 'user:update', '更新用户', '更新用户信息', 'user', 'update', 'user'),
('user:delete', 'user:delete', '删除用户', '删除用户', 'user', 'delete', 'user'),
-- 角色管理权限
('role:create', 'role:create', '创建角色', '创建新角色', 'role', 'create', 'role'),
('role:read', 'role:read', '查看角色', '查看角色信息', 'role', 'read', 'role'),
('role:update', 'role:update', '更新角色', '更新角色信息', 'role', 'update', 'role'),
('role:delete', 'role:delete', '删除角色', '删除角色', 'role', 'delete', 'role'),
-- 消息管理权限
('message:create', 'message:create', '创建消息', '创建新消息', 'message', 'create', 'message'),
('message:read', 'message:read', '查看消息', '查看消息信息', 'message', 'read', 'message'),
('message:update', 'message:update', '更新消息', '更新消息信息', 'message', 'update', 'message'),
('message:delete', 'message:delete', '删除消息', '删除消息', 'message', 'delete', 'message'),
-- 模板管理权限
('template:create', 'template:create', '创建模板', '创建新模板', 'template', 'create', 'template'),
('template:read', 'template:read', '查看模板', '查看模板信息', 'template', 'read', 'template'),
('template:update', 'template:update', '更新模板', '更新模板信息', 'template', 'update', 'template'),
('template:delete', 'template:delete', '删除模板', '删除模板', 'template', 'delete', 'template');

-- 为角色分配权限
-- 系统管理员：所有权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.code = 'ADMIN';

-- 管理员：用户和角色管理权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.code = 'MANAGER' AND p.code IN (
    'user:read', 'user:update', 'role:read'
);

-- 普通用户：基础权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.code = 'USER' AND p.code IN (
    'user:read', 'message:read', 'template:read'
);

-- 编辑者：内容编辑权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.code = 'EDITOR' AND p.code IN (
    'message:create', 'message:read', 'message:update',
    'template:create', 'template:read', 'template:update'
);

-- 插入测试用户数据（使用bcrypt加密的密码）
-- 密码：admin123
INSERT INTO users (username, phone, password_hash, status, email, name, email_verified, phone_verified) VALUES
('admin', '13800138000', '$2b$10$gEOwMRcDP3qAKMToCf4o1OlfvVLiPdU56/jbqLU1V6p3jqwPqh45W', 'active', 'admin@example.com', '系统管理员', true, true),
('user001', '13800138001', '$2b$10$3vuRqBzzJgYGtcrqL/893eQqNqDLZpcUfTdWHZu.caHGZFpF02XG6', 'active', 'user001@example.com', '张三', true, false),
('user002', '13800138002', '$2b$10$UxNSq5et03KIZqtKX37knukpUYkQT6uAs16/ZVCAO/tm4SpZVylqS', 'inactive', 'user002@example.com', '李四', false, true),
('manager001', '13800138003', '$2b$10$EJY1hPHVbmC4BVDhZu7arOI5pGKz0GLChEf/XFwci1k90Ki1lyzXy', 'active', 'manager001@example.com', '王五', true, true);

-- 为用户分配角色
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r 
WHERE u.username = 'admin' AND r.code = 'ADMIN';

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r 
WHERE u.username = 'user001' AND r.code = 'USER';

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r 
WHERE u.username = 'user002' AND r.code = 'USER';

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r 
WHERE u.username = 'manager001' AND r.code = 'MANAGER';

-- 创建视图：用户权限视图
CREATE VIEW user_permissions_view AS
SELECT DISTINCT
    u.id as user_id,
    u.username,
    u.phone,
    u.name as user_name,
    u.status as user_status,
    p.id as permission_id,
    p.code as permission_code,
    p.name as permission_name,
    p.display_name as permission_display_name,
    p.module,
    p.action,
    p.resource
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
LEFT JOIN role_permissions rp ON r.id = rp.role_id
LEFT JOIN permissions p ON rp.permission_id = p.id
LEFT JOIN user_permissions up ON u.id = up.user_id AND p.id = up.permission_id
WHERE u.status = 'active' 
  AND r.is_active = true 
  AND p.is_active = true
  AND (rp.permission_id IS NOT NULL OR up.permission_id IS NOT NULL);

-- 创建视图：用户角色视图
CREATE VIEW user_roles_view AS
SELECT
    u.id as user_id,
    u.username,
    u.phone,
    u.name as user_name,
    u.status as user_status,
    r.id as role_id,
    r.code as role_code,
    r.name as role_name,
    r.display_name as role_display_name,
    r.description as role_description,
    ur.assigned_at
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
WHERE u.status = 'active' AND r.is_active = true;

-- 添加注释
COMMENT ON TABLE users IS '用户表 - 基于前端用户管理表单字段设计';
COMMENT ON COLUMN users.username IS '用户名（必填，3-20字符）';
COMMENT ON COLUMN users.phone IS '手机号（必填，11位手机号格式）';
COMMENT ON COLUMN users.password_hash IS '加密存储的密码（必填，最少6字符）';
COMMENT ON COLUMN users.status IS '状态（active: 活跃, inactive: 禁用）';
COMMENT ON TABLE roles IS '角色表';
COMMENT ON TABLE permissions IS '权限表';
COMMENT ON TABLE user_roles IS '用户角色关联表';
COMMENT ON TABLE role_permissions IS '角色权限关联表';
COMMENT ON TABLE user_permissions IS '用户权限关联表';
COMMENT ON VIEW user_permissions_view IS '用户权限视图';
COMMENT ON VIEW user_roles_view IS '用户角色视图';
