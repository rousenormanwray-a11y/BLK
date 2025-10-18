<?php

namespace App\Services;

use App\Models\Crew;
use App\Models\CrewSponsorship;
use App\Models\SponsorshipBanner;
use App\Models\SponsorshipPerk;
use App\Models\User;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;

class CrewSponsorshipService
{
    /**
     * Revenue split percentages
     */
    const CREW_REVENUE_PERCENTAGE = 70;
    const PLATFORM_REVENUE_PERCENTAGE = 30;

    /**
     * Sponsorship statuses
     */
    const STATUS_PENDING = 'pending';
    const STATUS_ACTIVE = 'active';
    const STATUS_EXPIRED = 'expired';
    const STATUS_CANCELLED = 'cancelled';

    /**
     * Create a new crew sponsorship
     */
    public function createSponsorship(array $data): array
    {
        DB::beginTransaction();

        try {
            $crew = Crew::findOrFail($data['crew_id']);
            $sponsor = User::findOrFail($data['sponsor_id']);

            // Validate sponsorship data
            $this->validateSponsorshipData($data);

            // Check if sponsor can afford the sponsorship
            $totalCost = $data['monthly_amount'] * $data['duration_months'];
            if (!$sponsor->wallet || $sponsor->wallet->cash_balance < $totalCost) {
                throw new \Exception('Insufficient balance for sponsorship');
            }

            // Create sponsorship record
            $sponsorship = CrewSponsorship::create([
                'crew_id' => $crew->id,
                'sponsor_id' => $sponsor->id,
                'brand_name' => $data['brand_name'],
                'brand_logo' => $data['brand_logo'] ?? null,
                'monthly_amount' => $data['monthly_amount'],
                'duration_months' => $data['duration_months'],
                'total_amount' => $totalCost,
                'crew_revenue' => $totalCost * (self::CREW_REVENUE_PERCENTAGE / 100),
                'platform_revenue' => $totalCost * (self::PLATFORM_REVENUE_PERCENTAGE / 100),
                'status' => self::STATUS_PENDING,
                'start_date' => $data['start_date'] ?? now(),
                'end_date' => Carbon::parse($data['start_date'] ?? now())->addMonths($data['duration_months']),
                'terms' => $data['terms'] ?? null,
                'contact_email' => $data['contact_email'] ?? null,
                'contact_phone' => $data['contact_phone'] ?? null
            ]);

            // Create sponsorship banners
            if (isset($data['banners'])) {
                $this->createSponsorshipBanners($sponsorship, $data['banners']);
            }

            // Create sponsorship perks
            if (isset($data['perks'])) {
                $this->createSponsorshipPerks($sponsorship, $data['perks']);
            }

            // Process payment
            $this->processSponsorshipPayment($sponsor, $totalCost, $sponsorship);

            DB::commit();

            Log::info('Crew sponsorship created', [
                'sponsorship_id' => $sponsorship->id,
                'crew_id' => $crew->id,
                'sponsor_id' => $sponsor->id,
                'total_amount' => $totalCost
            ]);

            return [
                'success' => true,
                'sponsorship_id' => $sponsorship->id,
                'message' => 'Sponsorship created successfully!'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to create crew sponsorship', [
                'data' => $data,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Validate sponsorship data
     */
    protected function validateSponsorshipData(array $data): void
    {
        if (!isset($data['crew_id']) || !isset($data['sponsor_id'])) {
            throw new \Exception('Crew ID and Sponsor ID are required');
        }

        if (!isset($data['monthly_amount']) || $data['monthly_amount'] < 1000) {
            throw new \Exception('Monthly amount must be at least ₦1,000');
        }

        if (!isset($data['duration_months']) || $data['duration_months'] < 1) {
            throw new \Exception('Duration must be at least 1 month');
        }

        if (!isset($data['brand_name']) || empty($data['brand_name'])) {
            throw new \Exception('Brand name is required');
        }
    }

    /**
     * Create sponsorship banners
     */
    protected function createSponsorshipBanners(CrewSponsorship $sponsorship, array $banners): void
    {
        foreach ($banners as $bannerData) {
            SponsorshipBanner::create([
                'sponsorship_id' => $sponsorship->id,
                'banner_type' => $bannerData['type'], // 'header', 'sidebar', 'profile', 'feed'
                'banner_url' => $bannerData['url'],
                'banner_text' => $bannerData['text'] ?? null,
                'banner_link' => $bannerData['link'] ?? null,
                'display_duration' => $bannerData['display_duration'] ?? 30, // seconds
                'is_active' => true
            ]);
        }
    }

    /**
     * Create sponsorship perks
     */
    protected function createSponsorshipPerks(CrewSponsorship $sponsorship, array $perks): void
    {
        foreach ($perks as $perkData) {
            SponsorshipPerk::create([
                'sponsorship_id' => $sponsorship->id,
                'perk_type' => $perkData['type'], // 'discount', 'free_item', 'exclusive_access', 'priority_support'
                'perk_title' => $perkData['title'],
                'perk_description' => $perkData['description'],
                'perk_value' => $perkData['value'] ?? null,
                'perk_code' => $perkData['code'] ?? null,
                'is_active' => true
            ]);
        }
    }

    /**
     * Process sponsorship payment
     */
    protected function processSponsorshipPayment(User $sponsor, float $totalAmount, CrewSponsorship $sponsorship): void
    {
        // Deduct amount from sponsor's wallet
        $sponsor->wallet->decrement('cash_balance', $totalAmount);

        // Create transaction record
        Transaction::create([
            'user_id' => $sponsor->id,
            'type' => 'sponsorship_payment',
            'amount' => -$totalAmount,
            'description' => "Crew sponsorship payment - {$sponsorship->brand_name}",
            'reference' => "SPONSORSHIP_{$sponsorship->id}",
            'status' => 'completed',
            'metadata' => [
                'sponsorship_id' => $sponsorship->id,
                'crew_id' => $sponsorship->crew_id,
                'duration_months' => $sponsorship->duration_months
            ]
        ]);

        // Distribute revenue to crew
        $this->distributeCrewRevenue($sponsorship);
    }

    /**
     * Distribute revenue to crew members
     */
    protected function distributeCrewRevenue(CrewSponsorship $sponsorship): void
    {
        $crew = $sponsorship->crew;
        $crewMembers = $crew->members;
        $totalMembers = $crewMembers->count();

        if ($totalMembers === 0) {
            return;
        }

        $revenuePerMember = $sponsorship->crew_revenue / $totalMembers;

        foreach ($crewMembers as $member) {
            // Add revenue to member's wallet
            $member->wallet->increment('cash_balance', $revenuePerMember);

            // Create transaction record
            Transaction::create([
                'user_id' => $member->id,
                'type' => 'sponsorship_revenue',
                'amount' => $revenuePerMember,
                'description' => "Sponsorship revenue from {$sponsorship->brand_name}",
                'reference' => "SPONSORSHIP_REVENUE_{$sponsorship->id}",
                'status' => 'completed',
                'metadata' => [
                    'sponsorship_id' => $sponsorship->id,
                    'crew_id' => $crew->id,
                    'revenue_split' => self::CREW_REVENUE_PERCENTAGE
                ]
            ]);
        }
    }

    /**
     * Activate sponsorship (admin approval)
     */
    public function activateSponsorship(int $sponsorshipId): array
    {
        try {
            $sponsorship = CrewSponsorship::findOrFail($sponsorshipId);
            
            if ($sponsorship->status !== self::STATUS_PENDING) {
                throw new \Exception('Only pending sponsorships can be activated');
            }

            $sponsorship->update([
                'status' => self::STATUS_ACTIVE,
                'activated_at' => now()
            ]);

            // Activate all banners
            $sponsorship->banners()->update(['is_active' => true]);

            // Activate all perks
            $sponsorship->perks()->update(['is_active' => true]);

            Log::info('Sponsorship activated', [
                'sponsorship_id' => $sponsorship->id,
                'crew_id' => $sponsorship->crew_id
            ]);

            return [
                'success' => true,
                'message' => 'Sponsorship activated successfully!'
            ];

        } catch (\Exception $e) {
            Log::error('Failed to activate sponsorship', [
                'sponsorship_id' => $sponsorshipId,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Get crew sponsorship statistics
     */
    public function getCrewSponsorshipStats(int $crewId): array
    {
        $crew = Crew::findOrFail($crewId);
        
        $totalSponsorships = $crew->sponsorships()->count();
        $activeSponsorships = $crew->sponsorships()->where('status', self::STATUS_ACTIVE)->count();
        $totalRevenue = $crew->sponsorships()->where('status', self::STATUS_ACTIVE)->sum('crew_revenue');
        $monthlyRevenue = $crew->sponsorships()
            ->where('status', self::STATUS_ACTIVE)
            ->where('start_date', '<=', now())
            ->where('end_date', '>=', now())
            ->sum('monthly_amount') * (self::CREW_REVENUE_PERCENTAGE / 100);

        return [
            'total_sponsorships' => $totalSponsorships,
            'active_sponsorships' => $activeSponsorships,
            'total_revenue' => $totalRevenue,
            'monthly_revenue' => $monthlyRevenue,
            'revenue_split_percentage' => self::CREW_REVENUE_PERCENTAGE
        ];
    }

    /**
     * Get sponsor's sponsorship history
     */
    public function getSponsorHistory(int $sponsorId): array
    {
        $sponsorships = CrewSponsorship::where('sponsor_id', $sponsorId)
            ->with(['crew', 'banners', 'perks'])
            ->orderBy('created_at', 'desc')
            ->get();

        return $sponsorships->map(function ($sponsorship) {
            return [
                'id' => $sponsorship->id,
                'crew' => [
                    'id' => $sponsorship->crew->id,
                    'name' => $sponsorship->crew->name,
                    'logo' => $sponsorship->crew->logo
                ],
                'brand_name' => $sponsorship->brand_name,
                'monthly_amount' => $sponsorship->monthly_amount,
                'duration_months' => $sponsorship->duration_months,
                'total_amount' => $sponsorship->total_amount,
                'status' => $sponsorship->status,
                'start_date' => $sponsorship->start_date,
                'end_date' => $sponsorship->end_date,
                'banners_count' => $sponsorship->banners->count(),
                'perks_count' => $sponsorship->perks->count(),
                'created_at' => $sponsorship->created_at
            ];
        })->toArray();
    }

    /**
     * Get active sponsorship banners for crew
     */
    public function getActiveBanners(int $crewId): array
    {
        $banners = SponsorshipBanner::whereHas('sponsorship', function ($query) use ($crewId) {
            $query->where('crew_id', $crewId)
                  ->where('status', self::STATUS_ACTIVE)
                  ->where('start_date', '<=', now())
                  ->where('end_date', '>=', now());
        })
        ->where('is_active', true)
        ->with('sponsorship')
        ->get();

        return $banners->map(function ($banner) {
            return [
                'id' => $banner->id,
                'type' => $banner->banner_type,
                'url' => $banner->banner_url,
                'text' => $banner->banner_text,
                'link' => $banner->banner_link,
                'display_duration' => $banner->display_duration,
                'sponsor' => $banner->sponsorship->brand_name
            ];
        })->toArray();
    }

    /**
     * Get active sponsorship perks for crew
     */
    public function getActivePerks(int $crewId): array
    {
        $perks = SponsorshipPerk::whereHas('sponsorship', function ($query) use ($crewId) {
            $query->where('crew_id', $crewId)
                  ->where('status', self::STATUS_ACTIVE)
                  ->where('start_date', '<=', now())
                  ->where('end_date', '>=', now());
        })
        ->where('is_active', true)
        ->with('sponsorship')
        ->get();

        return $perks->map(function ($perk) {
            return [
                'id' => $perk->id,
                'type' => $perk->perk_type,
                'title' => $perk->perk_title,
                'description' => $perk->perk_description,
                'value' => $perk->perk_value,
                'code' => $perk->perk_code,
                'sponsor' => $perk->sponsorship->brand_name
            ];
        })->toArray();
    }

    /**
     * Get sponsorship analytics
     */
    public function getSponsorshipAnalytics(): array
    {
        $totalSponsorships = CrewSponsorship::count();
        $activeSponsorships = CrewSponsorship::where('status', self::STATUS_ACTIVE)->count();
        $totalRevenue = CrewSponsorship::sum('total_amount');
        $platformRevenue = CrewSponsorship::sum('platform_revenue');
        $crewRevenue = CrewSponsorship::sum('crew_revenue');
        $averageSponsorshipValue = $totalSponsorships > 0 ? $totalRevenue / $totalSponsorships : 0;

        return [
            'total_sponsorships' => $totalSponsorships,
            'active_sponsorships' => $activeSponsorships,
            'total_revenue' => $totalRevenue,
            'platform_revenue' => $platformRevenue,
            'crew_revenue' => $crewRevenue,
            'average_sponsorship_value' => round($averageSponsorshipValue, 2),
            'revenue_split' => [
                'crew_percentage' => self::CREW_REVENUE_PERCENTAGE,
                'platform_percentage' => self::PLATFORM_REVENUE_PERCENTAGE
            ]
        ];
    }

    /**
     * Clean up expired sponsorships
     */
    public function cleanupExpiredSponsorships(): int
    {
        $expiredSponsorships = CrewSponsorship::where('end_date', '<', now())
            ->where('status', self::STATUS_ACTIVE)
            ->get();

        $count = 0;
        foreach ($expiredSponsorships as $sponsorship) {
            // Update sponsorship status
            $sponsorship->update(['status' => self::STATUS_EXPIRED]);

            // Deactivate banners
            $sponsorship->banners()->update(['is_active' => false]);

            // Deactivate perks
            $sponsorship->perks()->update(['is_active' => false]);

            $count++;
        }

        Log::info('Expired sponsorships cleaned up', ['count' => $count]);
        return $count;
    }
}
