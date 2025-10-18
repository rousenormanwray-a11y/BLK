<?php

namespace App\Http\Controllers;

use App\Services\CrewSponsorshipService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class CrewSponsorshipController extends Controller
{
    protected $sponsorshipService;

    public function __construct(CrewSponsorshipService $sponsorshipService)
    {
        $this->sponsorshipService = $sponsorshipService;
    }

    /**
     * Create a new crew sponsorship
     */
    public function createSponsorship(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'crew_id' => 'required|exists:crews,id',
            'brand_name' => 'required|string|max:255',
            'brand_logo' => 'nullable|string',
            'monthly_amount' => 'required|numeric|min:1000',
            'duration_months' => 'required|integer|min:1|max:12',
            'start_date' => 'nullable|date|after_or_equal:today',
            'terms' => 'nullable|string|max:1000',
            'contact_email' => 'nullable|email',
            'contact_phone' => 'nullable|string|max:20',
            'banners' => 'nullable|array',
            'banners.*.type' => 'required_with:banners|string|in:header,sidebar,profile,feed,popup,overlay',
            'banners.*.url' => 'required_with:banners|string|url',
            'banners.*.text' => 'nullable|string|max:255',
            'banners.*.link' => 'nullable|string|url',
            'banners.*.display_duration' => 'nullable|integer|min:5|max:60',
            'perks' => 'nullable|array',
            'perks.*.type' => 'required_with:perks|string|in:discount,free_item,exclusive_access,priority_support,bonus_coins,premium_feature,exclusive_content,early_access',
            'perks.*.title' => 'required_with:perks|string|max:255',
            'perks.*.description' => 'required_with:perks|string|max:500',
            'perks.*.value' => 'nullable|numeric|min:0',
            'perks.*.code' => 'nullable|string|max:50'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid request data',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->all();
        $data['sponsor_id'] = Auth::id();

        $result = $this->sponsorshipService->createSponsorship($data);

        if ($result['success']) {
            return response()->json($result, 201);
        }

        return response()->json($result, 400);
    }

    /**
     * Get crew sponsorship statistics
     */
    public function getCrewStats(Request $request): JsonResponse
    {
        $crewId = $request->get('crew_id');
        
        if (!$crewId) {
            return response()->json([
                'success' => false,
                'message' => 'Crew ID is required'
            ], 400);
        }

        $stats = $this->sponsorshipService->getCrewSponsorshipStats($crewId);

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get sponsor's sponsorship history
     */
    public function getSponsorHistory(): JsonResponse
    {
        $sponsorId = Auth::id();
        $history = $this->sponsorshipService->getSponsorHistory($sponsorId);

        return response()->json([
            'success' => true,
            'data' => $history
        ]);
    }

    /**
     * Get active sponsorship banners for crew
     */
    public function getActiveBanners(Request $request): JsonResponse
    {
        $crewId = $request->get('crew_id');
        
        if (!$crewId) {
            return response()->json([
                'success' => false,
                'message' => 'Crew ID is required'
            ], 400);
        }

        $banners = $this->sponsorshipService->getActiveBanners($crewId);

        return response()->json([
            'success' => true,
            'data' => $banners
        ]);
    }

    /**
     * Get active sponsorship perks for crew
     */
    public function getActivePerks(Request $request): JsonResponse
    {
        $crewId = $request->get('crew_id');
        
        if (!$crewId) {
            return response()->json([
                'success' => false,
                'message' => 'Crew ID is required'
            ], 400);
        }

        $perks = $this->sponsorshipService->getActivePerks($crewId);

        return response()->json([
            'success' => true,
            'data' => $perks
        ]);
    }

    /**
     * Get sponsorship analytics (admin only)
     */
    public function getAnalytics(): JsonResponse
    {
        $analytics = $this->sponsorshipService->getSponsorshipAnalytics();

        return response()->json([
            'success' => true,
            'data' => $analytics
        ]);
    }

    /**
     * Activate sponsorship (admin only)
     */
    public function activateSponsorship(Request $request, int $sponsorshipId): JsonResponse
    {
        $result = $this->sponsorshipService->activateSponsorship($sponsorshipId);

        if ($result['success']) {
            return response()->json($result);
        }

        return response()->json($result, 400);
    }

    /**
     * Clean up expired sponsorships (admin only)
     */
    public function cleanupExpired(): JsonResponse
    {
        $count = $this->sponsorshipService->cleanupExpiredSponsorships();

        return response()->json([
            'success' => true,
            'message' => "Cleaned up {$count} expired sponsorships",
            'count' => $count
        ]);
    }

    /**
     * Get banner types
     */
    public function getBannerTypes(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => \App\Models\SponsorshipBanner::getBannerTypes()
        ]);
    }

    /**
     * Get perk types
     */
    public function getPerkTypes(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => \App\Models\SponsorshipPerk::getPerkTypes()
        ]);
    }
}
