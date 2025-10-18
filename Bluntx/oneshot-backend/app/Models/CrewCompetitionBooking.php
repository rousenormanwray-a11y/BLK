<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CrewCompetitionBooking extends Model
{
    protected $fillable = [
        'competition_id',
        'venue_id',
        'table_id',
        'booking_date',
        'start_time',
        'end_time',
        'booking_fee',
        'status',
        'notes'
    ];

    protected $casts = [
        'booking_date' => 'datetime',
        'start_time' => 'datetime',
        'end_time' => 'datetime',
        'booking_fee' => 'decimal:2',
    ];

    public function competition(): BelongsTo
    {
        return $this->belongsTo(CrewCompetition::class, 'competition_id');
    }

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    public function table(): BelongsTo
    {
        return $this->belongsTo(Table::class);
    }
}
