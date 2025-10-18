<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SpinStreak extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'current_streak',
        'longest_streak',
        'last_spin_date'
    ];

    protected $casts = [
        'last_spin_date' => 'date'
    ];

    /**
     * Get the user that owns the streak
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

