<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserDrill extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'drill_id',
        'best_score',
        'total_score',
        'attempts',
        'completion_time',
        'is_purchased',
        'purchased_at',
        'last_attempted_at',
        'is_completed',
        'completed_at',
    ];

    protected $casts = [
        'best_score' => 'integer',
        'total_score' => 'integer',
        'attempts' => 'integer',
        'completion_time' => 'integer',
        'is_purchased' => 'boolean',
        'purchased_at' => 'datetime',
        'last_attempted_at' => 'datetime',
        'is_completed' => 'boolean',
        'completed_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function drill(): BelongsTo
    {
        return $this->belongsTo(Drill::class);
    }

    public function scopeCompleted($query)
    {
        return $query->where('is_completed', true);
    }

    public function scopePurchased($query)
    {
        return $query->where('is_purchased', true);
    }

    public function scopeForUser($query, User $user)
    {
        return $query->where('user_id', $user->id);
    }

    public function getAverageScore(): float
    {
        return $this->attempts > 0 ? round($this->total_score / $this->attempts, 2) : 0;
    }

    public function getCompletionRate(): float
    {
        if (!$this->drill || $this->drill->target_score <= 0) {
            return 0;
        }

        return min(100, round(($this->best_score / $this->drill->target_score) * 100, 2));
    }

    public function updateScore(int $score, int $completionTime = null): void
    {
        $this->attempts++;
        $this->total_score += $score;
        $this->last_attempted_at = now();

        if ($score > $this->best_score) {
            $this->best_score = $score;
        }

        if ($completionTime && (!$this->completion_time || $completionTime < $this->completion_time)) {
            $this->completion_time = $completionTime;
        }

        // Check if drill is completed (reached target score)
        if ($this->drill && $score >= $this->drill->target_score && !$this->is_completed) {
            $this->is_completed = true;
            $this->completed_at = now();
        }

        $this->save();
    }
}
