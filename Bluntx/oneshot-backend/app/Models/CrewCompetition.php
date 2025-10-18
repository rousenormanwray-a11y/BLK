<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class CrewCompetition extends Model
{
    protected $fillable = [
        'crew_id',
        'created_by_user_id',
        'title',
        'description',
        'competition_type',
        'format',
        'max_participants',
        'entry_fee',
        'prize_pool',
        'venue_id',
        'table_id',
        'competition_date',
        'registration_deadline',
        'status',
        'votes_count',
        'participants_count'
    ];

    protected $casts = [
        'competition_date' => 'datetime',
        'registration_deadline' => 'datetime',
        'entry_fee' => 'decimal:2',
        'prize_pool' => 'decimal:2',
    ];

    public function crew(): BelongsTo
    {
        return $this->belongsTo(Crew::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    public function table(): BelongsTo
    {
        return $this->belongsTo(Table::class);
    }

    public function votes(): HasMany
    {
        return $this->hasMany(CrewCompetitionVote::class, 'competition_id');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(CrewCompetitionBooking::class, 'competition_id');
    }

    public function upvotes(): HasMany
    {
        return $this->votes()->where('vote_type', 'upvote');
    }

    public function downvotes(): HasMany
    {
        return $this->votes()->where('vote_type', 'downvote');
    }

    public function isVotingOpen(): bool
    {
        return $this->status === 'voting' && $this->registration_deadline->isFuture();
    }

    public function isRegistrationOpen(): bool
    {
        return in_array($this->status, ['confirmed', 'voting']) && $this->registration_deadline->isFuture();
    }

    public function canBeBooked(): bool
    {
        return $this->status === 'confirmed' && $this->competition_date->isFuture();
    }
}
