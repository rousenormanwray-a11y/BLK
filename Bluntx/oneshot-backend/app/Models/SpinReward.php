<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SpinReward extends Model
{
    use HasFactory;

    protected $fillable = [
        'spin_id',
        'user_id',
        'type',
        'item_id',
        'badge_id',
        'amount',
        'value',
        'rarity',
        'description'
    ];

    /**
     * Get the spin that owns the reward
     */
    public function spin(): BelongsTo
    {
        return $this->belongsTo(DailySpin::class);
    }

    /**
     * Get the user that owns the reward
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
