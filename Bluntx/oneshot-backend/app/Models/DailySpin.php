<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DailySpin extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'spin_date',
        'is_double_spin',
        'streak_count',
        'rewards',
        'total_value'
    ];

    protected $casts = [
        'spin_date' => 'date',
        'is_double_spin' => 'boolean',
        'rewards' => 'array'
    ];

    /**
     * Get the user that owns the spin
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the rewards for the spin
     */
    public function rewards(): HasMany
    {
        return $this->hasMany(SpinReward::class);
    }
}
