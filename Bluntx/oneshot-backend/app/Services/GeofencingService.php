<?php

namespace App\Services;

use App\Models\Venue;
use App\Models\Challenge;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class GeofencingService
{
    /**
     * Earth's radius in kilometers
     */
    const EARTH_RADIUS_KM = 6371;

    /**
     * Default geofencing radius in meters
     */
    const DEFAULT_RADIUS_METERS = 500;

    /**
     * Check if user is within venue geofence
     */
    public function isUserWithinVenueGeofence(User $user, Venue $venue, int $radiusMeters = self::DEFAULT_RADIUS_METERS): bool
    {
        if (!$user->latitude || !$user->longitude || !$venue->latitude || !$venue->longitude) {
            Log::warning('Geofencing: Missing coordinates', [
                'user_id' => $user->id,
                'venue_id' => $venue->id,
                'user_coords' => [$user->latitude, $user->longitude],
                'venue_coords' => [$venue->latitude, $venue->longitude]
            ]);
            return false;
        }

        $distance = $this->calculateDistance(
            $user->latitude,
            $user->longitude,
            $venue->latitude,
            $venue->longitude
        );

        $isWithin = $distance <= ($radiusMeters / 1000); // Convert meters to kilometers

        Log::info('Geofencing check', [
            'user_id' => $user->id,
            'venue_id' => $venue->id,
            'distance_km' => $distance,
            'radius_km' => $radiusMeters / 1000,
            'is_within' => $isWithin
        ]);

        return $isWithin;
    }

    /**
     * Check if user can accept challenge based on location
     */
    public function canUserAcceptChallenge(User $user, Challenge $challenge): array
    {
        $venue = $challenge->venue;
        
        if (!$venue) {
            return [
                'can_accept' => false,
                'reason' => 'Challenge venue not found',
                'distance' => null
            ];
        }

        $isWithinGeofence = $this->isUserWithinVenueGeofence($user, $venue);
        $distance = $this->calculateDistance(
            $user->latitude,
            $user->longitude,
            $venue->latitude,
            $venue->longitude
        );

        if (!$isWithinGeofence) {
            return [
                'can_accept' => false,
                'reason' => 'You must be within 500m of the venue to accept this challenge',
                'distance' => $distance,
                'required_distance' => self::DEFAULT_RADIUS_METERS / 1000
            ];
        }

        return [
            'can_accept' => true,
            'reason' => 'Location verified',
            'distance' => $distance
        ];
    }

    /**
     * Get nearby venues within radius
     */
    public function getNearbyVenues(float $latitude, float $longitude, int $radiusMeters = 5000): array
    {
        $venues = Venue::where('is_verified', true)
            ->where('status', 'active')
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->get();

        $nearbyVenues = [];

        foreach ($venues as $venue) {
            $distance = $this->calculateDistance(
                $latitude,
                $longitude,
                $venue->latitude,
                $venue->longitude
            );

            if ($distance <= ($radiusMeters / 1000)) {
                $nearbyVenues[] = [
                    'venue' => $venue,
                    'distance' => $distance,
                    'distance_meters' => $distance * 1000
                ];
            }
        }

        // Sort by distance
        usort($nearbyVenues, function ($a, $b) {
            return $a['distance'] <=> $b['distance'];
        });

        return $nearbyVenues;
    }

    /**
     * Verify venue location accuracy
     */
    public function verifyVenueLocation(Venue $venue, float $userLatitude, float $userLongitude): array
    {
        if (!$venue->latitude || !$venue->longitude) {
            return [
                'is_accurate' => false,
                'reason' => 'Venue coordinates not set',
                'distance' => null
            ];
        }

        $distance = $this->calculateDistance(
            $userLatitude,
            $userLongitude,
            $venue->latitude,
            $venue->longitude
        );

        // Allow 100m tolerance for venue location verification
        $toleranceKm = 0.1;

        $isAccurate = $distance <= $toleranceKm;

        return [
            'is_accurate' => $isAccurate,
            'reason' => $isAccurate ? 'Location verified' : 'Location mismatch detected',
            'distance' => $distance,
            'tolerance' => $toleranceKm
        ];
    }

    /**
     * Calculate distance between two coordinates using Haversine formula
     */
    public function calculateDistance(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $lat1Rad = deg2rad($lat1);
        $lon1Rad = deg2rad($lon1);
        $lat2Rad = deg2rad($lat2);
        $lon2Rad = deg2rad($lon2);

        $deltaLat = $lat2Rad - $lat1Rad;
        $deltaLon = $lon2Rad - $lon1Rad;

        $a = sin($deltaLat / 2) * sin($deltaLat / 2) +
             cos($lat1Rad) * cos($lat2Rad) *
             sin($deltaLon / 2) * sin($deltaLon / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return self::EARTH_RADIUS_KM * $c;
    }

    /**
     * Get geofencing statistics for admin
     */
    public function getGeofencingStats(): array
    {
        $totalVenues = Venue::where('is_verified', true)->count();
        $venuesWithCoords = Venue::where('is_verified', true)
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->count();

        $recentChallenges = Challenge::where('created_at', '>=', now()->subDays(7))->count();
        $locationVerifiedChallenges = Challenge::where('created_at', '>=', now()->subDays(7))
            ->where('location_verified', true)
            ->count();

        return [
            'total_venues' => $totalVenues,
            'venues_with_coordinates' => $venuesWithCoords,
            'coverage_percentage' => $totalVenues > 0 ? round(($venuesWithCoords / $totalVenues) * 100, 2) : 0,
            'recent_challenges' => $recentChallenges,
            'location_verified_challenges' => $locationVerifiedChallenges,
            'verification_rate' => $recentChallenges > 0 ? round(($locationVerifiedChallenges / $recentChallenges) * 100, 2) : 0
        ];
    }

    /**
     * Update user location
     */
    public function updateUserLocation(User $user, float $latitude, float $longitude, ?float $accuracy = null): bool
    {
        try {
            $user->update([
                'latitude' => $latitude,
                'longitude' => $longitude,
                'location_accuracy' => $accuracy,
                'last_location_update' => now()
            ]);

            Log::info('User location updated', [
                'user_id' => $user->id,
                'latitude' => $latitude,
                'longitude' => $longitude,
                'accuracy' => $accuracy
            ]);

            return true;
        } catch (\Exception $e) {
            Log::error('Failed to update user location', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }

    /**
     * Validate coordinates
     */
    public function validateCoordinates(float $latitude, float $longitude): bool
    {
        return $latitude >= -90 && $latitude <= 90 && 
               $longitude >= -180 && $longitude <= 180;
    }

    /**
     * Get location-based recommendations
     */
    public function getLocationBasedRecommendations(User $user, int $limit = 10): array
    {
        if (!$user->latitude || !$user->longitude) {
            return [];
        }

        $nearbyVenues = $this->getNearbyVenues($user->latitude, $user->longitude, 10000); // 10km radius

        $recommendations = [];

        foreach (array_slice($nearbyVenues, 0, $limit) as $venueData) {
            $venue = $venueData['venue'];
            
            $recommendations[] = [
                'type' => 'venue',
                'id' => $venue->id,
                'name' => $venue->name,
                'distance' => $venueData['distance_meters'],
                'rating' => $venue->rating ?? 0,
                'hourly_rate' => $venue->hourly_rate,
                'amenities' => $venue->amenities ?? [],
                'reason' => 'Nearby venue'
            ];
        }

        return $recommendations;
    }
}
