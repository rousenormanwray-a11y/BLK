<?php

namespace App\Services;

use App\Models\User;
use App\Models\Shoutout;
use App\Models\FeedPost;
use App\Models\UserBadge;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;

class ShoutoutService
{
    /**
     * Shoutout cost
     */
    const SHOUTOUT_COST = 500; // ₦500

    /**
     * Maximum audio duration in seconds
     */
    const MAX_AUDIO_DURATION = 15;

    /**
     * Hype King badge threshold (shoutouts received)
     */
    const HYPE_KING_THRESHOLD = 100;

    /**
     * Create a new shoutout
     */
    public function createShoutout(array $data): array
    {
        DB::beginTransaction();

        try {
            $user = User::findOrFail($data['user_id']);
            $targetUser = User::findOrFail($data['target_user_id']);

            // Check if user can afford shoutout
            if (!$user->wallet || $user->wallet->cash_balance < self::SHOUTOUT_COST) {
                throw new \Exception('Insufficient balance for shoutout (₦500 required)');
            }

            // Validate audio file
            if (isset($data['audio_file'])) {
                $this->validateAudioFile($data['audio_file']);
            }

            // Deduct shoutout cost
            $user->wallet->decrement('cash_balance', self::SHOUTOUT_COST);

            // Upload audio file if provided
            $audioUrl = null;
            if (isset($data['audio_file'])) {
                $audioUrl = $this->uploadAudioFile($data['audio_file'], $user->id);
            }

            // Create shoutout record
            $shoutout = Shoutout::create([
                'user_id' => $user->id,
                'target_user_id' => $targetUser->id,
                'message' => $data['message'] ?? null,
                'audio_url' => $audioUrl,
                'audio_duration' => $data['audio_duration'] ?? null,
                'cost' => self::SHOUTOUT_COST,
                'status' => 'active',
                'expires_at' => now()->addDays(7) // Shoutouts expire after 7 days
            ]);

            // Create golden border feed post
            $feedPost = $this->createShoutoutFeedPost($shoutout);

            // Log transaction
            DB::table('transactions')->insert([
                'user_id' => $user->id,
                'type' => 'shoutout',
                'amount' => -self::SHOUTOUT_COST,
                'description' => "Shoutout to @{$targetUser->username}",
                'reference' => "SHOUTOUT_{$shoutout->id}",
                'status' => 'completed',
                'created_at' => now(),
                'updated_at' => now()
            ]);

            // Check for Hype King badge eligibility
            $this->checkHypeKingBadge($targetUser);

            DB::commit();

            Log::info('Shoutout created', [
                'shoutout_id' => $shoutout->id,
                'user_id' => $user->id,
                'target_user_id' => $targetUser->id,
                'feed_post_id' => $feedPost->id
            ]);

            return [
                'success' => true,
                'shoutout_id' => $shoutout->id,
                'feed_post_id' => $feedPost->id,
                'message' => 'Shoutout created successfully!'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to create shoutout', [
                'data' => $data,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Create golden border feed post for shoutout
     */
    protected function createShoutoutFeedPost(Shoutout $shoutout): FeedPost
    {
        $user = $shoutout->user;
        $targetUser = $shoutout->targetUser;

        $content = [
            'type' => 'shoutout',
            'shoutout_id' => $shoutout->id,
            'message' => $shoutout->message,
            'audio_url' => $shoutout->audio_url,
            'audio_duration' => $shoutout->audio_duration,
            'target_user' => [
                'id' => $targetUser->id,
                'username' => $targetUser->username,
                'name' => $targetUser->name,
                'avatar' => $targetUser->avatar
            ]
        ];

        return FeedPost::create([
            'user_id' => $user->id,
            'content' => $content,
            'type' => 'shoutout',
            'is_premium' => true, // Golden border
            'premium_type' => 'shoutout',
            'visibility' => 'public',
            'status' => 'active'
        ]);
    }

    /**
     * Validate audio file
     */
    protected function validateAudioFile($audioFile): void
    {
        // Check file size (max 5MB)
        if ($audioFile->getSize() > 5 * 1024 * 1024) {
            throw new \Exception('Audio file too large. Maximum size is 5MB.');
        }

        // Check file type
        $allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/ogg'];
        if (!in_array($audioFile->getMimeType(), $allowedTypes)) {
            throw new \Exception('Invalid audio file type. Allowed types: MP3, WAV, OGG.');
        }

        // Note: Audio duration validation would require additional processing
        // This is a simplified validation
    }

    /**
     * Upload audio file to storage
     */
    protected function uploadAudioFile($audioFile, int $userId): string
    {
        $filename = 'shoutout_' . $userId . '_' . time() . '.' . $audioFile->getClientOriginalExtension();
        $path = $audioFile->storeAs('shoutouts', $filename, 's3');
        
        return Storage::disk('s3')->url($path);
    }

    /**
     * Check for Hype King badge eligibility
     */
    protected function checkHypeKingBadge(User $user): void
    {
        $shoutoutsReceived = Shoutout::where('target_user_id', $user->id)
            ->where('status', 'active')
            ->count();

        if ($shoutoutsReceived >= self::HYPE_KING_THRESHOLD) {
            // Check if user already has the badge
            $existingBadge = UserBadge::where('user_id', $user->id)
                ->where('badge_id', 'hype_king')
                ->first();

            if (!$existingBadge) {
                // Award Hype King badge
                UserBadge::create([
                    'user_id' => $user->id,
                    'badge_id' => 'hype_king',
                    'earned_at' => now(),
                    'earned_for' => 'Received 100+ shoutouts'
                ]);

                // Create achievement feed post
                $this->createBadgeFeedPost($user, 'hype_king');

                Log::info('Hype King badge awarded', [
                    'user_id' => $user->id,
                    'shoutouts_received' => $shoutoutsReceived
                ]);
            }
        }
    }

    /**
     * Create badge achievement feed post
     */
    protected function createBadgeFeedPost(User $user, string $badgeId): void
    {
        $content = [
            'type' => 'badge_earned',
            'badge_id' => $badgeId,
            'badge_name' => 'Hype King',
            'description' => 'Received 100+ shoutouts from other players!'
        ];

        FeedPost::create([
            'user_id' => $user->id,
            'content' => $content,
            'type' => 'badge_earned',
            'is_premium' => true,
            'premium_type' => 'badge',
            'visibility' => 'public',
            'status' => 'active'
        ]);
    }

    /**
     * Get user's shoutout statistics
     */
    public function getUserShoutoutStats(int $userId): array
    {
        $shoutoutsGiven = Shoutout::where('user_id', $userId)->count();
        $shoutoutsReceived = Shoutout::where('target_user_id', $userId)->count();
        $totalSpent = Shoutout::where('user_id', $userId)->sum('cost');
        $hasHypeKingBadge = UserBadge::where('user_id', $userId)
            ->where('badge_id', 'hype_king')
            ->exists();

        return [
            'shoutouts_given' => $shoutoutsGiven,
            'shoutouts_received' => $shoutoutsReceived,
            'total_spent' => $totalSpent,
            'has_hype_king_badge' => $hasHypeKingBadge,
            'hype_king_progress' => min($shoutoutsReceived, self::HYPE_KING_THRESHOLD),
            'hype_king_threshold' => self::HYPE_KING_THRESHOLD
        ];
    }

    /**
     * Get shoutout feed posts
     */
    public function getShoutoutFeedPosts(int $limit = 20): array
    {
        $posts = FeedPost::where('type', 'shoutout')
            ->where('status', 'active')
            ->with(['user', 'targetUser'])
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();

        return $posts->map(function ($post) {
            return [
                'id' => $post->id,
                'user' => [
                    'id' => $post->user->id,
                    'username' => $post->user->username,
                    'name' => $post->user->name,
                    'avatar' => $post->user->avatar
                ],
                'target_user' => $post->content['target_user'] ?? null,
                'message' => $post->content['message'] ?? null,
                'audio_url' => $post->content['audio_url'] ?? null,
                'audio_duration' => $post->content['audio_duration'] ?? null,
                'created_at' => $post->created_at,
                'is_premium' => $post->is_premium,
                'premium_type' => $post->premium_type
            ];
        })->toArray();
    }

    /**
     * Get user's shoutout history
     */
    public function getUserShoutoutHistory(int $userId, string $type = 'all'): array
    {
        $query = Shoutout::where(function ($q) use ($userId, $type) {
            if ($type === 'given' || $type === 'all') {
                $q->orWhere('user_id', $userId);
            }
            if ($type === 'received' || $type === 'all') {
                $q->orWhere('target_user_id', $userId);
            }
        });

        $shoutouts = $query->with(['user', 'targetUser'])
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get();

        return $shoutouts->map(function ($shoutout) use ($userId) {
            $isGiven = $shoutout->user_id === $userId;
            
            return [
                'id' => $shoutout->id,
                'type' => $isGiven ? 'given' : 'received',
                'user' => $isGiven ? $shoutout->targetUser : $shoutout->user,
                'message' => $shoutout->message,
                'audio_url' => $shoutout->audio_url,
                'audio_duration' => $shoutout->audio_duration,
                'cost' => $shoutout->cost,
                'created_at' => $shoutout->created_at,
                'expires_at' => $shoutout->expires_at,
                'status' => $shoutout->status
            ];
        })->toArray();
    }

    /**
     * Clean up expired shoutouts
     */
    public function cleanupExpiredShoutouts(): int
    {
        $expiredShoutouts = Shoutout::where('expires_at', '<', now())
            ->where('status', 'active')
            ->get();

        $count = 0;
        foreach ($expiredShoutouts as $shoutout) {
            // Update shoutout status
            $shoutout->update(['status' => 'expired']);

            // Update related feed post
            FeedPost::where('type', 'shoutout')
                ->where('content->shoutout_id', $shoutout->id)
                ->update(['status' => 'expired']);

            $count++;
        }

        Log::info('Expired shoutouts cleaned up', ['count' => $count]);
        return $count;
    }

    /**
     * Get shoutout analytics
     */
    public function getShoutoutAnalytics(): array
    {
        $totalShoutouts = Shoutout::count();
        $activeShoutouts = Shoutout::where('status', 'active')->count();
        $totalRevenue = Shoutout::sum('cost');
        $averageShoutoutsPerUser = User::whereHas('shoutoutsGiven')->count() > 0 
            ? $totalShoutouts / User::whereHas('shoutoutsGiven')->count() 
            : 0;
        $hypeKingBadges = UserBadge::where('badge_id', 'hype_king')->count();

        return [
            'total_shoutouts' => $totalShoutouts,
            'active_shoutouts' => $activeShoutouts,
            'total_revenue' => $totalRevenue,
            'average_shoutouts_per_user' => round($averageShoutoutsPerUser, 2),
            'hype_king_badges_awarded' => $hypeKingBadges,
            'shoutout_cost' => self::SHOUTOUT_COST
        ];
    }
}

