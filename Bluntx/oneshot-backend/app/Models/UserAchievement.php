<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserAchievement extends Model
{
    use HasFactory;

    protected $table = 'user_achievements';

    protected $fillable = [
        'user_id',
        'achievement_id',
        'progress',
        'unlocked_at',
    ];

    protected $casts = [
        'progress' => 'integer',
        'unlocked_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function achievement(): BelongsTo
    {
        return $this->belongsTo(Achievement::class);
    }

    public function scopeUnlocked($query)
    {
        return $query->whereNotNull('unlocked_at');
    }

    public function scopeInProgress($query)
    {
        return $query->whereNull('unlocked_at');
    }

    public function isUnlocked(): bool
    {
        return !is_null($this->unlocked_at);
    }

    public function getProgressPercentage(): float
    {
        if (!$this->achievement) {
            return 0;
        }

        return min(100, ($this->progress / $this->achievement->target_value) * 100);
    }
}
