import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowClockwise, Bell, ChatCircle, Crown, Eye, Fire, Lightning, MagnifyingGlass, MapPin, Shield, Target, Trophy, UserCircle, UserMinus, UserPlus, Users, XCircle } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface Friend {
  id: string;
  user_id: string;
  friend_id: string;
  status: 'pending' | 'accepted' | 'blocked';
  created_at: string;
  updated_at: string;
  friend: {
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

interface User {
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
  is_friend?: boolean;
  friendship_status?: 'pending' | 'accepted' | 'blocked' | 'none';
}

const FriendsManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'search' | 'blocked'>('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const queryClient = useQueryClient();

  // Fetch friends list
  const { data: friends, isLoading: friendsLoading, refetch: refetchFriends } = useQuery({
    queryKey: ['friends'],
    queryFn: () => apiService.get('/friends'),
    select: (response) => response.data?.friends || []
  });

  // Fetch pending friend requests
  const { data: pendingRequests, isLoading: requestsLoading, refetch: refetchRequests } = useQuery({
    queryKey: ['friends', 'pending'],
    queryFn: () => apiService.get('/friends/pending'),
    select: (response) => response.data?.requests || []
  });

  // Search users
  const { data: searchResults, isLoading: searchLoading, refetch: searchUsers } = useQuery({
    queryKey: ['users', 'search', searchQuery],
    queryFn: () => apiService.get(`/friends/search?q=${encodeURIComponent(searchQuery)}`),
    select: (response) => response.data?.users || [],
    enabled: showSearchResults && searchQuery.length > 2
  });

  // Send friend request
  const sendFriendRequestMutation = useMutation({
    mutationFn: (userId: string) => apiService.post('/friends/send-request', { user_id: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['users', 'search'] });
    }
  });

  // Accept friend request
  const acceptFriendRequestMutation = useMutation({
    mutationFn: (friendshipId: string) => apiService.post(`/friends/${friendshipId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friends', 'pending'] });
    }
  });

  // Decline friend request
  const declineFriendRequestMutation = useMutation({
    mutationFn: (friendshipId: string) => apiService.post(`/friends/${friendshipId}/decline`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends', 'pending'] });
    }
  });

  // Remove friend
  const removeFriendMutation = useMutation({
    mutationFn: (friendId: string) => apiService.delete(`/friends/${friendId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    }
  });

  // Block user
  const blockUserMutation = useMutation({
    mutationFn: (userId: string) => apiService.post(`/friends/${userId}/block`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['users', 'search'] });
    }
  });

  // Unblock user
  const unblockUserMutation = useMutation({
    mutationFn: (userId: string) => apiService.delete(`/friends/${userId}/unblock`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    }
  });

  const handleSearch = () => {
    if (searchQuery.length > 2) {
      setShowSearchResults(true);
      searchUsers();
    }
  };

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

  const renderFriendCard = (friend: Friend) => (
    <GlassCard key={friend.id} className="p-4 hover:scale-105 transition-transform">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
              {friend.friend.avatar ? (
                <img 
                  src={friend.friend.avatar} 
                  alt={friend.friend.nickname}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <UserCircle className="w-8 h-8 text-white" />
              )}
            </div>
            {friend.friend.is_online && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-oneshot-bg"></div>
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-white">{friend.friend.nickname}</h3>
              <div className={`flex items-center space-x-1 ${getTierColor(friend.friend.stats.tier)}`}>
                {getTierIcon(friend.friend.stats.tier)}
                <span className="text-xs font-medium">{friend.friend.stats.tier}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
              <span>Level {friend.friend.skill_level}</span>
              <span>{friend.friend.stats.win_rate}% Win Rate</span>
              {friend.friend.location && (
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3" />
                  <span>{friend.friend.location.city}</span>
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs text-oneshot-text-muted">
                {friend.friend.is_online ? 'Online' : `Last seen ${new Date(friend.friend.last_seen).toLocaleDateString()}`}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <AnimatedButton
            variant="secondary"
            onClick={() => {/* Navigate to chat */}}
            className="px-3 py-1 text-xs"
          >
            <ChatCircle className="w-4 h-4 mr-1" />
            Chat
          </AnimatedButton>
          
          <AnimatedButton
            variant="secondary"
            onClick={() => {/* Navigate to profile */}}
            className="px-3 py-1 text-xs"
          >
            <Eye className="w-4 h-4 mr-1" />
            View
          </AnimatedButton>
          
          <AnimatedButton
            variant="danger"
            onClick={() => removeFriendMutation.mutate(friend.friend_id)}
            className="px-3 py-1 text-xs"
            disabled={removeFriendMutation.isPending}
          >
            <UserMinus className="w-4 h-4 mr-1" />
            Remove
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  );

  const renderPendingRequest = (request: Friend) => (
    <GlassCard key={request.id} className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
            {request.friend.avatar ? (
              <img 
                src={request.friend.avatar} 
                alt={request.friend.nickname}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <UserCircle className="w-8 h-8 text-white" />
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-white">{request.friend.nickname}</h3>
              <div className={`flex items-center space-x-1 ${getTierColor(request.friend.stats.tier)}`}>
                {getTierIcon(request.friend.stats.tier)}
                <span className="text-xs font-medium">{request.friend.stats.tier}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
              <span>Level {request.friend.skill_level}</span>
              <span>{request.friend.stats.win_rate}% Win Rate</span>
            </div>
            
            <span className="text-xs text-oneshot-text-muted">
              Sent {new Date(request.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <AnimatedButton
            variant="primary"
            onClick={() => acceptFriendRequestMutation.mutate(request.id)}
            className="px-3 py-1 text-xs"
            disabled={acceptFriendRequestMutation.isPending}
          >
            <UserCircle className="w-4 h-4 mr-1" />
            Accept
          </AnimatedButton>
          
          <AnimatedButton
            variant="danger"
            onClick={() => declineFriendRequestMutation.mutate(request.id)}
            className="px-3 py-1 text-xs"
            disabled={declineFriendRequestMutation.isPending}
          >
            <XCircle className="w-4 h-4 mr-1" />
            Decline
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  );

  const renderSearchResult = (user: User) => (
    <GlassCard key={user.id} className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
            {user.avatar ? (
              <img 
                src={user.avatar} 
                alt={user.nickname}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <UserCircle className="w-8 h-8 text-white" />
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-white">{user.nickname}</h3>
              <div className={`flex items-center space-x-1 ${getTierColor(user.stats.tier)}`}>
                {getTierIcon(user.stats.tier)}
                <span className="text-xs font-medium">{user.stats.tier}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
              <span>Level {user.skill_level}</span>
              <span>{user.stats.win_rate}% Win Rate</span>
              {user.location && (
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3" />
                  <span>{user.location.city}</span>
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {user.friendship_status === 'none' && (
            <AnimatedButton
              variant="primary"
              onClick={() => sendFriendRequestMutation.mutate(user.id)}
              className="px-3 py-1 text-xs"
              disabled={sendFriendRequestMutation.isPending}
            >
              <UserPlus className="w-4 h-4 mr-1" />
              Add Friend
            </AnimatedButton>
          )}
          
          {user.friendship_status === 'pending' && (
            <PremiumBadge variant="warning" className="text-xs">
              Request Sent
            </PremiumBadge>
          )}
          
          {user.friendship_status === 'accepted' && (
            <PremiumBadge variant="success" className="text-xs">
              Friends
            </PremiumBadge>
          )}
          
          <AnimatedButton
            variant="secondary"
            onClick={() => {/* Navigate to profile */}}
            className="px-3 py-1 text-xs"
          >
            <Eye className="w-4 h-4 mr-1" />
            View
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Friends & Social</h1>
              <p className="text-oneshot-text-muted">Connect with fellow pool players and build your network</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{friends?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Friends</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{pendingRequests?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Requests</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'friends', label: 'Friends', icon: Users, count: friends?.length || 0 },
            { key: 'requests', label: 'Requests', icon: Bell, count: pendingRequests?.length || 0 },
            { key: 'search', label: 'Find Friends', icon: MagnifyingGlass },
            { key: 'blocked', label: 'Blocked', icon: Shield }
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
              {tab.count > 0 && (
                <PremiumBadge variant="primary" className="text-xs">
                  {tab.count}
                </PremiumBadge>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'friends' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">Your Friends</h2>
                <AnimatedButton
                  variant="secondary"
                  onClick={() => refetchFriends()}
                  className="px-3 py-1 text-sm"
                >
                  <ArrowClockwise className="w-4 h-4 mr-1" />
                  Refresh
                </AnimatedButton>
              </div>
              
              {friendsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : friends && friends.length > 0 ? (
                <div className="grid gap-4">
                  {friends.map(renderFriendCard)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Users className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Friends Yet</h3>
                  <p className="text-oneshot-text-muted mb-4">Start building your network by finding and adding friends!</p>
                  <AnimatedButton
                    variant="primary"
                    onClick={() => setActiveTab('search')}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Find Friends
                  </AnimatedButton>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">Friend Requests</h2>
                <AnimatedButton
                  variant="secondary"
                  onClick={() => refetchRequests()}
                  className="px-3 py-1 text-sm"
                >
                  <ArrowClockwise className="w-4 h-4 mr-1" />
                  Refresh
                </AnimatedButton>
              </div>
              
              {requestsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : pendingRequests && pendingRequests.length > 0 ? (
                <div className="grid gap-4">
                  {pendingRequests.map(renderPendingRequest)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Bell className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Pending Requests</h3>
                  <p className="text-oneshot-text-muted">You're all caught up! Check back later for new friend requests.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'search' && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-white mb-4">Find Friends</h2>
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Search by nickname, skill level, or location..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    />
                  </div>
                  <AnimatedButton
                    variant="primary"
                    onClick={handleSearch}
                    disabled={searchQuery.length <= 2}
                  >
                    <MagnifyingGlass className="w-4 h-4 mr-2" />
                    Search
                  </AnimatedButton>
                </div>
              </div>
              
              {showSearchResults && (
                <div>
                  {searchLoading ? (
                    <div className="flex justify-center py-8">
                      <PremiumLoadingSpinner />
                    </div>
                  ) : searchResults && searchResults.length > 0 ? (
                    <div className="grid gap-4">
                      {searchResults.map(renderSearchResult)}
                    </div>
                  ) : (
                    <GlassCard className="p-8 text-center">
                      <MagnifyingGlass className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-white mb-2">No Users Found</h3>
                      <p className="text-oneshot-text-muted">Try adjusting your search terms or browse by different criteria.</p>
                    </GlassCard>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'blocked' && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Blocked Users</h2>
              <GlassCard className="p-8 text-center">
                <Shield className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No Blocked Users</h3>
                <p className="text-oneshot-text-muted">You haven't blocked any users yet.</p>
              </GlassCard>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FriendsManagement;

