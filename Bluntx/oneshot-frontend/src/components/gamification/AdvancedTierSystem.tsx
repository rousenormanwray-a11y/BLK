import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowClockwise, Calendar, CheckCircle, Clock, Crown, Fire, GameController, Lightning, Star, Target, Trophy, UserCircle, Users, Gauge, Package } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface Tier {
  id: string;
  name: string;
  level: number;
  min_xp: number;
  max_xp: number;
  color: string;
  icon: string;
  benefits: string[];
  rewards: {
    xp_bonus: number;
    challenge_bonus: number;
    tournament_bonus: number;
    exclusive_features: string[];
  };
}

interface UserTier {
  current_tier: Tier;
  next_tier?: Tier;
  current_xp: number;
  xp_to_next: number;
  progress_percentage: number;
  tier_history: Array<{
    tier: Tier;
    achieved_at: string;
    xp_at_achievement: number;
  }>;
  xp_breakdown: {
    challenges: number;
    tournaments: number;
    achievements: number;
    social: number;
    daily_bonus: number;
    streak_bonus: number;
  };
}

interface XPTransaction {
  id: string;
  type: 'challenge_win' | 'challenge_loss' | 'tournament_win' | 'tournament_participation' | 'achievement' | 'daily_bonus' | 'streak_bonus' | 'social_interaction';
  amount: number;
  description: string;
  timestamp: string;
  metadata?: any;
}

const AdvancedTierSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tiers' | 'xp-history' | 'benefits'>('overview');
  const queryClient = useQueryClient();

  // Fetch user tier information
  const { data: userTier, isLoading: tierLoading, refetch: refetchTier } = useQuery({
    queryKey: ['user-tier'],
    queryFn: () => apiService.get('/tiers/user'),
    select: (response) => response.data?.tier
  });

  // Fetch all available tiers
  const { data: allTiers, isLoading: tiersLoading } = useQuery({
    queryKey: ['tiers'],
    queryFn: () => apiService.get('/tiers'),
    select: (response) => response.data?.tiers || []
  });

  // Fetch XP history
  const { data: xpHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['xp-history'],
    queryFn: () => apiService.get('/gamification/xp-history'),
    select: (response) => response.data?.transactions || []
  });

  // Check tier upgrade eligibility
  const checkUpgradeMutation = useMutation({
    mutationFn: () => apiService.post('/tiers/check-eligibility'),
    onSuccess: (response) => {
      if (response.data?.eligible) {
        // Show upgrade modal or notification
        console.log('Tier upgrade available!');
      }
    }
  });

  // Upgrade tier
  const upgradeTierMutation = useMutation({
    mutationFn: () => apiService.post('/tiers/upgrade'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-tier'] });
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
    }
  });

  const getTierColor = (tierName: string) => {
    switch (tierName.toLowerCase()) {
      case 'novice': return 'text-gray-400';
      case 'intermediate': return 'text-blue-400';
      case 'advanced': return 'text-purple-400';
      case 'expert': return 'text-yellow-400';
      case 'master': return 'text-orange-400';
      case 'legend': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getTierIcon = (tierName: string) => {
    switch (tierName.toLowerCase()) {
      case 'novice': return <UserCircle className="w-6 h-6" />;
      case 'intermediate': return <Target className="w-6 h-6" />;
      case 'advanced': return <Trophy className="w-6 h-6" />;
      case 'expert': return <Crown className="w-6 h-6" />;
      case 'master': return <Lightning className="w-6 h-6" />;
      case 'legend': return <Fire className="w-6 h-6" />;
      default: return <UserCircle className="w-6 h-6" />;
    }
  };

  const getXPTypeIcon = (type: string) => {
    switch (type) {
      case 'challenge_win': return <Trophy className="w-4 h-4 text-green-400" />;
      case 'challenge_loss': return <Target className="w-4 h-4 text-red-400" />;
      case 'tournament_win': return <Crown className="w-4 h-4 text-yellow-400" />;
      case 'tournament_participation': return <GameController className="w-4 h-4 text-blue-400" />;
      case 'achievement': return <Star className="w-4 h-4 text-purple-400" />;
      case 'daily_bonus': return <Calendar className="w-4 h-4 text-orange-400" />;
      case 'streak_bonus': return <Lightning className="w-4 h-4 text-cyan-400" />;
      case 'social_interaction': return <Users className="w-4 h-4 text-pink-400" />;
      default: return <Star className="w-4 h-4 text-gray-400" />;
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const renderTierCard = (tier: Tier, isCurrent: boolean = false, isNext: boolean = false) => (
    <GlassCard key={tier.id} className={`p-6 ${isCurrent ? 'ring-2 ring-oneshot-primary' : ''} ${isNext ? 'ring-2 ring-oneshot-accent' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center ${getTierColor(tier.name)}`}>
            {getTierIcon(tier.name)}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{tier.name}</h3>
            <p className="text-sm text-oneshot-text-muted">Level {tier.level}</p>
          </div>
        </div>
        
        <div className="text-right">
          {isCurrent && <PremiumBadge variant="success">Current</PremiumBadge>}
          {isNext && <PremiumBadge variant="warning">Next</PremiumBadge>}
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-oneshot-text-muted">XP Required</span>
          <span className="text-white">{formatNumber(tier.min_xp)} - {formatNumber(tier.max_xp)}</span>
        </div>
        
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-white">Benefits:</h4>
          <ul className="space-y-1">
            {tier.benefits.map((benefit, index) => (
              <li key={index} className="text-sm text-oneshot-text-muted flex items-center space-x-2">
                <CheckCircle className="w-3 h-3 text-green-400" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-white">Rewards:</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex justify-between">
              <span className="text-oneshot-text-muted">XP Bonus:</span>
              <span className="text-white">+{tier.rewards.xp_bonus}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-oneshot-text-muted">Challenge Bonus:</span>
              <span className="text-white">+{tier.rewards.challenge_bonus}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-oneshot-text-muted">Tournament Bonus:</span>
              <span className="text-white">+{tier.rewards.tournament_bonus}%</span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );

  const renderXPTransaction = (transaction: XPTransaction) => (
    <GlassCard key={transaction.id} className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {getXPTypeIcon(transaction.type)}
          <div>
            <p className="text-white font-medium">{transaction.description}</p>
            <p className="text-sm text-oneshot-text-muted">{formatDate(transaction.timestamp)}</p>
          </div>
        </div>
        
        <div className={`text-right ${transaction.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
          <p className="font-semibold">
            {transaction.amount > 0 ? '+' : ''}{transaction.amount} XP
          </p>
        </div>
      </div>
    </GlassCard>
  );

  if (tierLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Tier System</h1>
              <p className="text-oneshot-text-muted">Track your progress and unlock exclusive benefits</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{formatNumber(userTier?.current_xp || 0)}</div>
                <div className="text-sm text-oneshot-text-muted">Total XP</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{userTier?.current_tier?.name || 'Novice'}</div>
                <div className="text-sm text-oneshot-text-muted">Current Tier</div>
              </div>
            </div>
          </div>
        </div>

        {/* Current Tier Progress */}
        {userTier && (
          <GlassCard className="p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                  {getTierIcon(userTier.current_tier.name)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{userTier.current_tier.name}</h2>
                  <p className="text-oneshot-text-muted">Level {userTier.current_tier.level}</p>
                </div>
              </div>
              
              {userTier.next_tier && (
                <div className="text-right">
                  <p className="text-sm text-oneshot-text-muted">Next: {userTier.next_tier.name}</p>
                  <p className="text-white font-semibold">{formatNumber(userTier.xp_to_next)} XP to go</p>
                </div>
              )}
            </div>
            
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-oneshot-text-muted">Progress to next tier</span>
                <span className="text-white">{userTier.progress_percentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-oneshot-card rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-3 rounded-full transition-all duration-500"
                  style={{ width: `${userTier.progress_percentage}%` }}
                ></div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-white">{formatNumber(userTier.xp_breakdown.challenges)}</div>
                <div className="text-sm text-oneshot-text-muted">Challenges</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-white">{formatNumber(userTier.xp_breakdown.tournaments)}</div>
                <div className="text-sm text-oneshot-text-muted">Tournaments</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-white">{formatNumber(userTier.xp_breakdown.achievements)}</div>
                <div className="text-sm text-oneshot-text-muted">Achievements</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-white">{formatNumber(userTier.xp_breakdown.social)}</div>
                <div className="text-sm text-oneshot-text-muted">Social</div>
              </div>
            </div>
          </GlassCard>
        )}

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'overview', label: 'Overview', icon: Gauge },
            { key: 'tiers', label: 'All Tiers', icon: Crown },
            { key: 'xp-history', label: 'XP History', icon: Clock },
            { key: 'benefits', label: 'Benefits', icon: Package }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Current Tier Benefits */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Current Tier Benefits</h3>
                <div className="space-y-3">
                  {userTier?.current_tier.benefits.map((benefit: string, index: number) => (
                    <div key={index} className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-white">{benefit}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* XP Breakdown Chart */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">XP Breakdown</h3>
                <div className="space-y-4">
                  {userTier && Object.entries(userTier.xp_breakdown).map(([key, value]: [string, unknown]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-oneshot-text-muted capitalize">{key.replace('_', ' ')}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-oneshot-card rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full"
                            style={{ width: `${((value as number) / userTier.current_xp) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-white font-semibold w-12 text-right">{formatNumber(value as number)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {activeTab === 'tiers' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">All Tiers</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allTiers?.map((tier: Tier) => renderTierCard(
                  tier, 
                  tier.id === userTier?.current_tier?.id,
                  tier.id === userTier?.next_tier?.id
                ))}
              </div>
            </div>
          )}

          {activeTab === 'xp-history' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">XP History</h3>
                <AnimatedButton
                  variant="secondary"
                  onClick={() => refetchTier()}
                  className="px-3 py-1 text-sm"
                >
                  <ArrowClockwise className="w-4 h-4 mr-1" />
                  Refresh
                </AnimatedButton>
              </div>
              
              {historyLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : xpHistory && xpHistory.length > 0 ? (
                <div className="space-y-3">
                  {xpHistory.map(renderXPTransaction)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Clock className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No XP History</h4>
                  <p className="text-oneshot-text-muted">Start playing to earn XP and see your progress here!</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'benefits' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Tier Benefits Comparison</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allTiers?.map((tier: Tier) => (
                  <GlassCard key={tier.id} className="p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center ${getTierColor(tier.name)}`}>
                        {getTierIcon(tier.name)}
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{tier.name}</h4>
                        <p className="text-sm text-oneshot-text-muted">Level {tier.level}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h5 className="text-sm font-semibold text-white mb-2">Exclusive Features:</h5>
                        <ul className="space-y-1">
                          {tier.rewards.exclusive_features.map((feature, index) => (
                            <li key={index} className="text-sm text-oneshot-text-muted flex items-center space-x-2">
                              <Star className="w-3 h-3 text-yellow-400" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedTierSystem;

