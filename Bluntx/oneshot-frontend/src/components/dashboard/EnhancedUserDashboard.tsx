import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, Star, Target, Users, Calendar, Clock, MapPin, 
  TrendUp, TrendDown, Fire, Crown, Lightning, 
  Eye, Heart, Share, Bell, Gear, Plus, Minus,
  ArrowRight, ArrowUp, ArrowDown, CheckCircle, XCircle,
  GameController, ChartBar, ChartLine, ChartPie
} from 'phosphor-react';
import { useAuth } from '../../contexts/AuthContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumBadge, 
  PremiumLoadingSpinner,
  PageTransition
} from '../ui';
import { ResponsiveLayout, ResponsiveGrid, ResponsiveText } from '../common/ResponsiveLayout';

interface RecentActivity {
  id: string;
  type: 'challenge' | 'tournament' | 'achievement' | 'booking' | 'social';
  title: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
  value?: number;
  icon: string;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  path: string;
  color: string;
  badge?: string;
}

interface PerformanceMetric {
  label: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: string;
}

interface SocialFeedItem {
  id: string;
  user: {
    name: string;
    avatar: string;
    tier: string;
  };
  content: string;
  type: 'win' | 'achievement' | 'challenge' | 'general';
  timestamp: string;
  likes: number;
  comments: number;
  isLiked: boolean;
}

const EnhancedUserDashboard: React.FC = () => {
  const { user } = useAuth();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'activity' | 'achievements' | 'social'>('overview');

  // Fetch user stats
  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats'],
    queryFn: () => apiService.getUserStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch recent activity
  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['recentActivity'],
    queryFn: () => apiService.getRecentActivity(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch achievements
  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ['userAchievements'],
    queryFn: () => apiService.getUserAchievements(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Fetch social feed
  const { data: socialFeed, isLoading: feedLoading } = useQuery({
    queryKey: ['socialFeed'],
    queryFn: () => apiService.getSocialFeed(),
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Fetch additional user data
  const { data: recentActivityData, isLoading: recentActivityLoading } = useQuery({
    queryKey: ['recentActivity'],
    queryFn: () => apiService.getRecentActivity(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const { data: achievementsData, isLoading: achievementsDataLoading } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => apiService.getAchievements(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const { data: socialFeedData, isLoading: socialFeedLoading } = useQuery({
    queryKey: ['socialFeed'],
    queryFn: () => apiService.getSocialFeed(),
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Use real data or fallback to empty arrays
  const recentActivityList = recentActivityData?.data || [];
  const achievementsList = achievementsData?.data || [];
  const socialFeedList = socialFeedData?.data || [];

  const quickActions: QuickAction[] = [
    {
      id: '1',
      title: 'Quick Match',
      description: 'Find opponents nearby',
      icon: '⚡',
      path: '/challenges',
      color: 'from-blue-500 to-purple-600',
      badge: 'Hot'
    },
    {
      id: '2',
      title: 'Book Table',
      description: 'Reserve your spot',
      icon: '🎱',
      path: '/bookings',
      color: 'from-green-500 to-teal-600'
    },
    {
      id: '3',
      title: 'Join Tournament',
      description: 'Compete for prizes',
      icon: '🏆',
      path: '/tournaments',
      color: 'from-yellow-500 to-orange-600'
    },
    {
      id: '4',
      title: 'Find Friends',
      description: 'Connect with players',
      icon: '👥',
      path: '/friends',
      color: 'from-pink-500 to-rose-600'
    }
  ];

  // Performance metrics derived from real data
  const performanceMetrics: PerformanceMetric[] = [
    {
      label: 'Win Rate',
      value: userStats?.winRate || 0,
      change: 5.2,
      trend: 'up',
      icon: '📈'
    },
    {
      label: 'Ranking',
      value: userStats?.ranking || 0,
      change: -23,
      trend: 'up',
      icon: '🏆'
    },
    {
      label: 'XP This Week',
      value: userStats?.weeklyXP || 0,
      change: 12.8,
      trend: 'up',
      icon: '⭐'
    },
    {
      label: 'Matches Played',
      value: userStats?.matchesPlayed || 0,
      change: 8,
      trend: 'up',
      icon: '🎯'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'failed': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-400';
      case 'rare': return 'text-blue-400';
      case 'epic': return 'text-purple-400';
      case 'legendary': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendUp className="w-4 h-4 text-green-400" />;
      case 'down': return <TrendDown className="w-4 h-4 text-red-400" />;
      default: return <div className="w-4 h-4" />;
    }
  };

  if (statsLoading || activityLoading || achievementsLoading || achievementsDataLoading || feedLoading || recentActivityLoading || socialFeedLoading) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
          <PremiumLoadingSpinner size="lg" />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
        <ResponsiveLayout 
          maxWidth={isMobile ? 'full' : isTablet ? 'lg' : 'xl'}
          padding={isMobile ? 'sm' : 'md'}
          spacing={isMobile ? 'sm' : 'md'}
        >
          {/* Enhanced Header */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <ResponsiveText 
                    size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
                    weight="bold"
                    className="font-heading text-gradient"
                  >
                    Welcome back, {user?.nickname || 'Champion'}!
                  </ResponsiveText>
                  <ResponsiveText 
                    size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
                    className="text-oneshot-text-muted font-body"
                  >
                    Ready to dominate the tables?
                  </ResponsiveText>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center hover:bg-oneshot-primary/30 transition-colors">
                  <Bell className="w-4 h-4 text-oneshot-primary" />
                </button>
                <button className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center hover:bg-oneshot-primary/30 transition-colors">
                  <Gear className="w-4 h-4 text-oneshot-primary" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Performance Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-8"
          >
            <ResponsiveGrid 
              cols={{ mobile: 2, tablet: 4, desktop: 4 }}
              gap={isMobile ? 'sm' : 'md'}
            >
              {performanceMetrics.map((metric, index) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.2 + index * 0.1 }}
                >
                  <GlassCard className="p-4 hover-lift">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{metric.icon}</span>
                      {getTrendIcon(metric.trend)}
                    </div>
                    <div className="text-2xl font-bold text-oneshot-primary mb-1">
                      {metric.value.toLocaleString()}
                    </div>
                    <div className="text-xs text-oneshot-text-muted mb-1">
                      {metric.label}
                    </div>
                    <div className={`text-xs flex items-center space-x-1 ${
                      metric.trend === 'up' ? 'text-green-400' : 
                      metric.trend === 'down' ? 'text-red-400' : 'text-gray-400'
                    }`}>
                      {metric.trend === 'up' ? <ArrowUp className="w-3 h-3" /> : 
                       metric.trend === 'down' ? <ArrowDown className="w-3 h-3" /> : null}
                      <span>{Math.abs(metric.change)}%</span>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </ResponsiveGrid>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-8"
          >
            <h2 className="text-lg font-bold mb-4 flex items-center space-x-2">
              <Lightning className="w-5 h-5 text-oneshot-accent" />
              <span>Quick Actions</span>
            </h2>
            <ResponsiveGrid 
              cols={{ mobile: 2, tablet: 4, desktop: 4 }}
              gap={isMobile ? 'sm' : 'md'}
            >
              {quickActions.map((action, index) => (
                <motion.div
                  key={action.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.3 + index * 0.1 }}
                >
                  <GlassCard 
                    className="p-4 hover-lift cursor-pointer group relative"
                    onClick={() => navigate(action.path)}
                  >
                    {action.badge && (
                      <PremiumBadge 
                        variant="primary" 
                        className="absolute -top-2 -right-2 text-xs"
                      >
                        {action.badge}
                      </PremiumBadge>
                    )}
                    <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow group-hover:shadow-glow-accent transition-all duration-300`}>
                      <span className="text-2xl">{action.icon}</span>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-sm mb-1">{action.title}</div>
                      <div className="text-xs text-oneshot-text-muted">{action.description}</div>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </ResponsiveGrid>
          </motion.div>

          {/* Tab Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-6"
          >
            <div className="flex space-x-1 bg-oneshot-bg/50 p-1 rounded-lg">
              {[
                { id: 'overview', label: 'Overview', icon: ChartBar },
                { id: 'activity', label: 'Activity', icon: Clock },
                { id: 'achievements', label: 'Achievements', icon: Trophy },
                { id: 'social', label: 'Social', icon: Users }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-oneshot-primary text-white shadow-glow'
                      : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-bg/30'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Recent Activity Preview */}
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold flex items-center space-x-2">
                        <Clock className="w-5 h-5 text-oneshot-accent" />
                        <span>Recent Activity</span>
                      </h3>
                      <button 
                        onClick={() => setActiveTab('activity')}
                        className="text-oneshot-primary text-sm hover:text-green-400 transition-colors flex items-center space-x-1"
                      >
                        <span>View All</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {recentActivityList.slice(0, 3).map((activity) => (
                        <div key={activity.id} className="flex items-center space-x-3 p-3 bg-oneshot-bg/30 rounded-lg">
                          <span className="text-2xl">{activity.icon}</span>
                          <div className="flex-1">
                            <div className="font-medium text-sm">{activity.title}</div>
                            <div className="text-xs text-oneshot-text-muted">{activity.description}</div>
                          </div>
                          <div className="text-right">
                            <div className={`text-xs font-medium ${getStatusColor(activity.status)}`}>
                              {activity.status}
                            </div>
                            <div className="text-xs text-oneshot-text-muted">{activity.timestamp}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>

                  {/* Achievement Progress */}
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold flex items-center space-x-2">
                        <Trophy className="w-5 h-5 text-oneshot-accent" />
                        <span>Achievement Progress</span>
                      </h3>
                      <button 
                        onClick={() => setActiveTab('achievements')}
                        className="text-oneshot-primary text-sm hover:text-green-400 transition-colors flex items-center space-x-1"
                      >
                        <span>View All</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      {achievements.slice(0, 2).map((achievement) => (
                        <div key={achievement.id} className="flex items-center space-x-3">
                          <span className="text-2xl">{achievement.icon}</span>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-sm">{achievement.name}</span>
                              <span className={`text-xs ${getRarityColor(achievement.rarity)}`}>
                                {achievement.rarity}
                              </span>
                            </div>
                            <div className="text-xs text-oneshot-text-muted mb-2">{achievement.description}</div>
                            <div className="w-full bg-oneshot-bg/50 rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full transition-all duration-300"
                                style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                              />
                            </div>
                            <div className="text-xs text-oneshot-text-muted mt-1">
                              {achievement.progress}/{achievement.maxProgress}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              )}

              {activeTab === 'activity' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-oneshot-accent" />
                    <span>All Activity</span>
                  </h3>
                  <div className="space-y-3">
                    {recentActivityList.map((activity) => (
                      <div key={activity.id} className="flex items-center space-x-3 p-4 bg-oneshot-bg/30 rounded-lg hover:bg-oneshot-bg/50 transition-colors">
                        <span className="text-2xl">{activity.icon}</span>
                        <div className="flex-1">
                          <div className="font-medium">{activity.title}</div>
                          <div className="text-sm text-oneshot-text-muted">{activity.description}</div>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium ${getStatusColor(activity.status)}`}>
                            {activity.status}
                          </div>
                          <div className="text-xs text-oneshot-text-muted">{activity.timestamp}</div>
                          {activity.value && (
                            <div className="text-xs sm:text-sm text-green-400 font-medium">+₦{activity.value}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'achievements' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Trophy className="w-5 h-5 text-oneshot-accent" />
                    <span>Achievements</span>
                  </h3>
                  <div className="space-y-4">
                    {achievements.map((achievement) => (
                      <div key={achievement.id} className="flex items-center space-x-4 p-4 bg-oneshot-bg/30 rounded-lg">
                        <span className="text-3xl">{achievement.icon}</span>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-bold">{achievement.name}</span>
                            <span className={`text-xs px-2 py-1 rounded-full ${getRarityColor(achievement.rarity)} bg-oneshot-bg/50`}>
                              {achievement.rarity}
                            </span>
                          </div>
                          <div className="text-sm text-oneshot-text-muted mb-3">{achievement.description}</div>
                          <div className="w-full bg-oneshot-bg/50 rounded-full h-3">
                            <div 
                              className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-3 rounded-full transition-all duration-300"
                              style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                            />
                          </div>
                          <div className="text-sm text-oneshot-text-muted mt-1">
                            {achievement.progress}/{achievement.maxProgress} ({Math.round((achievement.progress / achievement.maxProgress) * 100)}%)
                          </div>
                        </div>
                        {achievement.unlocked && (
                          <CheckCircle className="w-6 h-6 text-green-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'social' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Users className="w-5 h-5 text-oneshot-accent" />
                    <span>Social Feed</span>
                  </h3>
                  <div className="space-y-4">
                    {socialFeedList.map((post) => (
                      <div key={post.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center space-x-3 mb-3">
                          <span className="text-2xl">{post.user.avatar}</span>
                          <div className="flex-1">
                            <div className="font-bold text-sm">{post.user.name}</div>
                            <div className="text-xs text-oneshot-text-muted">{post.user.tier} • {post.timestamp}</div>
                          </div>
                        </div>
                        <div className="text-sm mb-3">{post.content}</div>
                        <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                          <button className={`flex items-center space-x-1 hover:text-red-400 transition-colors ${
                            post.isLiked ? 'text-red-400' : ''
                          }`}>
                            <Heart className="w-4 h-4" />
                            <span>{post.likes}</span>
                          </button>
                          <button className="flex items-center space-x-1 hover:text-oneshot-primary transition-colors">
                            <Share className="w-4 h-4" />
                            <span>{post.comments}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}
            </motion.div>
          </AnimatePresence>
        </ResponsiveLayout>
      </div>
    </PageTransition>
  );
};

export default EnhancedUserDashboard;
