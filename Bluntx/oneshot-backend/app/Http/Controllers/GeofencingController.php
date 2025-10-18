<?php

namespace App\Http\Controllers;

use App\Services\GeofencingService;
use App\Models\Venue;
use App\Models\Challenge;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class GeofencingController extends Controller
{
    protected GeofencingService $geofencingService;

    public function __construct(GeofencingService $geofencingService)
    {
        $this->geofencingService = $geofencingService;
    }

    /**
     * Update user location
     */
    public function updateLocation(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'accuracy' => 'nullable|numeric|min:0'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid location data',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $success = $this->geofencingService->updateUserLocation(
            $user,
            $request->latitude,
            $request->longitude,
            $request->accuracy
        );

        if ($success) {
            return response()->json([
                'success' => true,
                'message' => 'Location updated successfully'
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Failed to update location'
        ], 500);
    }

    /**
     * Check if user can accept challenge
     */
    public function checkChallengeEligibility(Request $request, $challengeId): JsonResponse
    {
        $challenge = Challenge::findOrFail($challengeId);
        $user = $request->user();

        $result = $this->geofencingService->canUserAcceptChallenge($user, $challenge);

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }

    /**
     * Get nearby venues
     */
    public function getNearbyVenues(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'radius' => 'nullable|integer|min:100|max:50000'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid location data',
                'errors' => $validator->errors()
            ], 422);
        }

        $nearbyVenues = $this->geofencingService->getNearbyVenues(
            $request->latitude,
            $request->longitude,
            $request->radius ?? 5000
        );

        return response()->json([
            'success' => true,
            'data' => $nearbyVenues
        ]);
    }

    /**
     * Verify venue location
     */
    public function verifyVenueLocation(Request $request, $venueId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid location data',
                'errors' => $validator->errors()
            ], 422);
        }

        $venue = Venue::findOrFail($venueId);
        $result = $this->geofencingService->verifyVenueLocation(
            $venue,
            $request->latitude,
            $request->longitude
        );

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }

    /**
     * Get location-based recommendations
     */
    public function getRecommendations(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->latitude || !$user->longitude) {
            return response()->json([
                'success' => false,
                'message' => 'User location not available'
            ], 400);
        }

        $recommendations = $this->geofencingService->getLocationBasedRecommendations($user);

        return response()->json([
            'success' => true,
            'data' => $recommendations
        ]);
    }

    /**
     * Get geofencing statistics (Admin only)
     */
    public function getStats(): JsonResponse
    {
        $stats = $this->geofencingService->getGeofencingStats();

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Check distance between two points
     */
    public function calculateDistance(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'lat1' => 'required|numeric|between:-90,90',
            'lon1' => 'required|numeric|between:-180,180',
            'lat2' => 'required|numeric|between:-90,90',
            'lon2' => 'required|numeric|between:-180,180'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid coordinates',
                'errors' => $validator->errors()
            ], 422);
        }

        $distance = $this->geofencingService->calculateDistance(
            $request->lat1,
            $request->lon1,
            $request->lat2,
            $request->lon2
        );

        return response()->json([
            'success' => true,
            'data' => [
                'distance_km' => $distance,
                'distance_meters' => $distance * 1000
            ]
        ]);
    }

    /**
     * Validate coordinates
     */
    public function validateCoordinates(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid coordinates',
                'errors' => $validator->errors()
            ], 422);
        }

        $isValid = $this->geofencingService->validateCoordinates(
            $request->latitude,
            $request->longitude
        );

        return response()->json([
            'success' => true,
            'data' => [
                'is_valid' => $isValid
            ]
        ]);
    }
}
