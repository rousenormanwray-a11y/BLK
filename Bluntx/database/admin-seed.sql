-- Admin user for ONESHOT Gaming Platform
-- Easy one-click admin login

-- Add admin role to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user';

-- Insert admin user with proper UUID
INSERT INTO users (id, phone, email, nickname, avatar, skill_level, is_test_account, is_verified, role) VALUES
('00000000-0000-0000-0000-000000000001', 'admin', 'admin@oneshot.com', 'Admin', '👑', 'advanced', true, true, 'admin')
ON CONFLICT (id) DO NOTHING;

-- Insert admin profile
INSERT INTO user_profiles (user_id, bio, xp, level, total_games, wins, losses) VALUES
('00000000-0000-0000-0000-000000000001', 'ONESHOT Platform Administrator', 9999, 99, 0, 0, 0)
ON CONFLICT (user_id) DO NOTHING;

-- Insert admin wallet with high balance
INSERT INTO wallets (user_id, cash_balance, points_balance) VALUES
('00000000-0000-0000-0000-000000000001', 1000000.00, 10000)
ON CONFLICT (user_id) DO NOTHING;
