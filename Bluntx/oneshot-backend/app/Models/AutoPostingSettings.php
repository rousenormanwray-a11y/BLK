<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AutoPostingSettings extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        // Win posts
        'auto_post_wins',
        'win_post_min_stake',
        'win_post_include_opponent',
        'win_post_include_venue',
        'win_post_include_media',
        'win_post_custom_message',
        
        // Rank up posts
        'auto_post_rank_ups',
        'rank_up_post_min_change',
        'rank_up_post_include_tier',
        'rank_up_post_include_achievements',
        'rank_up_post_custom_message',
        
        // Challenge posts
        'auto_post_challenges',
        'challenge_post_types',
        'challenge_post_include_stake',
        'challenge_post_custom_message',
        
        // Reward chest posts
        'auto_post_reward_chests',
        'chest_post_min_value',
        'chest_post_include_items',
        'chest_post_custom_message',
        
        // Insurance claim posts
        'auto_post_insurance_claims',
        'claim_post_min_amount',
        'claim_post_include_status',
        'claim_post_custom_message',
        
        // Crew win posts
        'auto_post_crew_wins',
        'crew_win_post_min_prize',
        'crew_win_post_include_members',
        'crew_win_post_custom_message',
        
        // Achievement posts
        'auto_post_achievements',
        'achievement_post_types',
        'achievement_post_include_rewards',
        'achievement_post_custom_message',
        
        // General settings
        'auto_post_delay',
        'auto_post_privacy',
        'auto_post_hashtags',
        'auto_post_emojis',
        'auto_post_location',
        
        // Notification settings
        'notify_on_auto_post',
        'notify_on_engagement',
        
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        // Win posts
        'auto_post_wins' => 'boolean',
        'win_post_min_stake' => 'integer',
        'win_post_include_opponent' => 'boolean',
        'win_post_include_venue' => 'boolean',
        'win_post_include_media' => 'boolean',
        
        // Rank up posts
        'auto_post_rank_ups' => 'boolean',
        'rank_up_post_min_change' => 'integer',
        'rank_up_post_include_tier' => 'boolean',
        'rank_up_post_include_achievements' => 'boolean',
        
        // Challenge posts
        'auto_post_challenges' => 'boolean',
        'challenge_post_types' => 'array',
        'challenge_post_include_stake' => 'boolean',
        
        // Reward chest posts
        'auto_post_reward_chests' => 'boolean',
        'chest_post_min_value' => 'integer',
        'chest_post_include_items' => 'boolean',
        
        // Insurance claim posts
        'auto_post_insurance_claims' => 'boolean',
        'claim_post_min_amount' => 'integer',
        'claim_post_include_status' => 'boolean',
        
        // Crew win posts
        'auto_post_crew_wins' => 'boolean',
        'crew_win_post_min_prize' => 'integer',
        'crew_win_post_include_members' => 'boolean',
        
        // Achievement posts
        'auto_post_achievements' => 'boolean',
        'achievement_post_types' => 'array',
        'achievement_post_include_rewards' => 'boolean',
        
        // General settings
        'auto_post_delay' => 'integer',
        'auto_post_hashtags' => 'boolean',
        'auto_post_emojis' => 'boolean',
        'auto_post_location' => 'boolean',
        
        // Notification settings
        'notify_on_auto_post' => 'boolean',
        'notify_on_engagement' => 'boolean',
        
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Privacy options
    const PRIVACY_PUBLIC = 'public';
    const PRIVACY_FRIENDS = 'friends';
    const PRIVACY_CREW = 'crew';

    // Challenge types
    const CHALLENGE_TYPE_FRIENDLY = 'friendly';
    const CHALLENGE_TYPE_COMPETITIVE = 'competitive';
    const CHALLENGE_TYPE_HIGH_STAKES = 'high_stakes';
    const CHALLENGE_TYPE_TOURNAMENT = 'tournament';

    // Achievement types
    const ACHIEVEMENT_TYPE_MILESTONE = 'milestone';
    const ACHIEVEMENT_TYPE_SPECIAL = 'special';
    const ACHIEVEMENT_TYPE_SEASONAL = 'seasonal';
    const ACHIEVEMENT_TYPE_LIMITED = 'limited';

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Scopes
    public function scopeByUser($query, User $user)
    {
        return $query->where('user_id', $user->id);
    }

    public function scopeWithAutoPostingEnabled($query)
    {
        return $query->where(function ($q) {
            $q->where('auto_post_wins', true)
              ->orWhere('auto_post_rank_ups', true)
              ->orWhere('auto_post_challenges', true)
              ->orWhere('auto_post_reward_chests', true)
              ->orWhere('auto_post_insurance_claims', true)
              ->orWhere('auto_post_crew_wins', true)
              ->orWhere('auto_post_achievements', true);
        });
    }

    // Accessors
    public function getAutoPostWinsAttribute($value)
    {
        return $this->getAttribute('auto_post_wins');
    }

    public function getWinPostMinStakeAttribute($value)
    {
        return $this->getAttribute('win_post_min_stake');
    }

    public function getWinPostIncludeOpponentAttribute($value)
    {
        return $this->getAttribute('win_post_include_opponent');
    }

    public function getWinPostIncludeVenueAttribute($value)
    {
        return $this->getAttribute('win_post_include_venue');
    }

    public function getWinPostIncludeMediaAttribute($value)
    {
        return $this->getAttribute('win_post_include_media');
    }

    public function getWinPostCustomMessageAttribute($value)
    {
        return $this->getAttribute('win_post_custom_message');
    }

    public function getAutoPostRankUpsAttribute($value)
    {
        return $this->getAttribute('auto_post_rank_ups');
    }

    public function getRankUpPostMinChangeAttribute($value)
    {
        return $this->getAttribute('rank_up_post_min_change');
    }

    public function getRankUpPostIncludeTierAttribute($value)
    {
        return $this->getAttribute('rank_up_post_include_tier');
    }

    public function getRankUpPostIncludeAchievementsAttribute($value)
    {
        return $this->getAttribute('rank_up_post_include_achievements');
    }

    public function getRankUpPostCustomMessageAttribute($value)
    {
        return $this->getAttribute('rank_up_post_custom_message');
    }

    public function getAutoPostChallengesAttribute($value)
    {
        return $this->getAttribute('auto_post_challenges');
    }

    public function getChallengePostTypesAttribute($value)
    {
        return $this->getAttribute('challenge_post_types');
    }

    public function getChallengePostIncludeStakeAttribute($value)
    {
        return $this->getAttribute('challenge_post_include_stake');
    }

    public function getChallengePostCustomMessageAttribute($value)
    {
        return $this->getAttribute('challenge_post_custom_message');
    }

    public function getAutoPostRewardChestsAttribute($value)
    {
        return $this->getAttribute('auto_post_reward_chests');
    }

    public function getChestPostMinValueAttribute($value)
    {
        return $this->getAttribute('chest_post_min_value');
    }

    public function getChestPostIncludeItemsAttribute($value)
    {
        return $this->getAttribute('chest_post_include_items');
    }

    public function getChestPostCustomMessageAttribute($value)
    {
        return $this->getAttribute('chest_post_custom_message');
    }

    public function getAutoPostInsuranceClaimsAttribute($value)
    {
        return $this->getAttribute('auto_post_insurance_claims');
    }

    public function getClaimPostMinAmountAttribute($value)
    {
        return $this->getAttribute('claim_post_min_amount');
    }

    public function getClaimPostIncludeStatusAttribute($value)
    {
        return $this->getAttribute('claim_post_include_status');
    }

    public function getClaimPostCustomMessageAttribute($value)
    {
        return $this->getAttribute('claim_post_custom_message');
    }

    public function getAutoPostCrewWinsAttribute($value)
    {
        return $this->getAttribute('auto_post_crew_wins');
    }

    public function getCrewWinPostMinPrizeAttribute($value)
    {
        return $this->getAttribute('crew_win_post_min_prize');
    }

    public function getCrewWinPostIncludeMembersAttribute($value)
    {
        return $this->getAttribute('crew_win_post_include_members');
    }

    public function getCrewWinPostCustomMessageAttribute($value)
    {
        return $this->getAttribute('crew_win_post_custom_message');
    }

    public function getAutoPostAchievementsAttribute($value)
    {
        return $this->getAttribute('auto_post_achievements');
    }

    public function getAchievementPostTypesAttribute($value)
    {
        return $this->getAttribute('achievement_post_types');
    }

    public function getAchievementPostIncludeRewardsAttribute($value)
    {
        return $this->getAttribute('achievement_post_include_rewards');
    }

    public function getAchievementPostCustomMessageAttribute($value)
    {
        return $this->getAttribute('achievement_post_custom_message');
    }

    public function getAutoPostDelayAttribute($value)
    {
        return $this->getAttribute('auto_post_delay');
    }

    public function getAutoPostPrivacyAttribute($value)
    {
        return $this->getAttribute('auto_post_privacy');
    }

    public function getAutoPostHashtagsAttribute($value)
    {
        return $this->getAttribute('auto_post_hashtags');
    }

    public function getAutoPostEmojisAttribute($value)
    {
        return $this->getAttribute('auto_post_emojis');
    }

    public function getAutoPostLocationAttribute($value)
    {
        return $this->getAttribute('auto_post_location');
    }

    public function getNotifyOnAutoPostAttribute($value)
    {
        return $this->getAttribute('notify_on_auto_post');
    }

    public function getNotifyOnEngagementAttribute($value)
    {
        return $this->getAttribute('notify_on_engagement');
    }

    // Mutators
    public function setAutoPostWinsAttribute($value)
    {
        $this->attributes['auto_post_wins'] = $value;
    }

    public function setWinPostMinStakeAttribute($value)
    {
        $this->attributes['win_post_min_stake'] = $value;
    }

    public function setWinPostIncludeOpponentAttribute($value)
    {
        $this->attributes['win_post_include_opponent'] = $value;
    }

    public function setWinPostIncludeVenueAttribute($value)
    {
        $this->attributes['win_post_include_venue'] = $value;
    }

    public function setWinPostIncludeMediaAttribute($value)
    {
        $this->attributes['win_post_include_media'] = $value;
    }

    public function setWinPostCustomMessageAttribute($value)
    {
        $this->attributes['win_post_custom_message'] = $value;
    }

    public function setAutoPostRankUpsAttribute($value)
    {
        $this->attributes['auto_post_rank_ups'] = $value;
    }

    public function setRankUpPostMinChangeAttribute($value)
    {
        $this->attributes['rank_up_post_min_change'] = $value;
    }

    public function setRankUpPostIncludeTierAttribute($value)
    {
        $this->attributes['rank_up_post_include_tier'] = $value;
    }

    public function setRankUpPostIncludeAchievementsAttribute($value)
    {
        $this->attributes['rank_up_post_include_achievements'] = $value;
    }

    public function setRankUpPostCustomMessageAttribute($value)
    {
        $this->attributes['rank_up_post_custom_message'] = $value;
    }

    public function setAutoPostChallengesAttribute($value)
    {
        $this->attributes['auto_post_challenges'] = $value;
    }

    public function setChallengePostTypesAttribute($value)
    {
        $this->attributes['challenge_post_types'] = is_array($value) ? json_encode($value) : $value;
    }

    public function setChallengePostIncludeStakeAttribute($value)
    {
        $this->attributes['challenge_post_include_stake'] = $value;
    }

    public function setChallengePostCustomMessageAttribute($value)
    {
        $this->attributes['challenge_post_custom_message'] = $value;
    }

    public function setAutoPostRewardChestsAttribute($value)
    {
        $this->attributes['auto_post_reward_chests'] = $value;
    }

    public function setChestPostMinValueAttribute($value)
    {
        $this->attributes['chest_post_min_value'] = $value;
    }

    public function setChestPostIncludeItemsAttribute($value)
    {
        $this->attributes['chest_post_include_items'] = $value;
    }

    public function setChestPostCustomMessageAttribute($value)
    {
        $this->attributes['chest_post_custom_message'] = $value;
    }

    public function setAutoPostInsuranceClaimsAttribute($value)
    {
        $this->attributes['auto_post_insurance_claims'] = $value;
    }

    public function setClaimPostMinAmountAttribute($value)
    {
        $this->attributes['claim_post_min_amount'] = $value;
    }

    public function setClaimPostIncludeStatusAttribute($value)
    {
        $this->attributes['claim_post_include_status'] = $value;
    }

    public function setClaimPostCustomMessageAttribute($value)
    {
        $this->attributes['claim_post_custom_message'] = $value;
    }

    public function setAutoPostCrewWinsAttribute($value)
    {
        $this->attributes['auto_post_crew_wins'] = $value;
    }

    public function setCrewWinPostMinPrizeAttribute($value)
    {
        $this->attributes['crew_win_post_min_prize'] = $value;
    }

    public function setCrewWinPostIncludeMembersAttribute($value)
    {
        $this->attributes['crew_win_post_include_members'] = $value;
    }

    public function setCrewWinPostCustomMessageAttribute($value)
    {
        $this->attributes['crew_win_post_custom_message'] = $value;
    }

    public function setAutoPostAchievementsAttribute($value)
    {
        $this->attributes['auto_post_achievements'] = $value;
    }

    public function setAchievementPostTypesAttribute($value)
    {
        $this->attributes['achievement_post_types'] = is_array($value) ? json_encode($value) : $value;
    }

    public function setAchievementPostIncludeRewardsAttribute($value)
    {
        $this->attributes['achievement_post_include_rewards'] = $value;
    }

    public function setAchievementPostCustomMessageAttribute($value)
    {
        $this->attributes['achievement_post_custom_message'] = $value;
    }

    public function setAutoPostDelayAttribute($value)
    {
        $this->attributes['auto_post_delay'] = $value;
    }

    public function setAutoPostPrivacyAttribute($value)
    {
        $this->attributes['auto_post_privacy'] = $value;
    }

    public function setAutoPostHashtagsAttribute($value)
    {
        $this->attributes['auto_post_hashtags'] = $value;
    }

    public function setAutoPostEmojisAttribute($value)
    {
        $this->attributes['auto_post_emojis'] = $value;
    }

    public function setAutoPostLocationAttribute($value)
    {
        $this->attributes['auto_post_location'] = $value;
    }

    public function setNotifyOnAutoPostAttribute($value)
    {
        $this->attributes['notify_on_auto_post'] = $value;
    }

    public function setNotifyOnEngagementAttribute($value)
    {
        $this->attributes['notify_on_engagement'] = $value;
    }

    // Helper methods
    public function isAutoPostingEnabled(): bool
    {
        return $this->auto_post_wins || 
               $this->auto_post_rank_ups || 
               $this->auto_post_challenges || 
               $this->auto_post_reward_chests || 
               $this->auto_post_insurance_claims || 
               $this->auto_post_crew_wins || 
               $this->auto_post_achievements;
    }

    public function getPrivacyLevel(): string
    {
        return $this->auto_post_privacy ?? self::PRIVACY_PUBLIC;
    }

    public function getChallengeTypes(): array
    {
        return $this->challenge_post_types ?? [self::CHALLENGE_TYPE_COMPETITIVE, self::CHALLENGE_TYPE_HIGH_STAKES];
    }

    public function getAchievementTypes(): array
    {
        return $this->achievement_post_types ?? [self::ACHIEVEMENT_TYPE_MILESTONE, self::ACHIEVEMENT_TYPE_SPECIAL];
    }
}
