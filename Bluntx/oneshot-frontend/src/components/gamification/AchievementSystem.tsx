import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner
} from '../ui';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, CheckCircle, Coins, Crown, Fire, Gift, Lightning, Lock, Medal, Sparkle, Star, Sword, Target, Trophy, Users } from 'phosphor-react';

interface Achievement {
  id: string;
  name: string;
  description: string;
  category: 'challenge' | 'social' | 'skill' | 'special' | 'milestone';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
  points: number;
  requirements: {
    type: string;
    target: number;
    current: number;
  }[];
  is_unlocked: boolean;
  unlocked_at?: string;
  progress_percentage: number;
  rewards: {
    xp: number;
    coins?: number;
    badge?: string;
    title?: string;
  };
}

interface UserStats {
  total_xp: number;
  current_level: number;
  next_level_xp: number;
  level_progress: number;
  total_achievements: number;
  unlocked_achievements: number;
  achievement_rate: number;
  recent_achievements: Achievement[];
  streak_days: number;
  total_challenges: number;
  total_wins: number;
  win_rate: number;
}

interface Tier {
  id: string;
  name: string;
  level_range: [number, number];
  color: string;
  benefits: string[];
  icon: string;
  next_tier?: string;
}

const AchievementSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'tiers' | 'rewards'>('overview');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'challenge' | 'social' | 'skill' | 'special' | 'milestone'>('all');
  const [selectedRarity, setSelectedRarity] = useState<'all' | 'common' | 'rare' | 'epic' | 'legendary'>('all');
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch user stats
  const { data: userStats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ['user-gamification-stats'],
    queryFn: async () => {
      const response = await apiService.get('/gamification/stats');
      return response.data;
    }
  });

  // Fetch achievements
  const { data: achievements, isLoading: achievementsLoading } = useQuery<Achievement[]>({
    queryKey: ['achievements', selectedCategory, selectedRarity],
    queryFn: async () => {
      const response = await apiService.get('/gamification/achievements', {
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        rarity: selectedRarity !== 'all' ? selectedRarity : undefined,
      });
      return response.data;
    }
  });

  // Fetch tiers
  const { data: tiers } = useQuery<Tier[]>(
    ['gamification-tiers'],
    async () => {
      const response = await apiService.get('/gamification/tiers');
      return response.data;
    }
  );

  // Claim achievement reward mutation
  const claimRewardMutation = useMutation({
    mutationFn: (achievementId: string) => apiService.post(`/gamification/achievements/${achievementId}/claim`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-gamification-stats'] });
      queryClient.invalidateQueries({ queryKey: ['achievements'] });
      showSuccess('Reward claimed successfully!');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to claim reward');
    },
  });

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-500 bg-gray-500/10';
      case 'rare': return 'text-blue-500 bg-blue-500/10';
      case 'epic': return 'text-purple-500 bg-purple-500/10';
      case 'legendary': return 'text-yellow-500 bg-yellow-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return <Medal className="w-5 h-5" />;
      case 'rare': return <Medal className="w-5 h-5" />;
      case 'epic': return <Crown className="w-5 h-5" />;
      case 'legendary': return <Trophy className="w-5 h-5" />;
      default: return <Medal className="w-5 h-5" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'challenge': return <Sword className="w-5 h-5" />;
      case 'social': return <Users className="w-5 h-5" />;
      case 'skill': return <Target className="w-5 h-5" />;
      case 'special': return <Sparkle className="w-5 h-5" />;
      case 'milestone': return <Trophy className="w-5 h-5" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'challenge': return 'text-red-500 bg-red-500/10';
      case 'social': return 'text-blue-500 bg-blue-500/10';
      case 'skill': return 'text-green-500 bg-green-500/10';
      case 'special': return 'text-purple-500 bg-purple-500/10';
      case 'milestone': return 'text-yellow-500 bg-yellow-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getCurrentTier = () => {
    if (!tiers || !userStats) return null;
    return tiers.find(tier => 
      userStats.current_level >= tier.level_range[0] && 
      userStats.current_level <= tier.level_range[1]
    );
  };

  const renderOverview = () => {
    if (statsLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    if (!userStats) return null;

    const currentTier = getCurrentTier();

    return (
      <div className="space-y-6">
        {/* Level Progress */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-oneshot-text">Level Progress</h3>
              <p className="text-sm text-oneshot-text-muted">
                Level {userStats.current_level} • {userStats.total_xp.toLocaleString()} XP
              </p>
            </div>
            {currentTier && (
              <PremiumBadge className={currentTier.color}>
                <Crown className="w-4 h-4 mr-1" />
                {currentTier.name}
              </PremiumBadge>
            )}
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-oneshot-text-muted">Progress to Level {userStats.current_level + 1}</span>
              <span className="font-medium text-oneshot-text">
                {userStats.level_progress}% ({userStats.total_xp.toLocaleString()} / {userStats.next_level_xp.toLocaleString()} XP)
              </span>
            </div>
            <div className="w-full bg-oneshot-card rounded-full h-3">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-oneshot-primary to-oneshot-secondary"
                style={{ width: `${userStats.level_progress}%` }}
              />
            </div>
          </div>
        </GlassCard>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <PremiumCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Achievements</p>
                <p className="text-2xl font-bold text-oneshot-text">
                  {userStats.unlocked_achievements}/{userStats.total_achievements}
                </p>
              </div>
              <div className="p-3 bg-yellow-500/10 rounded-full">
                <Trophy className="w-6 h-6 text-yellow-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-500">{userStats.achievement_rate}% unlocked</span>
            </div>
          </PremiumCard>

          <PremiumCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Win Rate</p>
                <p className="text-2xl font-bold text-oneshot-text">{userStats.win_rate}%</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-full">
                <Target className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-oneshot-text-muted">
                {userStats.total_wins}/{userStats.total_challenges} challenges
              </span>
            </div>
          </PremiumCard>

          <PremiumCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Streak</p>
                <p className="text-2xl font-bold text-oneshot-text">{userStats.streak_days} days</p>
              </div>
              <div className="p-3 bg-orange-500/10 rounded-full">
                <Fire className="w-6 h-6 text-orange-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <Lightning className="w-4 h-4 text-orange-500 mr-1" />
              <span className="text-orange-500">Keep it up!</span>
            </div>
          </PremiumCard>

          <PremiumCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Total XP</p>
                <p className="text-2xl font-bold text-oneshot-text">{userStats.total_xp.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-full">
                <Star className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <Sparkle className="w-4 h-4 text-purple-500 mr-1" />
              <span className="text-purple-500">Experience points</span>
            </div>
          </PremiumCard>
        </div>

        {/* Recent Achievements */}
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Recent Achievements</h3>
          <div className="space-y-3">
            {userStats.recent_achievements?.slice(0, 5).map((achievement: any) => (
              <div key={achievement.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${getRarityColor(achievement.rarity)}`}>
                    {getRarityIcon(achievement.rarity)}
                  </div>
                  <div>
                    <h4 className="font-medium text-oneshot-text">{achievement.name}</h4>
                    <p className="text-sm text-oneshot-text-muted">{achievement.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <PremiumBadge className={getRarityColor(achievement.rarity)}>
                    {achievement.rarity}
                  </PremiumBadge>
                  <div className="text-xs text-oneshot-text-muted mt-1">
                    {new Date(achievement.unlocked_at!).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    );
  };

  const renderAchievements = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value as any)}
          className="px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
        >
          <option value="all">All Categories</option>
          <option value="challenge">Challenge</option>
          <option value="social">Social</option>
          <option value="skill">Skill</option>
          <option value="special">Special</option>
          <option value="milestone">Milestone</option>
        </select>
        <select
          value={selectedRarity}
          onChange={(e) => setSelectedRarity(e.target.value as any)}
          className="px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
        >
          <option value="all">All Rarities</option>
          <option value="common">Common</option>
          <option value="rare">Rare</option>
          <option value="epic">Epic</option>
          <option value="legendary">Legendary</option>
        </select>
      </div>

      {/* Achievements Grid */}
      {achievementsLoading ? (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements?.map((achievement: any) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard 
                className={`p-6 h-full cursor-pointer transition-all ${
                  achievement.is_unlocked ? 'hover:scale-105' : 'opacity-60'
                }`}
                onClick={() => {
                  setSelectedAchievement(achievement);
                  setShowAchievementModal(true);
                }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-full ${getRarityColor(achievement.rarity)}`}>
                    {getRarityIcon(achievement.rarity)}
                  </div>
                  <div className="text-right">
                    <PremiumBadge className={getRarityColor(achievement.rarity)}>
                      {achievement.rarity}
                    </PremiumBadge>
                    <div className="text-xs text-oneshot-text-muted mt-1">
                      {achievement.points} pts
                    </div>
                  </div>
                </div>

                <h3 className="font-semibold text-oneshot-text mb-2">{achievement.name}</h3>
                <p className="text-sm text-oneshot-text-muted mb-4">{achievement.description}</p>

                {/* Progress */}
                {!achievement.is_unlocked && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-oneshot-text-muted">Progress</span>
                      <span className="font-medium text-oneshot-text">
                        {achievement.progress_percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-oneshot-card rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-oneshot-primary"
                        style={{ width: `${achievement.progress_percentage}%` }}
                      />
                    </div>
                    <div className="text-xs text-oneshot-text-muted">
                      {achievement.requirements.map((req: any, index: number) => (
                        <div key={index}>
                          {req.current}/{req.target} {req.type}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rewards */}
                <div className="mt-4 pt-4 border-t border-oneshot-border">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oneshot-text-muted">Rewards</span>
                    <div className="flex items-center gap-2">
                      <span className="text-oneshot-text">+{achievement.rewards.xp} XP</span>
                      {achievement.rewards.coins && (
                        <span className="text-yellow-500">+{achievement.rewards.coins} coins</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status */}
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {achievement.is_unlocked ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-green-500">Unlocked</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-500">Locked</span>
                      </>
                    )}
                  </div>
                  <div className={`p-2 rounded-full ${getCategoryColor(achievement.category)}`}>
                    {getCategoryIcon(achievement.category)}
                  </div>
                </div>
              </PremiumCard>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const renderTiers = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-oneshot-text mb-2">Player Tiers</h2>
        <p className="text-oneshot-text-muted">
          Progress through tiers to unlock exclusive benefits and rewards
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tiers?.map((tier: any, index: number) => (
          <motion.div
            key={tier.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <PremiumCard className={`p-6 h-full relative ${
              getCurrentTier()?.id === tier.id ? 'ring-2 ring-oneshot-primary' : ''
            }`}>
              {getCurrentTier()?.id === tier.id && (
                <div className="absolute -top-2 -right-2">
                  <PremiumBadge className="bg-oneshot-primary text-white">
                    Current
                  </PremiumBadge>
                </div>
              )}
              
              <div className="text-center mb-4">
                <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-3 ${tier.color}`}>
                  <Crown className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-oneshot-text">{tier.name}</h3>
                <p className="text-sm text-oneshot-text-muted">
                  Levels {tier.level_range[0]} - {tier.level_range[1]}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-oneshot-text">Benefits:</h4>
                <ul className="space-y-2">
                  {tier.benefits.map((benefit: any, benefitIndex: number) => (
                    <li key={benefitIndex} className="flex items-center gap-2 text-sm text-oneshot-text-muted">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {tier.next_tier && (
                <div className="mt-4 pt-4 border-t border-oneshot-border">
                  <div className="text-center">
                    <p className="text-xs text-oneshot-text-muted">Next Tier</p>
                    <p className="text-sm font-medium text-oneshot-text">{tier.next_tier}</p>
                  </div>
                </div>
              )}
            </PremiumCard>
          </motion.div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-oneshot-text mb-2">Gamification Center</h1>
          <p className="text-oneshot-text-muted">
            Track your progress, unlock achievements, and climb the leaderboards
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit mx-auto">
          {[
            { key: 'overview', label: 'Overview', icon: Star },
            { key: 'achievements', label: 'Achievements', icon: Trophy },
            { key: 'tiers', label: 'Tiers', icon: Crown },
            { key: 'rewards', label: 'Rewards', icon: Gift },
          ].map(({ key, label, icon: IconComponent }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                activeTab === key
                  ? 'bg-oneshot-primary text-white'
                  : 'text-oneshot-text hover:bg-oneshot-hover'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'achievements' && renderAchievements()}
        {activeTab === 'tiers' && renderTiers()}
        {activeTab === 'rewards' && (
          <div className="text-center py-12">
            <Gift className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-oneshot-text mb-2">Rewards Coming Soon</h3>
            <p className="text-oneshot-text-muted">
              Exclusive rewards and benefits will be available soon
            </p>
          </div>
        )}

        {/* Achievement Detail Modal */}
        <AnimatePresence>
          {showAchievementModal && selectedAchievement && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <GlassCard className="p-8 w-full max-w-md">
                  <div className="text-center">
                    <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 ${getRarityColor(selectedAchievement.rarity)}`}>
                      {getRarityIcon(selectedAchievement.rarity)}
                    </div>
                    
                    <h3 className="text-2xl font-bold text-oneshot-text mb-2">
                      {selectedAchievement.name}
                    </h3>
                    <p className="text-oneshot-text-muted mb-4">
                      {selectedAchievement.description}
                    </p>
                    
                    <PremiumBadge className={getRarityColor(selectedAchievement.rarity)}>
                      {selectedAchievement.rarity} • {selectedAchievement.points} points
                    </PremiumBadge>
                    
                    <div className="mt-6 space-y-4">
                      <div className="bg-oneshot-card rounded-lg p-4">
                        <h4 className="font-medium text-oneshot-text mb-2">Requirements</h4>
                        {selectedAchievement.requirements.map((req, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span className="text-oneshot-text-muted">{req.type}</span>
                            <span className="font-medium text-oneshot-text">
                              {req.current}/{req.target}
                            </span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="bg-oneshot-card rounded-lg p-4">
                        <h4 className="font-medium text-oneshot-text mb-2">Rewards</h4>
                        <div className="flex items-center justify-center gap-4">
                          <div className="text-center">
                            <Star className="w-6 h-6 text-purple-500 mx-auto mb-1" />
                            <span className="text-sm font-medium text-oneshot-text">
                              +{selectedAchievement.rewards.xp} XP
                            </span>
                          </div>
                          {selectedAchievement.rewards.coins && (
                            <div className="text-center">
                              <Coins className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
                              <span className="text-sm font-medium text-oneshot-text">
                                +{selectedAchievement.rewards.coins} coins
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-3 mt-6">
                      <AnimatedButton
                        onClick={() => setShowAchievementModal(false)}
                        className="flex-1"
                      >
                        Close
                      </AnimatedButton>
                      {selectedAchievement.is_unlocked && (
                        <AnimatedButton
                          onClick={() => {
                            claimRewardMutation.mutate(selectedAchievement.id);
                            setShowAchievementModal(false);
                          }}
                          disabled={claimRewardMutation.isPending}
                          className="flex-1"
                        >
                          {claimRewardMutation.isPending ? 'Claiming...' : 'Claim Reward'}
                        </AnimatedButton>
                      )}
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AchievementSystem;
