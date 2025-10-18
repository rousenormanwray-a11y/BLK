import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowClockwise, Bell, Clock, Crown, Fire, GameController, Lightning, MapPin, Shield, Target, Trophy, UserCircle, XCircle } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface FriendRequest {
  id: string;
  user_id: string;
  friend_id: string;
  status: 'pending';
  created_at: string;
  updated_at: string;
  sender: {
    id: string;
    nickname: string;
    avatar?: string;
    skill_level: number;
    is_online: boolean;
    last_seen: string;
    location?: {
      city: string;
      state: string;
    };
    stats: {
      total_challenges: number;
      wins: number;
      losses: number;
      win_rate: number;
      xp: number;
      tier: string;
    };
  };
}

const FriendRequests: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'recent' | 'high_skill'>('all');
  const queryClient = useQueryClient();

  // Fetch pending friend requests
  const { data: friendRequests, isLoading, refetch } = useQuery({
    queryKey: ['friend-requests'],
    queryFn: () => apiService.get('/friends/pending'),
    select: (response) => response.data?.requests || []
  });

  // Accept friend request
  const acceptFriendRequestMutation = useMutation({
    mutationFn: (friendshipId: string) => apiService.post(`/friends/${friendshipId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friend-requests'] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    }
  });

  // Decline friend request
  const declineFriendRequestMutation = useMutation({
    mutationFn: (friendshipId: string) => apiService.post(`/friends/${friendshipId}/decline`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friend-requests'] });
    }
  });

  // Block user
  const blockUserMutation = useMutation({
    mutationFn: (userId: string) => apiService.post(`/friends/${userId}/block`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friend-requests'] });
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
      case 'novice': return <UserCircle className="w-4 h-4" />;
      case 'intermediate': return <Target className="w-4 h-4" />;
      case 'advanced': return <Trophy className="w-4 h-4" />;
      case 'expert': return <Crown className="w-4 h-4" />;
      case 'master': return <Lightning className="w-4 h-4" />;
      case 'legend': return <Fire className="w-4 h-4" />;
      default: return <UserCircle className="w-4 h-4" />;
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const filteredRequests = friendRequests?.filter((request: FriendRequest) => {
    switch (filter) {
      case 'recent':
        const requestDate = new Date(request.created_at);
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return requestDate > oneDayAgo;
      case 'high_skill':
        return request.sender.skill_level >= 7;
      default:
        return true;
    }
  }) || [];

  const renderFriendRequest = (request: FriendRequest) => (
    <GlassCard key={request.id} className="p-6 hover:scale-105 transition-transform">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
              {request.sender.avatar ? (
                <img 
                  src={request.sender.avatar} 
                  alt={request.sender.nickname}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <UserCircle className="w-10 h-10 text-white" />
              )}
            </div>
            {request.sender.is_online && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-oneshot-bg"></div>
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h3 className="text-xl font-semibold text-white">{request.sender.nickname}</h3>
              <div className={`flex items-center space-x-2 ${getTierColor(request.sender.stats.tier)}`}>
                {getTierIcon(request.sender.stats.tier)}
                <span className="font-medium">{request.sender.stats.tier}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-6 text-sm text-oneshot-text-muted mb-2">
              <span className="flex items-center space-x-1">
                <Target className="w-4 h-4" />
                <span>Level {request.sender.skill_level}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Trophy className="w-4 h-4" />
                <span>{request.sender.stats.win_rate}% Win Rate</span>
              </span>
              <span className="flex items-center space-x-1">
                <GameController className="w-4 h-4" />
                <span>{request.sender.stats.total_challenges} Games</span>
              </span>
            </div>
            
            {request.sender.location && (
              <div className="flex items-center space-x-1 text-sm text-oneshot-text-muted mb-2">
                <MapPin className="w-4 h-4" />
                <span>{request.sender.location.city}, {request.sender.location.state}</span>
              </div>
            )}
            
            <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
              <span className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>Sent {getTimeAgo(request.created_at)}</span>
              </span>
              <span className="flex items-center space-x-1">
                <span>{request.sender.is_online ? 'Online now' : `Last seen ${new Date(request.sender.last_seen).toLocaleDateString()}`}</span>
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <AnimatedButton
            variant="primary"
            onClick={() => acceptFriendRequestMutation.mutate(request.id)}
            className="px-4 py-2"
            disabled={acceptFriendRequestMutation.isPending}
          >
            <UserCircle className="w-4 h-4 mr-2" />
            Accept
          </AnimatedButton>
          
          <AnimatedButton
            variant="secondary"
            onClick={() => declineFriendRequestMutation.mutate(request.id)}
            className="px-4 py-2"
            disabled={declineFriendRequestMutation.isPending}
          >
            <XCircle className="w-4 h-4 mr-2" />
            Decline
          </AnimatedButton>
          
          <AnimatedButton
            variant="danger"
            onClick={() => blockUserMutation.mutate(request.sender.id)}
            className="px-4 py-2"
            disabled={blockUserMutation.isPending}
          >
            <Shield className="w-4 h-4 mr-2" />
            Block
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Friend Requests</h1>
              <p className="text-oneshot-text-muted">Manage your incoming friend requests</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{friendRequests?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Total Requests</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{filteredRequests.length}</div>
                <div className="text-sm text-oneshot-text-muted">Filtered</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'all', label: 'All Requests', icon: Bell },
            { key: 'recent', label: 'Recent (24h)', icon: Clock },
            { key: 'high_skill', label: 'High Skill (7+)', icon: Crown }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                filter === tab.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <AnimatedButton
              variant="secondary"
              onClick={() => refetch()}
              className="px-4 py-2"
            >
              <ArrowClockwise className="w-4 h-4 mr-2" />
              Refresh
            </AnimatedButton>
            
            {filteredRequests.length > 0 && (
              <div className="flex items-center space-x-2">
                <AnimatedButton
                  variant="primary"
                  onClick={() => {
                    // Accept all requests
                    filteredRequests.forEach((request: FriendRequest) => {
                      acceptFriendRequestMutation.mutate(request.id);
                    });
                  }}
                  className="px-4 py-2"
                  disabled={acceptFriendRequestMutation.isPending}
                >
                  <UserCircle className="w-4 h-4 mr-2" />
                  Accept All
                </AnimatedButton>
                
                <AnimatedButton
                  variant="danger"
                  onClick={() => {
                    // Decline all requests
                    filteredRequests.forEach((request: FriendRequest) => {
                      declineFriendRequestMutation.mutate(request.id);
                    });
                  }}
                  className="px-4 py-2"
                  disabled={declineFriendRequestMutation.isPending}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Decline All
                </AnimatedButton>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        ) : filteredRequests.length > 0 ? (
          <div className="space-y-4">
            {filteredRequests.map(renderFriendRequest)}
          </div>
        ) : (
          <GlassCard className="p-8 text-center">
            <Bell className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">
              {filter === 'all' ? 'No Friend Requests' : `No ${filter === 'recent' ? 'Recent' : 'High Skill'} Requests`}
            </h3>
            <p className="text-oneshot-text-muted mb-4">
              {filter === 'all' 
                ? "You don't have any pending friend requests at the moment."
                : `No friend requests match your current filter. Try changing the filter to see more requests.`
              }
            </p>
            {filter !== 'all' && (
              <AnimatedButton
                variant="primary"
                onClick={() => setFilter('all')}
              >
                View All Requests
              </AnimatedButton>
            )}
          </GlassCard>
        )}

        {/* Stats Summary */}
        {friendRequests && friendRequests.length > 0 && (
          <div className="mt-8">
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Request Statistics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{friendRequests.length}</div>
                  <div className="text-sm text-oneshot-text-muted">Total Requests</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">
                    {friendRequests.filter((r: FriendRequest) => r.sender.skill_level >= 7).length}
                  </div>
                  <div className="text-sm text-oneshot-text-muted">High Skill Players</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">
                    {friendRequests.filter((r: FriendRequest) => {
                      const requestDate = new Date(r.created_at);
                      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                      return requestDate > oneDayAgo;
                    }).length}
                  </div>
                  <div className="text-sm text-oneshot-text-muted">Recent (24h)</div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendRequests;

