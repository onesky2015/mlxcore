
-- Create admin account
INSERT OR IGNORE INTO auth_users (email, password_hash, role, email_verified, full_name, created_at, updated_at) 
VALUES ('admin@mlxcoreai.com', 'YWRtaW4xMjNzYWx0', 'admin', 1, 'System Administrator', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Create demo user account  
INSERT OR IGNORE INTO auth_users (email, password_hash, role, email_verified, full_name, created_at, updated_at) 
VALUES ('demo@mlxcoreai.com', 'ZGVtbzEyM3NhbHQ=', 'user', 1, 'Demo User', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
