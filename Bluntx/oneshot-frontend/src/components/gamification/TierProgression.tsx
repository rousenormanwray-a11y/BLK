import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner
} from '../ui';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle, Crown, Gift, Lightning, Lock, Medal, Shield, Star, Target, Trophy } from 'phosphor-react';

interface Tier {
  id: string;
  name: string;
  level_range: [number, number];
  color: string;
  benefits: string[];
  icon: string;
  next_tier?: string;
  requirements: {
    xp_required: number;
    achievements_required: number;
    challenges_required: number;
  };
  rewards: {
    xp_bonus: number;
    coins_bonus: number;
    special_badge?: string;
    exclusive_title?: string;
  };
}

interface UserProgress {
  current_level: number;
  current_xp: number;
  total_achievements: number;
  total_challenges: number;
  current_tier: string;
  next_tier_progress: number;
}

const TierProgression: React.FC = () => {
  const [selectedTier, setSelectedTier] = useState<Tier | null>(null);
  const [showTierModal, setShowTierModal] = useState(false);

  // Fetch tiers
  const { data: tiers, isLoading: tiersLoading } = useQuery<Tier[]>(
    ['gamification-tiers'],
    async () => {
      const response = await apiService.get('/gamification/tiers');
      return response.data;
    }
  );

  // Fetch user progress
  const { data: userProgress, isLoading: progressLoading } = useQuery<UserProgress>(
    ['user-tier-progress'],
    async () => {
      const response = await apiService.get('/gamification/tier-progress');
      return response.data;
    }
  );

  const getTierIcon = (tierName: string) => {
    switch (tierName.toLowerCase()) {
      case 'rookie': return <Medal className="w-6 h-6" />;
      case 'amateur': return <Trophy className="w-6 h-6" />;
      case 'professional': return <Trophy className="w-6 h-6" />;
      case 'expert': return <Crown className="w-6 h-6" />;
      case 'master': return <Star className="w-6 h-6" />;
      case 'legend': return <Lightning className="w-6 h-6" />;
      default: return <Crown className="w-6 h-6" />;
    }
  };

  const getTierGradient = (color: string) => {
    switch (color) {
      case 'bronze': return 'from-amber-600 to-amber-800';
      case 'silver': return 'from-gray-400 to-gray-600';
      case 'gold': return 'from-yellow-400 to-yellow-600';
      case 'platinum': return 'from-blue-400 to-blue-600';
      case 'diamond': return 'from-purple-400 to-purple-600';
      case 'legendary': return 'from-red-400 to-red-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getCurrentTier = (): any => {
    if (!tiers || !userProgress) return null;
    return tiers.find(tier => tier.id === userProgress.current_tier);
  };

  const getNextTier = (): any => {
    if (!tiers || !userProgress) return null;
    const currentIndex = tiers.findIndex(tier => tier.id === userProgress.current_tier);
    return currentIndex < tiers.length - 1 ? tiers[currentIndex + 1] : null;
  };

  const calculateTierProgress = (tier: any) => {
    if (!userProgress) return 0;
    
    const currentTier = getCurrentTier();
    if (!currentTier) return 0;
    
    const currentIndex = tiers?.findIndex((t: any) => t.id === currentTier.id) || 0;
    const tierIndex = tiers?.findIndex((t: any) => t.id === tier.id) || 0;
    
    if (tierIndex < currentIndex) return 100;
    if (tierIndex > currentIndex) return 0;
    
    return userProgress.next_tier_progress;
  };

  const isTierUnlocked = (tier: Tier) => {
    if (!userProgress) return false;
    const currentTier = getCurrentTier();
    if (!currentTier) return false;
    
    const currentIndex = tiers?.findIndex((t: any) => t.id === currentTier.id) || 0;
    const tierIndex = tiers?.findIndex((t: any) => t.id === tier.id) || 0;
    
    return tierIndex <= currentIndex;
  };

  if (tiersLoading || progressLoading) {
    return (
      <div className="flex justify-center py-12">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  if (!tiers || !userProgress) {
    return (
      <div className="text-center py-12">
        <Crown className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-oneshot-text mb-2">No Tier Data</h3>
        <p className="text-oneshot-text-muted">Unable to load tier progression data.</p>
      </div>
    );
  }

  const currentTier = getCurrentTier();
  const nextTier = getNextTier();

  return (
    <div className="space-y-8">
      {/* Current Tier Status */}
      {currentTier && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-oneshot-text mb-2">Current Tier</h2>
              <p className="text-oneshot-text-muted">
                Level {userProgress.current_level} • {userProgress.current_xp.toLocaleString()} XP
              </p>
            </div>
            <div className={`p-4 rounded-full bg-gradient-to-r ${getTierGradient(currentTier.color)}`}>
              {getTierIcon(currentTier.name)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-oneshot-text mb-1">{currentTier.name}</div>
              <div className="text-sm text-oneshot-text-muted">Current Tier</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-oneshot-text mb-1">
                {userProgress.total_achievements}
              </div>
              <div className="text-sm text-oneshot-text-muted">Achievements</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-oneshot-text mb-1">
                {userProgress.total_challenges}
              </div>
              <div className="text-sm text-oneshot-text-muted">Challenges</div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Next Tier Progress */}
      {nextTier && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-oneshot-text">Next Tier: {nextTier.name}</h3>
              <p className="text-sm text-oneshot-text-muted">
                Progress to unlock {nextTier.name} tier
              </p>
            </div>
            <div className={`p-3 rounded-full bg-gradient-to-r ${getTierGradient(nextTier.color)}`}>
              {getTierIcon(nextTier.name)}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-oneshot-text-muted">Overall Progress</span>
              <span className="font-medium text-oneshot-text">
                {userProgress.next_tier_progress}%
              </span>
            </div>
            <div className="w-full bg-oneshot-card rounded-full h-3">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-oneshot-primary to-oneshot-secondary"
                style={{ width: `${userProgress.next_tier_progress}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="text-center p-3 bg-oneshot-card rounded-lg">
                <div className="text-lg font-bold text-oneshot-text">
                  {userProgress.current_xp.toLocaleString()}
                </div>
                <div className="text-xs text-oneshot-text-muted">
                  / {nextTier.requirements.xp_required.toLocaleString()} XP
                </div>
              </div>
              <div className="text-center p-3 bg-oneshot-card rounded-lg">
                <div className="text-lg font-bold text-oneshot-text">
                  {userProgress.total_achievements}
                </div>
                <div className="text-xs text-oneshot-text-muted">
                  / {nextTier.requirements.achievements_required} Achievements
                </div>
              </div>
              <div className="text-center p-3 bg-oneshot-card rounded-lg">
                <div className="text-lg font-bold text-oneshot-text">
                  {userProgress.total_challenges}
                </div>
                <div className="text-xs text-oneshot-text-muted">
                  / {nextTier.requirements.challenges_required} Challenges
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* All Tiers */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-oneshot-text">All Tiers</h3>
        
        <div className="space-y-4">
          {tiers.map((tier: any, index: number) => {
            const isUnlocked = isTierUnlocked(tier);
            const progress = calculateTierProgress(tier);
            const isCurrent = tier.id === currentTier?.id;
            
            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <PremiumCard 
                  className={`p-6 cursor-pointer transition-all ${
                    isCurrent ? 'ring-2 ring-oneshot-primary' : ''
                  } ${isUnlocked ? 'hover:scale-105' : 'opacity-60'}`}
                  onClick={() => {
                    setSelectedTier(tier);
                    setShowTierModal(true);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-4 rounded-full ${
                        isUnlocked 
                          ? `bg-gradient-to-r ${getTierGradient(tier.color)}` 
                          : 'bg-gray-500'
                      }`}>
                        {isUnlocked ? getTierIcon(tier.name) : <Lock className="w-6 h-6" />}
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-lg font-semibold text-oneshot-text">
                            {tier.name}
                          </h4>
                          {isCurrent && (
                            <PremiumBadge className="bg-oneshot-primary text-white">
                              Current
                            </PremiumBadge>
                          )}
                          {isUnlocked && !isCurrent && (
                            <PremiumBadge className="bg-green-500/10 text-green-500">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Unlocked
                            </PremiumBadge>
                          )}
                        </div>
                        <p className="text-sm text-oneshot-text-muted">
                          Levels {tier.level_range[0]} - {tier.level_range[1]}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-oneshot-text-muted">
                          <span>{tier.requirements.xp_required.toLocaleString()} XP</span>
                          <span>{tier.requirements.achievements_required} Achievements</span>
                          <span>{tier.requirements.challenges_required} Challenges</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      {isUnlocked ? (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-green-500">Unlocked</span>
                          <ArrowRight className="w-4 h-4 text-oneshot-text-muted" />
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="text-sm text-oneshot-text-muted">Progress</div>
                          <div className="w-24 bg-oneshot-card rounded-full h-2">
                            <div
                              className="h-2 rounded-full bg-oneshot-primary"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="text-xs text-oneshot-text-muted">{progress}%</div>
                        </div>
                      )}
                    </div>
                  </div>
                </PremiumCard>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Tier Detail Modal */}
      {showTierModal && selectedTier && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <GlassCard className="p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="text-center mb-6">
                <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 bg-gradient-to-r ${getTierGradient(selectedTier.color)}`}>
                  {getTierIcon(selectedTier.name)}
                </div>
                <h3 className="text-2xl font-bold text-oneshot-text mb-2">
                  {selectedTier.name} Tier
                </h3>
                <p className="text-oneshot-text-muted">
                  Levels {selectedTier.level_range[0]} - {selectedTier.level_range[1]}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Requirements */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-oneshot-text">Requirements</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                      <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-purple-500" />
                        <span className="text-oneshot-text">Experience Points</span>
                      </div>
                      <span className="font-medium text-oneshot-text">
                        {selectedTier.requirements.xp_required.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-yellow-500" />
                        <span className="text-oneshot-text">Achievements</span>
                      </div>
                      <span className="font-medium text-oneshot-text">
                        {selectedTier.requirements.achievements_required}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                      <div className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-green-500" />
                        <span className="text-oneshot-text">Challenges</span>
                      </div>
                      <span className="font-medium text-oneshot-text">
                        {selectedTier.requirements.challenges_required}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Benefits */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-oneshot-text">Benefits</h4>
                  <div className="space-y-2">
                    {selectedTier.benefits.map((benefit, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-oneshot-card rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <span className="text-oneshot-text">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Rewards */}
              <div className="mt-6 pt-6 border-t border-oneshot-border">
                <h4 className="text-lg font-semibold text-oneshot-text mb-4">Tier Rewards</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-purple-500" />
                      <span className="text-oneshot-text">XP Bonus</span>
                    </div>
                    <span className="font-medium text-oneshot-text">
                      +{selectedTier.rewards.xp_bonus}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                    <div className="flex items-center gap-2">
                      <Gift className="w-5 h-5 text-yellow-500" />
                      <span className="text-oneshot-text">Coins Bonus</span>
                    </div>
                    <span className="font-medium text-oneshot-text">
                      +{selectedTier.rewards.coins_bonus}%
                    </span>
                  </div>
                  {selectedTier.rewards.special_badge && (
                    <div className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-blue-500" />
                        <span className="text-oneshot-text">Special Badge</span>
                      </div>
                      <span className="font-medium text-oneshot-text">
                        {selectedTier.rewards.special_badge}
                      </span>
                    </div>
                  )}
                  {selectedTier.rewards.exclusive_title && (
                    <div className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                      <div className="flex items-center gap-2">
                        <Crown className="w-5 h-5 text-purple-500" />
                        <span className="text-oneshot-text">Exclusive Title</span>
                      </div>
                      <span className="font-medium text-oneshot-text">
                        {selectedTier.rewards.exclusive_title}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <AnimatedButton
                  onClick={() => setShowTierModal(false)}
                  className="w-full"
                >
                  Close
                </AnimatedButton>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default TierProgression;
