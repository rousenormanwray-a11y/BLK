<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CrewSponsorship extends Model
{
    use HasFactory;

    protected $fillable = [
        'crew_id',
        'sponsor_id',
        'brand_name',
        'brand_logo',
        'monthly_amount',
        'duration_months',
        'total_amount',
        'crew_revenue',
        'platform_revenue',
        'status',
        'start_date',
        'end_date',
        'activated_at',
        'terms',
        'contact_email',
        'contact_phone'
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'activated_at' => 'datetime',
        'monthly_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'crew_revenue' => 'decimal:2',
        'platform_revenue' => 'decimal:2'
    ];

    /**
     * Get the crew that owns the sponsorship
     */
    public function crew(): BelongsTo
    {
        return $this->belongsTo(Crew::class);
    }

    /**
     * Get the sponsor user
     */
    public function sponsor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sponsor_id');
    }

    /**
     * Get the sponsorship banners
     */
    public function banners(): HasMany
    {
        return $this->hasMany(SponsorshipBanner::class);
    }

    /**
     * Get the sponsorship perks
     */
    public function perks(): HasMany
    {
        return $this->hasMany(SponsorshipPerk::class);
    }

    /**
     * Check if sponsorship is active
     */
    public function isActive(): bool
    {
        return $this->status === 'active' && 
               $this->start_date <= now() && 
               $this->end_date >= now();
    }

    /**
     * Check if sponsorship is expired
     */
    public function isExpired(): bool
    {
        return $this->end_date < now();
    }

    /**
     * Get remaining days
     */
    public function getRemainingDays(): int
    {
        if ($this->isExpired()) {
            return 0;
        }

        return now()->diffInDays($this->end_date);
    }
}
