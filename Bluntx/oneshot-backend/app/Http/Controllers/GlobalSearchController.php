<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Venue;
use App\Models\Tournament;
use App\Models\Challenge;
use App\Models\Crew;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class GlobalSearchController extends Controller
{
    /**
     * Global search across all entities
     */
    public function search(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'q' => 'required|string|min:2|max:100',
            'type' => 'sometimes|array',
            'type.*' => 'in:user,venue,tournament,challenge,crew',
            'location' => 'sometimes|array',
            'location.lat' => 'required_with:location|numeric',
            'location.lng' => 'required_with:location|numeric',
            'location.radius' => 'required_with:location|numeric|min:1|max:50000',
            'date_range' => 'sometimes|array',
            'date_range.start' => 'required_with:date_range|date',
            'date_range.end' => 'required_with:date_range|date|after:date_range.start',
            'price_range' => 'sometimes|array',
            'price_range.min' => 'required_with:price_range|numeric|min:0',
            'price_range.max' => 'required_with:price_range|numeric|min:price_range.min',
            'status' => 'sometimes|array',
            'status.*' => 'string',
            'limit' => 'sometimes|integer|min:1|max:50'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $query = $request->get('q');
        $filters = $request->only(['type', 'location', 'date_range', 'price_range', 'status']);
        $limit = $request->get('limit', 20);

        try {
            $results = [];

            // Search users
            if (!$filters['type'] || in_array('user', $filters['type'])) {
                $users = $this->searchUsers($query, $filters, $limit);
                $results = array_merge($results, $users);
            }

            // Search venues
            if (!$filters['type'] || in_array('venue', $filters['type'])) {
                $venues = $this->searchVenues($query, $filters, $limit);
                $results = array_merge($results, $venues);
            }

            // Search tournaments
            if (!$filters['type'] || in_array('tournament', $filters['type'])) {
                $tournaments = $this->searchTournaments($query, $filters, $limit);
                $results = array_merge($results, $tournaments);
            }

            // Search challenges
            if (!$filters['type'] || in_array('challenge', $filters['type'])) {
                $challenges = $this->searchChallenges($query, $filters, $limit);
                $results = array_merge($results, $challenges);
            }

            // Search crews
            if (!$filters['type'] || in_array('crew', $filters['type'])) {
                $crews = $this->searchCrews($query, $filters, $limit);
                $results = array_merge($results, $crews);
            }

            // Sort by relevance score
            usort($results, function ($a, $b) {
                return $b['relevance_score'] <=> $a['relevance_score'];
            });

            // Limit results
            $results = array_slice($results, 0, $limit);

            return response()->json([
                'success' => true,
                'data' => [
                    'results' => $results,
                    'total' => count($results),
                    'query' => $query,
                    'filters' => $filters
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Search failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get search suggestions
     */
    public function suggestions(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'q' => 'required|string|min:1|max:100',
            'limit' => 'sometimes|integer|min:1|max:20'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $query = $request->get('q');
        $limit = $request->get('limit', 10);

        try {
            $suggestions = [];

            // Get user suggestions
            $userSuggestions = User::where('nickname', 'like', "%{$query}%")
                ->orWhere('name', 'like', "%{$query}%")
                ->limit(3)
                ->get()
                ->map(function ($user) {
                    return [
                        'text' => $user->nickname ?: $user->name,
                        'type' => 'user',
                        'count' => null
                    ];
                });

            // Get venue suggestions
            $venueSuggestions = Venue::where('name', 'like', "%{$query}%")
                ->limit(3)
                ->get()
                ->map(function ($venue) {
                    return [
                        'text' => $venue->name,
                        'type' => 'venue',
                        'count' => null
                    ];
                });

            // Get tournament suggestions
            $tournamentSuggestions = Tournament::where('name', 'like', "%{$query}%")
                ->limit(3)
                ->get()
                ->map(function ($tournament) {
                    return [
                        'text' => $tournament->name,
                        'type' => 'tournament',
                        'count' => null
                    ];
                });

            // Get crew suggestions
            $crewSuggestions = Crew::where('name', 'like', "%{$query}%")
                ->limit(3)
                ->get()
                ->map(function ($crew) {
                    return [
                        'text' => $crew->name,
                        'type' => 'crew',
                        'count' => null
                    ];
                });

            $suggestions = collect()
                ->merge($userSuggestions)
                ->merge($venueSuggestions)
                ->merge($tournamentSuggestions)
                ->merge($crewSuggestions)
                ->take($limit)
                ->values()
                ->toArray();

            return response()->json([
                'success' => true,
                'data' => [
                    'suggestions' => $suggestions,
                    'query' => $query
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get suggestions',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Search users
     */
    private function searchUsers(string $query, array $filters, int $limit): array
    {
        $users = User::select([
                'id', 'nickname', 'name', 'avatar', 'bio', 'level', 'rank', 
                'total_wins', 'total_losses', 'location', 'created_at'
            ])
            ->where(function ($q) use ($query) {
                $q->where('nickname', 'like', "%{$query}%")
                  ->orWhere('name', 'like', "%{$query}%")
                  ->orWhere('bio', 'like', "%{$query}%");
            })
            ->with(['crew:id,name,color'])
            ->limit($limit)
            ->get();

        return $users->map(function ($user) use ($query) {
            return [
                'id' => $user->id,
                'type' => 'user',
                'title' => $user->nickname ?: $user->name,
                'subtitle' => $user->rank ? "Rank #{$user->rank}" : 'Player',
                'description' => $user->bio ?: "Level {$user->level} • {$user->total_wins} wins",
                'image' => $user->avatar,
                'metadata' => [
                    'rank' => $user->rank,
                    'level' => $user->level,
                    'wins' => $user->total_wins,
                    'losses' => $user->total_losses,
                    'crew' => $user->crew,
                    'location' => $user->location,
                    'created_at' => $user->created_at
                ],
                'relevance_score' => $this->calculateRelevanceScore($query, $user->nickname ?: $user->name, $user->bio),
                'category' => 'Players'
            ];
        })->toArray();
    }

    /**
     * Search venues
     */
    private function searchVenues(string $query, array $filters, int $limit): array
    {
        $venues = Venue::select([
                'id', 'name', 'address', 'description', 'images', 'total_tables',
                'rating', 'price_range', 'amenities', 'latitude', 'longitude'
            ])
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('address', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
            })
            ->limit($limit)
            ->get();

        return $venues->map(function ($venue) use ($query) {
            return [
                'id' => $venue->id,
                'type' => 'venue',
                'title' => $venue->name,
                'subtitle' => $venue->address,
                'description' => "{$venue->total_tables} tables • " . ($venue->rating ?: 'N/A') . '★',
                'image' => $venue->images ? json_decode($venue->images)[0] ?? null : null,
                'metadata' => [
                    'tables' => $venue->total_tables,
                    'rating' => $venue->rating,
                    'price_range' => $venue->price_range,
                    'amenities' => $venue->amenities,
                    'latitude' => $venue->latitude,
                    'longitude' => $venue->longitude
                ],
                'relevance_score' => $this->calculateRelevanceScore($query, $venue->name, $venue->description),
                'category' => 'Venues'
            ];
        })->toArray();
    }

    /**
     * Search tournaments
     */
    private function searchTournaments(string $query, array $filters, int $limit): array
    {
        $tournaments = Tournament::select([
                'id', 'name', 'description', 'banner_image', 'status',
                'participants_count', 'max_participants', 'prize_pool',
                'entry_fee', 'start_date', 'venue_id'
            ])
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
            })
            ->with(['venue:id,name'])
            ->limit($limit)
            ->get();

        return $tournaments->map(function ($tournament) use ($query) {
            return [
                'id' => $tournament->id,
                'type' => 'tournament',
                'title' => $tournament->name,
                'subtitle' => $tournament->venue?->name ?: 'Location TBD',
                'description' => "{$tournament->participants_count}/{$tournament->max_participants} players • " . 
                    ($tournament->prize_pool ? "₦" . number_format($tournament->prize_pool) . " prize" : 'Free entry'),
                'image' => $tournament->banner_image,
                'metadata' => [
                    'status' => $tournament->status,
                    'participants' => $tournament->participants_count,
                    'max_participants' => $tournament->max_participants,
                    'prize_pool' => $tournament->prize_pool,
                    'entry_fee' => $tournament->entry_fee,
                    'start_date' => $tournament->start_date,
                    'venue' => $tournament->venue
                ],
                'relevance_score' => $this->calculateRelevanceScore($query, $tournament->name, $tournament->description),
                'category' => 'Tournaments'
            ];
        })->toArray();
    }

    /**
     * Search challenges
     */
    private function searchChallenges(string $query, array $filters, int $limit): array
    {
        $challenges = Challenge::select([
                'id', 'stake_amount', 'type', 'status', 'description',
                'challenger_id', 'opponent_id', 'venue_id', 'created_at'
            ])
            ->where(function ($q) use ($query) {
                $q->where('description', 'like', "%{$query}%");
            })
            ->with([
                'challenger:id,nickname,avatar',
                'opponent:id,nickname,avatar',
                'venue:id,name'
            ])
            ->limit($limit)
            ->get();

        return $challenges->map(function ($challenge) use ($query) {
            return [
                'id' => $challenge->id,
                'type' => 'challenge',
                'title' => "{$challenge->challenger->nickname} vs {$challenge->opponent->nickname}",
                'subtitle' => "₦" . number_format($challenge->stake_amount) . " stake",
                'description' => "{$challenge->type} challenge • {$challenge->status} • " . 
                    ($challenge->venue?->name ?: 'Location TBD'),
                'image' => $challenge->challenger->avatar,
                'metadata' => [
                    'stake_amount' => $challenge->stake_amount,
                    'type' => $challenge->type,
                    'status' => $challenge->status,
                    'challenger' => $challenge->challenger,
                    'opponent' => $challenge->opponent,
                    'venue' => $challenge->venue,
                    'created_at' => $challenge->created_at
                ],
                'relevance_score' => $this->calculateRelevanceScore(
                    $query,
                    "{$challenge->challenger->nickname} {$challenge->opponent->nickname}",
                    $challenge->description
                ),
                'category' => 'Challenges'
            ];
        })->toArray();
    }

    /**
     * Search crews
     */
    private function searchCrews(string $query, array $filters, int $limit): array
    {
        $crews = Crew::select([
                'id', 'name', 'description', 'avatar', 'level',
                'members_count', 'total_wins', 'is_public'
            ])
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
            })
            ->limit($limit)
            ->get();

        return $crews->map(function ($crew) use ($query) {
            return [
                'id' => $crew->id,
                'type' => 'crew',
                'title' => $crew->name,
                'subtitle' => "{$crew->members_count} members",
                'description' => $crew->description ?: "Crew level {$crew->level} • {$crew->total_wins} wins",
                'image' => $crew->avatar,
                'metadata' => [
                    'members_count' => $crew->members_count,
                    'level' => $crew->level,
                    'wins' => $crew->total_wins,
                    'description' => $crew->description,
                    'is_public' => $crew->is_public
                ],
                'relevance_score' => $this->calculateRelevanceScore($query, $crew->name, $crew->description),
                'category' => 'Crews'
            ];
        })->toArray();
    }

    /**
     * Calculate relevance score for search results
     */
    private function calculateRelevanceScore(string $query, string $title, ?string $description = null): int
    {
        $queryLower = strtolower($query);
        $titleLower = strtolower($title);
        $descLower = strtolower($description ?? '');

        $score = 0;

        // Exact title match gets highest score
        if ($titleLower === $queryLower) {
            $score += 100;
        } elseif (str_contains($titleLower, $queryLower)) {
            $score += 80;
        }

        // Description match gets medium score
        if ($descLower && str_contains($descLower, $queryLower)) {
            $score += 40;
        }

        // Word boundary matches get bonus
        $titleWords = preg_split('/\s+/', $titleLower);
        $queryWords = preg_split('/\s+/', $queryLower);

        foreach ($queryWords as $queryWord) {
            foreach ($titleWords as $titleWord) {
                if (str_starts_with($titleWord, $queryWord)) {
                    $score += 20;
                } elseif (str_contains($titleWord, $queryWord)) {
                    $score += 10;
                }
            }
        }

        return min($score, 100);
    }
}
