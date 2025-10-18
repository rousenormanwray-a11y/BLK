import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChatCircle, Clock, Crown, Fire, GameController, Lightning, MapPin, Star, Target, Trophy, UserCircle, UserMinus, UserPlus, XCircle, User, ChartBar } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface UserProfileProps {
  userId: string;
  onClose?: () => void;
}

interface UserProfileData {
  id: string;
  nickname: string;
  avatar?: string;
  skill_level: number;
  is_online: boolean;
  last_seen: string;
  location?: {
    city: string;
    state: string;
    country: string;
  };
  stats: {
    total_challenges: number;
    wins: number;
    losses: number;
    win_rate: number;
    xp: number;
    tier: string;
    rank: number;
    streak: number;
    best_streak: number;
    total_earnings: number;
    total_spent: number;
    favorite_game_type: string;
    average_game_duration: number;
    tournaments_played: number;
    tournaments_won: number;
    crew_memberships: number;
    achievements_unlocked: number;
  };
  preferences: {
    privacy_level: 'public' | 'friends' | 'private';
    show_location: boolean;
    show_stats: boolean;
    allow_challenges: boolean;
    allow_friend_requests: boolean;
  };
  recent_activity: Array<{
    id: string;
    type: 'challenge' | 'tournament' | 'achievement' | 'friend';
    description: string;
    timestamp: string;
    metadata?: any;
  }>;
  achievements: Array<{
    id: string;
    name: string;
    description: string;
    icon: string;
    unlocked_at: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
  }>;
  friendship_status?: 'none' | 'pending' | 'accepted' | 'blocked';
}

const UserProfile: React.FC<UserProfileProps> = ({ userId, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'achievements' | 'activity'>('overview');
  const queryClient = useQueryClient();

  // Fetch user profile
  const { data: userProfile, isLoading, error } = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => apiService.get(`/users/${userId}/profile`),
    select: (response) => response.data?.user
  });

  // Send friend request
  const sendFriendRequestMutation = useMutation({
    mutationFn: () => apiService.post('/friends/send-request', { user_id: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    }
  });

  // Remove friend
  const removeFriendMutation = useMutation({
    mutationFn: () => apiService.delete(`/friends/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    }
  });

  // Block user
  const blockUserMutation = useMutation({
    mutationFn: () => apiService.post(`/friends/${userId}/block`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    }
  });

  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'novice': return 'text-gray-400';
      case 'intermediate': return 'text-blue-400';
      case 'advanced': return 'text-purple-400';
      case 'expert': return 'text-yellow-400';
      case 'master': return 'text-orange-400';
      case 'legend': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'novice': return <UserCircle className="w-5 h-5" />;
      case 'intermediate': return <Target className="w-5 h-5" />;
      case 'advanced': return <Trophy className="w-5 h-5" />;
      case 'expert': return <Crown className="w-5 h-5" />;
      case 'master': return <Lightning className="w-5 h-5" />;
      case 'legend': return <Fire className="w-5 h-5" />;
      default: return <UserCircle className="w-5 h-5" />;
    }
  };

  const getAchievementRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-400';
      case 'rare': return 'text-blue-400';
      case 'epic': return 'text-purple-400';
      case 'legendary': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  if (error || !userProfile) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto">
          <GlassCard className="p-8 text-center">
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">User Not Found</h3>
            <p className="text-oneshot-text-muted mb-4">The user profile you're looking for doesn't exist or is private.</p>
            {onClose && (
              <AnimatedButton variant="primary" onClick={onClose}>
                Go Back
              </AnimatedButton>
            )}
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                  {userProfile.avatar ? (
                    <img 
                      src={userProfile.avatar} 
                      alt={userProfile.nickname}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                  ) : (
                    <UserCircle className="w-12 h-12 text-white" />
                  )}
                </div>
                {userProfile.is_online && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-3 border-oneshot-bg flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                )}
              </div>
              
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold text-white">{userProfile.nickname}</h1>
                  <div className={`flex items-center space-x-2 ${getTierColor(userProfile.stats.tier)}`}>
                    {getTierIcon(userProfile.stats.tier)}
                    <span className="font-semibold">{userProfile.stats.tier}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6 text-oneshot-text-muted">
                  <span className="flex items-center space-x-1">
                    <Target className="w-4 h-4" />
                    <span>Level {userProfile.skill_level}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Trophy className="w-4 h-4" />
                    <span>Rank #{userProfile.stats.rank}</span>
                  </span>
                  {userProfile.location && (
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{userProfile.location.city}, {userProfile.location.state}</span>
                    </span>
                  )}
                </div>
                
                <div className="flex items-center space-x-2 mt-2">
                  <span className="text-sm text-oneshot-text-muted">
                    {userProfile.is_online ? 'Online now' : `Last seen ${new Date(userProfile.last_seen).toLocaleDateString()}`}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {userProfile.friendship_status === 'none' && (
                <AnimatedButton
                  variant="primary"
                  onClick={() => sendFriendRequestMutation.mutate()}
                  disabled={sendFriendRequestMutation.isPending}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Friend
                </AnimatedButton>
              )}
              
              {userProfile.friendship_status === 'pending' && (
                <PremiumBadge variant="warning">
                  Request Sent
                </PremiumBadge>
              )}
              
              {userProfile.friendship_status === 'accepted' && (
                <div className="flex items-center space-x-2">
                  <PremiumBadge variant="success">
                    Friends
                  </PremiumBadge>
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => removeFriendMutation.mutate()}
                    disabled={removeFriendMutation.isPending}
                  >
                    <UserMinus className="w-4 h-4 mr-2" />
                    Remove
                  </AnimatedButton>
                </div>
              )}
              
              <AnimatedButton
                variant="secondary"
                onClick={() => {/* Navigate to chat */}}
              >
                <ChatCircle className="w-4 h-4 mr-2" />
                Chat
              </AnimatedButton>
              
              {onClose && (
                <AnimatedButton
                  variant="secondary"
                  onClick={onClose}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Close
                </AnimatedButton>
              )}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'overview', label: 'Overview', icon: User },
            { key: 'stats', label: 'Statistics', icon: ChartBar },
            { key: 'achievements', label: 'Achievements', icon: Trophy },
            { key: 'activity', label: 'Activity', icon: Clock }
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Quick Stats */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Win Rate</span>
                    <span className="text-white font-semibold">{userProfile.stats.win_rate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Total Challenges</span>
                    <span className="text-white font-semibold">{formatNumber(userProfile.stats.total_challenges)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Current Streak</span>
                    <span className="text-white font-semibold">{userProfile.stats.streak}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Best Streak</span>
                    <span className="text-white font-semibold">{userProfile.stats.best_streak}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Total XP</span>
                    <span className="text-white font-semibold">{formatNumber(userProfile.stats.xp)}</span>
                  </div>
                </div>
              </GlassCard>

              {/* Game Preferences */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Game Preferences</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Favorite Game</span>
                    <span className="text-white font-semibold">{userProfile.stats.favorite_game_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Avg Game Duration</span>
                    <span className="text-white font-semibold">{formatDuration(userProfile.stats.average_game_duration)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Tournaments Played</span>
                    <span className="text-white font-semibold">{userProfile.stats.tournaments_played}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Tournaments Won</span>
                    <span className="text-white font-semibold">{userProfile.stats.tournaments_won}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Crew Memberships</span>
                    <span className="text-white font-semibold">{userProfile.stats.crew_memberships}</span>
                  </div>
                </div>
              </GlassCard>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Performance Stats */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Performance</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Wins</span>
                    <span className="text-green-400 font-semibold">{formatNumber(userProfile.stats.wins)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Losses</span>
                    <span className="text-red-400 font-semibold">{formatNumber(userProfile.stats.losses)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Win Rate</span>
                    <span className="text-white font-semibold">{userProfile.stats.win_rate}%</span>
                  </div>
                </div>
              </GlassCard>

              {/* Financial Stats */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Financial</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Total Earned</span>
                    <span className="text-green-400 font-semibold">₦{formatNumber(userProfile.stats.total_earnings)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Total Spent</span>
                    <span className="text-red-400 font-semibold">₦{formatNumber(userProfile.stats.total_spent)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Net Profit</span>
                    <span className={`font-semibold ${userProfile.stats.total_earnings - userProfile.stats.total_spent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      ₦{formatNumber(userProfile.stats.total_earnings - userProfile.stats.total_spent)}
                    </span>
                  </div>
                </div>
              </GlassCard>

              {/* Achievement Stats */}
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Achievements</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Unlocked</span>
                    <span className="text-white font-semibold">{userProfile.stats.achievements_unlocked}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Current Tier</span>
                    <span className={`font-semibold ${getTierColor(userProfile.stats.tier)}`}>
                      {userProfile.stats.tier}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">Total XP</span>
                    <span className="text-white font-semibold">{formatNumber(userProfile.stats.xp)}</span>
                  </div>
                </div>
              </GlassCard>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Recent Achievements</h3>
              {userProfile.achievements && userProfile.achievements.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {userProfile.achievements.map((achievement: any) => (
                    <GlassCard key={achievement.id} className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center ${getAchievementRarityColor(achievement.rarity)}`}>
                          <Trophy className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">{achievement.name}</h4>
                          <p className="text-sm text-oneshot-text-muted">{achievement.description}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <PremiumBadge variant={achievement.rarity === 'legendary' ? 'warning' : 'primary'} className="text-xs">
                              {achievement.rarity}
                            </PremiumBadge>
                            <span className="text-xs text-oneshot-text-muted">
                              {new Date(achievement.unlocked_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Trophy className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Achievements Yet</h4>
                  <p className="text-oneshot-text-muted">This user hasn't unlocked any achievements yet.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'activity' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
              {userProfile.recent_activity && userProfile.recent_activity.length > 0 ? (
                <div className="space-y-3">
                  {userProfile.recent_activity.map((activity: any) => (
                    <GlassCard key={activity.id} className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                          {activity.type === 'challenge' && <GameController className="w-5 h-5 text-white" />}
                          {activity.type === 'tournament' && <Trophy className="w-5 h-5 text-white" />}
                          {activity.type === 'achievement' && <Star className="w-5 h-5 text-white" />}
                          {activity.type === 'friend' && <UserPlus className="w-5 h-5 text-white" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-white">{activity.description}</p>
                          <span className="text-sm text-oneshot-text-muted">
                            {new Date(activity.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Clock className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Recent Activity</h4>
                  <p className="text-oneshot-text-muted">This user hasn't been active recently.</p>
                </GlassCard>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;

