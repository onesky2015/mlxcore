
-- Create admin user for email/password authentication
INSERT OR IGNORE INTO auth_users (email, password_hash, role, email_verified, full_name) 
VALUES ('admin@mlxcoreai.com', 'YWRtaW4xMjNzYWx0', 'admin', 1, '系统管理员');
