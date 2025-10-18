<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class CrewTournament extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'tournament_type',
        'format',
        'game_type',
        'organizing_crew_id',
        'created_by_user_id',
        'max_crews',
        'max_members_per_crew',
        'entry_fee',
        'prize_pool',
        'proposed_dates',
        'proposed_venues',
        'voting_deadline',
        'registration_deadline',
        'selected_venue_id',
        'selected_table_id',
        'selected_date',
        'start_time',
        'end_time',
        'venue_attendant_id',
        'admin_id',
        'status',
        'total_votes',
        'voting_results',
    ];

    protected $casts = [
        'proposed_dates' => 'array',
        'proposed_venues' => 'array',
        'voting_deadline' => 'datetime',
        'registration_deadline' => 'datetime',
        'selected_date' => 'datetime',
        'start_time' => 'datetime:H:i',
        'end_time' => 'datetime:H:i',
        'entry_fee' => 'decimal:2',
        'prize_pool' => 'decimal:2',
        'voting_results' => 'array',
    ];

    // Relationships
    public function organizingCrew(): BelongsTo
    {
        return $this->belongsTo(Crew::class, 'organizing_crew_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    public function selectedVenue(): BelongsTo
    {
        return $this->belongsTo(Venue::class, 'selected_venue_id');
    }

    public function selectedTable(): BelongsTo
    {
        return $this->belongsTo(Table::class, 'selected_table_id');
    }

    public function venueAttendant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'venue_attendant_id');
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_id');
    }

    public function votes(): HasMany
    {
        return $this->hasMany(CrewTournamentVote::class, 'tournament_id');
    }

    public function participants(): HasMany
    {
        return $this->hasMany(CrewTournamentParticipant::class, 'tournament_id');
    }

    public function participatingCrews(): BelongsToMany
    {
        return $this->belongsToMany(Crew::class, 'crew_tournament_participants', 'tournament_id', 'crew_id')
                    ->withPivot(['registered_by_user_id', 'registered_at', 'status', 'entry_fee_paid', 'matches_played', 'matches_won', 'matches_lost', 'total_score', 'final_position', 'payment_date', 'payment_reference'])
                    ->withTimestamps();
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'ongoing');
    }

    public function scopeVoting($query)
    {
        return $query->where('status', 'voting');
    }

    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    public function scopeUpcoming($query)
    {
        return $query->whereIn('status', ['voting', 'confirmed']);
    }

    public function scopeByCrew($query, $crewId)
    {
        return $query->where('organizing_crew_id', $crewId);
    }

    // Helper methods
    public function isVotingOpen(): bool
    {
        return $this->status === 'voting' && 
               $this->voting_deadline && 
               $this->voting_deadline->isFuture();
    }

    public function isRegistrationOpen(): bool
    {
        return in_array($this->status, ['confirmed', 'voting']) && 
               $this->registration_deadline && 
               $this->registration_deadline->isFuture() &&
               $this->participants()->count() < $this->max_crews;
    }

    public function canUserVote($userId): bool
    {
        if (!$this->isVotingOpen()) {
            return false;
        }

        // Check if user is a member of the organizing crew
        $userMembership = $this->organizingCrew->members()->where('user_id', $userId)->first();
        return $userMembership !== null;
    }

    public function canCrewRegister($crewId): bool
    {
        if (!$this->isRegistrationOpen()) {
            return false;
        }

        // Check if crew is already registered
        return !$this->participants()->where('crew_id', $crewId)->exists();
    }

    public function getVotingResults(): array
    {
        $votes = $this->votes;
        
        $dateVotes = [];
        $venueVotes = [];
        
        foreach ($votes as $vote) {
            if ($vote->voted_date) {
                $dateKey = $vote->voted_date->format('Y-m-d H:i');
                $dateVotes[$dateKey] = ($dateVotes[$dateKey] ?? 0) + $vote->vote_weight;
            }
            
            if ($vote->voted_venue_id) {
                $venueKey = $vote->voted_venue_id;
                $venueVotes[$venueKey] = ($venueVotes[$venueKey] ?? 0) + $vote->vote_weight;
            }
        }
        
        return [
            'dates' => $dateVotes,
            'venues' => $venueVotes,
        ];
    }

    public function finalizeVoting(): void
    {
        $results = $this->getVotingResults();
        
        // Find most voted date
        if (!empty($results['dates'])) {
            $topDate = array_keys($results['dates'], max($results['dates']))[0];
            $this->selected_date = $topDate;
        }
        
        // Find most voted venue
        if (!empty($results['venues'])) {
            $topVenue = array_keys($results['venues'], max($results['venues']))[0];
            $this->selected_venue_id = $topVenue;
        }
        
        $this->voting_results = $results;
        $this->status = 'confirmed';
        $this->save();
    }

    public function getAvailableSlots(): int
    {
        return $this->max_crews - $this->participants()->count();
    }

    public function isManagedByUser($userId): bool
    {
        return $this->venue_attendant_id === $userId || 
               $this->admin_id === $userId ||
               $this->created_by_user_id === $userId;
    }
}