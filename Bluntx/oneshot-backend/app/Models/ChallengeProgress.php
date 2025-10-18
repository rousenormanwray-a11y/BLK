<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChallengeProgress extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'challenge_id',
        'status',
        'progress',
        'target',
        'started_at',
        'completed_at',
        'coins_earned',
        'xp_earned',
        'items_earned',
        'badges_earned',
        'streak_bonus',
        'difficulty_bonus',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'progress' => 'integer',
        'target' => 'integer',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'coins_earned' => 'integer',
        'xp_earned' => 'integer',
        'items_earned' => 'array',
        'badges_earned' => 'array',
        'streak_bonus' => 'float',
        'difficulty_bonus' => 'float',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Progress statuses
    const STATUS_AVAILABLE = 'available';
    const STATUS_IN_PROGRESS = 'in_progress';
    const STATUS_COMPLETED = 'completed';
    const STATUS_EXPIRED = 'expired';
    const STATUS_ABANDONED = 'abandoned';

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function challenge(): BelongsTo
    {
        return $this->belongsTo(DailyChallenge::class);
    }

    // Scopes
    public function scopeByUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeByChallenge($query, int $challengeId)
    {
        return $query->where('challenge_id', $challengeId);
    }

    public function scopeInProgress($query)
    {
        return $query->where('status', self::STATUS_IN_PROGRESS);
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', self::STATUS_COMPLETED);
    }

    public function scopeExpired($query)
    {
        return $query->where('status', self::STATUS_EXPIRED);
    }

    public function scopeAbandoned($query)
    {
        return $query->where('status', self::STATUS_ABANDONED);
    }

    public function scopeAvailable($query)
    {
        return $query->where('status', self::STATUS_AVAILABLE);
    }

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeCompletedToday($query)
    {
        return $query->where('status', self::STATUS_COMPLETED)
                    ->whereDate('completed_at', today());
    }

    public function scopeCompletedThisWeek($query)
    {
        return $query->where('status', self::STATUS_COMPLETED)
                    ->whereBetween('completed_at', [now()->startOfWeek(), now()->endOfWeek()]);
    }

    public function scopeCompletedThisMonth($query)
    {
        return $query->where('status', self::STATUS_COMPLETED)
                    ->whereMonth('completed_at', now()->month)
                    ->whereYear('completed_at', now()->year);
    }

    public function scopeOrderByCompleted($query)
    {
        return $query->orderBy('completed_at', 'desc');
    }

    public function scopeOrderByStarted($query)
    {
        return $query->orderBy('started_at', 'desc');
    }

    // Accessors
    public function getStatusDisplayAttribute(): string
    {
        return match($this->status) {
            self::STATUS_AVAILABLE => 'Available',
            self::STATUS_IN_PROGRESS => 'In Progress',
            self::STATUS_COMPLETED => 'Completed',
            self::STATUS_EXPIRED => 'Expired',
            self::STATUS_ABANDONED => 'Abandoned',
            default => ucfirst($this->status)
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            self::STATUS_AVAILABLE => 'blue',
            self::STATUS_IN_PROGRESS => 'yellow',
            self::STATUS_COMPLETED => 'green',
            self::STATUS_EXPIRED => 'red',
            self::STATUS_ABANDONED => 'gray',
            default => 'gray'
        };
    }

    public function getProgressPercentageAttribute(): float
    {
        if ($this->target === 0) {
            return 0;
        }
        
        return min(($this->progress / $this->target) * 100, 100);
    }

    public function getIsCompletedAttribute(): bool
    {
        return $this->status === self::STATUS_COMPLETED;
    }

    public function getIsInProgressAttribute(): bool
    {
        return $this->status === self::STATUS_IN_PROGRESS;
    }

    public function getIsExpiredAttribute(): bool
    {
        return $this->status === self::STATUS_EXPIRED;
    }

    public function getIsAbandonedAttribute(): bool
    {
        return $this->status === self::STATUS_ABANDONED;
    }

    public function getIsAvailableAttribute(): bool
    {
        return $this->status === self::STATUS_AVAILABLE;
    }

    public function getDurationAttribute(): ?int
    {
        if (!$this->started_at || !$this->completed_at) {
            return null;
        }
        
        return $this->started_at->diffInMinutes($this->completed_at);
    }

    public function getFormattedDurationAttribute(): ?string
    {
        $duration = $this->duration;
        
        if (!$duration) {
            return null;
        }
        
        $hours = floor($duration / 60);
        $minutes = $duration % 60;
        
        if ($hours > 0) {
            return "{$hours}h {$minutes}m";
        }
        
        return "{$minutes}m";
    }

    public function getFormattedCoinsEarnedAttribute(): string
    {
        return '₦' . number_format($this->coins_earned);
    }

    public function getFormattedXpEarnedAttribute(): string
    {
        return number_format($this->xp_earned) . ' XP';
    }

    public function getTotalRewardValueAttribute(): int
    {
        return $this->coins_earned + ($this->xp_earned * 10); // 1 XP = 10 coins value
    }

    public function getFormattedTotalRewardValueAttribute(): string
    {
        return '₦' . number_format($this->total_reward_value);
    }

    public function getCompletionDateAttribute(): ?string
    {
        return $this->completed_at ? $this->completed_at->format('M j, Y') : null;
    }

    public function getCompletionTimeAttribute(): ?string
    {
        return $this->completed_at ? $this->completed_at->format('g:i A') : null;
    }

    public function getStartDateAttribute(): ?string
    {
        return $this->started_at ? $this->started_at->format('M j, Y') : null;
    }

    public function getStartTimeAttribute(): ?string
    {
        return $this->started_at ? $this->started_at->format('g:i A') : null;
    }

    // Helper methods
    public function canBeStarted(): bool
    {
        return $this->status === self::STATUS_AVAILABLE;
    }

    public function canBeCompleted(): bool
    {
        return $this->status === self::STATUS_IN_PROGRESS && 
               $this->progress >= $this->target;
    }

    public function canBeAbandoned(): bool
    {
        return $this->status === self::STATUS_IN_PROGRESS;
    }

    public function start(): bool
    {
        if (!$this->canBeStarted()) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_IN_PROGRESS,
            'started_at' => now(),
            'progress' => 0
        ]);
        
        return true;
    }

    public function complete(array $rewards = []): bool
    {
        if (!$this->canBeCompleted()) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_COMPLETED,
            'completed_at' => now(),
            'progress' => $this->target,
            'coins_earned' => $rewards['coins'] ?? 0,
            'xp_earned' => $rewards['xp'] ?? 0,
            'items_earned' => $rewards['items'] ?? [],
            'badges_earned' => $rewards['badges'] ?? [],
            'streak_bonus' => $rewards['streak_bonus'] ?? 1.0,
            'difficulty_bonus' => $rewards['difficulty_bonus'] ?? 1.0
        ]);
        
        return true;
    }

    public function abandon(): bool
    {
        if (!$this->canBeAbandoned()) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_ABANDONED,
            'completed_at' => now()
        ]);
        
        return true;
    }

    public function expire(): bool
    {
        if ($this->status !== self::STATUS_IN_PROGRESS) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_EXPIRED,
            'completed_at' => now()
        ]);
        
        return true;
    }

    public function updateProgress(int $progress, string $action = 'set'): bool
    {
        if ($this->status !== self::STATUS_IN_PROGRESS) {
            return false;
        }
        
        switch ($action) {
            case 'increment':
                $this->increment('progress', $progress);
                break;
            case 'set':
                $this->update(['progress' => $progress]);
                break;
            case 'reset':
                $this->update(['progress' => 0]);
                break;
            default:
                return false;
        }
        
        // Check if challenge is completed
        if ($this->fresh()->progress >= $this->target) {
            $this->complete();
        }
        
        return true;
    }

    public function getRemainingProgress(): int
    {
        return max(0, $this->target - $this->progress);
    }

    public function getProgressRatio(): float
    {
        if ($this->target === 0) {
            return 0;
        }
        
        return $this->progress / $this->target;
    }

    public function isNearCompletion(float $threshold = 0.8): bool
    {
        return $this->getProgressRatio() >= $threshold;
    }

    public function getEstimatedTimeRemaining(): ?int
    {
        if (!$this->started_at || $this->progress === 0) {
            return null;
        }
        
        $elapsed = now()->diffInMinutes($this->started_at);
        $progressRatio = $this->getProgressRatio();
        
        if ($progressRatio === 0) {
            return null;
        }
        
        $estimatedTotal = $elapsed / $progressRatio;
        $remaining = $estimatedTotal - $elapsed;
        
        return max(0, (int) $remaining);
    }

    public function getFormattedEstimatedTimeRemaining(): ?string
    {
        $minutes = $this->getEstimatedTimeRemaining();
        
        if (!$minutes) {
            return null;
        }
        
        $hours = floor($minutes / 60);
        $mins = $minutes % 60;
        
        if ($hours > 0) {
            return "{$hours}h {$mins}m";
        }
        
        return "{$mins}m";
    }

    public function getRewardsSummary(): array
    {
        return [
            'coins' => $this->coins_earned,
            'xp' => $this->xp_earned,
            'items' => $this->items_earned ?? [],
            'badges' => $this->badges_earned ?? [],
            'total_value' => $this->total_reward_value,
            'streak_bonus' => $this->streak_bonus,
            'difficulty_bonus' => $this->difficulty_bonus
        ];
    }

    // Static methods
    public static function getStatuses(): array
    {
        return [
            self::STATUS_AVAILABLE => 'Available',
            self::STATUS_IN_PROGRESS => 'In Progress',
            self::STATUS_COMPLETED => 'Completed',
            self::STATUS_EXPIRED => 'Expired',
            self::STATUS_ABANDONED => 'Abandoned'
        ];
    }

    public static function getStatusColors(): array
    {
        return [
            self::STATUS_AVAILABLE => 'blue',
            self::STATUS_IN_PROGRESS => 'yellow',
            self::STATUS_COMPLETED => 'green',
            self::STATUS_EXPIRED => 'red',
            self::STATUS_ABANDONED => 'gray'
        ];
    }

    public static function getCompletionStats(int $userId): array
    {
        $total = self::where('user_id', $userId)->count();
        $completed = self::where('user_id', $userId)
            ->where('status', self::STATUS_COMPLETED)
            ->count();
        $inProgress = self::where('user_id', $userId)
            ->where('status', self::STATUS_IN_PROGRESS)
            ->count();
        $abandoned = self::where('user_id', $userId)
            ->where('status', self::STATUS_ABANDONED)
            ->count();
        
        return [
            'total' => $total,
            'completed' => $completed,
            'in_progress' => $inProgress,
            'abandoned' => $abandoned,
            'completion_rate' => $total > 0 ? ($completed / $total) * 100 : 0
        ];
    }

    public static function getRewardStats(int $userId): array
    {
        $completed = self::where('user_id', $userId)
            ->where('status', self::STATUS_COMPLETED);
        
        return [
            'total_coins' => $completed->sum('coins_earned'),
            'total_xp' => $completed->sum('xp_earned'),
            'total_items' => $completed->sum('items_earned'),
            'total_badges' => $completed->sum('badges_earned'),
            'average_coins' => $completed->avg('coins_earned'),
            'average_xp' => $completed->avg('xp_earned')
        ];
    }
}
