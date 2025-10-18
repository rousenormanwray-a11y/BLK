<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserProfile extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($model) {
            if (empty($model->id)) {
                $model->id = (string) \Illuminate\Support\Str::uuid();
            }
        });
    }

    protected $fillable = [
        'user_id',
        'bio',
        'xp',
        'level',
        'total_games',
        'wins',
        'losses',
        // Role-specific fields
        'skill_level',
        'preferred_venue',
        'commission_rate',
        'max_booking_hours',
        'venue_access',
        'admin_permissions'
    ];

    protected $casts = [
        'xp' => 'integer',
        'level' => 'integer',
        'total_games' => 'integer',
        'wins' => 'integer',
        'losses' => 'integer',
        'commission_rate' => 'decimal:2',
        'max_booking_hours' => 'integer',
        'venue_access' => 'array',
        'admin_permissions' => 'array'
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}


