<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QRCode extends Model
{
    use HasFactory;

    protected $table = 'qr_codes';

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'code',
        'type',
        'title',
        'description',
        'reward_type',
        'reward_value',
        'reward_data',
        'venue_id',
        'is_active',
        'expires_at',
        'max_uses',
        'current_uses',
        'is_single_use',
        'created_by',
        'metadata',
    ];

    protected $casts = [
        'reward_data' => 'array',
        'is_active' => 'boolean',
        'expires_at' => 'datetime',
        'max_uses' => 'integer',
        'current_uses' => 'integer',
        'is_single_use' => 'boolean',
        'metadata' => 'array',
    ];

    const TYPE_BONUS = 'bonus';
    const TYPE_PROMOTION = 'promotion';
    const TYPE_EVENT = 'event';
    const TYPE_ACHIEVEMENT = 'achievement';
    const TYPE_SPECIAL = 'special';

    const REWARD_TYPE_XP = 'xp';
    const REWARD_TYPE_POINTS = 'points';
    const REWARD_TYPE_CASH = 'cash';
    const REWARD_TYPE_ITEM = 'item';
    const REWARD_TYPE_DISCOUNT = 'discount';
    const REWARD_TYPE_BADGE = 'badge';

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function scans(): HasMany
    {
        return $this->hasMany(QRScan::class, 'qr_code_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true)
                    ->where(function ($q) {
                        $q->whereNull('expires_at')
                          ->orWhere('expires_at', '>', now());
                    });
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopeByVenue($query, int $venueId)
    {
        return $query->where('venue_id', $venueId);
    }

    public function scopeAvailable($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('max_uses')
              ->orWhereRaw('current_uses < max_uses');
        });
    }

    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    public function isExhausted(): bool
    {
        return $this->max_uses && $this->current_uses >= $this->max_uses;
    }

    public function isAvailable(): bool
    {
        return $this->is_active && !$this->isExpired() && !$this->isExhausted();
    }

    public function canBeScannedBy(User $user): bool
    {
        if (!$this->isAvailable()) {
            return false;
        }

        // Check if user already scanned this QR code (for single-use codes)
        if ($this->is_single_use) {
            return !$this->scans()->where('user_id', $user->id)->exists();
        }

        return true;
    }

    public function incrementUses(): void
    {
        $this->increment('current_uses');
    }

    public function getRewardDescription(): string
    {
        switch ($this->reward_type) {
            case self::REWARD_TYPE_XP:
                return "+{$this->reward_value} XP";
            case self::REWARD_TYPE_POINTS:
                return "+{$this->reward_value} Points";
            case self::REWARD_TYPE_CASH:
                return "₦{$this->reward_value} Cash";
            case self::REWARD_TYPE_ITEM:
                return $this->reward_data['item_name'] ?? 'Special Item';
            case self::REWARD_TYPE_DISCOUNT:
                return "{$this->reward_value}% Discount";
            case self::REWARD_TYPE_BADGE:
                return $this->reward_data['badge_name'] ?? 'Special Badge';
            default:
                return 'Special Reward';
        }
    }

    public function generateQRData(): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'type' => $this->type,
            'title' => $this->title,
            'description' => $this->description,
            'reward_description' => $this->getRewardDescription(),
            'venue' => $this->venue ? [
                'id' => $this->venue->id,
                'name' => $this->venue->name,
                'address' => $this->venue->address,
            ] : null,
            'expires_at' => $this->expires_at,
            'is_single_use' => $this->is_single_use,
        ];
    }
}