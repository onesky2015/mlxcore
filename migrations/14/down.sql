
-- Revert demo user password hash
UPDATE auth_users SET password_hash = 'ZGVtbzEyM3NhbHQ=' WHERE email = 'demo@mlxcoreai.com';
