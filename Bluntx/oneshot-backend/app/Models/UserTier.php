<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserTier extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'tier_name',
        'tier_level',
        'min_rank',
        'max_rank',
        'challenge_fee',
        'min_stake',
        'max_stake',
        'perks',
        'is_active',
        'expires_at',
    ];

    protected $casts = [
        'perks' => 'array',
        'is_active' => 'boolean',
        'expires_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true)
                    ->where(function ($q) {
                        $q->whereNull('expires_at')
                          ->orWhere('expires_at', '>', now());
                    });
    }

    public function scopeForRank($query, int $rank)
    {
        return $query->where('min_rank', '<=', $rank)
                    ->where('max_rank', '>=', $rank);
    }

    public function canChallengeRank(int $targetRank): bool
    {
        // Top 10 can challenge anyone in top 10 for free
        if ($this->tier_level <= 10 && $targetRank <= 10) {
            return true;
        }

        // Ranks 11+ can challenge other ranks 11+ freely
        if ($this->tier_level > 10 && $targetRank > 10) {
            return true;
        }

        // Ranks 11+ can challenge top 10 if they have Gold tier or pay fee
        if ($this->tier_level > 10 && $targetRank <= 10) {
            return $this->tier_name === 'Gold' || $this->challenge_fee > 0;
        }

        return false;
    }

    public function getChallengeFeeForRank(int $targetRank): float
    {
        if ($this->canChallengeRank($targetRank)) {
            // Top 10 challenging top 10 = free
            if ($this->tier_level <= 10 && $targetRank <= 10) {
                return 0;
            }

            // Ranks 11+ challenging ranks 11+ = free
            if ($this->tier_level > 10 && $targetRank > 10) {
                return 0;
            }

            // Ranks 11+ challenging top 10 = fee applies
            if ($this->tier_level > 10 && $targetRank <= 10) {
                return $this->challenge_fee;
            }
        }

        return 0;
    }
}
