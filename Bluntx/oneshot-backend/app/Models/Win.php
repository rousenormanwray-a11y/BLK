<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Win extends Model
{
    use HasFactory;

    protected $fillable = [
        'winner_id',
        'opponent_id',
        'venue_id',
        'challenge_id',
        'stake_amount',
        'game_type',
        'final_score',
        'match_duration',
        'is_verified',
        'verification_proof',
        'rank_change',
        'xp_gained',
        'achievements_unlocked',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'stake_amount' => 'integer',
        'match_duration' => 'integer',
        'is_verified' => 'boolean',
        'verification_proof' => 'array',
        'rank_change' => 'integer',
        'xp_gained' => 'integer',
        'achievements_unlocked' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Game types
    const GAME_TYPE_8_BALL = '8-ball';
    const GAME_TYPE_9_BALL = '9-ball';
    const GAME_TYPE_10_BALL = '10-ball';
    const GAME_TYPE_SNOOKER = 'snooker';
    const GAME_TYPE_CAROM = 'carom';

    // Verification status
    const VERIFICATION_PENDING = 'pending';
    const VERIFICATION_VERIFIED = 'verified';
    const VERIFICATION_DISPUTED = 'disputed';
    const VERIFICATION_REJECTED = 'rejected';

    // Relationships
    public function winner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'winner_id');
    }

    public function opponent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'opponent_id');
    }

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    public function challenge(): BelongsTo
    {
        return $this->belongsTo(Challenge::class);
    }

    public function feedPosts(): HasMany
    {
        return $this->hasMany(FeedPost::class, 'metadata->win_id');
    }

    // Scopes
    public function scopeVerified($query)
    {
        return $query->where('is_verified', true);
    }

    public function scopeByUser($query, User $user)
    {
        return $query->where(function ($q) use ($user) {
            $q->where('winner_id', $user->id)
              ->orWhere('opponent_id', $user->id);
        });
    }

    public function scopeByVenue($query, Venue $venue)
    {
        return $query->where('venue_id', $venue->id);
    }

    public function scopeByGameType($query, string $gameType)
    {
        return $query->where('game_type', $gameType);
    }

    public function scopeHighStakes($query, int $minAmount = 10000)
    {
        return $query->where('stake_amount', '>=', $minAmount);
    }

    public function scopeRecent($query, int $days = 7)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    // Accessors
    public function getFormattedStakeAttribute(): string
    {
        return '₦' . number_format($this->stake_amount);
    }

    public function getFormattedDurationAttribute(): string
    {
        if (!$this->match_duration) return 'N/A';
        
        $minutes = floor($this->match_duration / 60);
        $seconds = $this->match_duration % 60;
        
        return sprintf('%d:%02d', $minutes, $seconds);
    }

    public function getVerificationStatusAttribute(): string
    {
        if (!$this->is_verified) {
            return self::VERIFICATION_PENDING;
        }
        
        return self::VERIFICATION_VERIFIED;
    }

    public function getCelebrationLevelAttribute(): string
    {
        if ($this->stake_amount >= 100000) return 'divine';
        if ($this->stake_amount >= 50000) return 'mythical';
        if ($this->stake_amount >= 10000) return 'legendary';
        return 'epic';
    }

    public function getConfettiTypeAttribute(): string
    {
        if ($this->stake_amount >= 100000) return 'fireworks';
        if ($this->stake_amount >= 50000) return 'stars';
        if ($this->stake_amount >= 10000) return 'trophies';
        return 'coins';
    }

    public function getSoundEffectAttribute(): string
    {
        $sounds = [
            'epic' => '/sounds/victory_epic.mp3',
            'legendary' => '/sounds/victory_legendary.mp3',
            'mythical' => '/sounds/victory_mythical.mp3',
            'divine' => '/sounds/victory_divine.mp3'
        ];
        
        return $sounds[$this->celebration_level] ?? $sounds['epic'];
    }

    public function getAnimationDurationAttribute(): int
    {
        return match($this->celebration_level) {
            'epic' => 3000,
            'legendary' => 4000,
            'mythical' => 5000,
            'divine' => 6000,
            default => 3000
        };
    }

    // Mutators
    public function setVerificationProofAttribute($value)
    {
        $this->attributes['verification_proof'] = is_array($value) ? json_encode($value) : $value;
    }

    public function setAchievementsUnlockedAttribute($value)
    {
        $this->attributes['achievements_unlocked'] = is_array($value) ? json_encode($value) : $value;
    }

    // Helper methods
    public function isHighStakes(int $threshold = 10000): bool
    {
        return $this->stake_amount >= $threshold;
    }

    public function getOpponentName(): string
    {
        return $this->opponent ? $this->opponent->nickname : 'Unknown Player';
    }

    public function getVenueName(): string
    {
        return $this->venue ? $this->venue->name : 'Unknown Venue';
    }

    public function getGameTypeDisplay(): string
    {
        return match($this->game_type) {
            self::GAME_TYPE_8_BALL => '8-Ball Pool',
            self::GAME_TYPE_9_BALL => '9-Ball Pool',
            self::GAME_TYPE_10_BALL => '10-Ball Pool',
            self::GAME_TYPE_SNOOKER => 'Snooker',
            self::GAME_TYPE_CAROM => 'Carom',
            default => ucfirst($this->game_type)
        };
    }

    public function getShareMessage(): string
    {
        $opponent = $this->getOpponentName();
        $venue = $this->getVenueName();
        $stake = $this->formatted_stake;
        
        return "🎱 Just won {$stake} against {$opponent} at {$venue}! 🔥\n\n#OneShot #Snooker #Victory #{$this->game_type}";
    }

    public function getShareMetadata(): array
    {
        return [
            'win_id' => $this->id,
            'stake_amount' => $this->stake_amount,
            'opponent' => $this->getOpponentName(),
            'venue' => $this->getVenueName(),
            'game_type' => $this->game_type,
            'is_verified' => $this->is_verified,
            'rank_change' => $this->rank_change,
            'xp_gained' => $this->xp_gained,
            'achievements' => $this->achievements_unlocked ?? [],
            'celebration_level' => $this->celebration_level,
            'confetti_type' => $this->confetti_type
        ];
    }

    public function canBeShared(): bool
    {
        return $this->is_verified && $this->created_at->isAfter(now()->subDays(7));
    }

    public function getShareablePlatforms(): array
    {
        $platforms = ['oneshot', 'copy_link'];
        
        // Add external platforms based on user preferences
        if ($this->winner) {
            $socialAccounts = $this->winner->socialAccounts()->pluck('provider')->toArray();
            $platforms = array_merge($platforms, $socialAccounts);
        }
        
        return array_unique($platforms);
    }

    // Static methods
    public static function getGameTypes(): array
    {
        return [
            self::GAME_TYPE_8_BALL => '8-Ball Pool',
            self::GAME_TYPE_9_BALL => '9-Ball Pool',
            self::GAME_TYPE_10_BALL => '10-Ball Pool',
            self::GAME_TYPE_SNOOKER => 'Snooker',
            self::GAME_TYPE_CAROM => 'Carom'
        ];
    }

    public static function getCelebrationLevels(): array
    {
        return [
            'epic' => 'Epic Victory',
            'legendary' => 'Legendary Win',
            'mythical' => 'Mythical Triumph',
            'divine' => 'Divine Domination'
        ];
    }

    public static function getConfettiTypes(): array
    {
        return [
            'coins' => 'Coins',
            'trophies' => 'Trophies',
            'stars' => 'Stars',
            'fireworks' => 'Fireworks'
        ];
    }
}
