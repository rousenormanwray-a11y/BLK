<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shoutout extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'target_user_id',
        'message',
        'audio_url',
        'audio_duration',
        'cost',
        'status',
        'expires_at'
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'audio_duration' => 'integer'
    ];

    /**
     * Get the user that created the shoutout
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the target user of the shoutout
     */
    public function targetUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'target_user_id');
    }
}

