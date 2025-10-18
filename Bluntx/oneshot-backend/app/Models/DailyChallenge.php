<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class DailyChallenge extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'type',
        'difficulty',
        'status',
        'target',
        'reward_coins',
        'reward_xp',
        'reward_items',
        'reward_badges',
        'min_level',
        'max_rank',
        'venue_required',
        'crew_required',
        'skill_level',
        'time_limit_hours',
        'expires_at',
        'is_premium',
        'is_repeatable',
        'max_completions',
        'priority',
        'active_users',
        'completed_users',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'target' => 'integer',
        'reward_coins' => 'integer',
        'reward_xp' => 'integer',
        'reward_items' => 'array',
        'reward_badges' => 'array',
        'min_level' => 'integer',
        'max_rank' => 'integer',
        'venue_required' => 'boolean',
        'crew_required' => 'boolean',
        'time_limit_hours' => 'integer',
        'expires_at' => 'datetime',
        'is_premium' => 'boolean',
        'is_repeatable' => 'boolean',
        'max_completions' => 'integer',
        'priority' => 'integer',
        'active_users' => 'integer',
        'completed_users' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Challenge types
    const TYPE_WIN = 'win';
    const TYPE_PLAY = 'play';
    const TYPE_SOCIAL = 'social';
    const TYPE_STREAK = 'streak';
    const TYPE_SKILL = 'skill';
    const TYPE_VENUE = 'venue';
    const TYPE_CREW = 'crew';
    const TYPE_SPECIAL = 'special';

    // Challenge difficulties
    const DIFFICULTY_EASY = 'easy';
    const DIFFICULTY_MEDIUM = 'medium';
    const DIFFICULTY_HARD = 'hard';
    const DIFFICULTY_EXPERT = 'expert';

    // Challenge statuses
    const STATUS_DRAFT = 'draft';
    const STATUS_ACTIVE = 'active';
    const STATUS_PAUSED = 'paused';
    const STATUS_COMPLETED = 'completed';
    const STATUS_EXPIRED = 'expired';

    // Relationships
    public function progress(): HasMany
    {
        return $this->hasMany(ChallengeProgress::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'challenge_progress')
                    ->withPivot(['status', 'progress', 'started_at', 'completed_at'])
                    ->withTimestamps();
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeAvailable($query)
    {
        return $query->where('status', self::STATUS_ACTIVE)
                    ->where(function($q) {
                        $q->whereNull('expires_at')
                          ->orWhere('expires_at', '>', now());
                    });
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopeByDifficulty($query, string $difficulty)
    {
        return $query->where('difficulty', $difficulty);
    }

    public function scopePremium($query)
    {
        return $query->where('is_premium', true);
    }

    public function scopeFree($query)
    {
        return $query->where('is_premium', false);
    }

    public function scopeRepeatable($query)
    {
        return $query->where('is_repeatable', true);
    }

    public function scopeOneTime($query)
    {
        return $query->where('is_repeatable', false);
    }

    public function scopeExpired($query)
    {
        return $query->where('expires_at', '<', now());
    }

    public function scopeNotExpired($query)
    {
        return $query->where(function($q) {
            $q->whereNull('expires_at')
              ->orWhere('expires_at', '>', now());
        });
    }

    public function scopeByLevel($query, int $level)
    {
        return $query->where(function($q) use ($level) {
            $q->whereNull('min_level')
              ->orWhere('min_level', '<=', $level);
        });
    }

    public function scopeByRank($query, int $rank)
    {
        return $query->where(function($q) use ($rank) {
            $q->whereNull('max_rank')
              ->orWhere('max_rank', '>=', $rank);
        });
    }

    public function scopeVenueRequired($query)
    {
        return $query->where('venue_required', true);
    }

    public function scopeCrewRequired($query)
    {
        return $query->where('crew_required', true);
    }

    public function scopeOrderByPriority($query)
    {
        return $query->orderBy('priority', 'desc')
                    ->orderBy('difficulty', 'asc')
                    ->orderBy('created_at', 'desc');
    }

    // Accessors
    public function getTypeDisplayAttribute(): string
    {
        return match($this->type) {
            self::TYPE_WIN => 'Win',
            self::TYPE_PLAY => 'Play',
            self::TYPE_SOCIAL => 'Social',
            self::TYPE_STREAK => 'Streak',
            self::TYPE_SKILL => 'Skill',
            self::TYPE_VENUE => 'Venue',
            self::TYPE_CREW => 'Crew',
            self::TYPE_SPECIAL => 'Special',
            default => ucfirst($this->type)
        };
    }

    public function getDifficultyDisplayAttribute(): string
    {
        return match($this->difficulty) {
            self::DIFFICULTY_EASY => 'Easy',
            self::DIFFICULTY_MEDIUM => 'Medium',
            self::DIFFICULTY_HARD => 'Hard',
            self::DIFFICULTY_EXPERT => 'Expert',
            default => ucfirst($this->difficulty)
        };
    }

    public function getStatusDisplayAttribute(): string
    {
        return match($this->status) {
            self::STATUS_DRAFT => 'Draft',
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_PAUSED => 'Paused',
            self::STATUS_COMPLETED => 'Completed',
            self::STATUS_EXPIRED => 'Expired',
            default => ucfirst($this->status)
        };
    }

    public function getDifficultyColorAttribute(): string
    {
        return match($this->difficulty) {
            self::DIFFICULTY_EASY => 'green',
            self::DIFFICULTY_MEDIUM => 'yellow',
            self::DIFFICULTY_HARD => 'orange',
            self::DIFFICULTY_EXPERT => 'red',
            default => 'gray'
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            self::STATUS_DRAFT => 'gray',
            self::STATUS_ACTIVE => 'green',
            self::STATUS_PAUSED => 'yellow',
            self::STATUS_COMPLETED => 'blue',
            self::STATUS_EXPIRED => 'red',
            default => 'gray'
        };
    }

    public function getIsActiveAttribute(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function getIsExpiredAttribute(): bool
    {
        return $this->expires_at && $this->expires_at < now();
    }

    public function getIsAvailableAttribute(): bool
    {
        return $this->is_active && !$this->is_expired;
    }

    public function getTimeRemainingAttribute(): ?string
    {
        if (!$this->expires_at) {
            return null;
        }
        
        $now = now();
        $expiry = $this->expires_at;
        
        if ($expiry <= $now) {
            return 'Expired';
        }
        
        $diff = $expiry->diffInSeconds($now);
        $hours = floor($diff / 3600);
        $minutes = floor(($diff % 3600) / 60);
        
        if ($hours > 0) {
            return "{$hours}h {$minutes}m";
        }
        
        return "{$minutes}m";
    }

    public function getCompletionRateAttribute(): float
    {
        if ($this->active_users === 0) {
            return 0;
        }
        
        return ($this->completed_users / $this->active_users) * 100;
    }

    public function getFormattedRewardCoinsAttribute(): string
    {
        return '₦' . number_format($this->reward_coins);
    }

    public function getFormattedRewardXpAttribute(): string
    {
        return number_format($this->reward_xp) . ' XP';
    }

    public function getEstimatedDurationAttribute(): string
    {
        if ($this->time_limit_hours) {
            return $this->time_limit_hours . ' hours';
        }
        
        return match($this->difficulty) {
            self::DIFFICULTY_EASY => '15-30 minutes',
            self::DIFFICULTY_MEDIUM => '30-60 minutes',
            self::DIFFICULTY_HARD => '1-2 hours',
            self::DIFFICULTY_EXPERT => '2+ hours',
            default => 'Unknown'
        };
    }

    public function getRequirementsAttribute(): array
    {
        $requirements = [];
        
        if ($this->min_level) {
            $requirements['min_level'] = $this->min_level;
        }
        
        if ($this->max_rank) {
            $requirements['max_rank'] = $this->max_rank;
        }
        
        if ($this->venue_required) {
            $requirements['venue_required'] = true;
        }
        
        if ($this->crew_required) {
            $requirements['crew_required'] = true;
        }
        
        if ($this->skill_level) {
            $requirements['skill_level'] = $this->skill_level;
        }
        
        return $requirements;
    }

    // Helper methods
    public function canBeStartedBy(User $user): bool
    {
        if (!$this->is_available) {
            return false;
        }
        
        if ($this->min_level && $user->level < $this->min_level) {
            return false;
        }
        
        if ($this->max_rank && $user->rank > $this->max_rank) {
            return false;
        }
        
        // Check if user already completed this challenge
        $existingProgress = $this->progress()
            ->where('user_id', $user->id)
            ->where('status', 'completed')
            ->first();
        
        if ($existingProgress && !$this->is_repeatable) {
            return false;
        }
        
        // Check repeat limit
        if ($this->is_repeatable && $this->max_completions) {
            $completedCount = $this->progress()
                ->where('user_id', $user->id)
                ->where('status', 'completed')
                ->count();
            
            if ($completedCount >= $this->max_completions) {
                return false;
            }
        }
        
        return true;
    }

    public function getUserProgress(User $user): ?ChallengeProgress
    {
        return $this->progress()->where('user_id', $user->id)->first();
    }

    public function isCompletedBy(User $user): bool
    {
        $progress = $this->getUserProgress($user);
        return $progress && $progress->status === 'completed';
    }

    public function isInProgressBy(User $user): bool
    {
        $progress = $this->getUserProgress($user);
        return $progress && $progress->status === 'in_progress';
    }

    public function getCompletionCount(User $user): int
    {
        return $this->progress()
            ->where('user_id', $user->id)
            ->where('status', 'completed')
            ->count();
    }

    public function getActiveUsersCount(): int
    {
        return $this->progress()
            ->where('status', 'in_progress')
            ->count();
    }

    public function getCompletedUsersCount(): int
    {
        return $this->progress()
            ->where('status', 'completed')
            ->count();
    }

    public function getTotalRewards(): array
    {
        return [
            'coins' => $this->reward_coins,
            'xp' => $this->reward_xp,
            'items' => $this->reward_items ?? [],
            'badges' => $this->reward_badges ?? []
        ];
    }

    public function getDifficultyMultiplier(): float
    {
        return match($this->difficulty) {
            self::DIFFICULTY_EASY => 1.0,
            self::DIFFICULTY_MEDIUM => 1.2,
            self::DIFFICULTY_HARD => 1.5,
            self::DIFFICULTY_EXPERT => 2.0,
            default => 1.0
        };
    }

    public function getEstimatedReward(User $user): array
    {
        $baseRewards = $this->getTotalRewards();
        $multiplier = $this->getDifficultyMultiplier();
        
        // Apply streak bonus if user has streak
        $streak = ChallengeStreak::where('user_id', $user->id)->first();
        if ($streak && $streak->current_streak > 0) {
            $multiplier *= (1 + ($streak->current_streak * 0.1));
        }
        
        return [
            'coins' => (int) ($baseRewards['coins'] * $multiplier),
            'xp' => (int) ($baseRewards['xp'] * $multiplier),
            'multiplier' => $multiplier,
            'items' => $baseRewards['items'],
            'badges' => $baseRewards['badges']
        ];
    }

    // Static methods
    public static function getTypes(): array
    {
        return [
            self::TYPE_WIN => 'Win',
            self::TYPE_PLAY => 'Play',
            self::TYPE_SOCIAL => 'Social',
            self::TYPE_STREAK => 'Streak',
            self::TYPE_SKILL => 'Skill',
            self::TYPE_VENUE => 'Venue',
            self::TYPE_CREW => 'Crew',
            self::TYPE_SPECIAL => 'Special'
        ];
    }

    public static function getDifficulties(): array
    {
        return [
            self::DIFFICULTY_EASY => 'Easy',
            self::DIFFICULTY_MEDIUM => 'Medium',
            self::DIFFICULTY_HARD => 'Hard',
            self::DIFFICULTY_EXPERT => 'Expert'
        ];
    }

    public static function getStatuses(): array
    {
        return [
            self::STATUS_DRAFT => 'Draft',
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_PAUSED => 'Paused',
            self::STATUS_COMPLETED => 'Completed',
            self::STATUS_EXPIRED => 'Expired'
        ];
    }

    public static function getDefaultChallenges(): array
    {
        return [
            [
                'title' => 'Win Your First Game',
                'description' => 'Win a match to complete this challenge',
                'type' => self::TYPE_WIN,
                'difficulty' => self::DIFFICULTY_EASY,
                'target' => 1,
                'reward_coins' => 100,
                'reward_xp' => 50,
                'is_repeatable' => false
            ],
            [
                'title' => 'Play 3 Games',
                'description' => 'Play 3 matches to complete this challenge',
                'type' => self::TYPE_PLAY,
                'difficulty' => self::DIFFICULTY_EASY,
                'target' => 3,
                'reward_coins' => 150,
                'reward_xp' => 75,
                'is_repeatable' => true
            ],
            [
                'title' => 'Share Your Win',
                'description' => 'Share a win on social media',
                'type' => self::TYPE_SOCIAL,
                'difficulty' => self::DIFFICULTY_EASY,
                'target' => 1,
                'reward_coins' => 200,
                'reward_xp' => 100,
                'is_repeatable' => true
            ],
            [
                'title' => 'Win 5 Games in a Row',
                'description' => 'Win 5 consecutive matches',
                'type' => self::TYPE_WIN,
                'difficulty' => self::DIFFICULTY_HARD,
                'target' => 5,
                'reward_coins' => 500,
                'reward_xp' => 250,
                'is_repeatable' => false
            ],
            [
                'title' => 'Play at 3 Different Venues',
                'description' => 'Play matches at 3 different venues',
                'type' => self::TYPE_VENUE,
                'difficulty' => self::DIFFICULTY_MEDIUM,
                'target' => 3,
                'reward_coins' => 300,
                'reward_xp' => 150,
                'venue_required' => true,
                'is_repeatable' => true
            ]
        ];
    }
}
