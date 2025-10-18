<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SponsorshipPerk extends Model
{
    use HasFactory;

    protected $fillable = [
        'sponsorship_id',
        'perk_type',
        'perk_title',
        'perk_description',
        'perk_value',
        'perk_code',
        'is_active'
    ];

    protected $casts = [
        'perk_value' => 'decimal:2',
        'is_active' => 'boolean'
    ];

    /**
     * Get the sponsorship that owns the perk
     */
    public function sponsorship(): BelongsTo
    {
        return $this->belongsTo(CrewSponsorship::class);
    }

    /**
     * Get perk type options
     */
    public static function getPerkTypes(): array
    {
        return [
            'discount' => 'Discount Code',
            'free_item' => 'Free Item',
            'exclusive_access' => 'Exclusive Access',
            'priority_support' => 'Priority Support',
            'bonus_coins' => 'Bonus Coins',
            'premium_feature' => 'Premium Feature',
            'exclusive_content' => 'Exclusive Content',
            'early_access' => 'Early Access'
        ];
    }
}
