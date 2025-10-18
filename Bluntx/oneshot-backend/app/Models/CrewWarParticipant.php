<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CrewWarParticipant extends Model
{
    use HasFactory;

    protected $fillable = [
        'crew_war_id',
        'crew_id',
        'crew_name',
        'crew_avatar',
        'captain_id',
        'registered_at',
        'status',
        'wins',
        'losses',
        'points',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'registered_at' => 'datetime',
        'wins' => 'integer',
        'losses' => 'integer',
        'points' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Participant statuses
    const STATUS_REGISTERED = 'registered';
    const STATUS_ACTIVE = 'active';
    const STATUS_ELIMINATED = 'eliminated';
    const STATUS_DISQUALIFIED = 'disqualified';

    // Relationships
    public function crewWar(): BelongsTo
    {
        return $this->belongsTo(CrewWar::class);
    }

    public function crew(): BelongsTo
    {
        return $this->belongsTo(Crew::class);
    }

    public function captain(): BelongsTo
    {
        return $this->belongsTo(User::class, 'captain_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(CrewWarMember::class);
    }

    public function matches(): HasMany
    {
        return $this->hasMany(CrewWarMatch::class, 'crew1_id')
                   ->orWhere('crew2_id', $this->id);
    }

    public function wins(): HasMany
    {
        return $this->hasMany(CrewWarMatch::class, 'winner_id');
    }

    public function losses(): HasMany
    {
        return $this->matches()->where('winner_id', '!=', $this->id)
                              ->where('status', 'completed');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeEliminated($query)
    {
        return $query->where('status', self::STATUS_ELIMINATED);
    }

    public function scopeDisqualified($query)
    {
        return $query->where('status', self::STATUS_DISQUALIFIED);
    }

    public function scopeByCrew($query, string $crewId)
    {
        return $query->where('crew_id', $crewId);
    }

    public function scopeByCaptain($query, string $captainId)
    {
        return $query->where('captain_id', $captainId);
    }

    public function scopeOrderByPoints($query)
    {
        return $query->orderBy('points', 'desc')
                    ->orderBy('wins', 'desc')
                    ->orderBy('losses', 'asc');
    }

    // Accessors
    public function getStatusDisplayAttribute(): string
    {
        return match($this->status) {
            self::STATUS_REGISTERED => 'Registered',
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_ELIMINATED => 'Eliminated',
            self::STATUS_DISQUALIFIED => 'Disqualified',
            default => ucfirst($this->status)
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            self::STATUS_REGISTERED => 'blue',
            self::STATUS_ACTIVE => 'green',
            self::STATUS_ELIMINATED => 'red',
            self::STATUS_DISQUALIFIED => 'gray',
            default => 'gray'
        };
    }

    public function getWinRateAttribute(): float
    {
        $totalMatches = $this->wins + $this->losses;
        if ($totalMatches === 0) return 0;
        
        return ($this->wins / $totalMatches) * 100;
    }

    public function getTotalMatchesAttribute(): int
    {
        return $this->wins + $this->losses;
    }

    public function getIsActiveAttribute(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function getIsEliminatedAttribute(): bool
    {
        return $this->status === self::STATUS_ELIMINATED;
    }

    public function getIsDisqualifiedAttribute(): bool
    {
        return $this->status === self::STATUS_DISQUALIFIED;
    }

    public function getMemberCountAttribute(): int
    {
        return $this->members()->count();
    }

    public function getActiveMemberCountAttribute(): int
    {
        return $this->members()->where('is_active', true)->count();
    }

    public function getCaptainAttribute(): ?CrewWarMember
    {
        return $this->members()->where('role', 'captain')->first();
    }

    public function getRegularMembersAttribute()
    {
        return $this->members()->where('role', 'member')->get();
    }

    public function getSubstitutesAttribute()
    {
        return $this->members()->where('role', 'substitute')->get();
    }

    // Helper methods
    public function addWin(): void
    {
        $this->increment('wins');
        $this->increment('points', 3); // 3 points for a win
    }

    public function addLoss(): void
    {
        $this->increment('losses');
        // No points for a loss
    }

    public function addDraw(): void
    {
        $this->increment('points', 1); // 1 point for a draw
    }

    public function eliminate(): void
    {
        $this->update(['status' => self::STATUS_ELIMINATED]);
    }

    public function disqualify(): void
    {
        $this->update(['status' => self::STATUS_DISQUALIFIED]);
    }

    public function activate(): void
    {
        $this->update(['status' => self::STATUS_ACTIVE]);
    }

    public function getMemberByUser(User $user): ?CrewWarMember
    {
        return $this->members()->where('user_id', $user->id)->first();
    }

    public function hasMember(User $user): bool
    {
        return $this->members()->where('user_id', $user->id)->exists();
    }

    public function isCaptain(User $user): bool
    {
        return $this->captain_id === $user->id;
    }

    public function canSubstitute(User $user): bool
    {
        $member = $this->getMemberByUser($user);
        return $member && $member->role === 'substitute' && $member->is_active;
    }

    public function getNextMatch(): ?CrewWarMatch
    {
        return $this->matches()
            ->where('status', 'upcoming')
            ->orderBy('scheduled_at')
            ->first();
    }

    public function getLastMatch(): ?CrewWarMatch
    {
        return $this->matches()
            ->where('status', 'completed')
            ->orderBy('completed_at', 'desc')
            ->first();
    }

    public function getMatchHistory()
    {
        return $this->matches()
            ->where('status', 'completed')
            ->orderBy('completed_at', 'desc')
            ->get();
    }

    public function getStats(): array
    {
        return [
            'wins' => $this->wins,
            'losses' => $this->losses,
            'total_matches' => $this->total_matches,
            'win_rate' => $this->win_rate,
            'points' => $this->points,
            'member_count' => $this->member_count,
            'active_member_count' => $this->active_member_count
        ];
    }

    public function getPerformance(): string
    {
        if ($this->total_matches === 0) {
            return 'No matches played';
        }

        $winRate = $this->win_rate;
        
        if ($winRate >= 80) {
            return 'Excellent';
        } elseif ($winRate >= 60) {
            return 'Good';
        } elseif ($winRate >= 40) {
            return 'Average';
        } else {
            return 'Needs Improvement';
        }
    }

    public function getPerformanceColor(): string
    {
        $winRate = $this->win_rate;
        
        if ($winRate >= 80) {
            return 'green';
        } elseif ($winRate >= 60) {
            return 'blue';
        } elseif ($winRate >= 40) {
            return 'yellow';
        } else {
            return 'red';
        }
    }

    // Static methods
    public static function getStatuses(): array
    {
        return [
            self::STATUS_REGISTERED => 'Registered',
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_ELIMINATED => 'Eliminated',
            self::STATUS_DISQUALIFIED => 'Disqualified'
        ];
    }

    public static function getStatusColors(): array
    {
        return [
            self::STATUS_REGISTERED => 'blue',
            self::STATUS_ACTIVE => 'green',
            self::STATUS_ELIMINATED => 'red',
            self::STATUS_DISQUALIFIED => 'gray'
        ];
    }
}
