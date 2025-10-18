<?php

namespace Database\Seeders;

use App\Models\Theme;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ThemeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $themes = [
            [
                'name' => 'dark_premium',
                'display_name' => 'Dark Premium',
                'colors' => [
                    'primary' => '#00FF66',
                    'secondary' => '#FFB86B',
                    'background' => '#0A0A0B',
                    'card' => '#121214',
                    'text' => '#FFFFFF',
                    'text_muted' => '#B3B3B3',
                    'danger' => '#FF3B3B',
                    'success' => '#00FF66',
                    'warning' => '#FFB86B',
                    'info' => '#4ECDC4'
                ],
                'is_default' => true,
                'is_active' => true
            ],
            [
                'name' => 'light_premium',
                'display_name' => 'Light Premium',
                'colors' => [
                    'primary' => '#00FF66',
                    'secondary' => '#FFB86B',
                    'background' => '#FFFFFF',
                    'card' => '#F8F9FA',
                    'text' => '#212529',
                    'text_muted' => '#6C757D',
                    'danger' => '#FF3B3B',
                    'success' => '#00FF66',
                    'warning' => '#FFB86B',
                    'info' => '#4ECDC4'
                ],
                'is_default' => false,
                'is_active' => true
            ],
            [
                'name' => 'nigerian_pride',
                'display_name' => 'Nigerian Pride',
                'colors' => [
                    'primary' => '#00FF66',
                    'secondary' => '#FFB86B',
                    'background' => '#0A0A0B',
                    'card' => '#121214',
                    'text' => '#FFFFFF',
                    'text_muted' => '#B3B3B3',
                    'nigerian_green' => '#00FF66',
                    'nigerian_white' => '#FFFFFF',
                    'nigerian_orange' => '#FF8C00',
                    'danger' => '#FF3B3B',
                    'success' => '#00FF66',
                    'warning' => '#FFB86B',
                    'info' => '#4ECDC4'
                ],
                'is_default' => false,
                'is_active' => true
            ],
            [
                'name' => 'ankara_vibes',
                'display_name' => 'Ankara Vibes',
                'colors' => [
                    'primary' => '#FF6B6B',
                    'secondary' => '#4ECDC4',
                    'background' => '#0A0A0B',
                    'card' => '#121214',
                    'text' => '#FFFFFF',
                    'text_muted' => '#B3B3B3',
                    'ankara_red' => '#FF6B6B',
                    'ankara_blue' => '#4ECDC4',
                    'ankara_gold' => '#FFD700',
                    'danger' => '#FF3B3B',
                    'success' => '#00FF66',
                    'warning' => '#FFB86B',
                    'info' => '#4ECDC4'
                ],
                'is_default' => false,
                'is_active' => true
            ],
            [
                'name' => 'royal_gold',
                'display_name' => 'Royal Gold',
                'colors' => [
                    'primary' => '#FFD700',
                    'secondary' => '#FFA500',
                    'background' => '#0A0A0B',
                    'card' => '#121214',
                    'text' => '#FFFFFF',
                    'text_muted' => '#B3B3B3',
                    'gold_primary' => '#FFD700',
                    'gold_secondary' => '#FFA500',
                    'gold_accent' => '#FF8C00',
                    'danger' => '#FF3B3B',
                    'success' => '#00FF66',
                    'warning' => '#FFB86B',
                    'info' => '#4ECDC4'
                ],
                'is_default' => false,
                'is_active' => true
            ]
        ];

        foreach ($themes as $theme) {
            Theme::create($theme);
        }
    }
}
