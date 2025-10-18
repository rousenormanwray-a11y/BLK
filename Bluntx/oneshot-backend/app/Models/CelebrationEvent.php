<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CelebrationEvent extends Model
{
    protected $fillable = [
        'user_id', 'celebration_type', 'trigger_event', 'metadata',
        'timestamp', 'is_nigerian_theme'
    ];

    protected $casts = [
        'metadata' => 'array',
        'timestamp' => 'datetime'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
