<?php

namespace Database\Seeders;

use App\Models\Drill;
use Illuminate\Database\Seeder;

class DrillSeeder extends Seeder
{
    public function run(): void
    {
        $drills = [
            // Potting Drills
            [
                'name' => 'Straight Shot Master',
                'description' => 'Practice straight shots to improve your accuracy and consistency.',
                'category' => Drill::CATEGORY_POTTING,
                'difficulty' => Drill::DIFFICULTY_BEGINNER,
                'type' => Drill::TYPE_ACCURACY,
                'instructions' => [
                    'Place the cue ball 2 feet from the object ball',
                    'Aim for the center of the pocket',
                    'Use a smooth, controlled stroke',
                    'Complete 10 successful shots in a row'
                ],
                'target_score' => 10,
                'time_limit' => 300, // 5 minutes
                'xp_reward' => 50,
                'is_free' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Angle Shot Challenge',
                'description' => 'Master shots at various angles to improve your potting skills.',
                'category' => Drill::CATEGORY_POTTING,
                'difficulty' => Drill::DIFFICULTY_INTERMEDIATE,
                'type' => Drill::TYPE_SCORE_BASED,
                'instructions' => [
                    'Set up balls at 30, 45, and 60 degree angles',
                    'Pot each ball in sequence',
                    'Use proper cue ball control',
                    'Score points for each successful pot'
                ],
                'target_score' => 50,
                'time_limit' => 600, // 10 minutes
                'xp_reward' => 100,
                'is_free' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Long Pot Specialist',
                'description' => 'Practice long-distance potting to become a long pot expert.',
                'category' => Drill::CATEGORY_POTTING,
                'difficulty' => Drill::DIFFICULTY_ADVANCED,
                'type' => Drill::TYPE_ACCURACY,
                'instructions' => [
                    'Place object ball at the far end of the table',
                    'Cue ball positioned at the opposite end',
                    'Aim for corner pockets only',
                    'Complete 5 long pots in a row'
                ],
                'target_score' => 5,
                'time_limit' => 900, // 15 minutes
                'xp_reward' => 200,
                'is_free' => false,
                'price' => 500.00,
                'sort_order' => 3,
            ],

            // Positioning Drills
            [
                'name' => 'Cue Ball Control',
                'description' => 'Learn to control the cue ball for perfect positioning.',
                'category' => Drill::CATEGORY_POSITIONING,
                'difficulty' => Drill::DIFFICULTY_BEGINNER,
                'type' => Drill::TYPE_ACCURACY,
                'instructions' => [
                    'Pot the object ball',
                    'Position cue ball for next shot',
                    'Use different speeds and spins',
                    'Complete 8 successful position plays'
                ],
                'target_score' => 8,
                'time_limit' => 600,
                'xp_reward' => 75,
                'is_free' => true,
                'sort_order' => 4,
            ],
            [
                'name' => 'Position Play Master',
                'description' => 'Advanced positioning techniques for competitive play.',
                'category' => Drill::CATEGORY_POSITIONING,
                'difficulty' => Drill::DIFFICULTY_ADVANCED,
                'type' => Drill::TYPE_SCORE_BASED,
                'instructions' => [
                    'Set up a break and run scenario',
                    'Pot all balls in sequence',
                    'Maintain perfect position throughout',
                    'Score based on position accuracy'
                ],
                'target_score' => 100,
                'time_limit' => 1200, // 20 minutes
                'xp_reward' => 300,
                'is_free' => false,
                'price' => 1000.00,
                'sort_order' => 5,
            ],

            // Safety Drills
            [
                'name' => 'Safety First',
                'description' => 'Learn basic safety shots to control the game.',
                'category' => Drill::CATEGORY_SAFETY,
                'difficulty' => Drill::DIFFICULTY_BEGINNER,
                'type' => Drill::TYPE_ACCURACY,
                'instructions' => [
                    'Hide the cue ball behind other balls',
                    'Leave opponent with no clear shot',
                    'Practice different safety techniques',
                    'Complete 6 successful safety shots'
                ],
                'target_score' => 6,
                'time_limit' => 600,
                'xp_reward' => 60,
                'is_free' => true,
                'sort_order' => 6,
            ],
            [
                'name' => 'Tactical Safety',
                'description' => 'Advanced safety play for competitive situations.',
                'category' => Drill::CATEGORY_SAFETY,
                'difficulty' => Drill::DIFFICULTY_INTERMEDIATE,
                'type' => Drill::TYPE_SCORE_BASED,
                'instructions' => [
                    'Analyze the table layout',
                    'Choose the best safety option',
                    'Execute with precision',
                    'Score based on safety effectiveness'
                ],
                'target_score' => 40,
                'time_limit' => 900,
                'xp_reward' => 150,
                'is_free' => false,
                'price' => 750.00,
                'sort_order' => 7,
            ],

            // Break Shot Drills
            [
                'name' => 'Power Break',
                'description' => 'Develop a powerful and controlled break shot.',
                'category' => Drill::CATEGORY_BREAK,
                'difficulty' => Drill::DIFFICULTY_INTERMEDIATE,
                'type' => Drill::TYPE_SCORE_BASED,
                'instructions' => [
                    'Use proper break technique',
                    'Aim for maximum ball spread',
                    'Control cue ball position',
                    'Score based on balls potted and spread'
                ],
                'target_score' => 30,
                'time_limit' => 300,
                'xp_reward' => 100,
                'is_free' => true,
                'sort_order' => 8,
            ],
            [
                'name' => 'Break and Run',
                'description' => 'Master the art of breaking and running the table.',
                'category' => Drill::CATEGORY_BREAK,
                'difficulty' => Drill::DIFFICULTY_EXPERT,
                'type' => Drill::TYPE_STREAK,
                'instructions' => [
                    'Execute perfect break shot',
                    'Run all remaining balls',
                    'Maintain control throughout',
                    'Complete full table clearance'
                ],
                'target_score' => 1,
                'time_limit' => 1800, // 30 minutes
                'xp_reward' => 500,
                'is_free' => false,
                'price' => 2000.00,
                'sort_order' => 9,
            ],

            // Defensive Drills
            [
                'name' => 'Defensive Mastery',
                'description' => 'Learn advanced defensive techniques.',
                'category' => Drill::CATEGORY_DEFENSIVE,
                'difficulty' => Drill::DIFFICULTY_ADVANCED,
                'type' => Drill::TYPE_SCORE_BASED,
                'instructions' => [
                    'Identify defensive opportunities',
                    'Execute tactical shots',
                    'Force opponent into difficult positions',
                    'Score based on defensive effectiveness'
                ],
                'target_score' => 60,
                'time_limit' => 1200,
                'xp_reward' => 250,
                'is_free' => false,
                'price' => 1500.00,
                'sort_order' => 10,
            ],

            // Advanced Drills
            [
                'name' => 'Trick Shot Master',
                'description' => 'Master advanced trick shots and techniques.',
                'category' => Drill::CATEGORY_ADVANCED,
                'difficulty' => Drill::DIFFICULTY_EXPERT,
                'type' => Drill::TYPE_ACCURACY,
                'instructions' => [
                    'Execute complex trick shots',
                    'Use advanced techniques',
                    'Demonstrate precision and control',
                    'Complete 3 successful trick shots'
                ],
                'target_score' => 3,
                'time_limit' => 1800,
                'xp_reward' => 400,
                'is_free' => false,
                'price' => 3000.00,
                'sort_order' => 11,
            ],
            [
                'name' => 'Champion Challenge',
                'description' => 'The ultimate test of all your skills combined.',
                'category' => Drill::CATEGORY_ADVANCED,
                'difficulty' => Drill::DIFFICULTY_EXPERT,
                'type' => Drill::TYPE_SCORE_BASED,
                'instructions' => [
                    'Complete a full match simulation',
                    'Demonstrate all learned skills',
                    'Maintain consistency under pressure',
                    'Score based on overall performance'
                ],
                'target_score' => 200,
                'time_limit' => 3600, // 1 hour
                'xp_reward' => 1000,
                'is_free' => false,
                'price' => 5000.00,
                'sort_order' => 12,
            ],
        ];

        foreach ($drills as $drill) {
            Drill::create($drill);
        }
    }
}
