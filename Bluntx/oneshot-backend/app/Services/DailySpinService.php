<?php

namespace App\Services;

use App\Models\User;
use App\Models\DailySpin;
use App\Models\SpinReward;
use App\Models\SpinStreak;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class DailySpinService
{
    /**
     * Double spin premium cost
     */
    const DOUBLE_SPIN_COST = 200; // ₦200

    /**
     * Maximum streak for Epic chest
     */
    const EPIC_CHEST_STREAK = 7;

    /**
     * Process daily spin for user
     */
    public function processDailySpin(int $userId, bool $isDoubleSpin = false): array
    {
        DB::beginTransaction();

        try {
            $user = User::findOrFail($userId);
            $today = Carbon::today();

            // Check if user has already spun today
            $existingSpin = DailySpin::where('user_id', $userId)
                ->whereDate('spin_date', $today)
                ->first();

            if ($existingSpin && !$isDoubleSpin) {
                throw new \Exception('You have already spun today. Use double spin for an additional spin.');
            }

            // Check if user can afford double spin
            if ($isDoubleSpin) {
                if (!$user->wallet || $user->wallet->cash_balance < self::DOUBLE_SPIN_COST) {
                    throw new \Exception('Insufficient balance for double spin (₦200 required)');
                }

                // Deduct double spin cost
                $user->wallet->decrement('cash_balance', self::DOUBLE_SPIN_COST);

                // Log transaction
                DB::table('transactions')->insert([
                    'user_id' => $userId,
                    'type' => 'double_spin',
                    'amount' => -self::DOUBLE_SPIN_COST,
                    'description' => 'Double spin premium feature',
                    'reference' => "DOUBLE_SPIN_{$today->format('Y-m-d')}",
                    'status' => 'completed',
                    'created_at' => now(),
                    'updated_at' => now()
                ]);
            }

            // Get or create spin streak
            $streak = $this->getOrCreateSpinStreak($userId);

            // Calculate rewards based on streak
            $rewards = $this->calculateSpinRewards($streak->current_streak, $isDoubleSpin);

            // Create spin record
            $spin = DailySpin::create([
                'user_id' => $userId,
                'spin_date' => $today,
                'is_double_spin' => $isDoubleSpin,
                'streak_count' => $streak->current_streak,
                'rewards' => $rewards,
                'total_value' => array_sum(array_column($rewards, 'value'))
            ]);

            // Process rewards
            $this->processRewards($user, $rewards, $spin->id);

            // Update streak
            $this->updateSpinStreak($userId, $streak);

            DB::commit();

            Log::info('Daily spin processed', [
                'user_id' => $userId,
                'spin_id' => $spin->id,
                'is_double_spin' => $isDoubleSpin,
                'streak' => $streak->current_streak,
                'rewards_count' => count($rewards)
            ]);

            return [
                'success' => true,
                'spin_id' => $spin->id,
                'rewards' => $rewards,
                'streak' => $streak->current_streak,
                'next_streak_milestone' => $this->getNextStreakMilestone($streak->current_streak),
                'message' => 'Spin completed successfully!'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to process daily spin', [
                'user_id' => $userId,
                'is_double_spin' => $isDoubleSpin,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Calculate spin rewards based on streak
     */
    protected function calculateSpinRewards(int $streak, bool $isDoubleSpin = false): array
    {
        $rewards = [];

        // Base rewards
        $baseRewards = $this->getBaseRewards($streak);
        $rewards = array_merge($rewards, $baseRewards);

        // Streak bonus rewards
        if ($streak >= self::EPIC_CHEST_STREAK) {
            $rewards[] = $this->getEpicChestReward();
        } elseif ($streak >= 5) {
            $rewards[] = $this->getRareChestReward();
        } elseif ($streak >= 3) {
            $rewards[] = $this->getUncommonChestReward();
        }

        // Double spin bonus
        if ($isDoubleSpin) {
            $rewards[] = [
                'type' => 'coins',
                'amount' => 1000,
                'value' => 1000,
                'rarity' => 'premium',
                'description' => 'Double Spin Bonus'
            ];
        }

        return $rewards;
    }

    /**
     * Get base rewards for current streak
     */
    protected function getBaseRewards(int $streak): array
    {
        $rewards = [];

        // Always get coins
        $coinAmount = 500 + ($streak * 100); // Base 500 + 100 per streak
        $rewards[] = [
            'type' => 'coins',
            'amount' => $coinAmount,
            'value' => $coinAmount,
            'rarity' => 'common',
            'description' => 'Daily Coins'
        ];

        // XP reward
        $xpAmount = 50 + ($streak * 10);
        $rewards[] = [
            'type' => 'xp',
            'amount' => $xpAmount,
            'value' => $xpAmount * 10, // XP value in coins
            'rarity' => 'common',
            'description' => 'Experience Points'
        ];

        // Random item chance
        if (rand(1, 100) <= 30) { // 30% chance
            $rewards[] = $this->getRandomItem();
        }

        return $rewards;
    }

    /**
     * Get Epic chest reward (7+ day streak)
     */
    protected function getEpicChestReward(): array
    {
        $epicRewards = [
            [
                'type' => 'coins',
                'amount' => 10000,
                'value' => 10000,
                'rarity' => 'epic',
                'description' => 'Epic Chest - Coins'
            ],
            [
                'type' => 'item',
                'item_id' => 'epic_avatar_frame',
                'amount' => 1,
                'value' => 5000,
                'rarity' => 'epic',
                'description' => 'Epic Avatar Frame'
            ],
            [
                'type' => 'badge',
                'badge_id' => 'streak_master',
                'amount' => 1,
                'value' => 3000,
                'rarity' => 'epic',
                'description' => 'Streak Master Badge'
            ]
        ];

        return $epicRewards[array_rand($epicRewards)];
    }

    /**
     * Get Rare chest reward (5+ day streak)
     */
    protected function getRareChestReward(): array
    {
        $rareRewards = [
            [
                'type' => 'coins',
                'amount' => 5000,
                'value' => 5000,
                'rarity' => 'rare',
                'description' => 'Rare Chest - Coins'
            ],
            [
                'type' => 'item',
                'item_id' => 'rare_emoji_pack',
                'amount' => 1,
                'value' => 2000,
                'rarity' => 'rare',
                'description' => 'Rare Emoji Pack'
            ]
        ];

        return $rareRewards[array_rand($rareRewards)];
    }

    /**
     * Get Uncommon chest reward (3+ day streak)
     */
    protected function getUncommonChestReward(): array
    {
        return [
            'type' => 'coins',
            'amount' => 2000,
            'value' => 2000,
            'rarity' => 'uncommon',
            'description' => 'Uncommon Chest - Coins'
        ];
    }

    /**
     * Get random item reward
     */
    protected function getRandomItem(): array
    {
        $items = [
            [
                'type' => 'item',
                'item_id' => 'common_avatar_frame',
                'amount' => 1,
                'value' => 500,
                'rarity' => 'common',
                'description' => 'Common Avatar Frame'
            ],
            [
                'type' => 'item',
                'item_id' => 'common_emoji_pack',
                'amount' => 1,
                'value' => 300,
                'rarity' => 'common',
                'description' => 'Common Emoji Pack'
            ],
            [
                'type' => 'item',
                'item_id' => 'common_title',
                'amount' => 1,
                'value' => 200,
                'rarity' => 'common',
                'description' => 'Common Title'
            ]
        ];

        return $items[array_rand($items)];
    }

    /**
     * Process rewards for user
     */
    protected function processRewards(User $user, array $rewards, int $spinId): void
    {
        foreach ($rewards as $reward) {
            switch ($reward['type']) {
                case 'coins':
                    $user->wallet->increment('cash_balance', $reward['amount']);
                    break;

                case 'xp':
                    $user->increment('xp', $reward['amount']);
                    break;

                case 'item':
                    $this->giveItemToUser($user, $reward);
                    break;

                case 'badge':
                    $this->giveBadgeToUser($user, $reward);
                    break;
            }

            // Create reward record
            SpinReward::create([
                'spin_id' => $spinId,
                'user_id' => $user->id,
                'type' => $reward['type'],
                'item_id' => $reward['item_id'] ?? null,
                'badge_id' => $reward['badge_id'] ?? null,
                'amount' => $reward['amount'],
                'value' => $reward['value'],
                'rarity' => $reward['rarity'],
                'description' => $reward['description']
            ]);
        }
    }

    /**
     * Give item to user
     */
    protected function giveItemToUser(User $user, array $item): void
    {
        // Add item to user's inventory
        DB::table('user_items')->insert([
            'user_id' => $user->id,
            'item_id' => $item['item_id'],
            'quantity' => $item['amount'],
            'acquired_at' => now(),
            'created_at' => now(),
            'updated_at' => now()
        ]);
    }

    /**
     * Give badge to user
     */
    protected function giveBadgeToUser(User $user, array $badge): void
    {
        // Add badge to user's collection
        DB::table('user_badges')->insert([
            'user_id' => $user->id,
            'badge_id' => $badge['badge_id'],
            'earned_at' => now(),
            'created_at' => now(),
            'updated_at' => now()
        ]);
    }

    /**
     * Get or create spin streak for user
     */
    protected function getOrCreateSpinStreak(int $userId): SpinStreak
    {
        $streak = SpinStreak::where('user_id', $userId)->first();

        if (!$streak) {
            $streak = SpinStreak::create([
                'user_id' => $userId,
                'current_streak' => 0,
                'longest_streak' => 0,
                'last_spin_date' => null
            ]);
        }

        return $streak;
    }

    /**
     * Update spin streak
     */
    protected function updateSpinStreak(int $userId, SpinStreak $streak): void
    {
        $today = Carbon::today();
        $lastSpinDate = $streak->last_spin_date ? Carbon::parse($streak->last_spin_date) : null;

        if (!$lastSpinDate) {
            // First spin
            $streak->update([
                'current_streak' => 1,
                'longest_streak' => 1,
                'last_spin_date' => $today
            ]);
        } elseif ($lastSpinDate->isSameDay($today)) {
            // Same day spin (double spin)
            // Don't increment streak
        } elseif ($lastSpinDate->isSameDay($today->subDay())) {
            // Consecutive day
            $newStreak = $streak->current_streak + 1;
            $streak->update([
                'current_streak' => $newStreak,
                'longest_streak' => max($streak->longest_streak, $newStreak),
                'last_spin_date' => $today
            ]);
        } else {
            // Streak broken
            $streak->update([
                'current_streak' => 1,
                'last_spin_date' => $today
            ]);
        }
    }

    /**
     * Get next streak milestone
     */
    protected function getNextStreakMilestone(int $currentStreak): array
    {
        $milestones = [3, 5, 7, 14, 30];
        
        foreach ($milestones as $milestone) {
            if ($currentStreak < $milestone) {
                return [
                    'days_remaining' => $milestone - $currentStreak,
                    'milestone' => $milestone,
                    'reward' => $this->getMilestoneReward($milestone)
                ];
            }
        }

        return [
            'days_remaining' => 0,
            'milestone' => null,
            'reward' => null
        ];
    }

    /**
     * Get milestone reward description
     */
    protected function getMilestoneReward(int $milestone): string
    {
        switch ($milestone) {
            case 3:
                return 'Uncommon Chest';
            case 5:
                return 'Rare Chest';
            case 7:
                return 'Epic Chest';
            case 14:
                return 'Legendary Chest';
            case 30:
                return 'Mythic Chest';
            default:
                return 'Special Reward';
        }
    }

    /**
     * Get user's spin history
     */
    public function getUserSpinHistory(int $userId, int $limit = 30): array
    {
        $spins = DailySpin::where('user_id', $userId)
            ->with('rewards')
            ->orderBy('spin_date', 'desc')
            ->limit($limit)
            ->get();

        return $spins->map(function ($spin) {
            return [
                'id' => $spin->id,
                'date' => $spin->spin_date,
                'is_double_spin' => $spin->is_double_spin,
                'streak_count' => $spin->streak_count,
                'total_value' => $spin->total_value,
                'rewards' => $spin->rewards->map(function ($reward) {
                    return [
                        'type' => $reward->type,
                        'amount' => $reward->amount,
                        'rarity' => $reward->rarity,
                        'description' => $reward->description
                    ];
                })
            ];
        })->toArray();
    }

    /**
     * Get user's streak information
     */
    public function getUserStreakInfo(int $userId): array
    {
        $streak = SpinStreak::where('user_id', $userId)->first();

        if (!$streak) {
            return [
                'current_streak' => 0,
                'longest_streak' => 0,
                'last_spin_date' => null,
                'can_spin_today' => true,
                'next_milestone' => $this->getNextStreakMilestone(0)
            ];
        }

        $today = Carbon::today();
        $lastSpinDate = $streak->last_spin_date ? Carbon::parse($streak->last_spin_date) : null;
        $canSpinToday = !$lastSpinDate || !$lastSpinDate->isSameDay($today);

        return [
            'current_streak' => $streak->current_streak,
            'longest_streak' => $streak->longest_streak,
            'last_spin_date' => $streak->last_spin_date,
            'can_spin_today' => $canSpinToday,
            'next_milestone' => $this->getNextStreakMilestone($streak->current_streak)
        ];
    }

    /**
     * Get daily spin statistics
     */
    public function getDailySpinStats(): array
    {
        $totalSpins = DailySpin::count();
        $doubleSpins = DailySpin::where('is_double_spin', true)->count();
        $totalRewards = SpinReward::count();
        $totalValue = DailySpin::sum('total_value');
        $averageStreak = SpinStreak::avg('current_streak');

        return [
            'total_spins' => $totalSpins,
            'double_spins' => $doubleSpins,
            'total_rewards' => $totalRewards,
            'total_value_distributed' => $totalValue,
            'average_streak' => round($averageStreak, 2),
            'double_spin_usage_rate' => $totalSpins > 0 ? round(($doubleSpins / $totalSpins) * 100, 2) : 0
        ];
    }
}