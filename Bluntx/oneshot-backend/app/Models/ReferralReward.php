<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReferralReward extends Model
{
    use HasFactory;

    protected $fillable = [
        'referral_id',
        'user_id',
        'type',
        'amount',
        'description',
        'status',
        'earned_at',
        'claimed_at',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'earned_at' => 'datetime',
        'claimed_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Reward types
    const TYPE_FRIEND_REGISTERED = 'friend_registered';
    const TYPE_FRIEND_FIRST_WIN = 'friend_first_win';
    const TYPE_FRIEND_SUBSCRIPTION = 'friend_subscription';

    // Status constants
    const STATUS_PENDING = 'pending';
    const STATUS_CLAIMED = 'claimed';
    const STATUS_EXPIRED = 'expired';

    // Relationships
    public function referral(): BelongsTo
    {
        return $this->belongsTo(Referral::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Scopes
    public function scopeByUser($query, User $user)
    {
        return $query->where('user_id', $user->id);
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    public function scopeClaimed($query)
    {
        return $query->where('status', self::STATUS_CLAIMED);
    }

    public function scopeExpired($query)
    {
        return $query->where('status', self::STATUS_EXPIRED);
    }

    // Check if reward can be claimed
    public function canBeClaimed(): bool
    {
        return $this->status === self::STATUS_PENDING && 
               $this->earned_at->isAfter(now()->subDays(30)); // 30 days expiry
    }

    // Claim reward
    public function claim(): bool
    {
        if (!$this->canBeClaimed()) {
            return false;
        }

        $this->update([
            'status' => self::STATUS_CLAIMED,
            'claimed_at' => now()
        ]);

        // Add coins to user's wallet
        $this->user->wallet->increment('balance', $this->amount);

        return true;
    }

    // Get reward type display name
    public function getTypeDisplayNameAttribute(): string
    {
        switch ($this->type) {
            case self::TYPE_FRIEND_REGISTERED:
                return 'Friend Registered';
            case self::TYPE_FRIEND_FIRST_WIN:
                return 'Friend First Win';
            case self::TYPE_FRIEND_SUBSCRIPTION:
                return 'Friend Subscription';
            default:
                return ucfirst(str_replace('_', ' ', $this->type));
        }
    }

    // Get reward icon
    public function getIconAttribute(): string
    {
        switch ($this->type) {
            case self::TYPE_FRIEND_REGISTERED:
                return '👤';
            case self::TYPE_FRIEND_FIRST_WIN:
                return '🏆';
            case self::TYPE_FRIEND_SUBSCRIPTION:
                return '⭐';
            default:
                return '🎁';
        }
    }
}
