<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SponsorshipBanner extends Model
{
    use HasFactory;

    protected $fillable = [
        'sponsorship_id',
        'banner_type',
        'banner_url',
        'banner_text',
        'banner_link',
        'display_duration',
        'is_active'
    ];

    protected $casts = [
        'display_duration' => 'integer',
        'is_active' => 'boolean'
    ];

    /**
     * Get the sponsorship that owns the banner
     */
    public function sponsorship(): BelongsTo
    {
        return $this->belongsTo(CrewSponsorship::class);
    }

    /**
     * Get banner type options
     */
    public static function getBannerTypes(): array
    {
        return [
            'header' => 'Header Banner',
            'sidebar' => 'Sidebar Banner',
            'profile' => 'Profile Banner',
            'feed' => 'Feed Banner',
            'popup' => 'Popup Banner',
            'overlay' => 'Overlay Banner'
        ];
    }
}
