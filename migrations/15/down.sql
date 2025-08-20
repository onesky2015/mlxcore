
-- Remove admin and demo accounts
DELETE FROM auth_users WHERE email IN ('admin@mlxcoreai.com', 'demo@mlxcoreai.com');
