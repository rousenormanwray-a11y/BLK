<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlayerTrustRank extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'score',
        'last_updated',
        'flags',
    ];

    protected $casts = [
        'last_updated' => 'datetime',
        'flags' => 'array',
    ];

    /**
     * Get the user
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get trust level based on score
     */
    public function getTrustLevelAttribute(): string
    {
        if ($this->score >= 90) return 'excellent';
        if ($this->score >= 75) return 'very_good';
        if ($this->score >= 60) return 'good';
        if ($this->score >= 40) return 'fair';
        if ($this->score >= 25) return 'poor';
        return 'very_poor';
    }

    /**
     * Get trust level color
     */
    public function getTrustLevelColorAttribute(): string
    {
        return match($this->trust_level) {
            'excellent' => 'text-green-500',
            'very_good' => 'text-green-400',
            'good' => 'text-yellow-400',
            'fair' => 'text-orange-400',
            'poor' => 'text-red-400',
            'very_poor' => 'text-red-500',
            default => 'text-gray-400'
        };
    }

    /**
     * Update trust rank based on challenge outcome
     */
    public function updateFromChallenge(Challenge $challenge, string $outcome): void
    {
        $flags = $this->flags ?? [];
        
        switch ($outcome) {
            case 'dispute_lost':
                $flags['disputes_lost'] = ($flags['disputes_lost'] ?? 0) + 1;
                $this->score = max(0, $this->score - 10);
                break;
            case 'late_submission':
                $flags['late_submissions'] = ($flags['late_submissions'] ?? 0) + 1;
                $this->score = max(0, $this->score - 5);
                break;
            case 'fair_play_reported':
                $flags['fair_play_reports'] = ($flags['fair_play_reports'] ?? 0) + 1;
                $this->score = max(0, $this->score - 8);
                break;
            case 'verified_win':
                $this->score = min(100, $this->score + 2);
                break;
            case 'completed_successfully':
                $this->score = min(100, $this->score + 1);
                break;
        }
        
        $this->flags = $flags;
        $this->last_updated = now();
        $this->save();
    }

    /**
     * Get average rating from feedback
     */
    public function getAverageRating(): float
    {
        return ChallengeFeedback::where('to_user_id', $this->user_id)
            ->avg('rating') ?? 0;
    }
}
