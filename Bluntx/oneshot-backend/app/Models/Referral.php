<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Referral extends Model
{
    use HasFactory;

    protected $fillable = [
        'referrer_id',
        'referred_id',
        'referral_code',
        'status',
        'reward_amount',
        'reward_claimed',
        'reward_claimed_at',
        'referred_at',
        'registered_at',
        'first_win_at',
        'subscription_at',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'reward_claimed' => 'boolean',
        'reward_claimed_at' => 'datetime',
        'referred_at' => 'datetime',
        'registered_at' => 'datetime',
        'first_win_at' => 'datetime',
        'subscription_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Status constants
    const STATUS_PENDING = 'pending';
    const STATUS_REGISTERED = 'registered';
    const STATUS_ACTIVE = 'active';
    const STATUS_REWARDED = 'rewarded';

    // Reward amounts
    const REWARD_REGISTRATION = 1000; // ₦1,000 for registration
    const REWARD_FIRST_WIN = 500;     // ₦500 for first win
    const REWARD_SUBSCRIPTION = 2000; // ₦2,000 for subscription

    // Relationships
    public function referrer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'referrer_id');
    }

    public function referred(): BelongsTo
    {
        return $this->belongsTo(User::class, 'referred_id');
    }

    public function rewards(): HasMany
    {
        return $this->hasMany(ReferralReward::class);
    }

    // Scopes
    public function scopeByReferrer($query, User $user)
    {
        return $query->where('referrer_id', $user->id);
    }

    public function scopeByReferred($query, User $user)
    {
        return $query->where('referred_id', $user->id);
    }

    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    public function scopeRegistered($query)
    {
        return $query->where('status', self::STATUS_REGISTERED);
    }

    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeRewarded($query)
    {
        return $query->where('status', self::STATUS_REWARDED);
    }

    // Generate unique referral code
    public static function generateReferralCode(User $user): string
    {
        $baseCode = strtoupper(substr($user->nickname, 0, 3) . substr($user->id, -3));
        $code = $baseCode;
        $counter = 1;

        while (self::where('referral_code', $code)->exists()) {
            $code = $baseCode . $counter;
            $counter++;
        }

        return $code;
    }

    // Check if user can claim reward
    public function canClaimReward(): bool
    {
        return $this->status === self::STATUS_ACTIVE && 
               !$this->reward_claimed && 
               $this->reward_amount > 0;
    }

    // Claim reward
    public function claimReward(): bool
    {
        if (!$this->canClaimReward()) {
            return false;
        }

        $this->update([
            'reward_claimed' => true,
            'reward_claimed_at' => now(),
            'status' => self::STATUS_REWARDED
        ]);

        // Add coins to referrer's wallet
        $this->referrer->wallet->increment('balance', $this->reward_amount);

        return true;
    }

    // Update status based on referred user activity
    public function updateStatus(): void
    {
        $referred = $this->referred;
        
        if (!$referred) {
            return;
        }

        $newStatus = self::STATUS_PENDING;
        $rewardAmount = 0;

        // Check if user registered
        if ($referred->created_at) {
            $newStatus = self::STATUS_REGISTERED;
            $rewardAmount += self::REWARD_REGISTRATION;
        }

        // Check if user had first win
        if ($referred->wins()->count() > 0) {
            $newStatus = self::STATUS_ACTIVE;
            $rewardAmount += self::REWARD_FIRST_WIN;
        }

        // Check if user has subscription
        if ($referred->subscriptions()->where('status', 'active')->exists()) {
            $rewardAmount += self::REWARD_SUBSCRIPTION;
        }

        $this->update([
            'status' => $newStatus,
            'reward_amount' => $rewardAmount
        ]);
    }
}
