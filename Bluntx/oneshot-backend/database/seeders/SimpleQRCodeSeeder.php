<?php

namespace Database\Seeders;

use App\Models\QRCode;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SimpleQRCodeSeeder extends Seeder
{
    public function run(): void
    {
        $qrCodes = [
            [
                'id' => Str::uuid(),
                'code' => 'QR-WELCOME2024',
                'type' => QRCode::TYPE_BONUS,
                'title' => 'Welcome Bonus',
                'description' => 'Welcome to ONESHOT! Scan this QR code to get your welcome bonus.',
                'reward_type' => QRCode::REWARD_TYPE_XP,
                'reward_value' => 100,
                'reward_data' => ['message' => 'Welcome to ONESHOT!'],
                'venue_id' => null,
                'is_active' => true,
                'expires_at' => now()->addMonths(6),
                'max_uses' => 1000,
                'is_single_use' => true,
                'created_by' => null,
                'metadata' => [
                    'campaign' => 'welcome_2024',
                    'priority' => 'high',
                ],
            ],
            [
                'id' => Str::uuid(),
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
                'max_uses' => null,
                'is_single_use' => false,
                'created_by' => null,
                'metadata' => [
                    'campaign' => 'daily_checkin',
                    'priority' => 'low',
                ],
            ],
        ];

        foreach ($qrCodes as $qrCodeData) {
            QRCode::create($qrCodeData);
        }
    }
}
