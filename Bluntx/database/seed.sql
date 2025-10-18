-- ONESHOT Gaming Platform Seed Data
-- Initial data for development and testing

-- Insert sample venues
INSERT INTO venues (id, name, address, phone, email, total_tables, hourly_rate, is_active) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Lagos Pool Lounge', 'Victoria Island, Lagos', '+234-801-234-5678', 'info@lagospool.com', 8, 1000.00, true),
('550e8400-e29b-41d4-a716-446655440002', 'Ikoyi Billiards Club', 'Ikoyi, Lagos', '+234-802-345-6789', 'contact@ikoyibilliards.com', 12, 1500.00, true),
('550e8400-e29b-41d4-a716-446655440003', 'Surulere Pool Center', 'Surulere, Lagos', '+234-803-456-7890', 'hello@surulerepool.com', 6, 800.00, true);

-- Insert sample tables for each venue
INSERT INTO tables (venue_id, table_number, is_available) VALUES
-- Lagos Pool Lounge tables
('550e8400-e29b-41d4-a716-446655440001', 'Table 1', true),
('550e8400-e29b-41d4-a716-446655440001', 'Table 2', true),
('550e8400-e29b-41d4-a716-446655440001', 'Table 3', false),
('550e8400-e29b-41d4-a716-446655440001', 'Table 4', true),
('550e8400-e29b-41d4-a716-446655440001', 'Table 5', true),
('550e8400-e29b-41d4-a716-446655440001', 'Table 6', true),
('550e8400-e29b-41d4-a716-446655440001', 'Table 7', true),
('550e8400-e29b-41d4-a716-446655440001', 'Table 8', true),

-- Ikoyi Billiards Club tables
('550e8400-e29b-41d4-a716-446655440002', 'Table 1', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 2', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 3', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 4', false),
('550e8400-e29b-41d4-a716-446655440002', 'Table 5', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 6', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 7', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 8', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 9', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 10', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 11', true),
('550e8400-e29b-41d4-a716-446655440002', 'Table 12', true),

-- Surulere Pool Center tables
('550e8400-e29b-41d4-a716-446655440003', 'Table 1', true),
('550e8400-e29b-41d4-a716-446655440003', 'Table 2', true),
('550e8400-e29b-41d4-a716-446655440003', 'Table 3', true),
('550e8400-e29b-41d4-a716-446655440003', 'Table 4', true),
('550e8400-e29b-41d4-a716-446655440003', 'Table 5', true),
('550e8400-e29b-41d4-a716-446655440003', 'Table 6', true);

-- Insert sample users
INSERT INTO users (id, phone, email, nickname, avatar, skill_level, is_test_account, is_verified) VALUES
('650e8400-e29b-41d4-a716-446655440001', '08012345678', 'player1@example.com', 'Player5678', '🎯', 'beginner', true, true),
('650e8400-e29b-41d4-a716-446655440002', '08023456789', 'player2@example.com', 'StreetKing', '👑', 'intermediate', true, true),
('650e8400-e29b-41d4-a716-446655440003', '08034567890', 'player3@example.com', 'PoolMaster', '🏆', 'advanced', true, true);

-- Insert user profiles
INSERT INTO user_profiles (user_id, bio, xp, level, total_games, wins, losses) VALUES
('650e8400-e29b-41d4-a716-446655440001', 'Ready to dominate the tables!', 100, 1, 5, 2, 3),
('650e8400-e29b-41d4-a716-446655440002', 'The king of the streets!', 250, 2, 12, 8, 4),
('650e8400-e29b-41d4-a716-446655440003', 'Pool is life!', 500, 3, 25, 20, 5);

-- Insert wallets
INSERT INTO wallets (user_id, cash_balance, points_balance) VALUES
('650e8400-e29b-41d4-a716-446655440001', 25000.00, 100),
('650e8400-e29b-41d4-a716-446655440002', 45000.00, 200),
('650e8400-e29b-41d4-a716-446655440003', 75000.00, 350);

-- Insert sample transactions
INSERT INTO transactions (user_id, type, amount, description, status, created_at) VALUES
('650e8400-e29b-41d4-a716-446655440001', 'fund', 5000.00, 'Top up from bank', 'completed', '2024-01-15 14:30:00+00'),
('650e8400-e29b-41d4-a716-446655440001', 'booking', -2000.00, 'Game booking - Table 3', 'completed', '2024-01-14 19:45:00+00'),
('650e8400-e29b-41d4-a716-446655440001', 'challenge', 1500.00, 'Tournament win bonus', 'completed', '2024-01-13 21:20:00+00'),
('650e8400-e29b-41d4-a716-446655440002', 'fund', 10000.00, 'Bank transfer', 'completed', '2024-01-16 10:15:00+00'),
('650e8400-e29b-41d4-a716-446655440002', 'challenge', -3000.00, 'Challenge stake loss', 'completed', '2024-01-15 20:30:00+00');

-- Insert sample bookings
INSERT INTO bookings (user_id, venue_id, table_id, booking_date, start_time, end_time, duration, price, status, players) VALUES
('650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 
 (SELECT id FROM tables WHERE venue_id = '550e8400-e29b-41d4-a716-446655440001' AND table_number = 'Table 3'),
 '2024-01-20', '19:00:00', '21:00:00', 2, 2000.00, 'confirmed', 2),
('650e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002',
 (SELECT id FROM tables WHERE venue_id = '550e8400-e29b-41d4-a716-446655440002' AND table_number = 'Table 1'),
 '2024-01-22', '15:30:00', '16:30:00', 1, 1500.00, 'pending', 1);

-- Insert sample challenges
INSERT INTO challenges (challenger_id, opponent_id, venue_id, table_id, challenge_date, start_time, stake_amount, status) VALUES
('650e8400-e29b-41d4-a716-446655440001', '650e8400-e29b-41d4-a716-446655440002',
 '550e8400-e29b-41d4-a716-446655440001',
 (SELECT id FROM tables WHERE venue_id = '550e8400-e29b-41d4-a716-446655440001' AND table_number = 'Table 1'),
 '2024-01-25', '20:00:00', 5000.00, 'pending');
