<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PoolMatch extends Model
{
    use HasFactory;

    protected $table = 'matches';

    protected $fillable = [
        'challenger_id',
        'opponent_id',
        'venue_id',
        'table_id',
        'tournament_id',
        'scheduled_at',
        'game_type',
        'match_type',
        'stake_amount',
        'status',
        'winner_id',
        'score_challenger',
        'score_opponent',
        'completed_at',
        'duration_minutes',
        'table_number',
        'final_score',
        'metadata'
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'completed_at' => 'datetime',
        'stake_amount' => 'decimal:2',
        'score_challenger' => 'integer',
        'score_opponent' => 'integer',
        'duration_minutes' => 'integer',
        'metadata' => 'array'
    ];

    // Relationships
    public function challenger()
    {
        return $this->belongsTo(User::class, 'challenger_id');
    }

    public function opponent()
    {
        return $this->belongsTo(User::class, 'opponent_id');
    }

    public function winner()
    {
        return $this->belongsTo(User::class, 'winner_id');
    }

    public function venue()
    {
        return $this->belongsTo(Venue::class);
    }

    public function tournament()
    {
        return $this->belongsTo(Tournament::class);
    }

    public function table()
    {
        return $this->belongsTo(Table::class, 'table_id');
    }
}


