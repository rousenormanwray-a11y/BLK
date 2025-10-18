<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UIConfig extends Model
{
    protected $fillable = [
        'user_id', 'config_type', 'config_key', 'config_value', 'is_active'
    ];

    protected $casts = [
        'config_value' => 'array'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
