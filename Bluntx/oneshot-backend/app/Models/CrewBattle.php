<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class CrewBattle extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'status',
        'start_date',
        'end_date',
        'venue_id',
        'prize_pool',
        'entry_fee',
        'max_crews',
        'current_crews',
        'game_type',
        'format',
        'rules',
        'winner_crew_id',
        'winner_prize',
        'created_by',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'rules' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Status constants
    const STATUS_UPCOMING = 'upcoming';
    const STATUS_ACTIVE = 'active';
    const STATUS_COMPLETED = 'completed';
    const STATUS_CANCELLED = 'cancelled';

    // Format constants
    const FORMAT_SINGLE_ELIMINATION = 'single_elimination';
    const FORMAT_DOUBLE_ELIMINATION = 'double_elimination';
    const FORMAT_ROUND_ROBIN = 'round_robin';
    const FORMAT_SWISS = 'swiss';

    // Game type constants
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

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function winner(): BelongsTo
    {
        return $this->belongsTo(Crew::class, 'winner_crew_id');
    }

    public function participants(): HasMany
    {
        return $this->hasMany(CrewBattleParticipant::class);
    }

    public function crews(): BelongsToMany
    {
        return $this->belongsToMany(Crew::class, 'crew_battle_participants')
                    ->withPivot(['registration_date', 'wins', 'losses', 'points', 'rank'])
                    ->withTimestamps();
    }

    public function matches(): HasMany
    {
        return $this->hasMany(CrewBattleMatch::class);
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

    public function scopeCancelled($query)
    {
        return $query->where('status', self::STATUS_CANCELLED);
    }

    public function scopeByGameType($query, string $gameType)
    {
        return $query->where('game_type', $gameType);
    }

    public function scopeByFormat($query, string $format)
    {
        return $query->where('format', $format);
    }

    public function scopeByVenue($query, int $venueId)
    {
        return $query->where('venue_id', $venueId);
    }

    // Check if battle is open for registration
    public function isOpenForRegistration(): bool
    {
        return $this->status === self::STATUS_UPCOMING && 
               $this->current_crews < $this->max_crews &&
               $this->start_date->isFuture();
    }

    // Check if crew is registered
    public function isCrewRegistered(Crew $crew): bool
    {
        return $this->crews()->where('crew_id', $crew->id)->exists();
    }

    // Register crew for battle
    public function registerCrew(Crew $crew): bool
    {
        if (!$this->isOpenForRegistration() || $this->isCrewRegistered($crew)) {
            return false;
        }

        $this->crews()->attach($crew->id, [
            'registration_date' => now(),
            'wins' => 0,
            'losses' => 0,
            'points' => 0,
            'rank' => $this->current_crews + 1
        ]);

        $this->increment('current_crews');

        return true;
    }

    // Unregister crew from battle
    public function unregisterCrew(Crew $crew): bool
    {
        if (!$this->isCrewRegistered($crew) || $this->status !== self::STATUS_UPCOMING) {
            return false;
        }

        $this->crews()->detach($crew->id);
        $this->decrement('current_crews');

        return true;
    }

    // Start battle
    public function startBattle(): bool
    {
        if ($this->status !== self::STATUS_UPCOMING || $this->current_crews < 2) {
            return false;
        }

        $this->update(['status' => self::STATUS_ACTIVE]);
        
        // Generate initial matches based on format
        $this->generateInitialMatches();

        return true;
    }

    // Complete battle
    public function completeBattle(Crew $winner): bool
    {
        if ($this->status !== self::STATUS_ACTIVE) {
            return false;
        }

        $this->update([
            'status' => self::STATUS_COMPLETED,
            'winner_crew_id' => $winner->id,
            'winner_prize' => $this->prize_pool
        ]);

        // Award prize to winner crew
        $winner->increment('total_earnings', $this->prize_pool);

        return true;
    }

    // Generate initial matches based on format
    private function generateInitialMatches(): void
    {
        $crews = $this->crews()->get();
        
        switch ($this->format) {
            case self::FORMAT_SINGLE_ELIMINATION:
                $this->generateSingleEliminationMatches($crews);
                break;
            case self::FORMAT_DOUBLE_ELIMINATION:
                $this->generateDoubleEliminationMatches($crews);
                break;
            case self::FORMAT_ROUND_ROBIN:
                $this->generateRoundRobinMatches($crews);
                break;
            case self::FORMAT_SWISS:
                $this->generateSwissMatches($crews);
                break;
        }
    }

    // Generate single elimination matches
    private function generateSingleEliminationMatches($crews): void
    {
        $crewCount = $crews->count();
        $rounds = ceil(log($crewCount, 2));
        
        for ($round = 1; $round <= $rounds; $round++) {
            $matchesInRound = $crewCount / pow(2, $round);
            
            for ($match = 1; $match <= $matchesInRound; $match++) {
                CrewBattleMatch::create([
                    'crew_battle_id' => $this->id,
                    'round' => $round,
                    'match_number' => $match,
                    'status' => CrewBattleMatch::STATUS_PENDING
                ]);
            }
        }
    }

    // Generate double elimination matches
    private function generateDoubleEliminationMatches($crews): void
    {
        // Implementation for double elimination
        // This would be more complex with winners and losers brackets
    }

    // Generate round robin matches
    private function generateRoundRobinMatches($crews): void
    {
        $crewList = $crews->toArray();
        $crewCount = count($crewList);
        
        for ($i = 0; $i < $crewCount - 1; $i++) {
            for ($j = $i + 1; $j < $crewCount; $j++) {
                CrewBattleMatch::create([
                    'crew_battle_id' => $this->id,
                    'round' => 1,
                    'match_number' => ($i * $crewCount) + $j,
                    'crew1_id' => $crewList[$i]['id'],
                    'crew2_id' => $crewList[$j]['id'],
                    'status' => CrewBattleMatch::STATUS_PENDING
                ]);
            }
        }
    }

    // Generate swiss system matches
    private function generateSwissMatches($crews): void
    {
        // Implementation for swiss system
        // This would pair crews based on their current scores
    }

    // Get format display name
    public function getFormatDisplayNameAttribute(): string
    {
        switch ($this->format) {
            case self::FORMAT_SINGLE_ELIMINATION:
                return 'Single Elimination';
            case self::FORMAT_DOUBLE_ELIMINATION:
                return 'Double Elimination';
            case self::FORMAT_ROUND_ROBIN:
                return 'Round Robin';
            case self::FORMAT_SWISS:
                return 'Swiss System';
            default:
                return ucfirst(str_replace('_', ' ', $this->format));
        }
    }

    // Get game type display name
    public function getGameTypeDisplayNameAttribute(): string
    {
        switch ($this->game_type) {
            case self::GAME_TYPE_8_BALL:
                return '8-Ball';
            case self::GAME_TYPE_9_BALL:
                return '9-Ball';
            case self::GAME_TYPE_10_BALL:
                return '10-Ball';
            case self::GAME_TYPE_SNOOKER:
                return 'Snooker';
            case self::GAME_TYPE_CAROM:
                return 'Carom';
            default:
                return ucfirst($this->game_type);
        }
    }
}
