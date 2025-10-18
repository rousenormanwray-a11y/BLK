<?php

namespace App\Http\Controllers;

use App\Models\UserLocation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class LocationController extends Controller
{
    public function updateLocation(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'is_public' => 'boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        $location = UserLocation::updateOrCreate(
            ['user_id' => $user->id],
            [
                'latitude' => $request->latitude,
                'longitude' => $request->longitude,
                'address' => $request->address,
                'city' => $request->city,
                'state' => $request->state,
                'country' => $request->country,
                'is_public' => $request->boolean('is_public', false),
                'last_updated_at' => now(),
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Location updated successfully',
            'data' => $location
        ]);
    }

    public function getNearbyPlayers(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'lat' => 'nullable|numeric|between:-90,90',
            'lng' => 'nullable|numeric|between:-180,180',
            'radius' => 'nullable|integer|min:1|max:50', // km
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Support both lat/lng and latitude/longitude parameters
        $latitude = $request->get('lat') ?? $request->get('latitude');
        $longitude = $request->get('lng') ?? $request->get('longitude');
        
        if (!$latitude || !$longitude) {
            return response()->json([
                'success' => false,
                'message' => 'Latitude and longitude are required',
                'errors' => ['location' => ['Latitude and longitude are required']]
            ], 422);
        }

        $user = $request->user();
        $radius = $request->get('radius', 5); // Default 5km radius

        $nearbyPlayers = UserLocation::public()
            ->recent(24) // Only show players who updated location in last 24 hours
            ->nearby($latitude, $longitude, $radius)
            ->with('user')
            ->where('user_id', '!=', $user->id)
            ->limit(20)
            ->get()
            ->map(function ($location) {
                return [
                    'id' => $location->user->id,
                    'nickname' => $location->user->nickname,
                    'avatar' => $location->user->avatar,
                    'rank' => $location->user->rank ?? 0,
                    'level' => $location->user->level ?? 1,
                    'distance' => round($location->distance, 2),
                    'last_seen' => $location->last_updated_at,
                    'location' => [
                        'latitude' => $location->latitude,
                        'longitude' => $location->longitude,
                        'address' => $location->address,
                        'city' => $location->city,
                    ]
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'players' => $nearbyPlayers,
                'radius_km' => $radius,
                'center' => [
                    'latitude' => $latitude,
                    'longitude' => $longitude,
                ]
            ]
        ]);
    }

    public function getMyLocation(Request $request): JsonResponse
    {
        $user = $request->user();
        $location = UserLocation::where('user_id', $user->id)->first();

        if (!$location) {
            return response()->json([
                'success' => false,
                'message' => 'Location not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $location
        ]);
    }

    public function toggleLocationPrivacy(Request $request): JsonResponse
    {
        $user = $request->user();
        $location = UserLocation::where('user_id', $user->id)->first();

        if (!$location) {
            return response()->json([
                'success' => false,
                'message' => 'Location not found'
            ], 404);
        }

        $location->is_public = !$location->is_public;
        $location->save();

        return response()->json([
            'success' => true,
            'message' => 'Location privacy updated',
            'data' => [
                'is_public' => $location->is_public
            ]
        ]);
    }

    public function getNearbyVenues(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'lat' => 'required|numeric|between:-90,90',
            'lng' => 'required|numeric|between:-180,180',
            'radius' => 'nullable|integer|min:1|max:50', // km
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $latitude = $request->lat;
        $longitude = $request->lng;
        $radius = $request->get('radius', 5); // Default 5km radius

        // Mock venue data - in a real app, this would come from a venues table
        $mockVenues = [
            [
                'id' => 1,
                'name' => 'Pool Palace',
                'address' => '123 Main Street, Lagos',
                'distance' => 0.8,
                'rating' => 4.5,
                'total_players' => 25,
                'active_players' => 12,
                'available_tables' => 3,
                'total_tables' => 8,
                'amenities' => ['WiFi', 'Parking', 'Food', 'Drinks'],
                'opening_hours' => '24/7',
                'phone' => '+234-123-456-7890',
                'location' => [
                    'lat' => $latitude + 0.01,
                    'lng' => $longitude + 0.01,
                ],
                'current_players' => [
                    [
                        'id' => 1,
                        'nickname' => 'PoolMaster',
                        'tier' => 'Expert',
                        'status' => 'in_game'
                    ],
                    [
                        'id' => 2,
                        'nickname' => 'CueKing',
                        'tier' => 'Professional',
                        'status' => 'available'
                    ]
                ],
                'popular_game_types' => ['8-Ball', '9-Ball', 'Snooker'],
                'average_stake' => 5000,
            ],
            [
                'id' => 2,
                'name' => 'Billiards Bar',
                'address' => '456 Victoria Island, Lagos',
                'distance' => 1.2,
                'rating' => 4.2,
                'total_players' => 18,
                'active_players' => 8,
                'available_tables' => 5,
                'total_tables' => 6,
                'amenities' => ['WiFi', 'Parking', 'Bar'],
                'opening_hours' => '6PM - 2AM',
                'phone' => '+234-987-654-3210',
                'location' => [
                    'lat' => $latitude - 0.02,
                    'lng' => $longitude + 0.015,
                ],
                'current_players' => [
                    [
                        'id' => 3,
                        'nickname' => 'Shark',
                        'tier' => 'Master',
                        'status' => 'in_game'
                    ]
                ],
                'popular_game_types' => ['8-Ball', '9-Ball'],
                'average_stake' => 3000,
            ],
            [
                'id' => 3,
                'name' => 'Cue Sports Center',
                'address' => '789 Ikeja, Lagos',
                'distance' => 2.1,
                'rating' => 4.8,
                'total_players' => 35,
                'active_players' => 20,
                'available_tables' => 2,
                'total_tables' => 12,
                'amenities' => ['WiFi', 'Parking', 'Food', 'Drinks', 'Tournament Room'],
                'opening_hours' => '10AM - 11PM',
                'phone' => '+234-555-123-4567',
                'location' => [
                    'lat' => $latitude + 0.025,
                    'lng' => $longitude - 0.01,
                ],
                'current_players' => [
                    [
                        'id' => 4,
                        'nickname' => 'ProPlayer',
                        'tier' => 'Legend',
                        'status' => 'in_game'
                    ],
                    [
                        'id' => 5,
                        'nickname' => 'Rookie',
                        'tier' => 'Amateur',
                        'status' => 'available'
                    ]
                ],
                'popular_game_types' => ['8-Ball', '9-Ball', 'Snooker', 'Carom'],
                'average_stake' => 8000,
            ]
        ];

        // Filter venues within radius
        $nearbyVenues = collect($mockVenues)->filter(function ($venue) use ($radius) {
            return $venue['distance'] <= $radius;
        })->values();

        return response()->json([
            'success' => true,
            'data' => [
                'venues' => $nearbyVenues,
                'radius_km' => $radius,
                'center' => [
                    'latitude' => $latitude,
                    'longitude' => $longitude,
                ]
            ]
        ]);
    }
}
