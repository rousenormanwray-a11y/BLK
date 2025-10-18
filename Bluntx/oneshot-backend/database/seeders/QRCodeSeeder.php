<?php

namespace Database\Seeders;

use App\Models\QRCode;
use App\Models\Venue;
use App\Models\User;
use Illuminate\Database\Seeder;

class QRCodeSeeder extends Seeder
{
    public function run(): void
    {
        // Get a sample venue and admin user
        $venue = Venue::first();
        $admin = User::where('is_admin', true)->first();
        
        // If no venue exists, create a sample one
        if (!$venue) {
            $venue = Venue::create([
                'name' => 'Sample Pool Hall',
                'address' => '123 Sample Street, Lagos',
                'phone' => '+234-123-456-7890',
                'total_tables' => 10,
                'hourly_rate' => 2000,
                'amenities' => ['WiFi', 'Parking', 'Food'],
                'latitude' => 6.5244,
                'longitude' => 3.3792,
            ]);
        }

        $qrCodes = [
            [
                'code' => 'QR-WELCOME2024',
                'type' => QRCode::TYPE_BONUS,
                'title' => 'Welcome Bonus',
                'description' => 'Welcome to ONESHOT! Scan this QR code to get your welcome bonus.',
                'reward_type' => QRCode::REWARD_TYPE_XP,
                'reward_value' => 100,
                'reward_data' => ['message' => 'Welcome to ONESHOT!'],
                'venue_id' => $venue->id,
                'is_active' => true,
                'expires_at' => now()->addMonths(6),
                'max_uses' => 1000,
                'is_single_use' => true,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'welcome_2024',
                    'priority' => 'high',
                ],
            ],
            [
                'code' => 'QR-FIRSTGAME',
                'type' => QRCode::TYPE_ACHIEVEMENT,
                'title' => 'First Game Achievement',
                'description' => 'Complete your first game and scan this QR code for a special reward.',
                'reward_type' => QRCode::REWARD_TYPE_BADGE,
                'reward_value' => 1,
                'reward_data' => [
                    'badge_name' => 'First Game',
                    'badge_description' => 'Completed your first game',
                    'badge_icon' => '🎱',
                ],
                'venue_id' => $venue->id,
                'is_active' => true,
                'expires_at' => now()->addYear(),
                'max_uses' => 500,
                'is_single_use' => true,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'first_game',
                    'priority' => 'medium',
                ],
            ],
            [
                'code' => 'QR-WEEKENDSPECIAL',
                'type' => QRCode::TYPE_PROMOTION,
                'title' => 'Weekend Special',
                'description' => 'Weekend special promotion! Get extra XP for your games.',
                'reward_type' => QRCode::REWARD_TYPE_XP,
                'reward_value' => 50,
                'reward_data' => ['message' => 'Weekend bonus XP!'],
                'venue_id' => $venue->id,
                'is_active' => true,
                'expires_at' => now()->addDays(7),
                'max_uses' => 200,
                'is_single_use' => false,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'weekend_special',
                    'priority' => 'medium',
                ],
            ],
            [
                'code' => 'QR-TOURNAMENT2024',
                'type' => QRCode::TYPE_EVENT,
                'title' => 'Tournament 2024',
                'description' => 'Special QR code for tournament participants. Scan to get tournament bonus.',
                'reward_type' => QRCode::REWARD_TYPE_POINTS,
                'reward_value' => 500,
                'reward_data' => ['message' => 'Tournament participation bonus'],
                'venue_id' => $venue->id,
                'is_active' => true,
                'expires_at' => now()->addMonths(3),
                'max_uses' => 100,
                'is_single_use' => true,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'tournament_2024',
                    'priority' => 'high',
                ],
            ],
            [
                'code' => 'QR-SOCIALMEDIA',
                'type' => QRCode::TYPE_PROMOTION,
                'title' => 'Social Media Bonus',
                'description' => 'Follow us on social media and scan this QR code for a reward.',
                'reward_type' => QRCode::REWARD_TYPE_CASH,
                'reward_value' => 1000, // ₦10.00
                'reward_data' => ['message' => 'Social media follow bonus'],
                'venue_id' => null, // Available everywhere
                'is_active' => true,
                'expires_at' => now()->addMonths(12),
                'max_uses' => 10000,
                'is_single_use' => true,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'social_media',
                    'priority' => 'low',
                ],
            ],
            [
                'code' => 'QR-REFERRALBONUS',
                'type' => QRCode::TYPE_SPECIAL,
                'title' => 'Referral Bonus',
                'description' => 'Refer a friend and both of you get a bonus!',
                'reward_type' => QRCode::REWARD_TYPE_XP,
                'reward_value' => 200,
                'reward_data' => ['message' => 'Referral bonus XP'],
                'venue_id' => null,
                'is_active' => true,
                'expires_at' => now()->addYear(),
                'max_uses' => 5000,
                'is_single_use' => true,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'referral',
                    'priority' => 'high',
                ],
            ],
            [
                'code' => 'QR-DAILYCHECKIN',
                'type' => QRCode::TYPE_BONUS,
                'title' => 'Daily Check-in',
                'description' => 'Daily check-in bonus. Scan every day for rewards!',
                'reward_type' => QRCode::REWARD_TYPE_XP,
                'reward_value' => 25,
                'reward_data' => ['message' => 'Daily check-in bonus'],
                'venue_id' => null,
                'is_active' => true,
                'expires_at' => now()->addYear(),
                'max_uses' => null, // Unlimited
                'is_single_use' => false,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'daily_checkin',
                    'priority' => 'low',
                ],
            ],
            [
                'code' => 'QR-SHOPDISCOUNT',
                'type' => QRCode::TYPE_PROMOTION,
                'title' => 'Shop Discount',
                'description' => 'Get 10% discount on your next purchase in the ONESHOT shop.',
                'reward_type' => QRCode::REWARD_TYPE_DISCOUNT,
                'reward_value' => 10,
                'reward_data' => [
                    'discount_type' => 'percentage',
                    'applicable_to' => 'all_products',
                    'min_purchase' => 5000,
                ],
                'venue_id' => null,
                'is_active' => true,
                'expires_at' => now()->addMonths(6),
                'max_uses' => 1000,
                'is_single_use' => true,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'shop_discount',
                    'priority' => 'medium',
                ],
            ],
            [
                'code' => 'QR-VIPMEMBER',
                'type' => QRCode::TYPE_SPECIAL,
                'title' => 'VIP Member',
                'description' => 'Exclusive QR code for VIP members. Scan for special rewards.',
                'reward_type' => QRCode::REWARD_TYPE_ITEM,
                'reward_value' => 1,
                'reward_data' => [
                    'item_name' => 'VIP Badge',
                    'item_description' => 'Exclusive VIP member badge',
                    'item_type' => 'badge',
                ],
                'venue_id' => $venue->id,
                'is_active' => true,
                'expires_at' => now()->addYear(),
                'max_uses' => 50,
                'is_single_use' => true,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'vip_member',
                    'priority' => 'high',
                ],
            ],
            [
                'code' => 'QR-HOLIDAY2024',
                'type' => QRCode::TYPE_EVENT,
                'title' => 'Holiday Special 2024',
                'description' => 'Holiday season special QR code. Limited time offer!',
                'reward_type' => QRCode::REWARD_TYPE_XP,
                'reward_value' => 150,
                'reward_data' => ['message' => 'Holiday special bonus'],
                'venue_id' => null,
                'is_active' => true,
                'expires_at' => now()->addDays(30),
                'max_uses' => 2000,
                'is_single_use' => true,
                'created_by' => $admin->id,
                'metadata' => [
                    'campaign' => 'holiday_2024',
                    'priority' => 'high',
                ],
            ],
        ];

        foreach ($qrCodes as $qrCodeData) {
            QRCode::create($qrCodeData);
        }
    }
}