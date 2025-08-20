
-- Remove admin user
DELETE FROM auth_users WHERE email = 'admin@mlxcoreai.com';

-- Remove name field
ALTER TABLE auth_users DROP COLUMN full_name;
