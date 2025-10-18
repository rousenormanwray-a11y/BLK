<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChallengeCounterOffer extends Model
{
    use HasFactory;

    protected $fillable = [
        'challenge_id',
        'countered_by_id',
        'counter_stake_amount',
        'counter_message',
        'status',
        'expires_at',
    ];

    protected $casts = [
        'counter_stake_amount' => 'decimal:2',
        'expires_at' => 'datetime',
    ];

    /**
     * Get the challenge
     */
    public function challenge(): BelongsTo
    {
        return $this->belongsTo(Challenge::class);
    }

    /**
     * Get the user who made the counter offer
     */
    public function counteredBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'countered_by_id');
    }

    /**
     * Scope for pending counter offers
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope for expired counter offers
     */
    public function scopeExpired($query)
    {
        return $query->where('expires_at', '<', now());
    }

    /**
     * Check if counter offer is expired
     */
    public function isExpired(): bool
    {
        return $this->expires_at < now();
    }
}
