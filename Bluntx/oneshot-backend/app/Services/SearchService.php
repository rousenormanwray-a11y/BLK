<?php

namespace App\Services;

use App\Models\User;
use App\Models\Venue;
use App\Models\FeedPost;
use App\Models\Challenge;
use App\Models\Tournament;
use App\Models\Crew;
use App\Models\SearchHistory;
use App\Models\SearchSuggestion;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Pagination\LengthAwarePaginator;

class SearchService
{
    /**
     * Global search across all content types
     */
    public function search(
        string $query,
        array $types = [],
        ?string $location = null,
        int $distance = 50,
        ?string $dateFrom = null,
        ?string $dateTo = null,
        ?float $priceMin = null,
        ?float $priceMax = null,
        ?int $rating = null,
        array $tags = [],
        int $page = 1,
        int $perPage = 20,
        string $sortBy = 'relevance',
        string $sortOrder = 'desc'
    ): array {
        $results = [];
        $totalResults = 0;

        // If no types specified, search all types
        if (empty($types)) {
            $types = ['user', 'venue', 'post', 'challenge', 'tournament', 'crew'];
        }

        foreach ($types as $type) {
            switch ($type) {
                case 'user':
                    $userResults = $this->searchUsers($query, null, $location, $distance, null, null, 1, 10);
                    $results['users'] = $userResults['data'];
                    $totalResults += $userResults['total'];
                    break;

                case 'venue':
                    $venueResults = $this->searchVenues($query, $location, $distance, [], $priceMin, $priceMax, $rating, null, 1, 10);
                    $results['venues'] = $venueResults['data'];
                    $totalResults += $venueResults['total'];
                    break;

                case 'post':
                    $postResults = $this->searchPosts($query, null, null, $dateFrom, $dateTo, $tags, 1, 10);
                    $results['posts'] = $postResults['data'];
                    $totalResults += $postResults['total'];
                    break;

                case 'challenge':
                    $challengeResults = $this->searchChallenges($query, null, $priceMin, $priceMax, null, $location, $distance, 1, 10);
                    $results['challenges'] = $challengeResults['data'];
                    $totalResults += $challengeResults['total'];
                    break;

                case 'tournament':
                    $tournamentResults = $this->searchTournaments($query, null, $priceMin, $priceMax, null, null, $location, $distance, $dateFrom, $dateTo, 1, 10);
                    $results['tournaments'] = $tournamentResults['data'];
                    $totalResults += $tournamentResults['total'];
                    break;

                case 'crew':
                    $crewResults = $this->searchCrews($query, $location, $distance, null, null, null, null, 1, 10);
                    $results['crews'] = $crewResults['data'];
                    $totalResults += $crewResults['total'];
                    break;
            }
        }

        // Save search query
        $this->saveSearch(auth()->id(), $query, implode(',', $types), [
            'location' => $location,
            'distance' => $distance,
            'date_from' => $dateFrom,
            'date_to' => $dateTo,
            'price_min' => $priceMin,
            'price_max' => $priceMax,
            'rating' => $rating,
            'tags' => $tags
        ]);

        return [
            'results' => $results,
            'total' => $totalResults,
            'query' => $query,
            'types' => $types,
            'filters' => [
                'location' => $location,
                'distance' => $distance,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'price_min' => $priceMin,
                'price_max' => $priceMax,
                'rating' => $rating,
                'tags' => $tags
            ]
        ];
    }

    /**
     * Search users
     */
    public function searchUsers(
        string $query,
        ?string $skillLevel = null,
        ?string $location = null,
        int $distance = 50,
        ?bool $verified = null,
        ?bool $online = null,
        int $page = 1,
        int $perPage = 20
    ): array {
        $searchQuery = User::query()
            ->where(function ($q) use ($query) {
                $q->where('username', 'LIKE', "%{$query}%")
                  ->orWhere('first_name', 'LIKE', "%{$query}%")
                  ->orWhere('last_name', 'LIKE', "%{$query}%")
                  ->orWhere('display_name', 'LIKE', "%{$query}%");
            })
            ->where('is_active', true);

        // Apply filters
        if ($skillLevel) {
            $searchQuery->where('skill_level', $skillLevel);
        }

        if ($verified !== null) {
            $searchQuery->where('is_verified', $verified);
        }

        if ($online !== null) {
            if ($online) {
                $searchQuery->where('last_seen_at', '>=', now()->subMinutes(5));
            } else {
                $searchQuery->where('last_seen_at', '<', now()->subMinutes(5));
            }
        }

        // Location-based search
        if ($location) {
            $searchQuery->where(function ($q) use ($location) {
                $q->where('city', 'LIKE', "%{$location}%")
                  ->orWhere('state', 'LIKE', "%{$location}%")
                  ->orWhere('country', 'LIKE', "%{$location}%");
            });
        }

        $total = $searchQuery->count();
        $users = $searchQuery->with(['profile', 'achievements'])
            ->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'type' => 'user',
                    'title' => $user->display_name ?? $user->username,
                    'subtitle' => $user->username,
                    'description' => $user->bio ?? 'Pool player',
                    'avatar' => $user->avatar_url,
                    'location' => $user->city . ', ' . $user->state,
                    'skill_level' => $user->skill_level,
                    'rating' => $user->rating ?? 0,
                    'is_verified' => $user->is_verified,
                    'is_online' => $user->last_seen_at && $user->last_seen_at->isAfter(now()->subMinutes(5)),
                    'followers_count' => $user->followers_count ?? 0,
                    'wins_count' => $user->wins_count ?? 0,
                    'created_at' => $user->created_at,
                    'url' => "/profile/{$user->username}"
                ];
            });

        return [
            'data' => $users,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => ceil($total / $perPage)
        ];
    }

    /**
     * Search venues
     */
    public function searchVenues(
        string $query,
        ?string $location = null,
        int $distance = 50,
        array $amenities = [],
        ?float $priceMin = null,
        ?float $priceMax = null,
        ?int $rating = null,
        ?bool $verified = null,
        int $page = 1,
        int $perPage = 20
    ): array {
        $searchQuery = Venue::query()
            ->where(function ($q) use ($query) {
                $q->where('name', 'LIKE', "%{$query}%")
                  ->orWhere('description', 'LIKE', "%{$query}%")
                  ->orWhere('address', 'LIKE', "%{$query}%");
            })
            ->where('is_active', true);

        // Apply filters
        if ($verified !== null) {
            $searchQuery->where('is_verified', $verified);
        }

        if ($rating) {
            $searchQuery->where('rating', '>=', $rating);
        }

        if ($priceMin !== null) {
            $searchQuery->where('hourly_rate', '>=', $priceMin);
        }

        if ($priceMax !== null) {
            $searchQuery->where('hourly_rate', '<=', $priceMax);
        }

        // Location-based search
        if ($location) {
            $searchQuery->where(function ($q) use ($location) {
                $q->where('city', 'LIKE', "%{$location}%")
                  ->orWhere('state', 'LIKE', "%{$location}%")
                  ->orWhere('address', 'LIKE', "%{$location}%");
            });
        }

        // Amenities filter
        if (!empty($amenities)) {
            foreach ($amenities as $amenity) {
                $searchQuery->whereJsonContains('amenities', $amenity);
            }
        }

        $total = $searchQuery->count();
        $venues = $searchQuery->with(['owner', 'tables'])
            ->orderBy('rating', 'desc')
            ->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get()
            ->map(function ($venue) {
                return [
                    'id' => $venue->id,
                    'type' => 'venue',
                    'title' => $venue->name,
                    'subtitle' => $venue->address,
                    'description' => $venue->description,
                    'image' => $venue->image_url,
                    'location' => $venue->city . ', ' . $venue->state,
                    'rating' => $venue->rating ?? 0,
                    'price_range' => $venue->hourly_rate,
                    'is_verified' => $venue->is_verified,
                    'tables_count' => $venue->tables_count ?? 0,
                    'amenities' => $venue->amenities ?? [],
                    'created_at' => $venue->created_at,
                    'url' => "/venue/{$venue->id}"
                ];
            });

        return [
            'data' => $venues,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => ceil($total / $perPage)
        ];
    }

    /**
     * Search posts
     */
    public function searchPosts(
        string $query,
        ?string $type = null,
        ?string $author = null,
        ?string $dateFrom = null,
        ?string $dateTo = null,
        array $tags = [],
        int $page = 1,
        int $perPage = 20
    ): array {
        $searchQuery = FeedPost::query()
            ->where(function ($q) use ($query) {
                $q->where('content', 'LIKE', "%{$query}%")
                  ->orWhere('title', 'LIKE', "%{$query}%");
            })
            ->where('is_published', true);

        // Apply filters
        if ($type) {
            $searchQuery->where('type', $type);
        }

        if ($author) {
            $searchQuery->whereHas('user', function ($q) use ($author) {
                $q->where('username', 'LIKE', "%{$author}%")
                  ->orWhere('display_name', 'LIKE', "%{$author}%");
            });
        }

        if ($dateFrom) {
            $searchQuery->where('created_at', '>=', $dateFrom);
        }

        if ($dateTo) {
            $searchQuery->where('created_at', '<=', $dateTo);
        }

        // Tags filter
        if (!empty($tags)) {
            foreach ($tags as $tag) {
                $searchQuery->whereJsonContains('tags', $tag);
            }
        }

        $total = $searchQuery->count();
        $posts = $searchQuery->with(['user', 'likes', 'comments'])
            ->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get()
            ->map(function ($post) {
                return [
                    'id' => $post->id,
                    'type' => 'post',
                    'title' => $post->title ?? 'Feed Post',
                    'subtitle' => $post->user->display_name ?? $post->user->username,
                    'description' => $post->content,
                    'image' => $post->media_url,
                    'author' => [
                        'id' => $post->user->id,
                        'name' => $post->user->display_name ?? $post->user->username,
                        'avatar' => $post->user->avatar_url,
                        'is_verified' => $post->user->is_verified
                    ],
                    'post_type' => $post->type,
                    'likes_count' => $post->likes_count ?? 0,
                    'comments_count' => $post->comments_count ?? 0,
                    'shares_count' => $post->shares_count ?? 0,
                    'tags' => $post->tags ?? [],
                    'created_at' => $post->created_at,
                    'url' => "/post/{$post->id}"
                ];
            });

        return [
            'data' => $posts,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => ceil($total / $perPage)
        ];
    }

    /**
     * Search challenges
     */
    public function searchChallenges(
        string $query,
        ?string $status = null,
        ?float $stakeMin = null,
        ?float $stakeMax = null,
        ?string $skillLevel = null,
        ?string $location = null,
        int $distance = 50,
        int $page = 1,
        int $perPage = 20
    ): array {
        $searchQuery = Challenge::query()
            ->where(function ($q) use ($query) {
                $q->where('title', 'LIKE', "%{$query}%")
                  ->orWhere('description', 'LIKE', "%{$query}%");
            });

        // Apply filters
        if ($status) {
            $searchQuery->where('status', $status);
        }

        if ($stakeMin !== null) {
            $searchQuery->where('stake_amount', '>=', $stakeMin);
        }

        if ($stakeMax !== null) {
            $searchQuery->where('stake_amount', '<=', $stakeMax);
        }

        if ($skillLevel) {
            $searchQuery->where('skill_level', $skillLevel);
        }

        // Location-based search
        if ($location) {
            $searchQuery->whereHas('venue', function ($q) use ($location) {
                $q->where('city', 'LIKE', "%{$location}%")
                  ->orWhere('state', 'LIKE', "%{$location}%")
                  ->orWhere('address', 'LIKE', "%{$location}%");
            });
        }

        $total = $searchQuery->count();
        $challenges = $searchQuery->with(['challenger', 'challenged', 'venue'])
            ->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get()
            ->map(function ($challenge) {
                return [
                    'id' => $challenge->id,
                    'type' => 'challenge',
                    'title' => $challenge->title,
                    'subtitle' => $challenge->venue->name ?? 'No venue',
                    'description' => $challenge->description,
                    'stake_amount' => $challenge->stake_amount,
                    'skill_level' => $challenge->skill_level,
                    'status' => $challenge->status,
                    'challenger' => [
                        'id' => $challenge->challenger->id,
                        'name' => $challenge->challenger->display_name ?? $challenge->challenger->username,
                        'avatar' => $challenge->challenger->avatar_url
                    ],
                    'venue' => $challenge->venue ? [
                        'id' => $challenge->venue->id,
                        'name' => $challenge->venue->name,
                        'address' => $challenge->venue->address
                    ] : null,
                    'created_at' => $challenge->created_at,
                    'url' => "/challenge/{$challenge->id}"
                ];
            });

        return [
            'data' => $challenges,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => ceil($total / $perPage)
        ];
    }

    /**
     * Search tournaments
     */
    public function searchTournaments(
        string $query,
        ?string $status = null,
        ?float $entryFeeMin = null,
        ?float $entryFeeMax = null,
        ?float $prizePoolMin = null,
        ?float $prizePoolMax = null,
        ?string $location = null,
        int $distance = 50,
        ?string $dateFrom = null,
        ?string $dateTo = null,
        int $page = 1,
        int $perPage = 20
    ): array {
        $searchQuery = Tournament::query()
            ->where(function ($q) use ($query) {
                $q->where('name', 'LIKE', "%{$query}%")
                  ->orWhere('description', 'LIKE', "%{$query}%");
            });

        // Apply filters
        if ($status) {
            $searchQuery->where('status', $status);
        }

        if ($entryFeeMin !== null) {
            $searchQuery->where('entry_fee', '>=', $entryFeeMin);
        }

        if ($entryFeeMax !== null) {
            $searchQuery->where('entry_fee', '<=', $entryFeeMax);
        }

        if ($prizePoolMin !== null) {
            $searchQuery->where('prize_pool', '>=', $prizePoolMin);
        }

        if ($prizePoolMax !== null) {
            $searchQuery->where('prize_pool', '<=', $prizePoolMax);
        }

        if ($dateFrom) {
            $searchQuery->where('start_date', '>=', $dateFrom);
        }

        if ($dateTo) {
            $searchQuery->where('start_date', '<=', $dateTo);
        }

        // Location-based search
        if ($location) {
            $searchQuery->whereHas('venue', function ($q) use ($location) {
                $q->where('city', 'LIKE', "%{$location}%")
                  ->orWhere('state', 'LIKE', "%{$location}%")
                  ->orWhere('address', 'LIKE', "%{$location}%");
            });
        }

        $total = $searchQuery->count();
        $tournaments = $searchQuery->with(['venue', 'participants'])
            ->orderBy('start_date', 'asc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get()
            ->map(function ($tournament) {
                return [
                    'id' => $tournament->id,
                    'type' => 'tournament',
                    'title' => $tournament->name,
                    'subtitle' => $tournament->venue->name ?? 'No venue',
                    'description' => $tournament->description,
                    'entry_fee' => $tournament->entry_fee,
                    'prize_pool' => $tournament->prize_pool,
                    'status' => $tournament->status,
                    'start_date' => $tournament->start_date,
                    'end_date' => $tournament->end_date,
                    'participants_count' => $tournament->participants_count ?? 0,
                    'venue' => $tournament->venue ? [
                        'id' => $tournament->venue->id,
                        'name' => $tournament->venue->name,
                        'address' => $tournament->venue->address
                    ] : null,
                    'created_at' => $tournament->created_at,
                    'url' => "/tournament/{$tournament->id}"
                ];
            });

        return [
            'data' => $tournaments,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => ceil($total / $perPage)
        ];
    }

    /**
     * Search crews
     */
    public function searchCrews(
        string $query,
        ?string $location = null,
        int $distance = 50,
        ?int $memberCountMin = null,
        ?int $memberCountMax = null,
        ?bool $verified = null,
        ?bool $recruiting = null,
        int $page = 1,
        int $perPage = 20
    ): array {
        $searchQuery = Crew::query()
            ->where(function ($q) use ($query) {
                $q->where('name', 'LIKE', "%{$query}%")
                  ->orWhere('description', 'LIKE', "%{$query}%");
            })
            ->where('is_active', true);

        // Apply filters
        if ($verified !== null) {
            $searchQuery->where('is_verified', $verified);
        }

        if ($recruiting !== null) {
            $searchQuery->where('is_recruiting', $recruiting);
        }

        if ($memberCountMin !== null) {
            $searchQuery->where('members_count', '>=', $memberCountMin);
        }

        if ($memberCountMax !== null) {
            $searchQuery->where('members_count', '<=', $memberCountMax);
        }

        // Location-based search
        if ($location) {
            $searchQuery->where(function ($q) use ($location) {
                $q->where('city', 'LIKE', "%{$location}%")
                  ->orWhere('state', 'LIKE', "%{$location}%");
            });
        }

        $total = $searchQuery->count();
        $crews = $searchQuery->with(['leader', 'members'])
            ->orderBy('members_count', 'desc')
            ->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get()
            ->map(function ($crew) {
                return [
                    'id' => $crew->id,
                    'type' => 'crew',
                    'title' => $crew->name,
                    'subtitle' => $crew->city . ', ' . $crew->state,
                    'description' => $crew->description,
                    'image' => $crew->image_url,
                    'location' => $crew->city . ', ' . $crew->state,
                    'members_count' => $crew->members_count ?? 0,
                    'is_verified' => $crew->is_verified,
                    'is_recruiting' => $crew->is_recruiting,
                    'leader' => [
                        'id' => $crew->leader->id,
                        'name' => $crew->leader->display_name ?? $crew->leader->username,
                        'avatar' => $crew->leader->avatar_url
                    ],
                    'created_at' => $crew->created_at,
                    'url' => "/crew/{$crew->id}"
                ];
            });

        return [
            'data' => $crews,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => ceil($total / $perPage)
        ];
    }

    /**
     * Get search suggestions
     */
    public function getSuggestions(string $query, string $type = 'all', int $limit = 10): array
    {
        $cacheKey = "search_suggestions_{$type}_{$query}_{$limit}";
        
        return Cache::remember($cacheKey, 300, function () use ($query, $type, $limit) {
            $suggestions = [];

            if ($type === 'all' || $type === 'user') {
                $userSuggestions = User::where('username', 'LIKE', "%{$query}%")
                    ->orWhere('display_name', 'LIKE', "%{$query}%")
                    ->limit($limit)
                    ->get(['username', 'display_name'])
                    ->map(function ($user) {
                        return [
                            'text' => $user->display_name ?? $user->username,
                            'type' => 'user',
                            'url' => "/profile/{$user->username}"
                        ];
                    });
                $suggestions = array_merge($suggestions, $userSuggestions->toArray());
            }

            if ($type === 'all' || $type === 'venue') {
                $venueSuggestions = Venue::where('name', 'LIKE', "%{$query}%")
                    ->limit($limit)
                    ->get(['id', 'name'])
                    ->map(function ($venue) {
                        return [
                            'text' => $venue->name,
                            'type' => 'venue',
                            'url' => "/venue/{$venue->id}"
                        ];
                    });
                $suggestions = array_merge($suggestions, $venueSuggestions->toArray());
            }

            if ($type === 'all' || $type === 'crew') {
                $crewSuggestions = Crew::where('name', 'LIKE', "%{$query}%")
                    ->limit($limit)
                    ->get(['id', 'name'])
                    ->map(function ($crew) {
                        return [
                            'text' => $crew->name,
                            'type' => 'crew',
                            'url' => "/crew/{$crew->id}"
                        ];
                    });
                $suggestions = array_merge($suggestions, $crewSuggestions->toArray());
            }

            return array_slice($suggestions, 0, $limit);
        });
    }

    /**
     * Get popular searches
     */
    public function getPopularSearches(): array
    {
        return Cache::remember('popular_searches', 3600, function () {
            return SearchHistory::select('query', DB::raw('COUNT(*) as count'))
                ->where('created_at', '>=', now()->subDays(7))
                ->groupBy('query')
                ->orderBy('count', 'desc')
                ->limit(10)
                ->get()
                ->map(function ($search) {
                    return [
                        'query' => $search->query,
                        'count' => $search->count
                    ];
                });
        });
    }

    /**
     * Get recent searches for user
     */
    public function getRecentSearches(int $userId): array
    {
        return SearchHistory::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($search) {
                return [
                    'query' => $search->query,
                    'type' => $search->type,
                    'created_at' => $search->created_at
                ];
            });
    }

    /**
     * Save search query
     */
    public function saveSearch(int $userId, string $query, ?string $type = null, array $filters = []): void
    {
        SearchHistory::create([
            'user_id' => $userId,
            'query' => $query,
            'type' => $type,
            'filters' => $filters,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent()
        ]);
    }

    /**
     * Get search analytics
     */
    public function getSearchAnalytics(?string $dateFrom = null, ?string $dateTo = null, string $type = 'all'): array
    {
        $query = SearchHistory::query();

        if ($dateFrom) {
            $query->where('created_at', '>=', $dateFrom);
        }

        if ($dateTo) {
            $query->where('created_at', '<=', $dateTo);
        }

        if ($type !== 'all') {
            $query->where('type', $type);
        }

        $totalSearches = $query->count();
        $uniqueQueries = $query->distinct('query')->count();
        $uniqueUsers = $query->distinct('user_id')->count();

        $popularQueries = $query->select('query', DB::raw('COUNT(*) as count'))
            ->groupBy('query')
            ->orderBy('count', 'desc')
            ->limit(10)
            ->get();

        $searchesByType = $query->select('type', DB::raw('COUNT(*) as count'))
            ->groupBy('type')
            ->get();

        return [
            'total_searches' => $totalSearches,
            'unique_queries' => $uniqueQueries,
            'unique_users' => $uniqueUsers,
            'popular_queries' => $popularQueries,
            'searches_by_type' => $searchesByType
        ];
    }
}
