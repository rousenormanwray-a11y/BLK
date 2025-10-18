<?php

namespace Database\Seeders;

use App\Models\FeedbackCategory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class FeedbackCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Bug Report',
                'description' => 'Report bugs and technical issues',
                'icon' => 'bug',
                'color' => '#FF3B3B',
                'is_active' => true
            ],
            [
                'name' => 'Feature Request',
                'description' => 'Suggest new features and improvements',
                'icon' => 'lightbulb',
                'color' => '#00FF66',
                'is_active' => true
            ],
            [
                'name' => 'UI/UX Feedback',
                'description' => 'Feedback on user interface and experience',
                'icon' => 'palette',
                'color' => '#FFB86B',
                'is_active' => true
            ],
            [
                'name' => 'Performance',
                'description' => 'Report performance issues and optimization suggestions',
                'icon' => 'speedometer',
                'color' => '#4ECDC4',
                'is_active' => true
            ],
            [
                'name' => 'General Feedback',
                'description' => 'General comments and suggestions',
                'icon' => 'chat-circle',
                'color' => '#9B59B6',
                'is_active' => true
            ],
            [
                'name' => 'Premium Features',
                'description' => 'Feedback on premium features and functionality',
                'icon' => 'crown',
                'color' => '#FFD700',
                'is_active' => true
            ]
        ];

        foreach ($categories as $category) {
            FeedbackCategory::create($category);
        }
    }
}
