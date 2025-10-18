<?php

namespace App\Services;

use App\Models\User;
use App\Models\FeedPost;
use App\Models\AutoPostingSettings;
use App\Models\Challenge;
use App\Models\CrewBattle;
use App\Models\RewardChest;
use App\Models\InsuranceClaim;
use App\Models\Achievement;
use App\Services\GamificationService;
use App\Services\NotificationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Queue;
use Carbon\Carbon;

class AutoPostingService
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
     * Auto-post win to feed
     */
    public function autoPostWin(User $user, array $winData): ?FeedPost
    {
        $settings = $this->getUserSettings($user);
        
        if (!$settings->autoPostWins) {
            return null;
        }

        // Check minimum stake requirement
        if ($winData['stake_amount'] < $settings->winPostMinStake) {
            return null;
        }

        // Build post content
        $content = $this->buildWinPostContent($settings, $winData);
        $metadata = $this->buildWinPostMetadata($settings, $winData);

        // Create the post
        $post = $this->createFeedPost($user, 'win', $content, $metadata, $settings);

        // Queue notification if enabled
        if ($settings->notifyOnAutoPost) {
            $this->queueNotification($user, 'auto_post_created', [
                'post_type' => 'win',
                'post_id' => $post->id
            ]);
        }

        return $post;
    }

    /**
     * Auto-post rank up to feed
     */
    public function autoPostRankUp(User $user, array $rankData): ?FeedPost
    {
        $settings = $this->getUserSettings($user);
        
        if (!$settings->autoPostRankUps) {
            return null;
        }

        // Check minimum rank change requirement
        if ($rankData['rank_change'] < $settings->rankUpPostMinChange) {
            return null;
        }

        // Build post content
        $content = $this->buildRankUpPostContent($settings, $rankData);
        $metadata = $this->buildRankUpPostMetadata($settings, $rankData);

        // Create the post
        $post = $this->createFeedPost($user, 'rank_up', $content, $metadata, $settings);

        // Queue notification if enabled
        if ($settings->notifyOnAutoPost) {
            $this->queueNotification($user, 'auto_post_created', [
                'post_type' => 'rank_up',
                'post_id' => $post->id
            ]);
        }

        return $post;
    }

    /**
     * Auto-post challenge acceptance to feed
     */
    public function autoPostChallengeAccepted(User $user, Challenge $challenge): ?FeedPost
    {
        $settings = $this->getUserSettings($user);
        
        if (!$settings->autoPostChallenges) {
            return null;
        }

        // Check if challenge type is enabled
        if (!in_array($challenge->type, $settings->challengePostTypes)) {
            return null;
        }

        // Build post content
        $content = $this->buildChallengePostContent($settings, $challenge);
        $metadata = $this->buildChallengePostMetadata($settings, $challenge);

        // Create the post
        $post = $this->createFeedPost($user, 'challenge_accepted', $content, $metadata, $settings);

        // Queue notification if enabled
        if ($settings->notifyOnAutoPost) {
            $this->queueNotification($user, 'auto_post_created', [
                'post_type' => 'challenge_accepted',
                'post_id' => $post->id
            ]);
        }

        return $post;
    }

    /**
     * Auto-post reward chest opening to feed
     */
    public function autoPostRewardChest(User $user, RewardChest $chest): ?FeedPost
    {
        $settings = $this->getUserSettings($user);
        
        if (!$settings->autoPostRewardChests) {
            return null;
        }

        // Check minimum value requirement
        if ($chest->total_value < $settings->chestPostMinValue) {
            return null;
        }

        // Build post content
        $content = $this->buildRewardChestPostContent($settings, $chest);
        $metadata = $this->buildRewardChestPostMetadata($settings, $chest);

        // Create the post
        $post = $this->createFeedPost($user, 'reward_chest', $content, $metadata, $settings);

        // Queue notification if enabled
        if ($settings->notifyOnAutoPost) {
            $this->queueNotification($user, 'auto_post_created', [
                'post_type' => 'reward_chest',
                'post_id' => $post->id
            ]);
        }

        return $post;
    }

    /**
     * Auto-post insurance claim to feed
     */
    public function autoPostInsuranceClaim(User $user, InsuranceClaim $claim): ?FeedPost
    {
        $settings = $this->getUserSettings($user);
        
        if (!$settings->autoPostInsuranceClaims) {
            return null;
        }

        // Check minimum amount requirement
        if ($claim->claim_amount < $settings->claimPostMinAmount) {
            return null;
        }

        // Build post content
        $content = $this->buildInsuranceClaimPostContent($settings, $claim);
        $metadata = $this->buildInsuranceClaimPostMetadata($settings, $claim);

        // Create the post
        $post = $this->createFeedPost($user, 'insurance_claim', $content, $metadata, $settings);

        // Queue notification if enabled
        if ($settings->notifyOnAutoPost) {
            $this->queueNotification($user, 'auto_post_created', [
                'post_type' => 'insurance_claim',
                'post_id' => $post->id
            ]);
        }

        return $post;
    }

    /**
     * Auto-post crew win to feed
     */
    public function autoPostCrewWin(User $user, CrewBattle $battle): ?FeedPost
    {
        $settings = $this->getUserSettings($user);
        
        if (!$settings->autoPostCrewWins) {
            return null;
        }

        // Check minimum prize requirement
        if ($battle->prize_pool < $settings->crewWinPostMinPrize) {
            return null;
        }

        // Build post content
        $content = $this->buildCrewWinPostContent($settings, $battle);
        $metadata = $this->buildCrewWinPostMetadata($settings, $battle);

        // Create the post
        $post = $this->createFeedPost($user, 'crew_win', $content, $metadata, $settings);

        // Queue notification if enabled
        if ($settings->notifyOnAutoPost) {
            $this->queueNotification($user, 'auto_post_created', [
                'post_type' => 'crew_win',
                'post_id' => $post->id
            ]);
        }

        return $post;
    }

    /**
     * Auto-post achievement to feed
     */
    public function autoPostAchievement(User $user, Achievement $achievement): ?FeedPost
    {
        $settings = $this->getUserSettings($user);
        
        if (!$settings->autoPostAchievements) {
            return null;
        }

        // Check if achievement type is enabled
        if (!in_array($achievement->type, $settings->achievementPostTypes)) {
            return null;
        }

        // Build post content
        $content = $this->buildAchievementPostContent($settings, $achievement);
        $metadata = $this->buildAchievementPostMetadata($settings, $achievement);

        // Create the post
        $post = $this->createFeedPost($user, 'achievement', $content, $metadata, $settings);

        // Queue notification if enabled
        if ($settings->notifyOnAutoPost) {
            $this->queueNotification($user, 'auto_post_created', [
                'post_type' => 'achievement',
                'post_id' => $post->id
            ]);
        }

        return $post;
    }

    /**
     * Get user's auto-posting settings
     */
    private function getUserSettings(User $user): AutoPostingSettings
    {
        return AutoPostingSettings::firstOrCreate(
            ['user_id' => $user->id],
            $this->getDefaultSettings($user)
        );
    }

    /**
     * Get default auto-posting settings
     */
    private function getDefaultSettings(User $user): array
    {
        return [
            'user_id' => $user->id,
            'autoPostWins' => true,
            'winPostMinStake' => 1000,
            'winPostIncludeOpponent' => true,
            'winPostIncludeVenue' => true,
            'winPostIncludeMedia' => true,
            'winPostCustomMessage' => 'Just won ₦{stake} against {opponent} at {venue}! 🎱',
            
            'autoPostRankUps' => true,
            'rankUpPostMinChange' => 5,
            'rankUpPostIncludeTier' => true,
            'rankUpPostIncludeAchievements' => true,
            'rankUpPostCustomMessage' => 'Ranked up to #{newRank}! {tier} status unlocked! 📈',
            
            'autoPostChallenges' => true,
            'challengePostTypes' => ['competitive', 'high_stakes'],
            'challengePostIncludeStake' => true,
            'challengePostCustomMessage' => 'Challenge accepted! {stake} stake on {gameType} 🎯',
            
            'autoPostRewardChests' => true,
            'chestPostMinValue' => 500,
            'chestPostIncludeItems' => true,
            'chestPostCustomMessage' => 'Opened a {chestType} chest! Found {rewardAmount} {rewardType}! 🎁',
            
            'autoPostInsuranceClaims' => false,
            'claimPostMinAmount' => 5000,
            'claimPostIncludeStatus' => true,
            'claimPostCustomMessage' => 'Insurance claim submitted for ₦{amount} - {reason} 🛡️',
            
            'autoPostCrewWins' => true,
            'crewWinPostMinPrize' => 10000,
            'crewWinPostIncludeMembers' => true,
            'crewWinPostCustomMessage' => 'Crew victory! Won ₦{prize} in {tournament}! 🏆',
            
            'autoPostAchievements' => true,
            'achievementPostTypes' => ['milestone', 'special'],
            'achievementPostIncludeRewards' => true,
            'achievementPostCustomMessage' => 'Achievement unlocked: {achievement}! {reward} 🏅',
            
            'autoPostDelay' => 5,
            'autoPostPrivacy' => 'public',
            'autoPostHashtags' => true,
            'autoPostEmojis' => true,
            'autoPostLocation' => true,
            
            'notifyOnAutoPost' => true,
            'notifyOnEngagement' => true
        ];
    }

    /**
     * Create feed post with delay
     */
    private function createFeedPost(User $user, string $type, array $content, array $metadata, AutoPostingSettings $settings): FeedPost
    {
        // Add delay if specified
        if ($settings->autoPostDelay > 0) {
            Queue::later(
                Carbon::now()->addSeconds($settings->autoPostDelay),
                new \App\Jobs\CreateAutoPost($user, $type, $content, $metadata, $settings)
            );
            return null; // Post will be created later
        }

        return $this->createPostNow($user, $type, $content, $metadata, $settings);
    }

    /**
     * Create post immediately
     */
    private function createPostNow(User $user, string $type, array $content, array $metadata, AutoPostingSettings $settings): FeedPost
    {
        return FeedPost::create([
            'user_id' => $user->id,
            'type' => $type,
            'content' => $content,
            'metadata' => $metadata,
            'is_public' => $settings->autoPostPrivacy === 'public',
            'is_friends_only' => $settings->autoPostPrivacy === 'friends',
            'is_crew_only' => $settings->autoPostPrivacy === 'crew',
            'status' => FeedPost::STATUS_PUBLISHED,
            'published_at' => now()
        ]);
    }

    /**
     * Build win post content
     */
    private function buildWinPostContent(AutoPostingSettings $settings, array $winData): array
    {
        $message = $settings->winPostCustomMessage;
        
        // Replace placeholders
        $message = str_replace('{stake}', number_format($winData['stake_amount']), $message);
        $message = str_replace('{opponent}', $winData['opponent'] ?? 'Unknown', $message);
        $message = str_replace('{venue}', $winData['venue'] ?? 'Unknown Venue', $message);
        $message = str_replace('{gameType}', $winData['game_type'] ?? 'Unknown Game', $message);

        $content = [
            'text' => $message,
            'emoji' => $settings->autoPostEmojis ? '🎱' : null
        ];

        // Add hashtags if enabled
        if ($settings->autoPostHashtags) {
            $content['hashtags'] = ['#OneShot', '#Victory', '#Snooker'];
        }

        return $content;
    }

    /**
     * Build win post metadata
     */
    private function buildWinPostMetadata(AutoPostingSettings $settings, array $winData): array
    {
        $metadata = [
            'stakeAmount' => $winData['stake_amount'],
            'gameType' => $winData['game_type'] ?? 'Unknown Game'
        ];

        if ($settings->winPostIncludeOpponent && isset($winData['opponent'])) {
            $metadata['opponent'] = $winData['opponent'];
        }

        if ($settings->winPostIncludeVenue && isset($winData['venue'])) {
            $metadata['venue'] = $winData['venue'];
        }

        if ($settings->winPostIncludeMedia && isset($winData['media_url'])) {
            $metadata['mediaUrl'] = $winData['media_url'];
            $metadata['mediaType'] = $winData['media_type'] ?? 'photo';
        }

        if ($settings->autoPostLocation && isset($winData['location'])) {
            $metadata['location'] = $winData['location'];
        }

        return $metadata;
    }

    /**
     * Build rank up post content
     */
    private function buildRankUpPostContent(AutoPostingSettings $settings, array $rankData): array
    {
        $message = $settings->rankUpPostCustomMessage;
        
        // Replace placeholders
        $message = str_replace('{newRank}', $rankData['new_rank'], $message);
        $message = str_replace('{oldRank}', $rankData['old_rank'], $message);
        $message = str_replace('{tier}', $rankData['tier'] ?? 'Unknown', $message);
        $message = str_replace('{achievements}', implode(', ', $rankData['achievements'] ?? []), $message);

        $content = [
            'text' => $message,
            'emoji' => $settings->autoPostEmojis ? '📈' : null
        ];

        // Add hashtags if enabled
        if ($settings->autoPostHashtags) {
            $content['hashtags'] = ['#OneShot', '#RankUp', '#Progress'];
        }

        return $content;
    }

    /**
     * Build rank up post metadata
     */
    private function buildRankUpPostMetadata(AutoPostingSettings $settings, array $rankData): array
    {
        $metadata = [
            'oldRank' => $rankData['old_rank'],
            'newRank' => $rankData['new_rank'],
            'rankChange' => $rankData['rank_change']
        ];

        if ($settings->rankUpPostIncludeTier && isset($rankData['tier'])) {
            $metadata['tierChange'] = $rankData['tier'];
        }

        if ($settings->rankUpPostIncludeAchievements && isset($rankData['achievements'])) {
            $metadata['achievements'] = $rankData['achievements'];
        }

        if (isset($rankData['xp_gained'])) {
            $metadata['xpGained'] = $rankData['xp_gained'];
        }

        return $metadata;
    }

    /**
     * Build challenge post content
     */
    private function buildChallengePostContent(AutoPostingSettings $settings, Challenge $challenge): array
    {
        $message = $settings->challengePostCustomMessage;
        
        // Replace placeholders
        $message = str_replace('{stake}', number_format($challenge->stake_amount), $message);
        $message = str_replace('{opponent}', $challenge->opponent->nickname, $message);
        $message = str_replace('{gameType}', $challenge->game_type, $message);
        $message = str_replace('{venue}', $challenge->venue->name ?? 'Unknown Venue', $message);

        $content = [
            'text' => $message,
            'emoji' => $settings->autoPostEmojis ? '🎯' : null
        ];

        // Add hashtags if enabled
        if ($settings->autoPostHashtags) {
            $content['hashtags'] = ['#OneShot', '#Challenge', '#Competition'];
        }

        return $content;
    }

    /**
     * Build challenge post metadata
     */
    private function buildChallengePostMetadata(AutoPostingSettings $settings, Challenge $challenge): array
    {
        $metadata = [
            'challengeId' => $challenge->id,
            'challengeType' => $challenge->type,
            'stakeAmount' => $challenge->stake_amount,
            'opponent' => $challenge->opponent->nickname,
            'venue' => $challenge->venue->name ?? 'Unknown Venue',
            'gameType' => $challenge->game_type,
            'status' => $challenge->status
        ];

        if ($challenge->scheduled_date) {
            $metadata['scheduledDate'] = $challenge->scheduled_date->toISOString();
        }

        return $metadata;
    }

    /**
     * Build reward chest post content
     */
    private function buildRewardChestPostContent(AutoPostingSettings $settings, RewardChest $chest): array
    {
        $message = $settings->chestPostCustomMessage;
        
        // Replace placeholders
        $message = str_replace('{chestType}', $chest->type, $message);
        $message = str_replace('{rewardAmount}', number_format($chest->total_value), $message);
        $message = str_replace('{rewardType}', $chest->reward_type, $message);

        $content = [
            'text' => $message,
            'emoji' => $settings->autoPostEmojis ? '🎁' : null
        ];

        // Add hashtags if enabled
        if ($settings->autoPostHashtags) {
            $content['hashtags'] = ['#OneShot', '#Rewards', '#Loot'];
        }

        return $content;
    }

    /**
     * Build reward chest post metadata
     */
    private function buildRewardChestPostMetadata(AutoPostingSettings $settings, RewardChest $chest): array
    {
        $metadata = [
            'chestType' => $chest->type,
            'rewardAmount' => $chest->total_value,
            'rewardType' => $chest->reward_type
        ];

        if ($settings->chestPostIncludeItems && $chest->items) {
            $metadata['items'] = $chest->items->map(function ($item) {
                return [
                    'name' => $item->name,
                    'type' => $item->type,
                    'rarity' => $item->rarity,
                    'value' => $item->value
                ];
            })->toArray();
        }

        return $metadata;
    }

    /**
     * Build insurance claim post content
     */
    private function buildInsuranceClaimPostContent(AutoPostingSettings $settings, InsuranceClaim $claim): array
    {
        $message = $settings->claimPostCustomMessage;
        
        // Replace placeholders
        $message = str_replace('{amount}', number_format($claim->claim_amount), $message);
        $message = str_replace('{reason}', $claim->reason, $message);
        $message = str_replace('{status}', $claim->status, $message);

        $content = [
            'text' => $message,
            'emoji' => $settings->autoPostEmojis ? '🛡️' : null
        ];

        // Add hashtags if enabled
        if ($settings->autoPostHashtags) {
            $content['hashtags'] = ['#OneShot', '#Insurance', '#Protection'];
        }

        return $content;
    }

    /**
     * Build insurance claim post metadata
     */
    private function buildInsuranceClaimPostMetadata(AutoPostingSettings $settings, InsuranceClaim $claim): array
    {
        $metadata = [
            'claimId' => $claim->id,
            'claimType' => $claim->type,
            'originalStake' => $claim->original_stake,
            'claimAmount' => $claim->claim_amount,
            'coveragePercentage' => $claim->coverage_percentage,
            'status' => $claim->status,
            'reason' => $claim->reason
        ];

        if ($settings->claimPostIncludeStatus) {
            $metadata['status'] = $claim->status;
        }

        if ($claim->evidence) {
            $metadata['evidence'] = $claim->evidence;
        }

        return $metadata;
    }

    /**
     * Build crew win post content
     */
    private function buildCrewWinPostContent(AutoPostingSettings $settings, CrewBattle $battle): array
    {
        $message = $settings->crewWinPostCustomMessage;
        
        // Replace placeholders
        $message = str_replace('{prize}', number_format($battle->prize_pool), $message);
        $message = str_replace('{tournament}', $battle->title, $message);
        $message = str_replace('{crew}', $battle->winner->name, $message);

        $content = [
            'text' => $message,
            'emoji' => $settings->autoPostEmojis ? '🏆' : null
        ];

        // Add hashtags if enabled
        if ($settings->autoPostHashtags) {
            $content['hashtags'] = ['#OneShot', '#CrewWin', '#Tournament'];
        }

        return $content;
    }

    /**
     * Build crew win post metadata
     */
    private function buildCrewWinPostMetadata(AutoPostingSettings $settings, CrewBattle $battle): array
    {
        $metadata = [
            'crewId' => $battle->winner->id,
            'tournamentName' => $battle->title,
            'prizePool' => $battle->prize_pool
        ];

        if ($settings->crewWinPostIncludeMembers) {
            $metadata['members'] = $battle->winner->members->count();
        }

        return $metadata;
    }

    /**
     * Build achievement post content
     */
    private function buildAchievementPostContent(AutoPostingSettings $settings, Achievement $achievement): array
    {
        $message = $settings->achievementPostCustomMessage;
        
        // Replace placeholders
        $message = str_replace('{achievement}', $achievement->name, $message);
        $message = str_replace('{reward}', $achievement->reward_description ?? '', $message);
        $message = str_replace('{type}', $achievement->type, $message);

        $content = [
            'text' => $message,
            'emoji' => $settings->autoPostEmojis ? '🏅' : null
        ];

        // Add hashtags if enabled
        if ($settings->autoPostHashtags) {
            $content['hashtags'] = ['#OneShot', '#Achievement', '#Milestone'];
        }

        return $content;
    }

    /**
     * Build achievement post metadata
     */
    private function buildAchievementPostMetadata(AutoPostingSettings $settings, Achievement $achievement): array
    {
        $metadata = [
            'achievementId' => $achievement->id,
            'achievementName' => $achievement->name,
            'achievementType' => $achievement->type
        ];

        if ($settings->achievementPostIncludeRewards && $achievement->rewards) {
            $metadata['rewards'] = $achievement->rewards;
        }

        return $metadata;
    }

    /**
     * Queue notification
     */
    private function queueNotification(User $user, string $type, array $data): void
    {
        Queue::push(new \App\Jobs\SendNotification($user, $type, $data));
    }
}
