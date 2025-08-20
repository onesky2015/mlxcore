
-- Fix demo user password hash for demo123
UPDATE auth_users SET password_hash = 'ZGVtbzEyM3NhbHQ=' WHERE email = 'demo@mlxcoreai.com';
