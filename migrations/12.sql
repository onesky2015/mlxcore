
-- 确保有管理员账户存在
INSERT OR REPLACE INTO auth_users (id, email, password_hash, role, email_verified, full_name, created_at, updated_at)
VALUES (1, 'admin@mlxcoreai.com', 'YWRtaW4xMjNzYWx0', 'admin', 1, '系统管理员', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- 确保有测试用户账户
INSERT OR REPLACE INTO auth_users (id, email, password_hash, role, email_verified, full_name, created_at, updated_at) 
VALUES (2, 'demo@mlxcoreai.com', 'ZGVtbzEyM3NhbHQ=', 'user', 1, '演示用户', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
