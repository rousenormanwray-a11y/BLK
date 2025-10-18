<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserTheme extends Model
{
    protected $fillable = [
        'user_id', 'theme_name', 'custom_colors', 'preferences', 'is_active'
    ];

    protected $casts = [
        'custom_colors' => 'array',
        'preferences' => 'array'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
