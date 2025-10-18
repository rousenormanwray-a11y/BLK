import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, ChartBar, Clock, Crown, GameController, Gift, Lightning, Star, Sun, Target, Trophy, Users } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface XPStats {
  total_xp: number;
  current_tier: string;
  xp_to_next_tier: number;
  daily_xp_earned: number;
  weekly_xp_earned: number;
  monthly_xp_earned: number;
  xp_sources: {
    challenges: number;
    tournaments: number;
    achievements: number;
    social: number;
    daily_bonus: number;
    streak_bonus: number;
  };
  recent_activities: Array<{
    id: string;
    type: string;
    description: string;
    xp_earned: number;
    timestamp: string;
  }>;
  xp_goals: Array<{
    id: string;
    title: string;
    description: string;
    target_xp: number;
    current_xp: number;
    deadline?: string;
    reward: string;
    is_completed: boolean;
  }>;
}

interface XPBonus {
  id: string;
  type: 'daily' | 'streak' | 'weekly' | 'monthly' | 'special';
  title: string;
  description: string;
  xp_amount: number;
  is_claimed: boolean;
  expires_at?: string;
  requirements?: {
    min_level?: number;
    min_streak?: number;
    min_activity?: number;
  };
}

const XPManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'goals' | 'bonuses'>('overview');
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month' | 'all'>('week');
  const queryClient = useQueryClient();

  // Fetch XP statistics
  const { data: xpStats, isLoading: statsLoading, refetch: refetchStats } = useQuery(
    ['xp-stats', timeFilter],
    async () => {
      const response = await apiService.get(`/gamification/stats?period=${timeFilter}`);
      return response.data;
    }
  );

  // Fetch XP bonuses
  const { data: xpBonuses, isLoading: bonusesLoading } = useQuery(
    ['xp-bonuses'],
    async () => {
      const response = await apiService.get('/gamification/bonuses');
      return response.data?.bonuses || [];
    }
  );

  // Claim XP bonus
  const claimBonusMutation = useMutation({
    mutationFn: (bonusId: string) => apiService.post(`/gamification/bonuses/${bonusId}/claim`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xp-bonuses'] });
      queryClient.invalidateQueries({ queryKey: ['xp-stats'] });
    }
  });

  // Add XP (for testing/admin)
  const addXPMutation = useMutation({
    mutationFn: (data: { amount: number; reason: string }) => apiService.post('/gamification/add-xp', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xp-stats'] });
      queryClient.invalidateQueries({ queryKey: ['xp-history'] });
    }
  });

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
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

  const getBonusTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'text-blue-400';
      case 'streak': return 'text-orange-400';
      case 'weekly': return 'text-purple-400';
      case 'monthly': return 'text-green-400';
      case 'special': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getBonusTypeIcon = (type: string) => {
    switch (type) {
      case 'daily': return <Calendar className="w-5 h-5" />;
      case 'streak': return <Lightning className="w-5 h-5" />;
      case 'weekly': return <Clock className="w-5 h-5" />;
      case 'monthly': return <Calendar className="w-5 h-5" />;
      case 'special': return <Gift className="w-5 h-5" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  const renderXPGoal = (goal: any) => (
    <GlassCard key={goal.id} className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="font-semibold text-white">{goal.title}</h4>
          <p className="text-sm text-oneshot-text-muted">{goal.description}</p>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-white">+{formatNumber(goal.xp_earned)} XP</div>
          <div className="text-sm text-oneshot-text-muted">Reward: {goal.reward}</div>
        </div>
      </div>
      
      <div className="mb-3">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-oneshot-text-muted">Progress</span>
          <span className="text-white">{Math.round((goal.current_xp / goal.target_xp) * 100)}%</span>
        </div>
        <div className="w-full bg-oneshot-card rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full transition-all duration-500"
            style={{ width: `${(goal.current_xp / goal.target_xp) * 100}%` }}
          ></div>
        </div>
      </div>
      
      <div className="flex justify-between text-sm">
        <span className="text-oneshot-text-muted">
          {formatNumber(goal.current_xp)} / {formatNumber(goal.target_xp)} XP
        </span>
        {goal.deadline && (
          <span className="text-oneshot-text-muted">
            Due: {formatDate(goal.deadline)}
          </span>
        )}
      </div>
    </GlassCard>
  );

  const renderXPBonus = (bonus: XPBonus) => (
    <GlassCard key={bonus.id} className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center ${getBonusTypeColor(bonus.type)}`}>
            {getBonusTypeIcon(bonus.type)}
          </div>
          <div>
            <h4 className="font-semibold text-white">{bonus.title}</h4>
            <p className="text-sm text-oneshot-text-muted">{bonus.description}</p>
            {bonus.expires_at && (
              <p className="text-xs text-oneshot-text-muted">
                Expires: {formatDate(bonus.expires_at)}
              </p>
            )}
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-lg font-bold text-white">+{formatNumber(bonus.xp_amount)} XP</div>
          {bonus.is_claimed ? (
            <PremiumBadge variant="success" className="text-xs">Claimed</PremiumBadge>
          ) : (
            <AnimatedButton
              variant="primary"
              onClick={() => claimBonusMutation.mutate(bonus.id)}
              className="px-3 py-1 text-xs"
              disabled={claimBonusMutation.isPending}
            >
              Claim
            </AnimatedButton>
          )}
        </div>
      </div>
    </GlassCard>
  );

  if (statsLoading) {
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
              <h1 className="text-3xl font-bold text-white mb-2">XP Management</h1>
              <p className="text-oneshot-text-muted">Track your experience points and unlock rewards</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{formatNumber(xpStats?.total_xp || 0)}</div>
                <div className="text-sm text-oneshot-text-muted">Total XP</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{xpStats?.current_tier || 'Novice'}</div>
                <div className="text-sm text-oneshot-text-muted">Current Tier</div>
              </div>
            </div>
          </div>
        </div>

        {/* Time Filter */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'today', label: 'Today', icon: Sun },
            { key: 'week', label: 'This Week', icon: Calendar },
            { key: 'month', label: 'This Month', icon: Calendar },
            { key: 'all', label: 'All Time', icon: Clock }
          ].map((filter) => (
            <button
              key={filter.key}
              onClick={() => setTimeFilter(filter.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                timeFilter === filter.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <filter.icon className="w-4 h-4" />
              <span>{filter.label}</span>
            </button>
          ))}
        </div>

        {/* XP Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <GlassCard className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(xpStats?.daily_xp_earned || 0)}</div>
            <div className="text-sm text-oneshot-text-muted">Today's XP</div>
          </GlassCard>
          
          <GlassCard className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(xpStats?.weekly_xp_earned || 0)}</div>
            <div className="text-sm text-oneshot-text-muted">This Week</div>
          </GlassCard>
          
          <GlassCard className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(xpStats?.monthly_xp_earned || 0)}</div>
            <div className="text-sm text-oneshot-text-muted">This Month</div>
          </GlassCard>
          
          <GlassCard className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(xpStats?.xp_to_next_tier || 0)}</div>
            <div className="text-sm text-oneshot-text-muted">To Next Tier</div>
          </GlassCard>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'overview', label: 'Overview', icon: ChartBar },
            { key: 'history', label: 'History', icon: Clock },
            { key: 'goals', label: 'Goals', icon: Target },
            { key: 'bonuses', label: 'Bonuses', icon: Gift }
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
              {/* XP Sources */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">XP Sources</h3>
                <div className="space-y-4">
                  {xpStats && Object.entries(xpStats.xp_sources).map(([source, amount]) => (
                    <div key={source} className="flex items-center justify-between">
                      <span className="text-oneshot-text-muted capitalize">{source.replace('_', ' ')}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-oneshot-card rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full"
                            style={{ width: `${((amount as number) / xpStats.total_xp) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-white font-semibold w-12 text-right">{formatNumber(amount as number)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Recent Activities */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Recent Activities</h3>
                <div className="space-y-3">
                  {xpStats?.recent_activities?.slice(0, 5).map((activity: any) => (
                    <div key={activity.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getXPTypeIcon(activity.type)}
                        <div>
                          <p className="text-white text-sm">{activity.description}</p>
                          <p className="text-xs text-oneshot-text-muted">{formatDate(activity.timestamp)}</p>
                        </div>
                      </div>
                      <span className="text-green-400 font-semibold">+{activity.xp_earned}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">XP History</h3>
              <div className="space-y-3">
                {xpStats?.recent_activities?.map((activity: any) => (
                  <GlassCard key={activity.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getXPTypeIcon(activity.type)}
                        <div>
                          <p className="text-white font-medium">{activity.description}</p>
                          <p className="text-sm text-oneshot-text-muted">{formatDate(activity.timestamp)}</p>
                        </div>
                      </div>
                      <span className="text-green-400 font-semibold">+{activity.xp_earned} XP</span>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'goals' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">XP Goals</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {xpStats?.xp_goals?.map(renderXPGoal)}
              </div>
            </div>
          )}

          {activeTab === 'bonuses' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Available Bonuses</h3>
              {bonusesLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : xpBonuses && xpBonuses.length > 0 ? (
                <div className="space-y-4">
                  {xpBonuses.map(renderXPBonus)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Gift className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Bonuses Available</h4>
                  <p className="text-oneshot-text-muted">Keep playing to unlock XP bonuses!</p>
                </GlassCard>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default XPManagement;

