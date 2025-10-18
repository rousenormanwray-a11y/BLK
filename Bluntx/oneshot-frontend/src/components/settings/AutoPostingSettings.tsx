import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumSwitch,
  PremiumToast
} from '../ui';
import { PoolIcons } from '../icons/PoolIcons';
import { 
  CogIcon,
  BellIcon,
  ShareIcon,
  TrophyIcon,
  ChartBarIcon,
  GiftIcon,
  ShieldCheckIcon,
  UsersIcon,
  MegaphoneIcon,
  StarIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { 
  CogIcon as CogSolidIcon,
  BellIcon as BellSolidIcon,
  ShareIcon as ShareSolidIcon
} from '@heroicons/react/24/solid';

interface AutoPostingGear {
  id: string;
  userId: string;
  // Win posts
  autoPostWins: boolean;
  winPostMinStake: number;
  winPostIncludeOpponent: boolean;
  winPostIncludeVenue: boolean;
  winPostIncludeMedia: boolean;
  winPostCustomMessage: string;
  
  // Rank up posts
  autoPostRankUps: boolean;
  rankUpPostMinChange: number;
  rankUpPostIncludeTier: boolean;
  rankUpPostIncludeAchievements: boolean;
  rankUpPostCustomMessage: string;
  
  // Challenge posts
  autoPostChallenges: boolean;
  challengePostTypes: string[];
  challengePostIncludeStake: boolean;
  challengePostCustomMessage: string;
  
  // Reward chest posts
  autoPostRewardChests: boolean;
  chestPostMinValue: number;
  chestPostIncludeItems: boolean;
  chestPostCustomMessage: string;
  
  // Insurance claim posts
  autoPostInsuranceClaims: boolean;
  claimPostMinAmount: number;
  claimPostIncludeStatus: boolean;
  claimPostCustomMessage: string;
  
  // Crew win posts
  autoPostCrewWins: boolean;
  crewWinPostMinPrize: number;
  crewWinPostIncludeMembers: boolean;
  crewWinPostCustomMessage: string;
  
  // Achievement posts
  autoPostAchievements: boolean;
  achievementPostTypes: string[];
  achievementPostIncludeRewards: boolean;
  achievementPostCustomMessage: string;
  
  // General settings
  autoPostDelay: number; // seconds
  autoPostPrivacy: 'public' | 'friends' | 'crew';
  autoPostHashtags: boolean;
  autoPostEmojis: boolean;
  autoPostLocation: boolean;
  
  // Notification settings
  notifyOnAutoPost: boolean;
  notifyOnEngagement: boolean;
  
  createdAt: string;
  updatedAt: string;
}

const AutoPostingGear: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [settings, setGear] = useState<AutoPostingGear | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Fetch auto-posting settings
  const { data: autoPostingGear, isLoading: settingsLoading } = useQuery({
    queryKey: ['auto-posting-settings'],
    queryFn: async () => {
      const response = await apiService.get('/settings/auto-posting');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update settings mutation
  const updateGearMutation = useMutation({
    mutationFn: async (updatedGear: Partial<AutoPostingGear>) => {
      const response = await apiService.put('/settings/auto-posting', updatedGear);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Auto-posting settings updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['auto-posting-settings'] });
      setHasChanges(false);
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to update settings');
    }
  });

  // Initialize settings
  useEffect(() => {
    if (autoPostingGear) {
      setGear(autoPostingGear);
      setIsLoading(false);
    }
  }, [autoPostingGear]);

  // Handle setting changes
  const handleSettingChange = (key: string, value: any) => {
    if (!settings) return;
    
    setGear(prev => ({
      ...prev!,
      [key]: value
    }));
    setHasChanges(true);
  };

  // Handle save settings
  const handleSaveGear = () => {
    if (!settings) return;
    
    updateGearMutation.mutate(settings);
  };

  // Handle reset to defaults
  const handleResetDefaults = () => {
    if (!settings) return;
    
    const defaultGear: AutoPostingGear = {
      ...settings,
      // Win posts
      autoPostWins: true,
      winPostMinStake: 1000,
      winPostIncludeOpponent: true,
      winPostIncludeVenue: true,
      winPostIncludeMedia: true,
      winPostCustomMessage: "Just won ₦{stake} against {opponent} at {venue}! 🎱",
      
      // Rank up posts
      autoPostRankUps: true,
      rankUpPostMinChange: 5,
      rankUpPostIncludeTier: true,
      rankUpPostIncludeAchievements: true,
      rankUpPostCustomMessage: "Ranked up to #{newRank}! {tier} status unlocked! 📈",
      
      // Challenge posts
      autoPostChallenges: true,
      challengePostTypes: ['competitive', 'high_stakes'],
      challengePostIncludeStake: true,
      challengePostCustomMessage: "Challenge accepted! {stake} stake on {gameType} 🎯",
      
      // Reward chest posts
      autoPostRewardChests: true,
      chestPostMinValue: 500,
      chestPostIncludeItems: true,
      chestPostCustomMessage: "Opened a {chestType} chest! Found {rewardAmount} {rewardType}! 🎁",
      
      // Insurance claim posts
      autoPostInsuranceClaims: false,
      claimPostMinAmount: 5000,
      claimPostIncludeStatus: true,
      claimPostCustomMessage: "Insurance claim submitted for ₦{amount} - {reason} 🛡️",
      
      // Crew win posts
      autoPostCrewWins: true,
      crewWinPostMinPrize: 10000,
      crewWinPostIncludeMembers: true,
      crewWinPostCustomMessage: "Crew victory! Won ₦{prize} in {tournament}! 🏆",
      
      // Achievement posts
      autoPostAchievements: true,
      achievementPostTypes: ['milestone', 'special'],
      achievementPostIncludeRewards: true,
      achievementPostCustomMessage: "Achievement unlocked: {achievement}! {reward} 🏅",
      
      // General settings
      autoPostDelay: 5,
      autoPostPrivacy: 'public',
      autoPostHashtags: true,
      autoPostEmojis: true,
      autoPostLocation: true,
      
      // Notification settings
      notifyOnAutoPost: true,
      notifyOnEngagement: true
    };
    
    setGear(defaultGear);
    setHasChanges(true);
  };

  if (isLoading || settingsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="text-center py-12">
        <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-oneshot-text mb-2">
          Failed to load settings
        </h3>
        <p className="text-oneshot-text-muted">
          Please try refreshing the page
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="relative">
            <CogSolidIcon className="w-12 h-12 text-oneshot-primary" />
            <BellSolidIcon className="w-6 h-6 text-orange-500 absolute -top-1 -right-1" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-oneshot-text mb-2">
          Auto-Posting Gear
        </h2>
        <p className="text-oneshot-text-muted">
          Control what gets automatically posted to your feed
        </p>
      </div>

      {/* Save/Reset Actions */}
      <div className="flex justify-between items-center">
        <AnimatedButton
          variant="outline"
          onClick={handleResetDefaults}
          className="flex items-center space-x-2"
        >
          <CogIcon className="w-4 h-4" />
          <span>Reset to Defaults</span>
        </AnimatedButton>
        
        <AnimatedButton
          variant="primary"
          onClick={handleSaveGear}
          disabled={!hasChanges || updateGearMutation.isPending}
          className="flex items-center space-x-2"
        >
          {updateGearMutation.isPending ? (
            <PremiumLoadingSpinner size="sm" />
          ) : (
            <CheckCircleIcon className="w-4 h-4" />
          )}
          <span>Save Gear</span>
        </AnimatedButton>
      </div>

      {/* Win Posts Gear */}
      <PremiumCard className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <TrophyIcon className="w-6 h-6 text-yellow-500" />
          <h3 className="text-lg font-semibold text-oneshot-text">Win Posts</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Auto-post wins</div>
              <div className="text-sm text-oneshot-text-muted">
                Automatically post when you win a match
              </div>
            </div>
            <PremiumSwitch
              checked={settings.autoPostWins}
              onChange={(checked) => handleSettingChange('autoPostWins', checked)}
            />
          </div>
          
          {settings.autoPostWins && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 pl-4 border-l-2 border-oneshot-primary/20"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Minimum stake</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Only post wins above this amount
                    </div>
                  </div>
                  <input
                    type="number"
                    value={settings.winPostMinStake}
                    onChange={(e) => handleSettingChange('winPostMinStake', parseInt(e.target.value))}
                    className="w-24 px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Include opponent</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Show opponent name in post
                    </div>
                  </div>
                  <PremiumSwitch
                    checked={settings.winPostIncludeOpponent}
                    onChange={(checked) => handleSettingChange('winPostIncludeOpponent', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Include venue</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Show venue name in post
                    </div>
                  </div>
                  <PremiumSwitch
                    checked={settings.winPostIncludeVenue}
                    onChange={(checked) => handleSettingChange('winPostIncludeVenue', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Include media</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Attach photos/videos if available
                    </div>
                  </div>
                  <PremiumSwitch
                    checked={settings.winPostIncludeMedia}
                    onChange={(checked) => handleSettingChange('winPostIncludeMedia', checked)}
                  />
                </div>
                
                <div>
                  <div className="font-medium text-oneshot-text mb-2">Custom message</div>
                  <textarea
                    value={settings.winPostCustomMessage}
                    onChange={(e) => handleSettingChange('winPostCustomMessage', e.target.value)}
                    className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
                    rows={2}
                    placeholder="Use {stake}, {opponent}, {venue} as placeholders"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </PremiumCard>

      {/* Rank Up Posts Gear */}
      <PremiumCard className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <ChartBarIcon className="w-6 h-6 text-green-500" />
          <h3 className="text-lg font-semibold text-oneshot-text">Rank Up Posts</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Auto-post rank ups</div>
              <div className="text-sm text-oneshot-text-muted">
                Automatically post when you rank up
              </div>
            </div>
            <PremiumSwitch
              checked={settings.autoPostRankUps}
              onChange={(checked) => handleSettingChange('autoPostRankUps', checked)}
            />
          </div>
          
          {settings.autoPostRankUps && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 pl-4 border-l-2 border-green-500/20"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Minimum rank change</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Only post rank ups above this change
                    </div>
                  </div>
                  <input
                    type="number"
                    value={settings.rankUpPostMinChange}
                    onChange={(e) => handleSettingChange('rankUpPostMinChange', parseInt(e.target.value))}
                    className="w-24 px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Include tier</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Show new tier in post
                    </div>
                  </div>
                  <PremiumSwitch
                    checked={settings.rankUpPostIncludeTier}
                    onChange={(checked) => handleSettingChange('rankUpPostIncludeTier', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Include achievements</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Show unlocked achievements
                    </div>
                  </div>
                  <PremiumSwitch
                    checked={settings.rankUpPostIncludeAchievements}
                    onChange={(checked) => handleSettingChange('rankUpPostIncludeAchievements', checked)}
                  />
                </div>
                
                <div>
                  <div className="font-medium text-oneshot-text mb-2">Custom message</div>
                  <textarea
                    value={settings.rankUpPostCustomMessage}
                    onChange={(e) => handleSettingChange('rankUpPostCustomMessage', e.target.value)}
                    className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
                    rows={2}
                    placeholder="Use {newRank}, {tier}, {achievements} as placeholders"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </PremiumCard>

      {/* Reward Chest Posts Gear */}
      <PremiumCard className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <GiftIcon className="w-6 h-6 text-orange-500" />
          <h3 className="text-lg font-semibold text-oneshot-text">Reward Chest Posts</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Auto-post chest openings</div>
              <div className="text-sm text-oneshot-text-muted">
                Automatically post when you open reward chests
              </div>
            </div>
            <PremiumSwitch
              checked={settings.autoPostRewardChests}
              onChange={(checked) => handleSettingChange('autoPostRewardChests', checked)}
            />
          </div>
          
          {settings.autoPostRewardChests && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 pl-4 border-l-2 border-orange-500/20"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Minimum value</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Only post chests above this value
                    </div>
                  </div>
                  <input
                    type="number"
                    value={settings.chestPostMinValue}
                    onChange={(e) => handleSettingChange('chestPostMinValue', parseInt(e.target.value))}
                    className="w-24 px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-oneshot-text">Include items</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Show items found in chest
                    </div>
                  </div>
                  <PremiumSwitch
                    checked={settings.chestPostIncludeItems}
                    onChange={(checked) => handleSettingChange('chestPostIncludeItems', checked)}
                  />
                </div>
                
                <div>
                  <div className="font-medium text-oneshot-text mb-2">Custom message</div>
                  <textarea
                    value={settings.chestPostCustomMessage}
                    onChange={(e) => handleSettingChange('chestPostCustomMessage', e.target.value)}
                    className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
                    rows={2}
                    placeholder="Use {chestType}, {rewardAmount}, {rewardType} as placeholders"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </PremiumCard>

      {/* General Gear */}
      <PremiumCard className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <CogIcon className="w-6 h-6 text-oneshot-primary" />
          <h3 className="text-lg font-semibold text-oneshot-text">General Gear</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Auto-post delay</div>
              <div className="text-sm text-oneshot-text-muted">
                Delay before posting (seconds)
              </div>
            </div>
            <input
              type="number"
              value={settings.autoPostDelay}
              onChange={(e) => handleSettingChange('autoPostDelay', parseInt(e.target.value))}
              className="w-24 px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
              min="0"
              max="60"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Post privacy</div>
              <div className="text-sm text-oneshot-text-muted">
                Who can see auto-posts
              </div>
            </div>
            <select
              value={settings.autoPostPrivacy}
              onChange={(e) => handleSettingChange('autoPostPrivacy', e.target.value)}
              className="px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
            >
              <option value="public">Public</option>
              <option value="friends">Friends Only</option>
              <option value="crew">Crew Only</option>
            </select>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Include hashtags</div>
              <div className="text-sm text-oneshot-text-muted">
                Add relevant hashtags to posts
              </div>
            </div>
            <PremiumSwitch
              checked={settings.autoPostHashtags}
              onChange={(checked) => handleSettingChange('autoPostHashtags', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Include emojis</div>
              <div className="text-sm text-oneshot-text-muted">
                Add emojis to posts
              </div>
            </div>
            <PremiumSwitch
              checked={settings.autoPostEmojis}
              onChange={(checked) => handleSettingChange('autoPostEmojis', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Include location</div>
              <div className="text-sm text-oneshot-text-muted">
                Add location to posts
              </div>
            </div>
            <PremiumSwitch
              checked={settings.autoPostLocation}
              onChange={(checked) => handleSettingChange('autoPostLocation', checked)}
            />
          </div>
        </div>
      </PremiumCard>

      {/* Notification Gear */}
      <PremiumCard className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <BellIcon className="w-6 h-6 text-blue-500" />
          <h3 className="text-lg font-semibold text-oneshot-text">Notifications</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Notify on auto-post</div>
              <div className="text-sm text-oneshot-text-muted">
                Get notified when auto-posts are created
              </div>
            </div>
            <PremiumSwitch
              checked={settings.notifyOnAutoPost}
              onChange={(checked) => handleSettingChange('notifyOnAutoPost', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-oneshot-text">Notify on engagement</div>
              <div className="text-sm text-oneshot-text-muted">
                Get notified when auto-posts get engagement
              </div>
            </div>
            <PremiumSwitch
              checked={settings.notifyOnEngagement}
              onChange={(checked) => handleSettingChange('notifyOnEngagement', checked)}
            />
          </div>
        </div>
      </PremiumCard>

      {/* Info Card */}
      <PremiumCard className="p-6 bg-blue-500/10 border-blue-500/20">
        <div className="flex items-start space-x-3">
          <InformationCircleIcon className="w-6 h-6 text-blue-500 mt-0.5" />
          <div>
            <h4 className="font-semibold text-blue-500 mb-2">Auto-Posting Tips</h4>
            <ul className="text-sm text-oneshot-text-muted space-y-1">
              <li>• Use placeholders like {`{stake}`, `{opponent}`, `{venue}`} in custom messages</li>
              <li>• Set minimum thresholds to avoid spamming your feed</li>
              <li>• Enable hashtags and emojis for better engagement</li>
              <li>• Consider your privacy settings for different post types</li>
            </ul>
          </div>
        </div>
      </PremiumCard>
    </div>
  );
};

export default AutoPostingGear;
