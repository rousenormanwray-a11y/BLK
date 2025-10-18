<?php

namespace App\Http\Controllers;

use App\Models\FeedPost;
use App\Models\FeedLike;
use App\Models\FeedComment;
use App\Models\User;
use App\Models\Challenge;
use App\Models\Tournament;
use App\Models\Crew;
use App\Models\Achievement;
use App\Services\GamificationService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class HypeFeedController extends Controller
{
    protected GamificationService $gamificationService;
    protected NotificationService $notificationService;

    public function __construct(
        GamificationService $gamificationService,
        NotificationService $notificationService
    ) {
        $this->gamificationService = $gamificationService;
        $this->notificationService = $notificationService;
    }

    /**
     * Get Hype Feed with enhanced filtering and trending algorithm
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $filter = $request->get('filter', 'all');
        $search = $request->get('search', '');
        $page = $request->get('page', 0);
        $limit = $request->get('limit', 20);

        $query = FeedPost::published()
            ->with([
                'user:id,nickname,avatar,level,tier,trust_score,is_verified',
                'venue:id,name,city',
                'challenge:id,status,stake_amount,game_type',
                'tournament:id,name,prize_pool',
                'crew:id,name,color'
            ])
            ->select([
                'id', 'user_id', 'type', 'content', 'media_url', 'media_type', 
                'thumbnail_url', 'venue_id', 'challenge_id', 'tournament_id', 
                'crew_id', 'likes_count', 'comments_count', 'shares_count', 
                'views_count', 'is_trending', 'is_featured', 'published_at', 
                'created_at'
            ]);

        // Apply filters based on update.md specifications
        switch ($filter) {
            case 'wins':
                $query->where('type', 'win');
                break;
            case 'challenges':
                $query->whereIn('type', ['challenge_accepted', 'challenge']);
                break;
            case 'trending':
                $query->where('is_trending', true)
                      ->orderBy('likes_count', 'desc')
                      ->orderBy('shares_count', 'desc');
                break;
            case 'crew':
                $query->whereIn('type', ['crew_win', 'crew']);
                break;
            case 'achievements':
                $query->whereIn('type', ['achievement', 'rank_up', 'reward_chest']);
                break;
            default:
                // 'all' - no additional filtering
                break;
        }

        // Apply search
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->whereJsonContains('content->text', $search)
                  ->orWhereHas('user', function ($userQuery) use ($search) {
                      $userQuery->where('nickname', 'like', "%{$search}%");
                  })
                  ->orWhereHas('venue', function ($venueQuery) use ($search) {
                      $venueQuery->where('name', 'like', "%{$search}%");
                  });
            });
        }

        // Apply trending algorithm for 'all' filter
        if ($filter === 'all') {
            $query->orderByRaw('
                (likes_count * 1.0 + comments_count * 2.0 + shares_count * 3.0) / 
                GREATEST(TIMESTAMPDIFF(HOUR, published_at, NOW()), 1) DESC
            ');
        } else {
            $query->orderBy('published_at', 'desc');
        }

        $offset = $page * $limit;
        $posts = $query->limit($limit)->offset($offset)->get();

        // Format posts for frontend
        $formattedPosts = $posts->map(function ($post) use ($user) {
            return $this->formatHypeFeedPost($post, $user);
        });

        // Check if there are more posts
        $hasMore = $posts->count() === $limit;

        return response()->json([
            'success' => true,
            'data' => [
                'posts' => $formattedPosts,
                'has_more' => $hasMore,
                'next_page' => $hasMore ? $page + 1 : null,
                'filter' => $filter,
                'search' => $search
            ]
        ]);
    }

    /**
     * Auto-post when user wins a challenge
     */
    public function autoPostWin(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'challenge_id' => 'required|exists:challenges,id',
            'stake_amount' => 'required|numeric|min:0',
            'opponent_nickname' => 'required|string',
            'venue_name' => 'nullable|string',
            'game_type' => 'required|string',
            'media_url' => 'nullable|url',
            'auto_post_enabled' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $challenge = Challenge::findOrFail($request->challenge_id);

        // Check if user has auto-posting enabled
        $autoPostEnabled = $request->boolean('auto_post_enabled', 
            $user->settings['auto_post_wins'] ?? true
        );

        if (!$autoPostEnabled) {
            return response()->json([
                'success' => true,
                'message' => 'Auto-posting disabled',
                'data' => ['auto_posted' => false]
            ]);
        }

        // Create win post
        $post = FeedPost::create([
            'user_id' => $user->id,
            'type' => 'win',
            'content' => [
                'text' => "Just won ₦{$request->stake_amount} against @{$request->opponent_nickname}! 🎱🔥",
                'emoji' => '🏆',
                'highlight' => "Victory at {$request->venue_name}"
            ],
            'media_url' => $request->media_url,
            'media_type' => $request->media_url ? 'image' : null,
            'challenge_id' => $challenge->id,
            'venue_id' => $challenge->venue_id,
            'is_public' => true,
            'status' => FeedPost::STATUS_PUBLISHED,
            'published_at' => now(),
            'metadata' => [
                'stake_amount' => $request->stake_amount,
                'opponent' => $request->opponent_nickname,
                'venue' => $request->venue_name,
                'game_type' => $request->game_type,
                'photo_url' => $request->media_url
            ]
        ]);

        // Award XP for sharing win
        $this->gamificationService->addXP($user, 15, 'win_shared');

        // Notify followers
        $this->notifyFollowers($user, 'win', $post);

        return response()->json([
            'success' => true,
            'message' => 'Win auto-posted successfully',
            'data' => [
                'auto_posted' => true,
                'post' => $this->formatHypeFeedPost($post->load(['user', 'venue', 'challenge']), $user)
            ]
        ]);
    }

    /**
     * Auto-post when user ranks up
     */
    public function autoPostRankUp(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'old_rank' => 'required|integer|min:1',
            'new_rank' => 'required|integer|min:1',
            'rank_change' => 'required|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $rankChange = $request->rank_change;

        // Only auto-post for significant rank changes (top 50 or major jumps)
        if ($request->new_rank > 50 && abs($rankChange) < 5) {
            return response()->json([
                'success' => true,
                'message' => 'Rank change too small to auto-post',
                'data' => ['auto_posted' => false]
            ]);
        }

        $post = FeedPost::create([
            'user_id' => $user->id,
            'type' => 'rank_up',
            'content' => [
                'text' => $rankChange > 0 
                    ? "Ranked up to #{$request->new_rank}! Moving up the leaderboard! 📈"
                    : "Dropped to #{$request->new_rank}. Time to step up my game! 💪",
                'emoji' => $rankChange > 0 ? '📈' : '💪',
                'highlight' => "Rank #{$request->new_rank}"
            ],
            'is_public' => true,
            'status' => FeedPost::STATUS_PUBLISHED,
            'published_at' => now(),
            'metadata' => [
                'old_rank' => $request->old_rank,
                'new_rank' => $request->new_rank,
                'rank_change' => $rankChange
            ]
        ]);

        // Award XP for rank achievement
        $this->gamificationService->addXP($user, 20, 'rank_up_shared');

        // Notify followers
        $this->notifyFollowers($user, 'rank_up', $post);

        return response()->json([
            'success' => true,
            'message' => 'Rank up auto-posted successfully',
            'data' => [
                'auto_posted' => true,
                'post' => $this->formatHypeFeedPost($post->load('user'), $user)
            ]
        ]);
    }

    /**
     * Auto-post when crew wins tournament
     */
    public function autoPostCrewWin(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'crew_id' => 'required|exists:crews,id',
            'tournament_id' => 'required|exists:tournaments,id',
            'prize_pool' => 'required|numeric|min:0',
            'position' => 'required|integer|min:1'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $crew = Crew::findOrFail($request->crew_id);
        $tournament = Tournament::findOrFail($request->tournament_id);

        $post = FeedPost::create([
            'user_id' => $user->id,
            'type' => 'crew_win',
            'content' => [
                'text' => "🏆 {$crew->name} just won {$tournament->name}! ₦{$request->prize_pool} prize pool!",
                'emoji' => '🏆',
                'highlight' => "Crew Victory!"
            ],
            'crew_id' => $crew->id,
            'tournament_id' => $tournament->id,
            'is_public' => true,
            'status' => FeedPost::STATUS_PUBLISHED,
            'published_at' => now(),
            'metadata' => [
                'crew_id' => $crew->id,
                'tournament_name' => $tournament->name,
                'prize_pool' => $request->prize_pool,
                'position' => $request->position
            ]
        ]);

        // Award XP to all crew members
        $crew->members()->each(function ($member) {
            $this->gamificationService->addXP($member, 25, 'crew_win_shared');
        });

        return response()->json([
            'success' => true,
            'message' => 'Crew win auto-posted successfully',
            'data' => [
                'auto_posted' => true,
                'post' => $this->formatHypeFeedPost($post->load(['user', 'crew', 'tournament']), $user)
            ]
        ]);
    }

    /**
     * Auto-post when user opens reward chest
     */
    public function autoPostRewardChest(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'chest_type' => 'required|in:bronze,silver,gold,epic',
            'reward_amount' => 'required|numeric|min:0',
            'reward_type' => 'required|in:coins,items,badges'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $chestType = $request->chest_type;

        // Only auto-post for gold and epic chests
        if (!in_array($chestType, ['gold', 'epic'])) {
            return response()->json([
                'success' => true,
                'message' => 'Chest type not significant enough to auto-post',
                'data' => ['auto_posted' => false]
            ]);
        }

        $post = FeedPost::create([
            'user_id' => $user->id,
            'type' => 'reward_chest',
            'content' => [
                'text' => "Just opened a {$chestType} chest! Got {$request->reward_amount} {$request->reward_type}! 🎁",
                'emoji' => '🎁',
                'highlight' => ucfirst($chestType) . " Chest Reward!"
            ],
            'is_public' => true,
            'status' => FeedPost::STATUS_PUBLISHED,
            'published_at' => now(),
            'metadata' => [
                'chest_type' => $chestType,
                'reward_amount' => $request->reward_amount,
                'reward_type' => $request->reward_type
            ]
        ]);

        // Award XP for sharing reward
        $this->gamificationService->addXP($user, 10, 'reward_shared');

        return response()->json([
            'success' => true,
            'message' => 'Reward chest auto-posted successfully',
            'data' => [
                'auto_posted' => true,
                'post' => $this->formatHypeFeedPost($post->load('user'), $user)
            ]
        ]);
    }

    /**
     * Create shoutout post (audio message)
     */
    public function createShoutout(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'audio_url' => 'required|url',
            'duration' => 'required|integer|min:1|max:15',
            'message' => 'nullable|string|max:200',
            'is_golden' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $isGolden = $request->boolean('is_golden', false);

        // Check if user has enough coins for shoutout (₦500)
        if ($user->wallet->balance < 500) {
            return response()->json([
                'success' => false,
                'message' => 'Insufficient balance for shoutout (₦500 required)'
            ], 400);
        }

        // Deduct coins
        $user->wallet->decrement('balance', 500);

        $post = FeedPost::create([
            'user_id' => $user->id,
            'type' => 'shoutout',
            'content' => [
                'text' => $request->message ?: "Check out my shoutout! 🔊",
                'emoji' => '🔊',
                'highlight' => $isGolden ? "Golden Shoutout" : "Audio Shoutout"
            ],
            'media_url' => $request->audio_url,
            'media_type' => 'audio',
            'is_public' => true,
            'status' => FeedPost::STATUS_PUBLISHED,
            'published_at' => now(),
            'is_featured' => $isGolden,
            'metadata' => [
                'audio_url' => $request->audio_url,
                'duration' => $request->duration,
                'is_golden' => $isGolden
            ]
        ]);

        // Award XP for creating shoutout
        $this->gamificationService->addXP($user, 8, 'shoutout_created');

        return response()->json([
            'success' => true,
            'message' => 'Shoutout created successfully',
            'data' => [
                'post' => $this->formatHypeFeedPost($post->load('user'), $user),
                'balance_deducted' => 500
            ]
        ]);
    }

    /**
     * Update trending status for posts
     */
    public function updateTrendingStatus(): JsonResponse
    {
        // Calculate trending posts based on engagement in last 24 hours
        $trendingPosts = FeedPost::published()
            ->where('published_at', '>=', now()->subDay())
            ->whereRaw('
                (likes_count * 1.0 + comments_count * 2.0 + shares_count * 3.0) / 
                GREATEST(TIMESTAMPDIFF(HOUR, published_at, NOW()), 1) > 10
            ')
            ->orderByRaw('
                (likes_count * 1.0 + comments_count * 2.0 + shares_count * 3.0) / 
                GREATEST(TIMESTAMPDIFF(HOUR, published_at, NOW()), 1) DESC
            ')
            ->limit(20)
            ->get();

        // Update trending status
        FeedPost::where('is_trending', true)->update(['is_trending' => false]);
        $trendingPosts->each(function ($post) {
            $post->update(['is_trending' => true]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Trending status updated',
            'data' => [
                'trending_count' => $trendingPosts->count()
            ]
        ]);
    }

    /**
     * Format post for Hype Feed frontend
     */
    private function formatHypeFeedPost(FeedPost $post, User $user): array
    {
        return [
            'id' => $post->id,
            'type' => $post->type,
            'user' => [
                'id' => $post->user->id,
                'nickname' => $post->user->nickname,
                'avatar' => $post->user->avatar,
                'level' => $post->user->level ?? 1,
                'tier' => $post->user->tier ?? 'rookie',
                'crew' => $post->crew ? [
                    'id' => $post->crew->id,
                    'name' => $post->crew->name,
                    'color' => $post->crew->color
                ] : null,
                'isVerified' => $post->user->is_verified ?? false,
                'trustScore' => $post->user->trust_score ?? 0
            ],
            'content' => $post->content,
            'metadata' => $post->metadata ?? [],
            'stats' => [
                'likes' => $post->likes_count,
                'comments' => $post->comments_count,
                'shares' => $post->shares_count,
                'views' => $post->views_count
            ],
            'engagement' => [
                'isLiked' => $post->isLikedBy($user),
                'isShared' => false, // Would need to track this
                'isBookmarked' => false, // Would need to track this
                'isFollowing' => $user->isFollowing($post->user)
            ],
            'timestamp' => $post->published_at->diffForHumans(),
            'isTrending' => $post->is_trending,
            'isFeatured' => $post->is_featured,
            'location' => $post->venue ? [
                'name' => $post->venue->name,
                'city' => $post->venue->city
            ] : null
        ];
    }

    /**
     * Notify followers about new post
     */
    private function notifyFollowers(User $user, string $type, FeedPost $post): void
    {
        $followers = $user->followers()->where('status', 'accepted')->get();
        
        foreach ($followers as $follower) {
            $this->notificationService->sendNotification(
                $follower,
                'new_post',
                [
                    'title' => "{$user->nickname} shared a {$type}",
                    'body' => $post->content['text'] ?? 'Check out this new post!',
                    'data' => [
                        'post_id' => $post->id,
                        'user_id' => $user->id,
                        'type' => $type
                    ]
                ]
            );
        }
    }
}
