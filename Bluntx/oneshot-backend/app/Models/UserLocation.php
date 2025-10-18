<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserLocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'latitude',
        'longitude',
        'address',
        'city',
        'state',
        'country',
        'is_public',
        'last_updated_at',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'is_public' => 'boolean',
        'last_updated_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }

    public function scopeNearby($query, float $latitude, float $longitude, int $radiusKm = 5)
    {
        // Using Haversine formula for distance calculation
        $earthRadius = 6371; // Earth's radius in kilometers
        
        return $query->selectRaw("
            *,
            (
                {$earthRadius} * acos(
                    cos(radians(?)) * cos(radians(latitude)) * 
                    cos(radians(longitude) - radians(?)) + 
                    sin(radians(?)) * sin(radians(latitude))
                )
            ) AS distance
        ", [$latitude, $longitude, $latitude])
        ->whereRaw("
            (
                {$earthRadius} * acos(
                    cos(radians(?)) * cos(radians(latitude)) * 
                    cos(radians(longitude) - radians(?)) + 
                    sin(radians(?)) * sin(radians(latitude))
                )
            ) <= ?
        ", [$latitude, $longitude, $latitude, $radiusKm])
        ->orderByRaw("
            (
                {$earthRadius} * acos(
                    cos(radians(?)) * cos(radians(latitude)) * 
                    cos(radians(longitude) - radians(?)) + 
                    sin(radians(?)) * sin(radians(latitude))
                )
            )
        ", [$latitude, $longitude, $latitude]);
    }

    public function scopeRecent($query, int $hours = 24)
    {
        return $query->where('last_updated_at', '>=', now()->subHours($hours));
    }
}
