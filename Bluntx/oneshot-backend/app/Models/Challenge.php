<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Challenge extends Model
{
    use HasFactory;

    protected $fillable = [
        'challenger_id',
        'opponent_id',
        'venue_id',
        'table_id',
        'challenge_date',
        'start_time',
        'stake_amount',
        'challenge_fee',
        'insurance_fee',
        'insurance_enabled',
        'status',
        'description',
        'reference',
        'winner_id',
        'challenger_score',
        'opponent_score',
        'notes',
        'expires_at',
        'accepted_at',
        'started_at',
        'completed_at',
        'metadata',
        // v2.4.0 new fields
        'category',
        'game_type',
        'best_of',
        'is_public',
        'verification_requirements',
        'verification_status',
        'matchguard_fee',
        'matchguard_enabled',
    ];

    protected $casts = [
        'challenge_date' => 'date',
        'stake_amount' => 'decimal:2',
        'challenge_fee' => 'decimal:2',
        'insurance_fee' => 'decimal:2',
        'insurance_enabled' => 'boolean',
        'expires_at' => 'datetime',
        'accepted_at' => 'datetime',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'metadata' => 'array',
        // v2.4.0 new casts
        'is_public' => 'boolean',
        'verification_requirements' => 'array',
        'verification_status' => 'array',
        'matchguard_fee' => 'decimal:2',
        'matchguard_enabled' => 'boolean',
    ];

    /**
     * Get the challenger
     */
    public function challenger(): BelongsTo
    {
        return $this->belongsTo(User::class, 'challenger_id');
    }

    /**
     * Get the opponent
     */
    public function opponent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'opponent_id');
    }

    /**
     * Get the winner
     */
    public function winner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'winner_id');
    }

    /**
     * Get the venue
     */
    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    /**
     * Get the table
     */
    public function table(): BelongsTo
    {
        return $this->belongsTo(Table::class);
    }

    /**
     * Scope for pending challenges
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope for accepted challenges
     */
    public function scopeAccepted($query)
    {
        return $query->where('status', 'accepted');
    }

    /**
     * Scope for completed challenges
     */
    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    /**
     * Scope for expired challenges
     */
    public function scopeExpired($query)
    {
        return $query->where('expires_at', '<', now());
    }

    /**
     * Scope for countered challenges
     */
    public function scopeCountered($query)
    {
        return $query->where('status', 'countered');
    }

    /**
     * Get the counter offers for this challenge
     */
    public function counterOffers()
    {
        return $this->hasMany(ChallengeCounterOffer::class);
    }

    /**
     * Get the active counter offer for this challenge
     */
    public function activeCounterOffer()
    {
        return $this->hasOne(ChallengeCounterOffer::class)->where('status', 'pending');
    }

    /**
     * Get the disputes for this challenge
     */
    public function disputes()
    {
        return $this->hasMany(ChallengeDispute::class);
    }

    /**
     * Get the active dispute for this challenge
     */
    public function activeDispute()
    {
        return $this->hasOne(ChallengeDispute::class)->whereIn('status', ['open', 'under_review']);
    }

    /**
     * Get the verifications for this challenge
     */
    public function verifications(): HasMany
    {
        return $this->hasMany(ChallengeVerification::class);
    }

    /**
     * Get the feedback for this challenge
     */
    public function feedbacks(): HasMany
    {
        return $this->hasMany(ChallengeFeedback::class);
    }

    /**
     * Check if challenge is expired
     */
    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at < now();
    }

    /**
     * Check if challenge can be countered
     */
    public function canBeCountered(): bool
    {
        return $this->status === 'pending' && !$this->isExpired();
    }

    /**
     * Check if challenge can be disputed
     */
    public function canBeDisputed(): bool
    {
        return in_array($this->status, ['completed', 'in_progress']) && !$this->activeDispute;
    }

    /**
     * Calculate total amount including fees
     */
    public function getTotalAmountAttribute(): float
    {
        return $this->stake_amount + $this->challenge_fee + $this->insurance_fee;
    }

    /**
     * Calculate total escrow amount (both players)
     */
    public function getTotalEscrowAmountAttribute(): float
    {
        return $this->total_amount * 2;
    }

    // v2.4.0 Enhanced Challenge System Methods

    /**
     * Scope for public challenges (live feed)
     */
    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }

    /**
     * Scope for challenges by category
     */
    public function scopeByCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    /**
     * Scope for active challenges (pending or accepted)
     */
    public function scopeActive($query)
    {
        return $query->whereIn('status', ['pending', 'accepted', 'in_progress']);
    }

    /**
     * Get category display name
     */
    public function getCategoryDisplayAttribute(): string
    {
        return match($this->category) {
            'cash_match' => 'Cash Match',
            'friendly_match' => 'Friendly Match',
            'tournament_qualifier' => 'Tournament Qualifier',
            'skill_bet' => 'Skill Bet',
            default => ucfirst(str_replace('_', ' ', $this->category))
        };
    }

    /**
     * Get game type display name
     */
    public function getGameTypeDisplayAttribute(): string
    {
        return match($this->game_type) {
            '8-ball' => '8-Ball',
            '9-ball' => '9-Ball',
            '10-ball' => '10-Ball',
            'straight_pool' => 'Straight Pool',
            default => ucfirst(str_replace('_', ' ', $this->game_type))
        };
    }

    /**
     * Check if challenge requires verification
     */
    public function requiresVerification(): bool
    {
        return !empty($this->verification_requirements);
    }

    /**
     * Get required verification methods
     */
    public function getRequiredVerificationMethods(): array
    {
        return $this->verification_requirements ?? [];
    }

    /**
     * Check if challenge has sufficient verification
     */
    public function hasSufficientVerification(): bool
    {
        if (!$this->requiresVerification()) {
            return true;
        }

        $requiredMethods = $this->getRequiredVerificationMethods();
        $verifiedMethods = $this->verifications()->pluck('method')->toArray();
        
        // Need at least 2 of 3 verification methods
        $verifiedCount = count(array_intersect($requiredMethods, $verifiedMethods));
        return $verifiedCount >= 2;
    }

    /**
     * Get verification status summary
     */
    public function getVerificationStatusSummary(): array
    {
        $verifications = $this->verifications()->get();
        $status = [
            'attendant' => false,
            'photo' => false,
            'agreement' => false,
            'sufficient' => false,
        ];

        foreach ($verifications as $verification) {
            $status[$verification->method] = true;
        }

        $status['sufficient'] = $this->hasSufficientVerification();
        return $status;
    }

    /**
     * Check if challenge is eligible for MatchGuard insurance
     */
    public function isEligibleForMatchGuard(): bool
    {
        return $this->stake_amount >= 5000 && $this->category === 'cash_match';
    }

    /**
     * Calculate MatchGuard fee
     */
    public function calculateMatchGuardFee(): float
    {
        if (!$this->isEligibleForMatchGuard()) {
            return 0;
        }
        return $this->stake_amount * 0.10; // 10% fee
    }

    /**
     * Get stake limit based on skill level
     */
    public static function getStakeLimitForSkillLevel(int $skillLevel): float
    {
        return match(true) {
            $skillLevel >= 1 && $skillLevel <= 3 => 500,    // Novice
            $skillLevel >= 4 && $skillLevel <= 6 => 2000,   // Intermediate
            $skillLevel >= 7 && $skillLevel <= 8 => 5000,   // Advanced
            $skillLevel >= 9 && $skillLevel <= 10 => 10000, // Pro
            default => 500
        };
    }

    /**
     * Check if stake amount is within skill level limit
     */
    public function isStakeWithinLimit(): bool
    {
        $challengerLimit = self::getStakeLimitForSkillLevel($this->challenger->skill_level ?? 1);
        $opponentLimit = self::getStakeLimitForSkillLevel($this->opponent->skill_level ?? 1);
        
        $maxAllowed = min($challengerLimit, $opponentLimit);
        return $this->stake_amount <= $maxAllowed;
    }

    /**
     * Get time until expiry
     */
    public function getTimeUntilExpiry(): ?string
    {
        if (!$this->expires_at) {
            return null;
        }

        $now = now();
        if ($this->expires_at <= $now) {
            return 'Expired';
        }

        $diff = $now->diff($this->expires_at);
        
        if ($diff->h > 0) {
            return $diff->h . 'h ' . $diff->i . 'm';
        }
        
        return $diff->i . 'm';
    }

    /**
     * Check if challenge can be completed
     */
    public function canBeCompleted(): bool
    {
        return $this->status === 'in_progress' && 
               $this->hasSufficientVerification() &&
               !$this->isExpired();
    }
}
