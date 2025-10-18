<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CrewTournamentVote extends Model
{
    use HasFactory;

    protected $fillable = [
        'tournament_id',
        'user_id',
        'vote_type',
        'voted_date',
        'voted_time',
        'voted_venue_id',
        'voted_table_id',
        'vote_weight',
    ];

    protected $casts = [
        'voted_date' => 'datetime',
        'voted_time' => 'datetime:H:i',
    ];

    // Relationships
    public function tournament(): BelongsTo
    {
        return $this->belongsTo(CrewTournament::class, 'tournament_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function votedVenue(): BelongsTo
    {
        return $this->belongsTo(Venue::class, 'voted_venue_id');
    }

    public function votedTable(): BelongsTo
    {
        return $this->belongsTo(Table::class, 'voted_table_id');
    }

    // Helper methods
    public function isDateVote(): bool
    {
        return $this->vote_type === 'date' || $this->vote_type === 'both';
    }

    public function isVenueVote(): bool
    {
        return $this->vote_type === 'venue' || $this->vote_type === 'both';
    }

    public function getVoteWeight(): int
    {
        // Crew leaders and admins get higher vote weight
        $userMembership = $this->tournament->organizingCrew->members()
            ->where('user_id', $this->user_id)
            ->first();
            
        if ($userMembership) {
            switch ($userMembership->role) {
                case 'owner':
                    return 3;
                case 'admin':
                    return 2;
                default:
                    return 1;
            }
        }
        
        return 1;
    }
}