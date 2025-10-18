<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserProfile;
use App\Models\Wallet;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class EnhancedUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create additional users (avoiding the existing admin phone)
        $users = [
            [
                'phone' => '+2348020000001',
                'nickname' => 'PoolShark',
                'email' => 'shark@oneshot.com',
                'elo_rating' => 2200,
                'tier' => 'platinum',
                'level' => 45,
                'xp_points' => 45000,
                'skill_level' => 'expert',
                'is_verified' => true,
                'is_banned' => false,
                'email_verified_at' => now(),
                'last_active_at' => now()->subMinutes(rand(0, 1440)),
                'first_name' => 'John',
                'last_name' => 'Shark',
                'location' => 'Lagos, Nigeria',
                'timezone' => 'Africa/Lagos',
                'language_preference' => 'en',
                'cash_balance' => 50000.00
            ],
            [
                'phone' => '+2348020000002',
                'nickname' => 'CueMaster',
                'email' => 'master@oneshot.com',
                'elo_rating' => 2100,
                'tier' => 'platinum',
                'level' => 42,
                'xp_points' => 42000,
                'skill_level' => 'expert',
                'is_verified' => true,
                'is_banned' => false,
                'email_verified_at' => now(),
                'last_active_at' => now()->subMinutes(rand(0, 1440)),
                'first_name' => 'Sarah',
                'last_name' => 'Master',
                'location' => 'Abuja, Nigeria',
                'timezone' => 'Africa/Lagos',
                'language_preference' => 'en',
                'cash_balance' => 45000.00
            ],
            [
                'phone' => '+2348020000003',
                'nickname' => 'BreakKing',
                'email' => 'king@oneshot.com',
                'elo_rating' => 2050,
                'tier' => 'gold',
                'level' => 40,
                'xp_points' => 40000,
                'skill_level' => 'advanced',
                'is_verified' => true,
                'is_banned' => false,
                'email_verified_at' => now(),
                'last_active_at' => now()->subMinutes(rand(0, 1440)),
                'first_name' => 'Mike',
                'last_name' => 'King',
                'location' => 'Port Harcourt, Nigeria',
                'timezone' => 'Africa/Lagos',
                'language_preference' => 'en',
                'cash_balance' => 40000.00
            ]
        ];

        foreach ($users as $userData) {
            $user = User::firstOrCreate(
                ['phone' => $userData['phone']],
                [
                    'nickname' => $userData['nickname'],
                    'email' => $userData['email'],
                    'password' => Hash::make('PlayerPass123!'),
                    'skill_level' => $userData['skill_level'],
                    'is_verified' => $userData['is_verified'],
                    'email_verified_at' => $userData['email_verified_at']
                ]
            );

            // Create user profile
            UserProfile::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'bio' => 'Professional pool player with tournament experience',
                    'xp' => rand(1000, 50000),
                    'level' => rand(1, 50),
                    'total_games' => rand(50, 500),
                    'wins' => rand(20, 300),
                    'losses' => rand(10, 200)
                ]
            );

            // Create wallet
            Wallet::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'cash_balance' => $userData['cash_balance'],
                    'points_balance' => rand(5000, 15000)
                ]
            );
        }

        $this->command->info('Created ' . count($users) . ' additional users with profiles and wallets!');
    }
}


