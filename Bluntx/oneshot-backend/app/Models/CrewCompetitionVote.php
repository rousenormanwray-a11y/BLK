<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CrewCompetitionVote extends Model
{
    protected $fillable = [
        'competition_id',
        'user_id',
        'vote_type'
    ];

    public function competition(): BelongsTo
    {
        return $this->belongsTo(CrewCompetition::class, 'competition_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
