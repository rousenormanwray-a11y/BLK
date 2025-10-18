<?php

namespace App\Http\Controllers;

use App\Models\FeedPost;
use App\Models\Win;
use App\Models\User;
use App\Services\AutoPostingService;
use App\Services\NotificationService;
use App\Services\SocialMediaService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class WinSharingController extends Controller
{
    protected AutoPostingService $autoPostingService;
    protected NotificationService $notificationService;
    protected SocialMediaService $socialMediaService;

    public function __construct(
        AutoPostingService $autoPostingService,
        NotificationService $notificationService,
        SocialMediaService $socialMediaService
    ) {
        $this->autoPostingService = $autoPostingService;
        $this->notificationService = $notificationService;
        $this->socialMediaService = $socialMediaService;
    }

    /**
     * Share a win to multiple platforms
     */
    public function shareWin(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'win_id' => 'required|exists:wins,id',
            'message' => 'required|string|max:500',
            'platforms' => 'required|array|min:1',
            'platforms.*' => 'in:oneshot,whatsapp,facebook,twitter,instagram,tiktok,copy_link',
            'media' => 'nullable|file|mimes:jpeg,png,jpg,gif,mp4,mov,avi,wav,mp3|max:50000',
            'media_type' => 'nullable|in:photo,video,audio'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $win = Win::findOrFail($request->get('win_id'));
        
        // Verify user owns this win
        if ($win->winner_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'You can only share your own wins'
            ], 403);
        }

        try {
            $sharedPlatforms = [];
            $mediaUrl = null;
            $mediaType = null;

            // Handle media upload if provided
            if ($request->hasFile('media')) {
                $mediaFile = $request->file('media');
                $mediaType = $request->get('media_type');
                
                $mediaUrl = $this->uploadMedia($mediaFile, $mediaType, $user);
            }

            // Share to each platform
            foreach ($request->get('platforms') as $platform) {
                $result = $this->shareToPlatform($platform, $win, $request->get('message'), $mediaUrl, $mediaType, $user);
                
                if ($result['success']) {
                    $sharedPlatforms[] = $platform;
                }
            }

            // Create OneShot feed post if selected
            if (in_array('oneshot', $request->get('platforms'))) {
                $this->createFeedPost($win, $request->get('message'), $mediaUrl, $mediaType, $user);
            }

            // Send notifications
            $this->sendShareNotifications($win, $sharedPlatforms, $user);

            // Log sharing activity
            Log::info('Win shared successfully', [
                'user_id' => $user->id,
                'win_id' => $win->id,
                'platforms' => $sharedPlatforms,
                'stake_amount' => $win->stake_amount
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Win shared successfully',
                'data' => [
                    'shared_platforms' => $sharedPlatforms,
                    'total_platforms' => count($sharedPlatforms),
                    'win_id' => $win->id,
                    'media_url' => $mediaUrl
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to share win', [
                'user_id' => $user->id,
                'win_id' => $win->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to share win',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get sharing statistics for a user
     */
    public function getSharingStats(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $stats = [
            'total_shares' => $user->feedPosts()->where('type', 'win')->count(),
            'shares_this_week' => $user->feedPosts()
                ->where('type', 'win')
                ->where('created_at', '>=', now()->subWeek())
                ->count(),
            'shares_this_month' => $user->feedPosts()
                ->where('type', 'win')
                ->where('created_at', '>=', now()->subMonth())
                ->count(),
            'most_shared_win' => $user->feedPosts()
                ->where('type', 'win')
                ->with('metadata')
                ->orderBy('likes_count', 'desc')
                ->first(),
            'average_engagement' => $user->feedPosts()
                ->where('type', 'win')
                ->avg('likes_count'),
            'total_engagement' => $user->feedPosts()
                ->where('type', 'win')
                ->sum('likes_count'),
            'viral_coefficient' => $this->calculateViralCoefficient($user)
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get trending wins for sharing inspiration
     */
    public function getTrendingWins(Request $request): JsonResponse
    {
        $trendingWins = FeedPost::where('type', 'win')
            ->where('created_at', '>=', now()->subWeek())
            ->orderBy('likes_count', 'desc')
            ->orderBy('shares_count', 'desc')
            ->limit(10)
            ->with(['user:id,nickname,avatar'])
            ->get()
            ->map(function ($post) {
                return [
                    'id' => $post->id,
                    'message' => $post->content['text'] ?? '',
                    'likes_count' => $post->likes_count,
                    'shares_count' => $post->shares_count,
                    'user' => $post->user,
                    'created_at' => $post->created_at
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $trendingWins
        ]);
    }

    /**
     * Get sharing templates
     */
    public function getSharingTemplates(Request $request): JsonResponse
    {
        $templates = [
            'victory' => [
                '🎱 Just won ₦{stake} against {opponent} at {venue}! 🔥',
                'Victory is mine! ₦{stake} in the bag! 💰',
                'Another win for the books! ₦{stake} earned! 🏆',
                'Unstoppable! ₦{stake} victory against {opponent}! ⚡'
            ],
            'rank_up' => [
                'Ranked up to #{newRank}! {tier} status unlocked! 📈',
                'Moving up in the world! #{newRank} and climbing! 🚀',
                'New rank achieved! #{newRank} and still rising! ⭐',
                'Level up! #{newRank} and getting stronger! 💪'
            ],
            'achievement' => [
                'Achievement unlocked: {achievement}! {reward} 🏅',
                'New milestone reached! {achievement} completed! 🎯',
                'Badge earned: {achievement}! {reward} 🏆',
                'Goal achieved! {achievement} unlocked! ✨'
            ],
            'crew_win' => [
                'Crew victory! Won ₦{prize} in {tournament}! 🏆',
                'Team effort pays off! ₦{prize} crew win! 👥',
                'Crew domination! ₦{prize} tournament victory! 🎯',
                'Squad goals achieved! ₦{prize} crew win! ⚡'
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $templates
        ]);
    }

    /**
     * Share to a specific platform
     */
    private function shareToPlatform(string $platform, Win $win, string $message, ?string $mediaUrl, ?string $mediaType, User $user): array
    {
        try {
            switch ($platform) {
                case 'oneshot':
                    return ['success' => true, 'message' => 'OneShot feed post created'];
                    
                case 'whatsapp':
                    return $this->socialMediaService->shareToWhatsApp($message, $mediaUrl, $user);
                    
                case 'facebook':
                    return $this->socialMediaService->shareToFacebook($message, $mediaUrl, $user);
                    
                case 'twitter':
                    return $this->socialMediaService->shareToTwitter($message, $mediaUrl, $user);
                    
                case 'instagram':
                    return $this->socialMediaService->shareToInstagram($message, $mediaUrl, $user);
                    
                case 'tiktok':
                    return $this->socialMediaService->shareToTikTok($message, $mediaUrl, $user);
                    
                case 'copy_link':
                    return ['success' => true, 'message' => 'Link copied to clipboard'];
                    
                default:
                    return ['success' => false, 'message' => 'Unsupported platform'];
            }
        } catch (\Exception $e) {
            Log::error('Failed to share to platform', [
                'platform' => $platform,
                'user_id' => $user->id,
                'win_id' => $win->id,
                'error' => $e->getMessage()
            ]);
            
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * Upload media file
     */
    private function uploadMedia($file, string $mediaType, User $user): string
    {
        $filename = 'win_shares/' . $user->id . '/' . time() . '_' . $file->getClientOriginalName();
        
        $path = Storage::disk('s3')->putFileAs(
            'win_shares/' . $user->id,
            $file,
            time() . '_' . $file->getClientOriginalName(),
            'public'
        );
        
        return Storage::disk('s3')->url($path);
    }

    /**
     * Create OneShot feed post
     */
    private function createFeedPost(Win $win, string $message, ?string $mediaUrl, ?string $mediaType, User $user): FeedPost
    {
        $content = [
            'text' => $message,
            'emoji' => '🎱'
        ];

        $metadata = [
            'win_id' => $win->id,
            'stake_amount' => $win->stake_amount,
            'opponent' => $win->opponent->nickname,
            'venue' => $win->venue->name,
            'game_type' => $win->game_type,
            'is_verified' => $win->is_verified
        ];

        if ($mediaUrl) {
            $metadata['media_url'] = $mediaUrl;
            $metadata['media_type'] = $mediaType;
        }

        return FeedPost::create([
            'user_id' => $user->id,
            'type' => 'win',
            'content' => $content,
            'metadata' => $metadata,
            'media_url' => $mediaUrl,
            'media_type' => $mediaType,
            'is_public' => true,
            'status' => FeedPost::STATUS_PUBLISHED,
            'published_at' => now()
        ]);
    }

    /**
     * Send share notifications
     */
    private function sendShareNotifications(Win $win, array $sharedPlatforms, User $user): void
    {
        // Notify followers about the share
        $this->notificationService->notifyFollowers($user, 'win_shared', [
            'win_id' => $win->id,
            'stake_amount' => $win->stake_amount,
            'platforms' => $sharedPlatforms
        ]);

        // Notify opponent about the share
        if ($win->opponent_id) {
            $this->notificationService->notifyUser($win->opponent, 'opponent_shared_win', [
                'winner' => $user->nickname,
                'stake_amount' => $win->stake_amount,
                'win_id' => $win->id
            ]);
        }
    }

    /**
     * Calculate viral coefficient
     */
    private function calculateViralCoefficient(User $user): float
    {
        $totalShares = $user->feedPosts()->where('type', 'win')->count();
        $totalEngagement = $user->feedPosts()->where('type', 'win')->sum('likes_count');
        
        if ($totalShares === 0) return 0;
        
        return round($totalEngagement / $totalShares, 2);
    }
}
