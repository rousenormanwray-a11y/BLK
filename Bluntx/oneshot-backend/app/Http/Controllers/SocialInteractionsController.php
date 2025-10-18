<?php

namespace App\Http\Controllers;

use App\Models\FeedPost;
use App\Models\FeedLike;
use App\Models\FeedComment;
use App\Models\CommentLike;
use App\Models\User;
use App\Models\FeedShare;
use App\Models\FeedBookmark;
use App\Models\Follow;
use App\Services\GamificationService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SocialInteractionsController extends Controller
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
     * Like/Unlike a feed post
     */
    public function likePost(Request $request, int $postId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'reaction_type' => 'nullable|in:like,unlike,fire,king,target,strong,celebrate,trophy,star'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid reaction type',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $post = FeedPost::findOrFail($postId);
        $reactionType = $request->get('reaction_type', 'like');

        DB::beginTransaction();
        try {
            $existingLike = FeedLike::where('user_id', $user->id)
                ->where('feed_post_id', $post->id)
                ->first();

            if ($existingLike) {
                // Unlike
                $existingLike->delete();
                $post->decrement('likes_count');
                $isLiked = false;
            } else {
                // Like
                FeedLike::create([
                    'user_id' => $user->id,
                    'feed_post_id' => $post->id,
                    'reaction_type' => $reactionType,
                    'emoji' => FeedLike::REACTION_TYPES[$reactionType] ?? '❤️'
                ]);
                $post->increment('likes_count');
                $isLiked = true;

                // Award XP for engagement
                $this->gamificationService->addXP($user, 2, 'post_liked');

                // Notify post owner (if not self)
                if ($post->user_id !== $user->id) {
                    $this->notificationService->sendNotification(
                        $post->user,
                        'post_liked',
                        [
                            'title' => "{$user->nickname} liked your post",
                            'body' => "Your post received a new like!",
                            'data' => [
                                'post_id' => $post->id,
                                'liker_id' => $user->id,
                                'reaction_type' => $reactionType
                            ]
                        ]
                    );
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => $isLiked ? 'Post liked successfully' : 'Post unliked successfully',
                'data' => [
                    'is_liked' => $isLiked,
                    'likes_count' => $post->fresh()->likes_count,
                    'reaction_type' => $reactionType
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error liking post: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update like status'
            ], 500);
        }
    }

    /**
     * Add a custom reaction to a post
     */
    public function addReaction(Request $request, int $postId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'emoji' => 'required|string|max:10'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid emoji',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $post = FeedPost::findOrFail($postId);
        $emoji = $request->emoji;

        // Check if user already reacted with this emoji
        $existingReaction = FeedLike::where('user_id', $user->id)
            ->where('feed_post_id', $post->id)
            ->where('emoji', $emoji)
            ->first();

        if ($existingReaction) {
            return response()->json([
                'success' => false,
                'message' => 'You already reacted with this emoji'
            ], 400);
        }

        // Create new reaction
        $reaction = FeedLike::create([
            'user_id' => $user->id,
            'feed_post_id' => $post->id,
            'reaction_type' => 'custom',
            'emoji' => $emoji
        ]);

        $post->increment('likes_count');

        // Award XP for engagement
        $this->gamificationService->addXP($user, 3, 'custom_reaction');

        return response()->json([
            'success' => true,
            'message' => 'Reaction added successfully',
            'data' => [
                'reaction' => $reaction,
                'likes_count' => $post->fresh()->likes_count
            ]
        ]);
    }

    /**
     * Add comment to a post
     */
    public function addComment(Request $request, int $postId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'content' => 'required|string|min:1|max:500',
            'parent_id' => 'nullable|exists:feed_comments,id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $post = FeedPost::findOrFail($postId);
        $parentId = $request->get('parent_id');

        DB::beginTransaction();
        try {
            // Create comment
            $comment = FeedComment::create([
                'user_id' => $user->id,
                'feed_post_id' => $post->id,
                'parent_id' => $parentId,
                'content' => $request->content,
                'status' => FeedComment::STATUS_ACTIVE
            ]);

            // Update post comments count
            $post->increment('comments_count');

            // If this is a reply, increment parent comment replies count
            if ($parentId) {
                FeedComment::where('id', $parentId)->increment('replies_count');
            }

            // Award XP for engagement
            $this->gamificationService->addXP($user, 5, 'comment_added');

            // Notify post owner (if not self)
            if ($post->user_id !== $user->id) {
                $this->notificationService->sendNotification(
                    $post->user,
                    'post_commented',
                    [
                        'title' => "{$user->nickname} commented on your post",
                        'body' => substr($request->content, 0, 100) . '...',
                        'data' => [
                            'post_id' => $post->id,
                            'comment_id' => $comment->id,
                            'commenter_id' => $user->id
                        ]
                    ]
                );
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Comment added successfully',
                'data' => [
                    'comment' => $comment->load('user'),
                    'comments_count' => $post->fresh()->comments_count
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error adding comment: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to add comment'
            ], 500);
        }
    }

    /**
     * Get comments for a post
     */
    public function getComments(Request $request, int $postId): JsonResponse
    {
        $page = $request->get('page', 1);
        $limit = $request->get('limit', 20);
        $user = $request->user();

        $comments = FeedComment::active()
            ->topLevel()
            ->where('feed_post_id', $postId)
            ->with([
                'user:id,nickname,avatar,tier,is_verified',
                'replies' => function ($query) {
                    $query->active()->with('user:id,nickname,avatar,tier,is_verified');
                }
            ])
            ->orderBy('created_at', 'desc')
            ->paginate($limit, ['*'], 'page', $page);

        // Add like status for current user
        $comments->getCollection()->transform(function ($comment) use ($user) {
            $comment->is_liked = $comment->isLikedBy($user);
            $comment->time_ago = $comment->time_ago;
            $comment->formatted_content = $comment->formatted_content;
            
            // Add like status for replies
            if ($comment->replies) {
                $comment->replies->transform(function ($reply) use ($user) {
                    $reply->is_liked = $reply->isLikedBy($user);
                    $reply->time_ago = $reply->time_ago;
                    $reply->formatted_content = $reply->formatted_content;
                    return $reply;
                });
            }
            
            return $comment;
        });

        return response()->json([
            'success' => true,
            'data' => [
                'comments' => $comments->items(),
                'pagination' => [
                    'current_page' => $comments->currentPage(),
                    'last_page' => $comments->lastPage(),
                    'per_page' => $comments->perPage(),
                    'total' => $comments->total(),
                    'has_more' => $comments->hasMorePages()
                ]
            ]
        ]);
    }

    /**
     * Like/Unlike a comment
     */
    public function likeComment(Request $request, int $commentId): JsonResponse
    {
        $user = $request->user();
        $comment = FeedComment::findOrFail($commentId);

        DB::beginTransaction();
        try {
            $existingLike = CommentLike::where('user_id', $user->id)
                ->where('comment_id', $comment->id)
                ->first();

            if ($existingLike) {
                // Unlike
                $existingLike->delete();
                $comment->decrementLikes();
                $isLiked = false;
            } else {
                // Like
                CommentLike::create([
                    'user_id' => $user->id,
                    'comment_id' => $comment->id
                ]);
                $comment->incrementLikes();
                $isLiked = true;

                // Award XP for engagement
                $this->gamificationService->addXP($user, 1, 'comment_liked');

                // Notify comment owner (if not self)
                if ($comment->user_id !== $user->id) {
                    $this->notificationService->sendNotification(
                        $comment->user,
                        'comment_liked',
                        [
                            'title' => "{$user->nickname} liked your comment",
                            'body' => "Your comment received a new like!",
                            'data' => [
                                'comment_id' => $comment->id,
                                'liker_id' => $user->id
                            ]
                        ]
                    );
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => $isLiked ? 'Comment liked successfully' : 'Comment unliked successfully',
                'data' => [
                    'is_liked' => $isLiked,
                    'likes_count' => $comment->fresh()->likes_count
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error liking comment: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update like status'
            ], 500);
        }
    }

    /**
     * Share a post
     */
    public function sharePost(Request $request, int $postId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'platform' => 'nullable|in:internal,facebook,twitter,whatsapp,telegram,copy_link'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid platform',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $post = FeedPost::findOrFail($postId);
        $platform = $request->get('platform', 'internal');

        DB::beginTransaction();
        try {
            // Create share record
            FeedShare::create([
                'user_id' => $user->id,
                'feed_post_id' => $post->id,
                'platform' => $platform,
                'shared_at' => now()
            ]);

            // Update post shares count
            $post->increment('shares_count');

            // Award XP for engagement
            $this->gamificationService->addXP($user, 3, 'post_shared');

            // Notify post owner (if not self)
            if ($post->user_id !== $user->id) {
                $this->notificationService->sendNotification(
                    $post->user,
                    'post_shared',
                    [
                        'title' => "{$user->nickname} shared your post",
                        'body' => "Your post was shared on {$platform}!",
                        'data' => [
                            'post_id' => $post->id,
                            'sharer_id' => $user->id,
                            'platform' => $platform
                        ]
                    ]
                );
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Post shared successfully',
                'data' => [
                    'shares_count' => $post->fresh()->shares_count,
                    'platform' => $platform
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error sharing post: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to share post'
            ], 500);
        }
    }

    /**
     * Bookmark/Unbookmark a post
     */
    public function bookmarkPost(Request $request, int $postId): JsonResponse
    {
        $user = $request->user();
        $post = FeedPost::findOrFail($postId);

        DB::beginTransaction();
        try {
            $existingBookmark = FeedBookmark::where('user_id', $user->id)
                ->where('feed_post_id', $post->id)
                ->first();

            if ($existingBookmark) {
                // Unbookmark
                $existingBookmark->delete();
                $isBookmarked = false;
            } else {
                // Bookmark
                FeedBookmark::create([
                    'user_id' => $user->id,
                    'feed_post_id' => $post->id,
                    'bookmarked_at' => now()
                ]);
                $isBookmarked = true;

                // Award XP for engagement
                $this->gamificationService->addXP($user, 1, 'post_bookmarked');
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => $isBookmarked ? 'Post bookmarked successfully' : 'Post removed from bookmarks',
                'data' => [
                    'is_bookmarked' => $isBookmarked
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error bookmarking post: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update bookmark status'
            ], 500);
        }
    }

    /**
     * Follow/Unfollow a user
     */
    public function followUser(Request $request, int $userId): JsonResponse
    {
        $user = $request->user();
        $targetUser = User::findOrFail($userId);

        if ($user->id === $targetUser->id) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot follow yourself'
            ], 400);
        }

        DB::beginTransaction();
        try {
            $existingFollow = Follow::where('follower_id', $user->id)
                ->where('following_id', $targetUser->id)
                ->first();

            if ($existingFollow) {
                // Unfollow
                $existingFollow->delete();
                $isFollowing = false;
                
                // Update follower counts
                $user->decrement('following_count');
                $targetUser->decrement('followers_count');
            } else {
                // Follow
                Follow::create([
                    'follower_id' => $user->id,
                    'following_id' => $targetUser->id,
                    'status' => 'accepted',
                    'followed_at' => now()
                ]);
                $isFollowing = true;
                
                // Update follower counts
                $user->increment('following_count');
                $targetUser->increment('followers_count');

                // Award XP for engagement
                $this->gamificationService->addXP($user, 5, 'user_followed');

                // Notify target user
                $this->notificationService->sendNotification(
                    $targetUser,
                    'user_followed',
                    [
                        'title' => "{$user->nickname} started following you",
                        'body' => "You have a new follower!",
                        'data' => [
                            'follower_id' => $user->id,
                            'follower_nickname' => $user->nickname
                        ]
                    ]
                );
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => $isFollowing ? 'User followed successfully' : 'User unfollowed successfully',
                'data' => [
                    'is_following' => $isFollowing,
                    'followers_count' => $targetUser->fresh()->followers_count,
                    'following_count' => $user->fresh()->following_count
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error following user: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update follow status'
            ], 500);
        }
    }

    /**
     * Get user's bookmarked posts
     */
    public function getBookmarks(Request $request): JsonResponse
    {
        $user = $request->user();
        $page = $request->get('page', 1);
        $limit = $request->get('limit', 20);

        $bookmarks = FeedBookmark::where('user_id', $user->id)
            ->with([
                'feedPost' => function ($query) {
                    $query->with([
                        'user:id,nickname,avatar,tier,is_verified',
                        'venue:id,name,city',
                        'challenge:id,status,stake_amount',
                        'tournament:id,name,prize_pool',
                        'crew:id,name,color'
                    ]);
                }
            ])
            ->orderBy('bookmarked_at', 'desc')
            ->paginate($limit, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => [
                'bookmarks' => $bookmarks->items(),
                'pagination' => [
                    'current_page' => $bookmarks->currentPage(),
                    'last_page' => $bookmarks->lastPage(),
                    'per_page' => $bookmarks->perPage(),
                    'total' => $bookmarks->total(),
                    'has_more' => $bookmarks->hasMorePages()
                ]
            ]
        ]);
    }
}
