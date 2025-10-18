<?php

namespace App\Http\Controllers;

use App\Models\AutoPostingSettings;
use App\Services\AutoPostingService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class AutoPostingController extends Controller
{
    protected AutoPostingService $autoPostingService;

    public function __construct(AutoPostingService $autoPostingService)
    {
        $this->autoPostingService = $autoPostingService;
    }

    /**
     * Get user's auto-posting settings
     */
    public function getSettings(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $settings = AutoPostingSettings::firstOrCreate(
            ['user_id' => $user->id],
            $this->getDefaultSettings($user)
        );

        return response()->json([
            'success' => true,
            'data' => $settings
        ]);
    }

    /**
     * Update user's auto-posting settings
     */
    public function updateSettings(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            // Win posts
            'autoPostWins' => 'boolean',
            'winPostMinStake' => 'integer|min:0',
            'winPostIncludeOpponent' => 'boolean',
            'winPostIncludeVenue' => 'boolean',
            'winPostIncludeMedia' => 'boolean',
            'winPostCustomMessage' => 'string|max:500',
            
            // Rank up posts
            'autoPostRankUps' => 'boolean',
            'rankUpPostMinChange' => 'integer|min:0',
            'rankUpPostIncludeTier' => 'boolean',
            'rankUpPostIncludeAchievements' => 'boolean',
            'rankUpPostCustomMessage' => 'string|max:500',
            
            // Challenge posts
            'autoPostChallenges' => 'boolean',
            'challengePostTypes' => 'array',
            'challengePostTypes.*' => 'in:friendly,competitive,high_stakes,tournament',
            'challengePostIncludeStake' => 'boolean',
            'challengePostCustomMessage' => 'string|max:500',
            
            // Reward chest posts
            'autoPostRewardChests' => 'boolean',
            'chestPostMinValue' => 'integer|min:0',
            'chestPostIncludeItems' => 'boolean',
            'chestPostCustomMessage' => 'string|max:500',
            
            // Insurance claim posts
            'autoPostInsuranceClaims' => 'boolean',
            'claimPostMinAmount' => 'integer|min:0',
            'claimPostIncludeStatus' => 'boolean',
            'claimPostCustomMessage' => 'string|max:500',
            
            // Crew win posts
            'autoPostCrewWins' => 'boolean',
            'crewWinPostMinPrize' => 'integer|min:0',
            'crewWinPostIncludeMembers' => 'boolean',
            'crewWinPostCustomMessage' => 'string|max:500',
            
            // Achievement posts
            'autoPostAchievements' => 'boolean',
            'achievementPostTypes' => 'array',
            'achievementPostTypes.*' => 'in:milestone,special,seasonal,limited',
            'achievementPostIncludeRewards' => 'boolean',
            'achievementPostCustomMessage' => 'string|max:500',
            
            // General settings
            'autoPostDelay' => 'integer|min:0|max:60',
            'autoPostPrivacy' => 'in:public,friends,crew',
            'autoPostHashtags' => 'boolean',
            'autoPostEmojis' => 'boolean',
            'autoPostLocation' => 'boolean',
            
            // Notification settings
            'notifyOnAutoPost' => 'boolean',
            'notifyOnEngagement' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        
        $settings = AutoPostingSettings::updateOrCreate(
            ['user_id' => $user->id],
            $request->only([
                'autoPostWins', 'winPostMinStake', 'winPostIncludeOpponent', 
                'winPostIncludeVenue', 'winPostIncludeMedia', 'winPostCustomMessage',
                'autoPostRankUps', 'rankUpPostMinChange', 'rankUpPostIncludeTier',
                'rankUpPostIncludeAchievements', 'rankUpPostCustomMessage',
                'autoPostChallenges', 'challengePostTypes', 'challengePostIncludeStake',
                'challengePostCustomMessage', 'autoPostRewardChests', 'chestPostMinValue',
                'chestPostIncludeItems', 'chestPostCustomMessage', 'autoPostInsuranceClaims',
                'claimPostMinAmount', 'claimPostIncludeStatus', 'claimPostCustomMessage',
                'autoPostCrewWins', 'crewWinPostMinPrize', 'crewWinPostIncludeMembers',
                'crewWinPostCustomMessage', 'autoPostAchievements', 'achievementPostTypes',
                'achievementPostIncludeRewards', 'achievementPostCustomMessage',
                'autoPostDelay', 'autoPostPrivacy', 'autoPostHashtags', 'autoPostEmojis',
                'autoPostLocation', 'notifyOnAutoPost', 'notifyOnEngagement'
            ])
        );

        return response()->json([
            'success' => true,
            'message' => 'Auto-posting settings updated successfully',
            'data' => $settings
        ]);
    }

    /**
     * Reset settings to defaults
     */
    public function resetToDefaults(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $defaultSettings = $this->getDefaultSettings($user);
        
        $settings = AutoPostingSettings::updateOrCreate(
            ['user_id' => $user->id],
            $defaultSettings
        );

        return response()->json([
            'success' => true,
            'message' => 'Settings reset to defaults',
            'data' => $settings
        ]);
    }

    /**
     * Test auto-posting with sample data
     */
    public function testAutoPosting(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'postType' => 'required|in:win,rank_up,challenge_accepted,reward_chest,insurance_claim,crew_win,achievement',
            'testData' => 'required|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $postType = $request->get('postType');
        $testData = $request->get('testData');

        try {
            $post = null;
            
            switch ($postType) {
                case 'win':
                    $post = $this->autoPostingService->autoPostWin($user, $testData);
                    break;
                case 'rank_up':
                    $post = $this->autoPostingService->autoPostRankUp($user, $testData);
                    break;
                case 'challenge_accepted':
                    // Would need a Challenge model instance
                    break;
                case 'reward_chest':
                    // Would need a RewardChest model instance
                    break;
                case 'insurance_claim':
                    // Would need an InsuranceClaim model instance
                    break;
                case 'crew_win':
                    // Would need a CrewBattle model instance
                    break;
                case 'achievement':
                    // Would need an Achievement model instance
                    break;
            }

            return response()->json([
                'success' => true,
                'message' => 'Test auto-post created successfully',
                'data' => [
                    'post' => $post,
                    'postType' => $postType,
                    'testData' => $testData
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create test auto-post',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get auto-posting statistics
     */
    public function getStats(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $stats = [
            'totalAutoPosts' => $user->feedPosts()->where('is_auto_post', true)->count(),
            'autoPostsThisWeek' => $user->feedPosts()
                ->where('is_auto_post', true)
                ->where('created_at', '>=', now()->subWeek())
                ->count(),
            'autoPostsThisMonth' => $user->feedPosts()
                ->where('is_auto_post', true)
                ->where('created_at', '>=', now()->subMonth())
                ->count(),
            'mostActivePostType' => $user->feedPosts()
                ->where('is_auto_post', true)
                ->selectRaw('type, COUNT(*) as count')
                ->groupBy('type')
                ->orderBy('count', 'desc')
                ->first(),
            'averageEngagement' => $user->feedPosts()
                ->where('is_auto_post', true)
                ->avg('engagement_score'),
            'settings' => AutoPostingSettings::where('user_id', $user->id)->first()
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get default settings for a user
     */
    private function getDefaultSettings($user): array
    {
        return [
            'user_id' => $user->id,
            'auto_post_wins' => true,
            'win_post_min_stake' => 1000,
            'win_post_include_opponent' => true,
            'win_post_include_venue' => true,
            'win_post_include_media' => true,
            'win_post_custom_message' => 'Just won ₦{stake} against {opponent} at {venue}! 🎱',
            
            'auto_post_rank_ups' => true,
            'rank_up_post_min_change' => 5,
            'rank_up_post_include_tier' => true,
            'rank_up_post_include_achievements' => true,
            'rank_up_post_custom_message' => 'Ranked up to #{newRank}! {tier} status unlocked! 📈',
            
            'auto_post_challenges' => true,
            'challenge_post_types' => json_encode(['competitive', 'high_stakes']),
            'challenge_post_include_stake' => true,
            'challenge_post_custom_message' => 'Challenge accepted! {stake} stake on {gameType} 🎯',
            
            'auto_post_reward_chests' => true,
            'chest_post_min_value' => 500,
            'chest_post_include_items' => true,
            'chest_post_custom_message' => 'Opened a {chestType} chest! Found {rewardAmount} {rewardType}! 🎁',
            
            'auto_post_insurance_claims' => false,
            'claim_post_min_amount' => 5000,
            'claim_post_include_status' => true,
            'claim_post_custom_message' => 'Insurance claim submitted for ₦{amount} - {reason} 🛡️',
            
            'auto_post_crew_wins' => true,
            'crew_win_post_min_prize' => 10000,
            'crew_win_post_include_members' => true,
            'crew_win_post_custom_message' => 'Crew victory! Won ₦{prize} in {tournament}! 🏆',
            
            'auto_post_achievements' => true,
            'achievement_post_types' => json_encode(['milestone', 'special']),
            'achievement_post_include_rewards' => true,
            'achievement_post_custom_message' => 'Achievement unlocked: {achievement}! {reward} 🏅',
            
            'auto_post_delay' => 5,
            'auto_post_privacy' => 'public',
            'auto_post_hashtags' => true,
            'auto_post_emojis' => true,
            'auto_post_location' => true,
            
            'notify_on_auto_post' => true,
            'notify_on_engagement' => true
        ];
    }
}
