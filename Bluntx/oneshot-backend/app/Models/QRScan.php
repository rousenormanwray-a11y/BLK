<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QRScan extends Model
{
    use HasFactory;

    protected $table = 'qr_scans';

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'user_id',
        'qr_code_id',
        'scanned_at',
        'location_lat',
        'location_lng',
        'location_address',
        'device_info',
        'ip_address',
        'reward_claimed',
        'reward_data',
        'is_valid',
        'validation_notes',
    ];

    protected $casts = [
        'scanned_at' => 'datetime',
        'location_lat' => 'decimal:8',
        'location_lng' => 'decimal:8',
        'device_info' => 'array',
        'reward_claimed' => 'boolean',
        'reward_data' => 'array',
        'is_valid' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function qrCode(): BelongsTo
    {
        return $this->belongsTo(QRCode::class, 'qr_code_id');
    }

    public function scopeValid($query)
    {
        return $query->where('is_valid', true);
    }

    public function scopeInvalid($query)
    {
        return $query->where('is_valid', false);
    }

    public function scopeByUser($query, User $user)
    {
        return $query->where('user_id', $user->id);
    }

    public function scopeByQRCode($query, int $qrCodeId)
    {
        return $query->where('qr_code_id', $qrCodeId);
    }

    public function scopeRecent($query, int $days = 7)
    {
        return $query->where('scanned_at', '>=', now()->subDays($days));
    }

    public function markAsValid(): void
    {
        $this->update(['is_valid' => true]);
    }

    public function markAsInvalid(string $notes = null): void
    {
        $this->update([
            'is_valid' => false,
            'validation_notes' => $notes,
        ]);
    }

    public function claimReward(array $rewardData = []): void
    {
        $this->update([
            'reward_claimed' => true,
            'reward_data' => $rewardData,
        ]);
    }

    public function getDistanceFromVenue(): ?float
    {
        if (!$this->qrCode->venue || !$this->location_lat || !$this->location_lng) {
            return null;
        }

        $venue = $this->qrCode->venue;
        if (!$venue->latitude || !$venue->longitude) {
            return null;
        }

        return $this->calculateDistance(
            $this->location_lat,
            $this->location_lng,
            $venue->latitude,
            $venue->longitude
        );
    }

    public function isWithinVenueRadius(float $radiusKm = 0.1): bool
    {
        $distance = $this->getDistanceFromVenue();
        return $distance !== null && $distance <= $radiusKm;
    }

    private function calculateDistance(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadius = 6371; // Earth's radius in kilometers

        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) * sin($dLat / 2) +
             cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
             sin($dLng / 2) * sin($dLng / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return $earthRadius * $c;
    }
}