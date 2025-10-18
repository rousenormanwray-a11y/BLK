<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserCelebration extends Model
{
    protected $fillable = [
        'user_id', 'celebration_type', 'count', 'last_triggered'
    ];

    protected $casts = [
        'last_triggered' => 'datetime'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
