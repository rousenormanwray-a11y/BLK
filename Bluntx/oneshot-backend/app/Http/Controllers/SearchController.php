<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Venue;
use App\Models\FeedPost;
use App\Models\Challenge;
use App\Models\Tournament;
use App\Models\Crew;
use App\Services\SearchService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class SearchController extends Controller
{
    protected SearchService $searchService;

    public function __construct(SearchService $searchService)
    {
        $this->searchService = $searchService;
    }

    /**
     * Global search across all content types
     */
    public function search(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2|max:255',
            'type' => 'nullable|array',
            'type.*' => 'in:user,venue,post,challenge,tournament,crew',
            'location' => 'nullable|string|max:255',
            'distance' => 'nullable|integer|min:1|max:1000',
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
            'price_min' => 'nullable|numeric|min:0',
            'price_max' => 'nullable|numeric|min:0',
            'rating' => 'nullable|integer|min:1|max:5',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
            'sort_by' => 'nullable|in:relevance,date,rating,popularity',
            'sort_order' => 'nullable|in:asc,desc'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $results = $this->searchService->search(
                $request->query,
                $request->type ?? [],
                $request->location,
                $request->distance ?? 50,
                $request->date_from,
                $request->date_to,
                $request->price_min,
                $request->price_max,
                $request->rating,
                $request->tags ?? [],
                $request->page ?? 1,
                $request->per_page ?? 20,
                $request->sort_by ?? 'relevance',
                $request->sort_order ?? 'desc'
            );

            return response()->json([
                'success' => true,
                'data' => $results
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
     * Search users
     */
    public function searchUsers(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2|max:255',
            'skill_level' => 'nullable|in:beginner,intermediate,advanced,expert',
            'location' => 'nullable|string|max:255',
            'distance' => 'nullable|integer|min:1|max:1000',
            'verified' => 'nullable|boolean',
            'online' => 'nullable|boolean',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $results = $this->searchService->searchUsers(
                $request->query,
                $request->skill_level,
                $request->location,
                $request->distance ?? 50,
                $request->verified,
                $request->online,
                $request->page ?? 1,
                $request->per_page ?? 20
            );

            return response()->json([
                'success' => true,
                'data' => $results
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'User search failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Search venues
     */
    public function searchVenues(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2|max:255',
            'location' => 'nullable|string|max:255',
            'distance' => 'nullable|integer|min:1|max:1000',
            'amenities' => 'nullable|array',
            'amenities.*' => 'string|max:50',
            'price_min' => 'nullable|numeric|min:0',
            'price_max' => 'nullable|numeric|min:0',
            'rating' => 'nullable|integer|min:1|max:5',
            'verified' => 'nullable|boolean',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $results = $this->searchService->searchVenues(
                $request->query,
                $request->location,
                $request->distance ?? 50,
                $request->amenities ?? [],
                $request->price_min,
                $request->price_max,
                $request->rating,
                $request->verified,
                $request->page ?? 1,
                $request->per_page ?? 20
            );

            return response()->json([
                'success' => true,
                'data' => $results
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Venue search failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Search posts
     */
    public function searchPosts(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2|max:255',
            'type' => 'nullable|in:win,challenge,rank_up,reward_chest,insurance_claim,shoutout,tournament,achievement',
            'author' => 'nullable|string|max:255',
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $results = $this->searchService->searchPosts(
                $request->query,
                $request->type,
                $request->author,
                $request->date_from,
                $request->date_to,
                $request->tags ?? [],
                $request->page ?? 1,
                $request->per_page ?? 20
            );

            return response()->json([
                'success' => true,
                'data' => $results
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Post search failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Search challenges
     */
    public function searchChallenges(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2|max:255',
            'status' => 'nullable|in:open,accepted,completed,cancelled',
            'stake_min' => 'nullable|numeric|min:0',
            'stake_max' => 'nullable|numeric|min:0',
            'skill_level' => 'nullable|in:beginner,intermediate,advanced,expert',
            'location' => 'nullable|string|max:255',
            'distance' => 'nullable|integer|min:1|max:1000',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $results = $this->searchService->searchChallenges(
                $request->query,
                $request->status,
                $request->stake_min,
                $request->stake_max,
                $request->skill_level,
                $request->location,
                $request->distance ?? 50,
                $request->page ?? 1,
                $request->per_page ?? 20
            );

            return response()->json([
                'success' => true,
                'data' => $results
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Challenge search failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Search tournaments
     */
    public function searchTournaments(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2|max:255',
            'status' => 'nullable|in:upcoming,ongoing,completed,cancelled',
            'entry_fee_min' => 'nullable|numeric|min:0',
            'entry_fee_max' => 'nullable|numeric|min:0',
            'prize_pool_min' => 'nullable|numeric|min:0',
            'prize_pool_max' => 'nullable|numeric|min:0',
            'location' => 'nullable|string|max:255',
            'distance' => 'nullable|integer|min:1|max:1000',
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $results = $this->searchService->searchTournaments(
                $request->query,
                $request->status,
                $request->entry_fee_min,
                $request->entry_fee_max,
                $request->prize_pool_min,
                $request->prize_pool_max,
                $request->location,
                $request->distance ?? 50,
                $request->date_from,
                $request->date_to,
                $request->page ?? 1,
                $request->per_page ?? 20
            );

            return response()->json([
                'success' => true,
                'data' => $results
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Tournament search failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Search crews
     */
    public function searchCrews(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2|max:255',
            'location' => 'nullable|string|max:255',
            'distance' => 'nullable|integer|min:1|max:1000',
            'member_count_min' => 'nullable|integer|min:1',
            'member_count_max' => 'nullable|integer|min:1',
            'verified' => 'nullable|boolean',
            'recruiting' => 'nullable|boolean',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $results = $this->searchService->searchCrews(
                $request->query,
                $request->location,
                $request->distance ?? 50,
                $request->member_count_min,
                $request->member_count_max,
                $request->verified,
                $request->recruiting,
                $request->page ?? 1,
                $request->per_page ?? 20
            );

            return response()->json([
                'success' => true,
                'data' => $results
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Crew search failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get search suggestions
     */
    public function getSuggestions(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:1|max:255',
            'type' => 'nullable|in:user,venue,post,challenge,tournament,crew,all',
            'limit' => 'nullable|integer|min:1|max:20'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $suggestions = $this->searchService->getSuggestions(
                $request->query,
                $request->type ?? 'all',
                $request->limit ?? 10
            );

            return response()->json([
                'success' => true,
                'data' => $suggestions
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
     * Get popular searches
     */
    public function getPopularSearches(): JsonResponse
    {
        try {
            $popularSearches = $this->searchService->getPopularSearches();

            return response()->json([
                'success' => true,
                'data' => $popularSearches
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get popular searches',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get recent searches for user
     */
    public function getRecentSearches(): JsonResponse
    {
        try {
            $recentSearches = $this->searchService->getRecentSearches(auth()->id());

            return response()->json([
                'success' => true,
                'data' => $recentSearches
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get recent searches',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Save search query
     */
    public function saveSearch(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2|max:255',
            'type' => 'nullable|string|max:50',
            'filters' => 'nullable|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $this->searchService->saveSearch(
                auth()->id(),
                $request->query,
                $request->type,
                $request->filters ?? []
            );

            return response()->json([
                'success' => true,
                'message' => 'Search saved successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to save search',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get search analytics
     */
    public function getSearchAnalytics(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
            'type' => 'nullable|in:user,venue,post,challenge,tournament,crew,all'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $analytics = $this->searchService->getSearchAnalytics(
                $request->date_from,
                $request->date_to,
                $request->type ?? 'all'
            );

            return response()->json([
                'success' => true,
                'data' => $analytics
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get search analytics',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
