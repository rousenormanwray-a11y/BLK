<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ChallengeStreak extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'current_streak',
        'longest_streak',
        'last_completed',
        'streak_bonus',
        'total_challenges_completed',
        'total_coins_earned',
        'total_xp_earned',
        'milestones_achieved',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'current_streak' => 'integer',
        'longest_streak' => 'integer',
        'last_completed' => 'datetime',
        'streak_bonus' => 'float',
        'total_challenges_completed' => 'integer',
        'total_coins_earned' => 'integer',
        'total_xp_earned' => 'integer',
        'milestones_achieved' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Streak milestones
    const MILESTONE_7_DAYS = 7;
    const MILESTONE_14_DAYS = 14;
    const MILESTONE_30_DAYS = 30;
    const MILESTONE_60_DAYS = 60;
    const MILESTONE_100_DAYS = 100;
    const MILESTONE_200_DAYS = 200;
    const MILESTONE_365_DAYS = 365;

    // Streak bonus multipliers
    const BONUS_MULTIPLIER_7_DAYS = 1.1;   // 10% bonus
    const BONUS_MULTIPLIER_14_DAYS = 1.2;  // 20% bonus
    const BONUS_MULTIPLIER_30_DAYS = 1.5;  // 50% bonus
    const BONUS_MULTIPLIER_60_DAYS = 2.0;  // 100% bonus
    const BONUS_MULTIPLIER_100_DAYS = 3.0; // 200% bonus
    const BONUS_MULTIPLIER_200_DAYS = 5.0; // 400% bonus
    const BONUS_MULTIPLIER_365_DAYS = 10.0; // 900% bonus

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function completions(): HasMany
    {
        return $this->hasMany(ChallengeProgress::class, 'user_id', 'user_id')
                    ->where('status', 'completed');
    }

    // Scopes
    public function scopeByUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeActiveStreaks($query)
    {
        return $query->where('current_streak', '>', 0);
    }

    public function scopeLongestStreaks($query)
    {
        return $query->orderBy('longest_streak', 'desc');
    }

    public function scopeCurrentStreaks($query)
    {
        return $query->orderBy('current_streak', 'desc');
    }

    public function scopeByMilestone($query, int $milestone)
    {
        return $query->where('current_streak', '>=', $milestone);
    }

    public function scopeRecentCompletions($query, int $days = 7)
    {
        return $query->where('last_completed', '>=', now()->subDays($days));
    }

    // Accessors
    public function getCurrentStreakDisplayAttribute(): string
    {
        return $this->current_streak . ' day' . ($this->current_streak !== 1 ? 's' : '');
    }

    public function getLongestStreakDisplayAttribute(): string
    {
        return $this->longest_streak . ' day' . ($this->longest_streak !== 1 ? 's' : '');
    }

    public function getStreakBonusDisplayAttribute(): string
    {
        return '+' . (($this->streak_bonus - 1) * 100) . '%';
    }

    public function getFormattedTotalCoinsAttribute(): string
    {
        return '₦' . number_format($this->total_coins_earned);
    }

    public function getFormattedTotalXpAttribute(): string
    {
        return number_format($this->total_xp_earned) . ' XP';
    }

    public function getIsActiveAttribute(): bool
    {
        return $this->current_streak > 0;
    }

    public function getIsBrokenAttribute(): bool
    {
        if (!$this->last_completed) {
            return true;
        }
        
        return $this->last_completed->diffInDays(now()) > 1;
    }

    public function getDaysSinceLastCompletionAttribute(): int
    {
        if (!$this->last_completed) {
            return 0;
        }
        
        return $this->last_completed->diffInDays(now());
    }

    public function getNextMilestoneAttribute(): int
    {
        $milestones = [
            self::MILESTONE_7_DAYS,
            self::MILESTONE_14_DAYS,
            self::MILESTONE_30_DAYS,
            self::MILESTONE_60_DAYS,
            self::MILESTONE_100_DAYS,
            self::MILESTONE_200_DAYS,
            self::MILESTONE_365_DAYS
        ];
        
        foreach ($milestones as $milestone) {
            if ($this->current_streak < $milestone) {
                return $milestone;
            }
        }
        
        return $this->current_streak + 1;
    }

    public function getProgressToNextMilestoneAttribute(): float
    {
        $nextMilestone = $this->next_milestone;
        
        if ($nextMilestone <= $this->current_streak) {
            return 100;
        }
        
        return ($this->current_streak / $nextMilestone) * 100;
    }

    public function getCurrentBonusMultiplierAttribute(): float
    {
        return $this->getBonusMultiplier($this->current_streak);
    }

    public function getMilestonesAttribute(): array
    {
        $milestones = [
            self::MILESTONE_7_DAYS,
            self::MILESTONE_14_DAYS,
            self::MILESTONE_30_DAYS,
            self::MILESTONE_60_DAYS,
            self::MILESTONE_100_DAYS,
            self::MILESTONE_200_DAYS,
            self::MILESTONE_365_DAYS
        ];
        
        $result = [];
        $achievedMilestones = $this->milestones_achieved ?? [];
        
        foreach ($milestones as $milestone) {
            $result[] = [
                'days' => $milestone,
                'reward' => $this->getMilestoneReward($milestone),
                'type' => 'coin',
                'is_achieved' => in_array($milestone, $achievedMilestones),
                'achieved_at' => in_array($milestone, $achievedMilestones) 
                    ? $this->getMilestoneAchievedAt($milestone) 
                    : null,
                'bonus_multiplier' => $this->getBonusMultiplier($milestone)
            ];
        }
        
        return $result;
    }

    // Helper methods
    public function incrementStreak(): void
    {
        $this->increment('current_streak');
        
        // Update longest streak if necessary
        if ($this->current_streak > $this->longest_streak) {
            $this->update(['longest_streak' => $this->current_streak]);
        }
        
        // Update last completed
        $this->update(['last_completed' => now()]);
        
        // Check for milestones
        $this->checkMilestones();
        
        // Update bonus
        $this->updateBonus();
    }

    public function resetStreak(): void
    {
        $this->update([
            'current_streak' => 0,
            'streak_bonus' => 1.0
        ]);
    }

    public function addCompletion(int $coins, int $xp): void
    {
        $this->increment('total_challenges_completed');
        $this->increment('total_coins_earned', $coins);
        $this->increment('total_xp_earned', $xp);
    }

    public function checkMilestones(): void
    {
        $milestones = [
            self::MILESTONE_7_DAYS,
            self::MILESTONE_14_DAYS,
            self::MILESTONE_30_DAYS,
            self::MILESTONE_60_DAYS,
            self::MILESTONE_100_DAYS,
            self::MILESTONE_200_DAYS,
            self::MILESTONE_365_DAYS
        ];
        
        $achievedMilestones = $this->milestones_achieved ?? [];
        $newMilestones = [];
        
        foreach ($milestones as $milestone) {
            if ($this->current_streak >= $milestone && !in_array($milestone, $achievedMilestones)) {
                $newMilestones[] = $milestone;
                $achievedMilestones[] = $milestone;
            }
        }
        
        if (!empty($newMilestones)) {
            $this->update(['milestones_achieved' => $achievedMilestones]);
            
            // Award milestone rewards
            foreach ($newMilestones as $milestone) {
                $this->awardMilestoneReward($milestone);
            }
        }
    }

    public function updateBonus(): void
    {
        $bonus = $this->getBonusMultiplier($this->current_streak);
        $this->update(['streak_bonus' => $bonus]);
    }

    public function getBonusMultiplier(int $streak): float
    {
        if ($streak >= self::MILESTONE_365_DAYS) {
            return self::BONUS_MULTIPLIER_365_DAYS;
        } elseif ($streak >= self::MILESTONE_200_DAYS) {
            return self::BONUS_MULTIPLIER_200_DAYS;
        } elseif ($streak >= self::MILESTONE_100_DAYS) {
            return self::BONUS_MULTIPLIER_100_DAYS;
        } elseif ($streak >= self::MILESTONE_60_DAYS) {
            return self::BONUS_MULTIPLIER_60_DAYS;
        } elseif ($streak >= self::MILESTONE_30_DAYS) {
            return self::BONUS_MULTIPLIER_30_DAYS;
        } elseif ($streak >= self::MILESTONE_14_DAYS) {
            return self::BONUS_MULTIPLIER_14_DAYS;
        } elseif ($streak >= self::MILESTONE_7_DAYS) {
            return self::BONUS_MULTIPLIER_7_DAYS;
        }
        
        return 1.0;
    }

    public function getMilestoneReward(int $milestone): int
    {
        return match($milestone) {
            self::MILESTONE_7_DAYS => 700,
            self::MILESTONE_14_DAYS => 1400,
            self::MILESTONE_30_DAYS => 3000,
            self::MILESTONE_60_DAYS => 6000,
            self::MILESTONE_100_DAYS => 10000,
            self::MILESTONE_200_DAYS => 20000,
            self::MILESTONE_365_DAYS => 36500,
            default => 0
        };
    }

    public function getMilestoneAchievedAt(int $milestone): ?string
    {
        $achievedMilestones = $this->milestones_achieved ?? [];
        
        if (!in_array($milestone, $achievedMilestones)) {
            return null;
        }
        
        // Calculate when milestone was achieved
        $daysAgo = $this->current_streak - $milestone;
        return now()->subDays($daysAgo)->format('M j, Y');
    }

    public function awardMilestoneReward(int $milestone): void
    {
        $reward = $this->getMilestoneReward($milestone);
        
        // Add coins to user's wallet
        $this->user->wallet()->increment('balance', $reward);
        
        // Create transaction record
        $this->user->transactions()->create([
            'type' => 'streak_milestone',
            'amount' => $reward,
            'description' => "Streak milestone reward: {$milestone} days",
            'status' => 'completed'
        ]);
        
        // Add XP
        $xpReward = $reward / 10; // 1 coin = 0.1 XP
        $this->user->increment('xp', $xpReward);
        
        // Update total coins earned
        $this->increment('total_coins_earned', $reward);
        $this->increment('total_xp_earned', $xpReward);
    }

    public function getStreakStatus(): string
    {
        if ($this->current_streak === 0) {
            return 'No streak';
        }
        
        if ($this->is_broken) {
            return 'Streak broken';
        }
        
        if ($this->current_streak >= self::MILESTONE_365_DAYS) {
            return 'Legendary streak';
        } elseif ($this->current_streak >= self::MILESTONE_100_DAYS) {
            return 'Epic streak';
        } elseif ($this->current_streak >= self::MILESTONE_30_DAYS) {
            return 'Amazing streak';
        } elseif ($this->current_streak >= self::MILESTONE_7_DAYS) {
            return 'Good streak';
        } else {
            return 'Building streak';
        }
    }

    public function getStreakStatusColor(): string
    {
        if ($this->current_streak === 0) {
            return 'gray';
        }
        
        if ($this->is_broken) {
            return 'red';
        }
        
        if ($this->current_streak >= self::MILESTONE_365_DAYS) {
            return 'purple';
        } elseif ($this->current_streak >= self::MILESTONE_100_DAYS) {
            return 'gold';
        } elseif ($this->current_streak >= self::MILESTONE_30_DAYS) {
            return 'blue';
        } elseif ($this->current_streak >= self::MILESTONE_7_DAYS) {
            return 'green';
        } else {
            return 'yellow';
        }
    }

    public function getCompletionRate(): float
    {
        if ($this->total_challenges_completed === 0) {
            return 0;
        }
        
        $totalChallenges = DailyChallenge::count();
        return ($this->total_challenges_completed / $totalChallenges) * 100;
    }

    public function getAverageRewardPerCompletion(): array
    {
        if ($this->total_challenges_completed === 0) {
            return ['coins' => 0, 'xp' => 0];
        }
        
        return [
            'coins' => $this->total_coins_earned / $this->total_challenges_completed,
            'xp' => $this->total_xp_earned / $this->total_challenges_completed
        ];
    }

    // Static methods
    public static function getMilestones(): array
    {
        return [
            self::MILESTONE_7_DAYS => '7 Days',
            self::MILESTONE_14_DAYS => '14 Days',
            self::MILESTONE_30_DAYS => '30 Days',
            self::MILESTONE_60_DAYS => '60 Days',
            self::MILESTONE_100_DAYS => '100 Days',
            self::MILESTONE_200_DAYS => '200 Days',
            self::MILESTONE_365_DAYS => '365 Days'
        ];
    }

    public static function getBonusMultipliers(): array
    {
        return [
            self::MILESTONE_7_DAYS => self::BONUS_MULTIPLIER_7_DAYS,
            self::MILESTONE_14_DAYS => self::BONUS_MULTIPLIER_14_DAYS,
            self::MILESTONE_30_DAYS => self::BONUS_MULTIPLIER_30_DAYS,
            self::MILESTONE_60_DAYS => self::BONUS_MULTIPLIER_60_DAYS,
            self::MILESTONE_100_DAYS => self::BONUS_MULTIPLIER_100_DAYS,
            self::MILESTONE_200_DAYS => self::BONUS_MULTIPLIER_200_DAYS,
            self::MILESTONE_365_DAYS => self::BONUS_MULTIPLIER_365_DAYS
        ];
    }

    public static function getLeaderboard(int $limit = 10): array
    {
        return self::with('user')
            ->orderBy('current_streak', 'desc')
            ->orderBy('longest_streak', 'desc')
            ->limit($limit)
            ->get()
            ->toArray();
    }

    public static function getLongestStreaks(int $limit = 10): array
    {
        return self::with('user')
            ->orderBy('longest_streak', 'desc')
            ->orderBy('current_streak', 'desc')
            ->limit($limit)
            ->get()
            ->toArray();
    }

    public static function getTotalStats(): array
    {
        return [
            'total_users' => self::count(),
            'active_streaks' => self::where('current_streak', '>', 0)->count(),
            'total_challenges_completed' => self::sum('total_challenges_completed'),
            'total_coins_earned' => self::sum('total_coins_earned'),
            'total_xp_earned' => self::sum('total_xp_earned'),
            'average_streak' => self::avg('current_streak'),
            'average_longest_streak' => self::avg('longest_streak')
        ];
    }
}
