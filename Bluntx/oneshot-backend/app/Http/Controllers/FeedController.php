<?php

namespace App\Http\Controllers;

use App\Models\FeedPost;
use App\Models\FeedLike;
use App\Models\FeedComment;
use App\Models\FeedReport;
use App\Models\User;
use App\Services\GamificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class FeedController extends Controller
{
    protected GamificationService $gamificationService;

    public function __construct(GamificationService $gamificationService)
    {
        $this->gamificationService = $gamificationService;
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $type = $request->get('type');
        $limit = $request->get('limit', 20);
        $offset = $request->get('offset', 0);

        $query = FeedPost::published()
            ->forUser($user)
            ->with(['user', 'venue', 'challenge', 'tournament', 'crew'])
            ->orderBy('published_at', 'desc');

        if ($type) {
            $query->byType($type);
        }

        $posts = $query->limit($limit)
            ->offset($offset)
            ->get()
            ->map(function ($post) use ($user) {
                return $this->formatPost($post, $user);
            });

        return response()->json([
            'success' => true,
            'data' => [
                'posts' => $posts,
                'pagination' => [
                    'limit' => $limit,
                    'offset' => $offset,
                    'has_more' => $posts->count() === $limit,
                ]
            ]
        ]);
    }

    public function show(Request $request, int $postId): JsonResponse
    {
        $user = $request->user();
        $post = FeedPost::published()
            ->with(['user', 'venue', 'challenge', 'tournament', 'crew'])
            ->findOrFail($postId);

        // Increment view count
        $post->incrementViews();

        return response()->json([
            'success' => true,
            'data' => $this->formatPost($post, $user)
        ]);
    }

    public function create(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required|in:text,image,video,challenge,tournament,achievement,crew',
            'content' => 'required|array',
            'content.text' => 'required_if:type,text|string|max:2000',
            'media' => 'required_if:type,image,video|file|mimes:jpeg,png,jpg,gif,mp4,mov,avi|max:50000',
            'venue_id' => 'nullable|exists:venues,id',
            'challenge_id' => 'nullable|exists:challenges,id',
            'tournament_id' => 'nullable|exists:tournaments,id',
            'crew_id' => 'nullable|exists:crews,id',
            'is_public' => 'boolean',
            'scheduled_at' => 'nullable|date|after:now',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $mediaUrl = null;
        $mediaType = null;
        $thumbnailUrl = null;

        // Handle media upload
        if ($request->hasFile('media')) {
            $file = $request->file('media');
            $mediaType = $this->getMediaType($file->getMimeType());
            
            $path = $file->store('feed/media', 'public');
            $mediaUrl = Storage::url($path);

            // Generate thumbnail for videos
            if ($mediaType === 'video') {
                $thumbnailUrl = $this->generateVideoThumbnail($path);
            }
        }

        $post = FeedPost::create([
            'user_id' => $user->id,
            'type' => $request->type,
            'content' => $request->content,
            'media_url' => $mediaUrl,
            'media_type' => $mediaType,
            'thumbnail_url' => $thumbnailUrl,
            'venue_id' => $request->venue_id,
            'challenge_id' => $request->challenge_id,
            'tournament_id' => $request->tournament_id,
            'crew_id' => $request->crew_id,
            'is_public' => $request->boolean('is_public', true),
            'status' => FeedPost::STATUS_PUBLISHED,
            'scheduled_at' => $request->scheduled_at,
            'published_at' => $request->scheduled_at ?: now(),
        ]);

        // Award XP for creating content
        $this->gamificationService->addXP($user, 10, 'feed_post_created');

        return response()->json([
            'success' => true,
            'message' => 'Post created successfully',
            'data' => $this->formatPost($post->load(['user', 'venue', 'challenge', 'tournament', 'crew']), $user)
        ]);
    }

    public function like(Request $request, int $postId): JsonResponse
    {
        $user = $request->user();
        $post = FeedPost::published()->findOrFail($postId);

        $existingLike = FeedLike::where('user_id', $user->id)
            ->where('feed_post_id', $postId)
            ->first();

        if ($existingLike) {
            $existingLike->delete();
            $post->decrementLikes();
            $message = 'Post unliked';
        } else {
            FeedLike::create([
                'user_id' => $user->id,
                'feed_post_id' => $postId,
            ]);
            $post->incrementLikes();
            $message = 'Post liked';

            // Award XP for engagement
            $this->gamificationService->addXP($user, 2, 'feed_like');
        }

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => [
                'is_liked' => !$existingLike,
                'likes_count' => $post->fresh()->likes_count,
            ]
        ]);
    }

    public function comment(Request $request, int $postId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'content' => 'required|string|max:1000',
            'parent_id' => 'nullable|exists:feed_comments,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $post = FeedPost::published()->findOrFail($postId);

        $comment = FeedComment::create([
            'user_id' => $user->id,
            'feed_post_id' => $postId,
            'parent_id' => $request->parent_id,
            'content' => $request->content,
        ]);

        $post->incrementComments();

        // Award XP for engagement
        $this->gamificationService->addXP($user, 5, 'feed_comment');

        return response()->json([
            'success' => true,
            'message' => 'Comment added successfully',
            'data' => [
                'comment' => [
                    'id' => $comment->id,
                    'content' => $comment->content,
                    'user' => [
                        'id' => $user->id,
                        'nickname' => $user->nickname,
                        'avatar' => $user->avatar,
                    ],
                    'created_at' => $comment->created_at,
                ],
                'comments_count' => $post->fresh()->comments_count,
            ]
        ]);
    }

    public function getComments(Request $request, int $postId): JsonResponse
    {
        $limit = $request->get('limit', 20);
        $offset = $request->get('offset', 0);

        $comments = FeedComment::where('feed_post_id', $postId)
            ->topLevel()
            ->with(['user', 'replies.user'])
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->offset($offset)
            ->get()
            ->map(function ($comment) use ($request) {
                return $this->formatComment($comment, $request->user());
            });

        return response()->json([
            'success' => true,
            'data' => [
                'comments' => $comments,
                'pagination' => [
                    'limit' => $limit,
                    'offset' => $offset,
                    'has_more' => $comments->count() === $limit,
                ]
            ]
        ]);
    }

    public function likeComment(Request $request, int $commentId): JsonResponse
    {
        $user = $request->user();
        $comment = FeedComment::findOrFail($commentId);

        $existingLike = $comment->likes()->where('user_id', $user->id)->first();

        if ($existingLike) {
            $existingLike->delete();
            $comment->decrementLikes();
            $message = 'Comment unliked';
        } else {
            $comment->likes()->create(['user_id' => $user->id]);
            $comment->incrementLikes();
            $message = 'Comment liked';
        }

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => [
                'is_liked' => !$existingLike,
                'likes_count' => $comment->fresh()->likes_count,
            ]
        ]);
    }

    public function report(Request $request, int $postId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'reason' => 'required|in:spam,inappropriate,harassment,violence,fake_news,copyright,other',
            'description' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $post = FeedPost::published()->findOrFail($postId);

        // Check if user already reported this post
        $existingReport = FeedReport::where('user_id', $user->id)
            ->where('feed_post_id', $postId)
            ->first();

        if ($existingReport) {
            return response()->json([
                'success' => false,
                'message' => 'You have already reported this post'
            ], 400);
        }

        FeedReport::create([
            'user_id' => $user->id,
            'feed_post_id' => $postId,
            'reason' => $request->reason,
            'description' => $request->description,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Post reported successfully'
        ]);
    }

    public function share(Request $request, int $postId): JsonResponse
    {
        $user = $request->user();
        $post = FeedPost::published()->findOrFail($postId);

        $post->incrementShares();

        // Award XP for sharing
        $this->gamificationService->addXP($user, 3, 'feed_share');

        return response()->json([
            'success' => true,
            'message' => 'Post shared successfully',
            'data' => [
                'shares_count' => $post->fresh()->shares_count,
            ]
        ]);
    }

    public function getUserPosts(Request $request, string $userId): JsonResponse
    {
        $user = User::findOrFail($userId);
        $limit = $request->get('limit', 20);
        $offset = $request->get('offset', 0);

        $posts = FeedPost::published()
            ->byUser($user)
            ->with(['user', 'venue', 'challenge', 'tournament', 'crew'])
            ->orderBy('published_at', 'desc')
            ->limit($limit)
            ->offset($offset)
            ->get()
            ->map(function ($post) use ($request) {
                return $this->formatPost($post, $request->user());
            });

        return response()->json([
            'success' => true,
            'data' => [
                'posts' => $posts,
                'user' => [
                    'id' => $user->id,
                    'nickname' => $user->nickname,
                    'avatar' => $user->avatar,
                ],
                'pagination' => [
                    'limit' => $limit,
                    'offset' => $offset,
                    'has_more' => $posts->count() === $limit,
                ]
            ]
        ]);
    }

    private function formatPost(FeedPost $post, User $user): array
    {
        return [
            'id' => $post->id,
            'type' => $post->type,
            'content' => $post->content,
            'media_url' => $post->media_url,
            'media_type' => $post->media_type,
            'thumbnail_url' => $post->thumbnail_url,
            'user' => [
                'id' => $post->user->id,
                'nickname' => $post->user->nickname,
                'avatar' => $post->user->avatar,
                'level' => $post->user->level ?? 1,
            ],
            'venue' => $post->venue ? [
                'id' => $post->venue->id,
                'name' => $post->venue->name,
            ] : null,
            'challenge' => $post->challenge ? [
                'id' => $post->challenge->id,
                'status' => $post->challenge->status,
            ] : null,
            'tournament' => $post->tournament ? [
                'id' => $post->tournament->id,
                'name' => $post->tournament->name,
            ] : null,
            'crew' => $post->crew ? [
                'id' => $post->crew->id,
                'name' => $post->crew->name,
            ] : null,
            'stats' => [
                'likes_count' => $post->likes_count,
                'comments_count' => $post->comments_count,
                'shares_count' => $post->shares_count,
                'views_count' => $post->views_count,
            ],
            'is_liked' => $post->isLikedBy($user),
            'published_at' => $post->published_at,
            'created_at' => $post->created_at,
        ];
    }

    private function formatComment(FeedComment $comment, User $user): array
    {
        return [
            'id' => $comment->id,
            'content' => $comment->content,
            'user' => [
                'id' => $comment->user->id,
                'nickname' => $comment->user->nickname,
                'avatar' => $comment->user->avatar,
            ],
            'likes_count' => $comment->likes_count,
            'is_liked' => $comment->isLikedBy($user),
            'is_edited' => $comment->is_edited,
            'replies' => $comment->replies->map(function ($reply) use ($user) {
                return [
                    'id' => $reply->id,
                    'content' => $reply->content,
                    'user' => [
                        'id' => $reply->user->id,
                        'nickname' => $reply->user->nickname,
                        'avatar' => $reply->user->avatar,
                    ],
                    'likes_count' => $reply->likes_count,
                    'is_liked' => $reply->isLikedBy($user),
                    'created_at' => $reply->created_at,
                ];
            }),
            'created_at' => $comment->created_at,
        ];
    }

    private function getMediaType(string $mimeType): string
    {
        if (str_starts_with($mimeType, 'image/')) {
            return 'image';
        } elseif (str_starts_with($mimeType, 'video/')) {
            return 'video';
        } elseif ($mimeType === 'image/gif') {
            return 'gif';
        }

        return 'image'; // default
    }

    private function generateVideoThumbnail(string $videoPath): ?string
    {
        // This would typically use FFmpeg or similar to generate thumbnails
        // For now, return null - this would be implemented with proper video processing
        return null;
    }
}
