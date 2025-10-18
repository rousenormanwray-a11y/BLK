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

class RecommendationController extends Controller
{
    /**
     * Get personalized recommendations for a user
     */
    public function getRecommendations(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|string',
            'type' => 'sometimes|string|in:player,venue,tournament,challenge,crew',
            'location' => 'sometimes|array',
            'location.lat' => 'required_with:location|numeric',
            'location.lng' => 'required_with:location|numeric',
            'location.radius' => 'required_with:location|numeric|min:1|max:50000',
            'skill_level' => 'sometimes|string|in:beginner,intermediate,advanced,expert',
            'interests' => 'sometimes|array',
            'budget' => 'sometimes|array',
            'budget.min' => 'required_with:budget|numeric|min:0',
            'budget.max' => 'required_with:budget|numeric|min:budget.min',
            'time_preference' => 'sometimes|string|in:morning,afternoon,evening,night',
            'availability' => 'sometimes|array',
            'limit' => 'sometimes|integer|min:1|max:50'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $userId = $request->get('user_id');
        $type = $request->get('type');
        $filters = $request->only(['location', 'skill_level', 'interests', 'budget', 'time_preference', 'availability']);
        $limit = $request->get('limit', 10);

        try {
            $user = User::find($userId);
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            $recommendations = [];

            // Get recommendations based on type
            switch ($type) {
                case 'player':
                    $recommendations = $this->getPlayerRecommendations($user, $filters, $limit);
                    break;
                case 'venue':
                    $recommendations = $this->getVenueRecommendations($user, $filters, $limit);
                    break;
                case 'tournament':
                    $recommendations = $this->getTournamentRecommendations($user, $filters, $limit);
                    break;
                case 'challenge':
                    $recommendations = $this->getChallengeRecommendations($user, $filters, $limit);
                    break;
                case 'crew':
                    $recommendations = $this->getCrewRecommendations($user, $filters, $limit);
                    break;
                default:
                    // Get all types of recommendations
                    $recommendations = array_merge(
                        $this->getPlayerRecommendations($user, $filters, 2),
                        $this->getVenueRecommendations($user, $filters, 2),
                        $this->getTournamentRecommendations($user, $filters, 2),
                        $this->getChallengeRecommendations($user, $filters, 2),
                        $this->getCrewRecommendations($user, $filters, 2)
                    );
                    break;
            }

            // Sort by score and limit
            usort($recommendations, function ($a, $b) {
                return $b['score'] <=> $a['score'];
            });

            $recommendations = array_slice($recommendations, 0, $limit);

            return response()->json([
                'success' => true,
                'data' => [
                    'recommendations' => $recommendations,
                    'total' => count($recommendations),
                    'type' => $type,
                    'filters' => $filters
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get recommendations',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update user preferences
     */
    public function updatePreferences(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|string',
            'preferences' => 'required|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $userId = $request->get('user_id');
        $preferences = $request->get('preferences');

        try {
            $user = User::find($userId);
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Update user preferences
            $user->preferences = array_merge($user->preferences ?? [], $preferences);
            $user->save();

            return response()->json([
                'success' => true,
                'message' => 'Preferences updated successfully',
                'data' => [
                    'preferences' => $user->preferences
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update preferences',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get player recommendations
     */
    private function getPlayerRecommendations(User $user, array $filters, int $limit): array
    {
        $query = User::where('id', '!=', $user->id)
            ->where('is_active', true)
            ->with(['crew:id,name,color']);

        // Filter by skill level
        if (isset($filters['skill_level'])) {
            $skillLevel = $filters['skill_level'];
            switch ($skillLevel) {
                case 'beginner':
                    $query->whereBetween('level', [1, 10]);
                    break;
                case 'intermediate':
                    $query->whereBetween('level', [11, 25]);
                    break;
                case 'advanced':
                    $query->whereBetween('level', [26, 50]);
                    break;
                case 'expert':
                    $query->where('level', '>', 50);
                    break;
            }
        }

        // Filter by location if provided
        if (isset($filters['location'])) {
            $lat = $filters['location']['lat'];
            $lng = $filters['location']['lng'];
            $radius = $filters['location']['radius'];

            $query->whereRaw("
                (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
                cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
                sin(radians(latitude)))) <= ?
            ", [$lat, $lng, $lat, $radius]);
        }

        $players = $query->limit($limit * 2)->get();

        return $players->map(function ($player) use ($user) {
            $score = $this->calculatePlayerRecommendationScore($user, $player);
            
            return [
                'id' => $player->id,
                'type' => 'player',
                'title' => $player->nickname ?: $player->name,
                'subtitle' => $player->rank ? "Rank #{$player->rank}" : 'Player',
                'description' => "Level {$player->level} • {$player->total_wins} wins",
                'image' => $player->avatar,
                'score' => $score,
                'reason' => $this->getPlayerRecommendationReason($user, $player, $score),
                'metadata' => [
                    'rank' => $player->rank,
                    'level' => $player->level,
                    'wins' => $player->total_wins,
                    'losses' => $player->total_losses,
                    'crew' => $player->crew,
                    'location' => $player->location
                ]
            ];
        })->filter(function ($recommendation) {
            return $recommendation['score'] > 0.3; // Only return good recommendations
        })->take($limit)->values()->toArray();
    }

    /**
     * Get venue recommendations
     */
    private function getVenueRecommendations(User $user, array $filters, int $limit): array
    {
        $query = Venue::where('is_active', true);

        // Filter by location if provided
        if (isset($filters['location'])) {
            $lat = $filters['location']['lat'];
            $lng = $filters['location']['lng'];
            $radius = $filters['location']['radius'];

            $query->whereRaw("
                (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
                cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
                sin(radians(latitude)))) <= ?
            ", [$lat, $lng, $lat, $radius]);
        }

        // Filter by budget if provided
        if (isset($filters['budget'])) {
            $minPrice = $filters['budget']['min'];
            $maxPrice = $filters['budget']['max'];
            $query->whereBetween('price_per_hour', [$minPrice, $maxPrice]);
        }

        $venues = $query->limit($limit * 2)->get();

        return $venues->map(function ($venue) use ($user) {
            $score = $this->calculateVenueRecommendationScore($user, $venue);
            
            return [
                'id' => $venue->id,
                'type' => 'venue',
                'title' => $venue->name,
                'subtitle' => $venue->address,
                'description' => "{$venue->total_tables} tables • " . ($venue->rating ?: 'N/A') . '★',
                'image' => $venue->images ? json_decode($venue->images)[0] ?? null : null,
                'score' => $score,
                'reason' => $this->getVenueRecommendationReason($venue, $score),
                'metadata' => [
                    'tables' => $venue->total_tables,
                    'rating' => $venue->rating,
                    'price_per_hour' => $venue->price_per_hour,
                    'amenities' => $venue->amenities,
                    'latitude' => $venue->latitude,
                    'longitude' => $venue->longitude
                ]
            ];
        })->filter(function ($recommendation) {
            return $recommendation['score'] > 0.3;
        })->take($limit)->values()->toArray();
    }

    /**
     * Get tournament recommendations
     */
    private function getTournamentRecommendations(User $user, array $filters, int $limit): array
    {
        $query = Tournament::where('status', 'active')
            ->where('start_date', '>', now())
            ->with(['venue:id,name']);

        // Filter by time preference
        if (isset($filters['time_preference'])) {
            $timePreference = $filters['time_preference'];
            switch ($timePreference) {
                case 'morning':
                    $query->whereTime('start_date', '>=', '06:00:00')
                          ->whereTime('start_date', '<', '12:00:00');
                    break;
                case 'afternoon':
                    $query->whereTime('start_date', '>=', '12:00:00')
                          ->whereTime('start_date', '<', '18:00:00');
                    break;
                case 'evening':
                    $query->whereTime('start_date', '>=', '18:00:00')
                          ->whereTime('start_date', '<', '22:00:00');
                    break;
                case 'night':
                    $query->whereTime('start_date', '>=', '22:00:00');
                    break;
            }
        }

        $tournaments = $query->limit($limit * 2)->get();

        return $tournaments->map(function ($tournament) use ($user) {
            $score = $this->calculateTournamentRecommendationScore($user, $tournament);
            
            return [
                'id' => $tournament->id,
                'type' => 'tournament',
                'title' => $tournament->name,
                'subtitle' => $tournament->venue ? $tournament->venue->name : 'Location TBD',
                'description' => "{$tournament->participants_count}/{$tournament->max_participants} players • " . 
                    ($tournament->prize_pool ? "₦" . number_format($tournament->prize_pool) . " prize" : 'Free entry'),
                'image' => $tournament->banner_image,
                'score' => $score,
                'reason' => $this->getTournamentRecommendationReason($tournament, $score),
                'metadata' => [
                    'status' => $tournament->status,
                    'participants' => $tournament->participants_count,
                    'max_participants' => $tournament->max_participants,
                    'prize_pool' => $tournament->prize_pool,
                    'entry_fee' => $tournament->entry_fee,
                    'start_date' => $tournament->start_date,
                    'venue' => $tournament->venue
                ]
            ];
        })->filter(function ($recommendation) {
            return $recommendation['score'] > 0.3;
        })->take($limit)->values()->toArray();
    }

    /**
     * Get challenge recommendations
     */
    private function getChallengeRecommendations(User $user, array $filters, int $limit): array
    {
        $query = Challenge::where('status', 'pending')
            ->where('opponent_id', '!=', $user->id)
            ->where('challenger_id', '!=', $user->id)
            ->with([
                'challenger:id,nickname,avatar,level,rank',
                'opponent:id,nickname,avatar,level,rank',
                'venue:id,name'
            ]);

        // Filter by budget if provided
        if (isset($filters['budget'])) {
            $minStake = $filters['budget']['min'];
            $maxStake = $filters['budget']['max'];
            $query->whereBetween('stake_amount', [$minStake, $maxStake]);
        }

        $challenges = $query->limit($limit * 2)->get();

        return $challenges->map(function ($challenge) use ($user) {
            $score = $this->calculateChallengeRecommendationScore($user, $challenge);
            
            return [
                'id' => $challenge->id,
                'type' => 'challenge',
                'title' => "{$challenge->challenger->nickname} vs {$challenge->opponent->nickname}",
                'subtitle' => "₦" . number_format($challenge->stake_amount) . " stake",
                'description' => "{$challenge->type} challenge • " . ($challenge->venue ? $challenge->venue->name : 'Location TBD'),
                'image' => $challenge->challenger->avatar,
                'score' => $score,
                'reason' => $this->getChallengeRecommendationReason($challenge, $score),
                'metadata' => [
                    'stake_amount' => $challenge->stake_amount,
                    'type' => $challenge->type,
                    'status' => $challenge->status,
                    'challenger' => $challenge->challenger,
                    'opponent' => $challenge->opponent,
                    'venue' => $challenge->venue,
                    'created_at' => $challenge->created_at
                ]
            ];
        })->filter(function ($recommendation) {
            return $recommendation['score'] > 0.3;
        })->take($limit)->values()->toArray();
    }

    /**
     * Get crew recommendations
     */
    private function getCrewRecommendations(User $user, array $filters, int $limit): array
    {
        $query = Crew::where('is_public', true)
            ->where('is_active', true);

        // Filter by interests if provided
        if (isset($filters['interests'])) {
            $interests = $filters['interests'];
            $query->where(function ($q) use ($interests) {
                foreach ($interests as $interest) {
                    $q->orWhere('description', 'like', "%{$interest}%");
                }
            });
        }

        $crews = $query->limit($limit * 2)->get();

        return $crews->map(function ($crew) use ($user) {
            $score = $this->calculateCrewRecommendationScore($user, $crew);
            
            return [
                'id' => $crew->id,
                'type' => 'crew',
                'title' => $crew->name,
                'subtitle' => "{$crew->members_count} members",
                'description' => $crew->description ?: "Crew level {$crew->level} • {$crew->total_wins} wins",
                'image' => $crew->avatar,
                'score' => $score,
                'reason' => $this->getCrewRecommendationReason($crew, $score),
                'metadata' => [
                    'members_count' => $crew->members_count,
                    'level' => $crew->level,
                    'wins' => $crew->total_wins,
                    'description' => $crew->description,
                    'is_public' => $crew->is_public
                ]
            ];
        })->filter(function ($recommendation) {
            return $recommendation['score'] > 0.3;
        })->take($limit)->values()->toArray();
    }

    /**
     * Calculate player recommendation score
     */
    private function calculatePlayerRecommendationScore(User $user, User $player): float
    {
        $score = 0.5; // Base score

        // Skill level match
        $levelDiff = abs($user->level - $player->level);
        if ($levelDiff <= 5) {
            $score += 0.3;
        } elseif ($levelDiff <= 10) {
            $score += 0.2;
        } elseif ($levelDiff <= 20) {
            $score += 0.1;
        }

        // Rank proximity
        if ($user->rank && $player->rank) {
            $rankDiff = abs($user->rank - $player->rank);
            if ($rankDiff <= 10) {
                $score += 0.2;
            } elseif ($rankDiff <= 25) {
                $score += 0.1;
            }
        }

        // Activity level
        $playerActivity = $player->total_wins + $player->total_losses;
        if ($playerActivity > 50) {
            $score += 0.1;
        }

        return min($score, 1.0);
    }

    /**
     * Calculate venue recommendation score
     */
    private function calculateVenueRecommendationScore(User $user, Venue $venue): float
    {
        $score = 0.5; // Base score

        // Rating
        if ($venue->rating >= 4.5) {
            $score += 0.3;
        } elseif ($venue->rating >= 4.0) {
            $score += 0.2;
        } elseif ($venue->rating >= 3.5) {
            $score += 0.1;
        }

        // Table availability
        if ($venue->total_tables >= 10) {
            $score += 0.1;
        }

        // Amenities
        if ($venue->amenities) {
            $amenities = json_decode($venue->amenities, true);
            if (is_array($amenities) && count($amenities) > 3) {
                $score += 0.1;
            }
        }

        return min($score, 1.0);
    }

    /**
     * Calculate tournament recommendation score
     */
    private function calculateTournamentRecommendationScore(User $user, Tournament $tournament): float
    {
        $score = 0.5; // Base score

        // Prize pool
        if ($tournament->prize_pool >= 100000) {
            $score += 0.2;
        } elseif ($tournament->prize_pool >= 50000) {
            $score += 0.15;
        } elseif ($tournament->prize_pool >= 10000) {
            $score += 0.1;
        }

        // Entry fee (lower is better for recommendations)
        if ($tournament->entry_fee <= 1000) {
            $score += 0.1;
        } elseif ($tournament->entry_fee <= 5000) {
            $score += 0.05;
        }

        // Participant count
        $fillRate = $tournament->participants_count / $tournament->max_participants;
        if ($fillRate >= 0.8) {
            $score += 0.1; // Popular tournament
        } elseif ($fillRate <= 0.3) {
            $score += 0.05; // Easy to join
        }

        return min($score, 1.0);
    }

    /**
     * Calculate challenge recommendation score
     */
    private function calculateChallengeRecommendationScore(User $user, Challenge $challenge): float
    {
        $score = 0.5; // Base score

        // Stake amount (moderate stakes are better)
        if ($challenge->stake_amount >= 5000 && $challenge->stake_amount <= 50000) {
            $score += 0.2;
        } elseif ($challenge->stake_amount >= 1000 && $challenge->stake_amount <= 100000) {
            $score += 0.1;
        }

        // Challenge type
        if ($challenge->type === 'friendly') {
            $score += 0.1;
        }

        return min($score, 1.0);
    }

    /**
     * Calculate crew recommendation score
     */
    private function calculateCrewRecommendationScore(User $user, Crew $crew): float
    {
        $score = 0.5; // Base score

        // Member count (active crews)
        if ($crew->members_count >= 10) {
            $score += 0.2;
        } elseif ($crew->members_count >= 5) {
            $score += 0.1;
        }

        // Activity level
        if ($crew->total_wins >= 100) {
            $score += 0.2;
        } elseif ($crew->total_wins >= 50) {
            $score += 0.1;
        }

        // Level
        if ($crew->level >= 20) {
            $score += 0.1;
        }

        return min($score, 1.0);
    }

    /**
     * Get recommendation reason for players
     */
    private function getPlayerRecommendationReason(User $user, User $player, float $score): string
    {
        if ($score >= 0.8) return 'skill_match';
        if ($score >= 0.7) return 'location_nearby';
        if ($score >= 0.6) return 'similar_interests';
        return 'popular';
    }

    /**
     * Get recommendation reason for venues
     */
    private function getVenueRecommendationReason(Venue $venue, float $score): string
    {
        if ($score >= 0.8) return 'highly_rated';
        if ($score >= 0.7) return 'location_nearby';
        if ($score >= 0.6) return 'popular';
        return 'new_venue';
    }

    /**
     * Get recommendation reason for tournaments
     */
    private function getTournamentRecommendationReason(Tournament $tournament, float $score): string
    {
        if ($score >= 0.8) return 'trending';
        if ($score >= 0.7) return 'schedule_match';
        if ($score >= 0.6) return 'budget_friendly';
        return 'competitive';
    }

    /**
     * Get recommendation reason for challenges
     */
    private function getChallengeRecommendationReason(Challenge $challenge, float $score): string
    {
        if ($score >= 0.8) return 'skill_gap';
        if ($score >= 0.7) return 'budget_friendly';
        if ($score >= 0.6) return 'competitive';
        return 'social_match';
    }

    /**
     * Get recommendation reason for crews
     */
    private function getCrewRecommendationReason(Crew $crew, float $score): string
    {
        if ($score >= 0.8) return 'similar_interests';
        if ($score >= 0.7) return 'social_match';
        if ($score >= 0.6) return 'popular';
        return 'new_venue';
    }
}
