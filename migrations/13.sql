
-- 确保有一个测试用户账户
INSERT OR REPLACE INTO auth_users (email, password_hash, role, email_verified, full_name)
VALUES ('demo@mlxcoreai.com', 'ZGVtbzEyM3NhbHQ=', 'user', 1, '测试用户');
