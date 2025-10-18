<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CrewTournamentParticipant extends Model
{
    use HasFactory;

    protected $fillable = [
        'tournament_id',
        'crew_id',
        'registered_by_user_id',
        'registered_at',
        'status',
        'entry_fee_amount',
        'matches_played',
        'matches_won',
        'matches_lost',
        'total_score',
        'final_position',
        'entry_fee_paid',
        'payment_date',
        'payment_reference',
    ];

    protected $casts = [
        'registered_at' => 'datetime',
        'entry_fee_amount' => 'decimal:2',
        'payment_date' => 'datetime',
    ];

    // Relationships
    public function tournament(): BelongsTo
    {
        return $this->belongsTo(CrewTournament::class, 'tournament_id');
    }

    public function crew(): BelongsTo
    {
        return $this->belongsTo(Crew::class);
    }

    public function registeredBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'registered_by_user_id');
    }

    // Helper methods
    public function getWinRate(): float
    {
        if ($this->matches_played === 0) {
            return 0;
        }
        
        return ($this->matches_won / $this->matches_played) * 100;
    }

    public function isActive(): bool
    {
        return in_array($this->status, ['registered', 'confirmed', 'active']);
    }

    public function isEliminated(): bool
    {
        return $this->status === 'eliminated';
    }

    public function canWithdraw(): bool
    {
        return in_array($this->status, ['registered', 'confirmed']) && 
               $this->tournament->status === 'confirmed';
    }

    public function updateMatchResult(bool $won, int $score = 0): void
    {
        $this->increment('matches_played');
        $this->increment('total_score', $score);
        
        if ($won) {
            $this->increment('matches_won');
        } else {
            $this->increment('matches_lost');
        }
        
        $this->save();
    }
}