// Comprehensive Sample Data Generator for ONESHOT
// This ensures all components have data to display during development and testing

export const generateSampleData = () => {
  const baseDate = new Date();
  const tomorrow = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(baseDate.getTime() + 7 * 24 * 60 * 60 * 1000);

  return {
    // User Profile Data
    user: {
      id: '650e8400-e29b-41d4-a716-446655440001',
      phone: '08012345678',
      nickname: 'TestPlayer',
      avatar: '🎱',
      skill_level: 'intermediate',
      is_verified: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: baseDate.toISOString()
    },

    // User Profile Extended
    userProfile: {
      user_id: '650e8400-e29b-41d4-a716-446655440001',
      xp: 1250,
      level: 5,
      total_games: 45,
      wins: 28,
      losses: 17,
      win_rate: 62.2,
      achievements: [
        { id: 1, name: 'First Win', description: 'Win your first game', icon: '🏆', unlocked_at: '2024-01-05T10:00:00Z' },
        { id: 2, name: 'Streak Master', description: 'Win 5 games in a row', icon: '🔥', unlocked_at: '2024-01-15T15:30:00Z' },
        { id: 3, name: 'High Roller', description: 'Win a challenge with ₦10,000+ stake', icon: '💰', unlocked_at: '2024-01-20T20:00:00Z' }
      ],
      stats: {
        favorite_venue: 'Lagos Pool Lounge',
        best_streak: 7,
        total_earnings: 45000,
        total_stakes: 25000
      }
    },

    // Wallet Data
    wallet: {
      user_id: '650e8400-e29b-41d4-a716-446655440001',
      cash_balance: 25000,
      points_balance: 1500,
      total_deposits: 50000,
      total_withdrawals: 25000,
      total_earnings: 45000
    },

    // Transaction History
    transactions: [
      {
        id: '1',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        type: 'credit',
        amount: 5000,
        description: 'Challenge win - vs StreetKing',
        reference: 'CHL001_WIN',
        status: 'completed',
        metadata: {
          challenge_id: '1',
          opponent: 'StreetKing',
          venue: 'Lagos Pool Lounge'
        },
        created_at: '2024-01-20T20:30:00Z'
      },
      {
        id: '2',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        type: 'debit',
        amount: -2000,
        description: 'Tournament entry - Lagos Championship',
        reference: 'TNT001_ENTRY',
        status: 'completed',
        metadata: {
          tournament_id: '1',
          tournament_name: 'Lagos Championship'
        },
        created_at: '2024-01-19T10:00:00Z'
      },
      {
        id: '3',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        type: 'credit',
        amount: 10000,
        description: 'Wallet funding - Paystack',
        reference: 'PAY_001',
        status: 'completed',
        metadata: {
          provider: 'paystack',
          payment_reference: 'PAY_PS_001'
        },
        created_at: '2024-01-18T14:20:00Z'
      },
      {
        id: '4',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        type: 'debit',
        amount: -500,
        description: 'Table booking - Lagos Pool Lounge',
        reference: 'BOOK_001',
        status: 'completed',
        metadata: {
          booking_id: '1',
          venue: 'Lagos Pool Lounge',
          table: 'Table 5',
          duration: 2
        },
        created_at: '2024-01-17T19:00:00Z'
      }
    ],

    // Venues Data
    venues: [
      {
        id: '750e8400-e29b-41d4-a716-446655440001',
        name: 'Lagos Pool Lounge',
        description: 'Premium pool hall in Victoria Island with 12 professional tables',
        address: '123 Victoria Island, Lagos',
        phone: '+234-801-234-5678',
        email: 'info@lagospoollounge.com',
        hourly_rate: 2500,
        amenities: ['Air Conditioning', 'Free WiFi', 'Parking', 'Food & Drinks', 'Professional Tables'],
        operating_hours: {
          monday: '10:00 - 02:00',
          tuesday: '10:00 - 02:00',
          wednesday: '10:00 - 02:00',
          thursday: '10:00 - 02:00',
          friday: '10:00 - 03:00',
          saturday: '10:00 - 03:00',
          sunday: '12:00 - 01:00'
        },
        status: 'active',
        rating: 4.8,
        total_reviews: 156,
        created_at: '2024-01-01T00:00:00Z'
      },
      {
        id: '750e8400-e29b-41d4-a716-446655440002',
        name: 'Ikoyi Sports Club',
        description: 'Exclusive sports club with premium pool facilities',
        address: '45 Awolowo Road, Ikoyi, Lagos',
        phone: '+234-802-345-6789',
        email: 'pool@ikoyisportsclub.com',
        hourly_rate: 3000,
        amenities: ['VIP Lounge', 'Professional Coaching', 'Tournament Tables', 'Bar & Restaurant'],
        operating_hours: {
          monday: '08:00 - 23:00',
          tuesday: '08:00 - 23:00',
          wednesday: '08:00 - 23:00',
          thursday: '08:00 - 23:00',
          friday: '08:00 - 24:00',
          saturday: '08:00 - 24:00',
          sunday: '10:00 - 22:00'
        },
        status: 'active',
        rating: 4.9,
        total_reviews: 89,
        created_at: '2024-01-01T00:00:00Z'
      },
      {
        id: '750e8400-e29b-41d4-a716-446655440003',
        name: 'Surulere Pool Center',
        description: 'Community pool center with affordable rates',
        address: '78 Bode Thomas Street, Surulere, Lagos',
        phone: '+234-803-456-7890',
        email: 'info@surulerepool.com',
        hourly_rate: 1500,
        amenities: ['Air Conditioning', 'Snack Bar', 'Parking'],
        operating_hours: {
          monday: '09:00 - 23:00',
          tuesday: '09:00 - 23:00',
          wednesday: '09:00 - 23:00',
          thursday: '09:00 - 23:00',
          friday: '09:00 - 24:00',
          saturday: '09:00 - 24:00',
          sunday: '10:00 - 22:00'
        },
        status: 'active',
        rating: 4.2,
        total_reviews: 234,
        created_at: '2024-01-01T00:00:00Z'
      }
    ],

    // Tables Data
    tables: [
      { id: '850e8400-e29b-41d4-a716-446655440001', venue_id: '750e8400-e29b-41d4-a716-446655440001', table_number: 'Table 1', is_available: true },
      { id: '850e8400-e29b-41d4-a716-446655440002', venue_id: '750e8400-e29b-41d4-a716-446655440001', table_number: 'Table 2', is_available: false },
      { id: '850e8400-e29b-41d4-a716-446655440003', venue_id: '750e8400-e29b-41d4-a716-446655440001', table_number: 'Table 3', is_available: true },
      { id: '850e8400-e29b-41d4-a716-446655440004', venue_id: '750e8400-e29b-41d4-a716-446655440001', table_number: 'Table 4', is_available: true },
      { id: '850e8400-e29b-41d4-a716-446655440005', venue_id: '750e8400-e29b-41d4-a716-446655440001', table_number: 'Table 5', is_available: false },
      { id: '850e8400-e29b-41d4-a716-446655440006', venue_id: '750e8400-e29b-41d4-a716-446655440002', table_number: 'VIP Table 1', is_available: true },
      { id: '850e8400-e29b-41d4-a716-446655440007', venue_id: '750e8400-e29b-41d4-a716-446655440002', table_number: 'VIP Table 2', is_available: true },
      { id: '850e8400-e29b-41d4-a716-446655440008', venue_id: '750e8400-e29b-41d4-a716-446655440003', table_number: 'Table A', is_available: true },
      { id: '850e8400-e29b-41d4-a716-446655440009', venue_id: '750e8400-e29b-41d4-a716-446655440003', table_number: 'Table B', is_available: true }
    ],

    // Bookings Data
    bookings: [
      {
        id: '1',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        venue_id: '750e8400-e29b-41d4-a716-446655440001',
        table_id: '850e8400-e29b-41d4-a716-446655440001',
        booking_date: tomorrow.toISOString().split('T')[0],
        start_time: '19:00',
        end_time: '21:00',
        duration: 2,
        player_count: 2,
        total_amount: 5000,
        status: 'confirmed',
        qr_code: 'QR_BOOK_001',
        venue_name: 'Lagos Pool Lounge',
        venue_address: '123 Victoria Island, Lagos',
        table_number: 'Table 1',
        user_nickname: 'TestPlayer',
        created_at: '2024-01-20T10:00:00Z',
        updated_at: '2024-01-20T10:00:00Z'
      },
      {
        id: '2',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        venue_id: '750e8400-e29b-41d4-a716-446655440002',
        table_id: '850e8400-e29b-41d4-a716-446655440006',
        booking_date: nextWeek.toISOString().split('T')[0],
        start_time: '20:00',
        end_time: '22:00',
        duration: 2,
        player_count: 1,
        total_amount: 6000,
        status: 'confirmed',
        qr_code: 'QR_BOOK_002',
        venue_name: 'Ikoyi Sports Club',
        venue_address: '45 Awolowo Road, Ikoyi, Lagos',
        table_number: 'VIP Table 1',
        user_nickname: 'TestPlayer',
        created_at: '2024-01-21T14:30:00Z',
        updated_at: '2024-01-21T14:30:00Z'
      },
      {
        id: '3',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        venue_id: '750e8400-e29b-41d4-a716-446655440001',
        table_id: '850e8400-e29b-41d4-a716-446655440003',
        booking_date: '2024-01-15',
        start_time: '18:00',
        end_time: '20:00',
        duration: 2,
        player_count: 2,
        total_amount: 5000,
        status: 'completed',
        qr_code: 'QR_BOOK_003',
        checkin_time: '2024-01-15T18:05:00Z',
        checkout_time: '2024-01-15T20:10:00Z',
        venue_name: 'Lagos Pool Lounge',
        venue_address: '123 Victoria Island, Lagos',
        table_number: 'Table 3',
        user_nickname: 'TestPlayer',
        created_at: '2024-01-14T16:00:00Z',
        updated_at: '2024-01-15T20:10:00Z'
      }
    ],

    // Challenges Data
    challenges: [
      {
        id: '1',
        challenger_id: '650e8400-e29b-41d4-a716-446655440001',
        opponent_id: '650e8400-e29b-41d4-a716-446655440002',
        venue_id: '750e8400-e29b-41d4-a716-446655440001',
        table_id: '850e8400-e29b-41d4-a716-446655440001',
        challenge_date: tomorrow.toISOString().split('T')[0],
        start_time: '20:00',
        stake_amount: 5000,
        status: 'pending',
        description: 'Friendly challenge for practice',
        reference: 'CHL001',
        venue_name: 'Lagos Pool Lounge',
        venue_address: '123 Victoria Island, Lagos',
        table_number: 'Table 1',
        challenger_nickname: 'TestPlayer',
        challenger_avatar: '🎱',
        opponent_nickname: 'StreetKing',
        opponent_avatar: '👑',
        created_at: '2024-01-20T10:00:00Z',
        updated_at: '2024-01-20T10:00:00Z'
      },
      {
        id: '2',
        challenger_id: '650e8400-e29b-41d4-a716-446655440002',
        opponent_id: '650e8400-e29b-41d4-a716-446655440001',
        venue_id: '750e8400-e29b-41d4-a716-446655440002',
        table_id: '850e8400-e29b-41d4-a716-446655440006',
        challenge_date: nextWeek.toISOString().split('T')[0],
        start_time: '19:00',
        stake_amount: 8000,
        status: 'accepted',
        description: 'High stakes challenge at VIP table',
        reference: 'CHL002',
        venue_name: 'Ikoyi Sports Club',
        venue_address: '45 Awolowo Road, Ikoyi, Lagos',
        table_number: 'VIP Table 1',
        challenger_nickname: 'StreetKing',
        challenger_avatar: '👑',
        opponent_nickname: 'TestPlayer',
        opponent_avatar: '🎱',
        created_at: '2024-01-21T14:30:00Z',
        updated_at: '2024-01-21T15:00:00Z'
      },
      {
        id: '3',
        challenger_id: '650e8400-e29b-41d4-a716-446655440001',
        opponent_id: '650e8400-e29b-41d4-a716-446655440003',
        venue_id: '750e8400-e29b-41d4-a716-446655440001',
        table_id: '850e8400-e29b-41d4-a716-446655440003',
        challenge_date: '2024-01-18',
        start_time: '18:00',
        stake_amount: 3000,
        status: 'completed',
        description: 'Completed challenge with PoolMaster',
        reference: 'CHL003',
        winner_id: '650e8400-e29b-41d4-a716-446655440001',
        challenger_score: 8,
        opponent_score: 5,
        notes: 'Great game! Close match until the end.',
        completed_at: '2024-01-18T20:00:00Z',
        venue_name: 'Lagos Pool Lounge',
        venue_address: '123 Victoria Island, Lagos',
        table_number: 'Table 3',
        challenger_nickname: 'TestPlayer',
        challenger_avatar: '🎱',
        opponent_nickname: 'PoolMaster',
        opponent_avatar: '🏆',
        winner_nickname: 'TestPlayer',
        created_at: '2024-01-17T16:00:00Z',
        updated_at: '2024-01-18T20:00:00Z'
      },
      {
        id: '4',
        challenger_id: '650e8400-e29b-41d4-a716-446655440003',
        opponent_id: '650e8400-e29b-41d4-a716-446655440001',
        venue_id: '750e8400-e29b-41d4-a716-446655440003',
        table_id: '850e8400-e29b-41d4-a716-446655440008',
        challenge_date: '2024-01-25',
        start_time: '17:00',
        stake_amount: 4000,
        status: 'declined',
        description: 'Challenge declined due to scheduling conflict',
        reference: 'CHL004',
        venue_name: 'Surulere Pool Center',
        venue_address: '78 Bode Thomas Street, Surulere, Lagos',
        table_number: 'Table A',
        challenger_nickname: 'PoolMaster',
        challenger_avatar: '🏆',
        opponent_nickname: 'TestPlayer',
        opponent_avatar: '🎱',
        created_at: '2024-01-22T12:00:00Z',
        updated_at: '2024-01-22T12:30:00Z'
      }
    ],

    // Tournaments Data
    tournaments: [
      {
        id: '1',
        name: 'Lagos Championship 2024',
        description: 'Monthly pool tournament with cash prizes',
        venue_id: '750e8400-e29b-41d4-a716-446655440001',
        venue_name: 'Lagos Pool Lounge',
        venue_address: '123 Victoria Island, Lagos',
        start_date: nextWeek.toISOString().split('T')[0],
        end_date: nextWeek.toISOString().split('T')[0],
        registration_deadline: tomorrow.toISOString().split('T')[0],
        entry_fee: 2000,
        prize_pool: 10000,
        max_participants: 16,
        current_participants: 8,
        format: 'single_elimination',
        status: 'upcoming',
        rules: {
          game_type: '8-ball',
          time_limit: '45 minutes per game',
          break_shot: 'Must hit the 1-ball first',
          fouls: 'Standard 8-ball rules apply'
        },
        bracket_data: null,
        is_public: true,
        created_by: '650e8400-e29b-41d4-a716-446655440001',
        creator_nickname: 'TestPlayer',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-20T10:00:00Z'
      },
      {
        id: '2',
        name: 'Ikoyi VIP Tournament',
        description: 'Exclusive tournament for premium players',
        venue_id: '750e8400-e29b-41d4-a716-446655440002',
        venue_name: 'Ikoyi Sports Club',
        venue_address: '45 Awolowo Road, Ikoyi, Lagos',
        start_date: '2024-02-10',
        end_date: '2024-02-10',
        registration_deadline: '2024-02-05',
        entry_fee: 5000,
        prize_pool: 25000,
        max_participants: 8,
        current_participants: 6,
        format: 'double_elimination',
        status: 'upcoming',
        rules: {
          game_type: '9-ball',
          time_limit: '60 minutes per game',
          break_shot: 'Must hit the 1-ball first',
          fouls: 'Standard 9-ball rules apply'
        },
        bracket_data: null,
        is_public: false,
        created_by: '650e8400-e29b-41d4-a716-446655440002',
        creator_nickname: 'StreetKing',
        created_at: '2024-01-18T14:00:00Z',
        updated_at: '2024-01-21T14:00:00Z'
      },
      {
        id: '3',
        name: 'Surulere Community Cup',
        description: 'Community tournament for all skill levels',
        venue_id: '750e8400-e29b-41d4-a716-446655440003',
        venue_name: 'Surulere Pool Center',
        venue_address: '78 Bode Thomas Street, Surulere, Lagos',
        start_date: '2024-01-20',
        end_date: '2024-01-20',
        entry_fee: 1000,
        prize_pool: 5000,
        max_participants: 32,
        current_participants: 32,
        format: 'single_elimination',
        status: 'completed',
        rules: {
          game_type: '8-ball',
          time_limit: '30 minutes per game',
          break_shot: 'Must hit the 1-ball first',
          fouls: 'Standard 8-ball rules apply'
        },
        bracket_data: {
          winner: '650e8400-e29b-41d4-a716-446655440003',
          runner_up: '650e8400-e29b-41d4-a716-446655440001',
          third_place: '650e8400-e29b-41d4-a716-446655440002'
        },
        winner_id: '650e8400-e29b-41d4-a716-446655440003',
        runner_up_id: '650e8400-e29b-41d4-a716-446655440001',
        third_place_id: '650e8400-e29b-41d4-a716-446655440002',
        winner_nickname: 'PoolMaster',
        created_by: '650e8400-e29b-41d4-a716-446655440003',
        creator_nickname: 'PoolMaster',
        created_at: '2024-01-10T10:00:00Z',
        updated_at: '2024-01-20T22:00:00Z'
      }
    ],

    // Tournament Participants
    tournamentParticipants: [
      {
        id: '1',
        tournament_id: '1',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        nickname: 'TestPlayer',
        avatar: '🎱',
        skill_level: 'intermediate',
        status: 'registered',
        seed: 1,
        registration_date: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        tournament_id: '1',
        user_id: '650e8400-e29b-41d4-a716-446655440002',
        nickname: 'StreetKing',
        avatar: '👑',
        skill_level: 'advanced',
        status: 'registered',
        seed: 2,
        registration_date: '2024-01-15T11:00:00Z'
      },
      {
        id: '3',
        tournament_id: '1',
        user_id: '650e8400-e29b-41d4-a716-446655440003',
        nickname: 'PoolMaster',
        avatar: '🏆',
        skill_level: 'expert',
        status: 'registered',
        seed: 3,
        registration_date: '2024-01-15T11:30:00Z'
      }
    ],

    leaderboard: {
      challenges: [
        {
          id: '650e8400-e29b-41d4-a716-446655440003',
          nickname: 'PoolMaster',
          avatar: '🏆',
          skill_level: 'expert',
          xp: 2500,
          level: 8,
          total_games: 89,
          wins: 67,
          losses: 22,
          win_rate: 75.3,
          total_winnings: 125000
        },
        {
          id: '650e8400-e29b-41d4-a716-446655440002',
          nickname: 'StreetKing',
          avatar: '👑',
          skill_level: 'advanced',
          xp: 1800,
          level: 6,
          total_games: 67,
          wins: 45,
          losses: 22,
          win_rate: 67.2,
          total_winnings: 89000
        },
        {
          id: '650e8400-e29b-41d4-a716-446655440001',
          nickname: 'TestPlayer',
          avatar: '🎱',
          skill_level: 'intermediate',
          xp: 1250,
          level: 5,
          total_games: 45,
          wins: 28,
          losses: 17,
          win_rate: 62.2,
          total_winnings: 45000
        },
        {
          id: '650e8400-e29b-41d4-a716-446655440004',
          nickname: 'QuickShot',
          avatar: '⚡',
          skill_level: 'intermediate',
          xp: 980,
          level: 4,
          total_games: 34,
          wins: 20,
          losses: 14,
          win_rate: 58.8,
          total_winnings: 32000
        },
        {
          id: '650e8400-e29b-41d4-a716-446655440005',
          nickname: 'LuckyBreak',
          avatar: '🍀',
          skill_level: 'beginner',
          xp: 650,
          level: 3,
          total_games: 23,
          wins: 12,
          losses: 11,
          win_rate: 52.2,
          total_winnings: 18000
        }
      ],
      xp: [
        {
          id: '650e8400-e29b-41d4-a716-446655440003',
          nickname: 'PoolMaster',
          avatar: '🏆',
          skill_level: 'expert',
          xp: 2500,
          level: 8,
          total_games: 89,
          wins: 67,
          losses: 22,
          win_rate: 75.3
        },
        {
          id: '650e8400-e29b-41d4-a716-446655440002',
          nickname: 'StreetKing',
          avatar: '👑',
          skill_level: 'advanced',
          xp: 1800,
          level: 6,
          total_games: 67,
          wins: 45,
          losses: 22,
          win_rate: 67.2
        },
        {
          id: '650e8400-e29b-41d4-a716-446655440001',
          nickname: 'TestPlayer',
          avatar: '🎱',
          skill_level: 'intermediate',
          xp: 1250,
          level: 5,
          total_games: 45,
          wins: 28,
          losses: 17,
          win_rate: 62.2
        },
        {
          id: '650e8400-e29b-41d4-a716-446655440004',
          nickname: 'QuickShot',
          avatar: '⚡',
          skill_level: 'intermediate',
          xp: 980,
          level: 4,
          total_games: 34,
          wins: 20,
          losses: 14,
          win_rate: 58.8
        },
        {
          id: '650e8400-e29b-41d4-a716-446655440005',
          nickname: 'LuckyBreak',
          avatar: '🍀',
          skill_level: 'beginner',
          xp: 650,
          level: 3,
          total_games: 23,
          wins: 12,
          losses: 11,
          win_rate: 52.2
        }
      ]
    },

    // Feed/Activity Data
    feed: [
      {
        id: '1',
        type: 'challenge_completed',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        user_nickname: 'TestPlayer',
        user_avatar: '🎱',
        title: 'Challenge Completed',
        description: 'TestPlayer defeated PoolMaster in a ₦3,000 challenge',
        metadata: {
          challenge_id: '3',
          opponent: 'PoolMaster',
          stake_amount: 3000,
          score: '8-5'
        },
        created_at: '2024-01-18T20:00:00Z'
      },
      {
        id: '2',
        type: 'tournament_win',
        user_id: '650e8400-e29b-41d4-a716-446655440003',
        user_nickname: 'PoolMaster',
        user_avatar: '🏆',
        title: 'Tournament Victory',
        description: 'PoolMaster won the Surulere Community Cup',
        metadata: {
          tournament_id: '3',
          tournament_name: 'Surulere Community Cup',
          prize_amount: 5000
        },
        created_at: '2024-01-20T22:00:00Z'
      },
      {
        id: '3',
        type: 'level_up',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        user_nickname: 'TestPlayer',
        user_avatar: '🎱',
        title: 'Level Up!',
        description: 'TestPlayer reached level 5!',
        metadata: {
          new_level: 5,
          xp_gained: 100
        },
        created_at: '2024-01-19T15:30:00Z'
      },
      {
        id: '4',
        type: 'achievement_unlocked',
        user_id: '650e8400-e29b-41d4-a716-446655440001',
        user_nickname: 'TestPlayer',
        user_avatar: '🎱',
        title: 'Achievement Unlocked',
        description: 'TestPlayer unlocked "High Roller" achievement',
        metadata: {
          achievement_id: 3,
          achievement_name: 'High Roller',
          achievement_icon: '💰'
        },
        created_at: '2024-01-20T20:30:00Z'
      }
    ],

    // Admin Stats
    adminStats: {
      total_users: 1247,
      active_users: 892,
      total_venues: 23,
      total_bookings: 3456,
      total_challenges: 1234,
      total_tournaments: 45,
      total_revenue: 1250000,
      platform_fees: 125000,
      user_growth: {
        this_month: 156,
        last_month: 134,
        growth_rate: 16.4
      },
      revenue_growth: {
        this_month: 125000,
        last_month: 110000,
        growth_rate: 13.6
      }
    }
  };
};

export default generateSampleData;
