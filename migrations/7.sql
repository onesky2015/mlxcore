
-- Update existing admin user or create if not exists
UPDATE auth_users 
SET password_hash = 'YWRtaW4xMjNzYWx0', role = 'admin', email_verified = 1, verification_token = NULL
WHERE email = 'admin@mlxcoreai.com';

-- Insert admin user if it doesn't exist
INSERT OR IGNORE INTO auth_users (email, password_hash, role, email_verified, verification_token) 
VALUES ('admin@mlxcoreai.com', 'YWRtaW4xMjNzYWx0', 'admin', 1, NULL);

-- Update auth_users table to include name field for better user management
ALTER TABLE auth_users ADD COLUMN full_name TEXT;
