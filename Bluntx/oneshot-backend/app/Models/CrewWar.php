<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class CrewWar extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'type',
        'status',
        'entry_fee',
        'prize_pool',
        'max_crews',
        'current_crews',
        'start_date',
        'end_date',
        'venue_id',
        'game_type',
        'rules',
        'requirements',
        'created_by',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'entry_fee' => 'integer',
        'prize_pool' => 'integer',
        'max_crews' => 'integer',
        'current_crews' => 'integer',
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'rules' => 'array',
        'requirements' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // War types
    const TYPE_ELIMINATION = 'elimination';
    const TYPE_ROUND_ROBIN = 'round_robin';
    const TYPE_BRACKET = 'bracket';
    const TYPE_CREW_BATTLE = 'crew_battle';

    // War statuses
    const STATUS_UPCOMING = 'upcoming';
    const STATUS_ACTIVE = 'active';
    const STATUS_COMPLETED = 'completed';
    const STATUS_CANCELLED = 'cancelled';

    // Game types
    const GAME_TYPE_8_BALL = '8-ball';
    const GAME_TYPE_9_BALL = '9-ball';
    const GAME_TYPE_10_BALL = '10-ball';
    const GAME_TYPE_SNOOKER = 'snooker';
    const GAME_TYPE_CAROM = 'carom';

    // Relationships
    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function participants(): HasMany
    {
        return $this->hasMany(CrewWarParticipant::class);
    }

    public function brackets(): HasMany
    {
        return $this->hasMany(CrewWarBracket::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(CrewWarResult::class);
    }

    // Scopes
    public function scopeUpcoming($query)
    {
        return $query->where('status', self::STATUS_UPCOMING);
    }

    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', self::STATUS_COMPLETED);
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopeByGameType($query, string $gameType)
    {
        return $query->where('game_type', $gameType);
    }

    public function scopeByVenue($query, string $venueId)
    {
        return $query->where('venue_id', $venueId);
    }

    public function scopeWithAvailableSlots($query)
    {
        return $query->whereRaw('current_crews < max_crews');
    }

    public function scopeStartingSoon($query, int $hours = 24)
    {
        return $query->where('start_date', '<=', now()->addHours($hours))
                    ->where('start_date', '>', now());
    }

    // Accessors
    public function getFormattedEntryFeeAttribute(): string
    {
        return '₦' . number_format($this->entry_fee);
    }

    public function getFormattedPrizePoolAttribute(): string
    {
        return '₦' . number_format($this->prize_pool);
    }

    public function getTypeDisplayAttribute(): string
    {
        return match($this->type) {
            self::TYPE_ELIMINATION => 'Elimination',
            self::TYPE_ROUND_ROBIN => 'Round Robin',
            self::TYPE_BRACKET => 'Bracket',
            self::TYPE_CREW_BATTLE => 'Crew Battle',
            default => ucfirst($this->type)
        };
    }

    public function getStatusDisplayAttribute(): string
    {
        return match($this->status) {
            self::STATUS_UPCOMING => 'Upcoming',
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_COMPLETED => 'Completed',
            self::STATUS_CANCELLED => 'Cancelled',
            default => ucfirst($this->status)
        };
    }

    public function getGameTypeDisplayAttribute(): string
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

    public function getIsRegistrationOpenAttribute(): bool
    {
        return $this->status === self::STATUS_UPCOMING && 
               $this->current_crews < $this->max_crews &&
               $this->start_date > now();
    }

    public function getIsActiveAttribute(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function getIsCompletedAttribute(): bool
    {
        return $this->status === self::STATUS_COMPLETED;
    }

    public function getIsCancelledAttribute(): bool
    {
        return $this->status === self::STATUS_CANCELLED;
    }

    public function getTimeUntilStartAttribute(): string
    {
        $now = now();
        $start = $this->start_date;
        
        if ($start <= $now) {
            return 'Started';
        }
        
        $diff = $start->diffInSeconds($now);
        $days = floor($diff / 86400);
        $hours = floor(($diff % 86400) / 3600);
        $minutes = floor(($diff % 3600) / 60);
        
        if ($days > 0) {
            return "{$days}d {$hours}h";
        } elseif ($hours > 0) {
            return "{$hours}h {$minutes}m";
        } else {
            return "{$minutes}m";
        }
    }

    public function getTimeUntilEndAttribute(): string
    {
        $now = now();
        $end = $this->end_date;
        
        if ($end <= $now) {
            return 'Ended';
        }
        
        $diff = $end->diffInSeconds($now);
        $days = floor($diff / 86400);
        $hours = floor(($diff % 86400) / 3600);
        $minutes = floor(($diff % 3600) / 60);
        
        if ($days > 0) {
            return "{$days}d {$hours}h";
        } elseif ($hours > 0) {
            return "{$hours}h {$minutes}m";
        } else {
            return "{$minutes}m";
        }
    }

    public function getAvailableSlotsAttribute(): int
    {
        return $this->max_crews - $this->current_crews;
    }

    public function getRegistrationProgressAttribute(): float
    {
        return ($this->current_crews / $this->max_crews) * 100;
    }

    public function getWinnerAttribute(): ?CrewWarParticipant
    {
        $result = $this->results()->where('position', 1)->first();
        return $result ? $result->participant : null;
    }

    public function getTopThreeAttribute(): array
    {
        return $this->results()
            ->whereIn('position', [1, 2, 3])
            ->orderBy('position')
            ->with('participant.crew')
            ->get()
            ->toArray();
    }

    // Mutators
    public function setRulesAttribute($value)
    {
        $this->attributes['rules'] = is_array($value) ? json_encode($value) : $value;
    }

    public function setRequirementsAttribute($value)
    {
        $this->attributes['requirements'] = is_array($value) ? json_encode($value) : $value;
    }

    // Helper methods
    public function canRegister(Crew $crew): bool
    {
        if (!$this->is_registration_open) {
            return false;
        }

        // Check if crew is already registered
        if ($this->participants()->where('crew_id', $crew->id)->exists()) {
            return false;
        }

        // Check crew size requirements
        $memberCount = $crew->members()->count();
        if ($memberCount < $this->requirements['min_members'] || 
            $memberCount > $this->requirements['max_members']) {
            return false;
        }

        return true;
    }

    public function isParticipant(Crew $crew): bool
    {
        return $this->participants()->where('crew_id', $crew->id)->exists();
    }

    public function getParticipant(Crew $crew): ?CrewWarParticipant
    {
        return $this->participants()->where('crew_id', $crew->id)->first();
    }

    public function getTotalMatches(): int
    {
        return $this->brackets()->withCount('matches')->get()->sum('matches_count');
    }

    public function getCompletedMatches(): int
    {
        return $this->brackets()
            ->join('crew_war_matches', 'crew_war_brackets.id', '=', 'crew_war_matches.bracket_id')
            ->where('crew_war_matches.status', 'completed')
            ->count();
    }

    public function getProgressPercentage(): float
    {
        $totalMatches = $this->getTotalMatches();
        if ($totalMatches === 0) return 0;
        
        $completedMatches = $this->getCompletedMatches();
        return ($completedMatches / $totalMatches) * 100;
    }

    public function getAverageMatchDuration(): int
    {
        $matches = $this->brackets()
            ->join('crew_war_matches', 'crew_war_brackets.id', '=', 'crew_war_matches.bracket_id')
            ->where('crew_war_matches.status', 'completed')
            ->whereNotNull('crew_war_matches.duration')
            ->avg('crew_war_matches.duration');
            
        return (int) $matches;
    }

    public function getTotalParticipants(): int
    {
        return $this->participants()->count();
    }

    public function getActiveParticipants(): int
    {
        return $this->participants()->where('status', 'active')->count();
    }

    public function getEliminatedParticipants(): int
    {
        return $this->participants()->where('status', 'eliminated')->count();
    }

    // Static methods
    public static function getTypes(): array
    {
        return [
            self::TYPE_ELIMINATION => 'Elimination',
            self::TYPE_ROUND_ROBIN => 'Round Robin',
            self::TYPE_BRACKET => 'Bracket',
            self::TYPE_CREW_BATTLE => 'Crew Battle'
        ];
    }

    public static function getStatuses(): array
    {
        return [
            self::STATUS_UPCOMING => 'Upcoming',
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_COMPLETED => 'Completed',
            self::STATUS_CANCELLED => 'Cancelled'
        ];
    }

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

    public static function getDefaultRequirements(): array
    {
        return [
            'min_members' => 3,
            'max_members' => 8,
            'skill_level' => 'any',
            'verification_required' => true
        ];
    }

    public static function getDefaultRules(): array
    {
        return [
            'All matches must be played at the designated venue',
            'Players must arrive 15 minutes before scheduled match time',
            'No substitution allowed after match starts',
            'Disputes will be resolved by venue attendant',
            'Winners must be verified by venue attendant',
            'No external coaching allowed during matches',
            'Respectful behavior is required at all times',
            'Violation of rules may result in disqualification'
        ];
    }
}
