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
import { motion } from 'framer-motion';
import { PoolIcons } from '../icons/PoolIcons';
;

interface FeedPost {
  id: number;
  user: {
    id: string;
    name: string;
    avatar: string;
    level: string;
    skill_level: string;
    tier: string;
    crew?: {
      id: string;
      name: string;
      color: string;
    };
  };
  content: string;
  type: "achievement" | "game" | "tournament" | "crew" | "challenge" | "milestone" | "social";
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  isShared: boolean;
  isBookmarked: boolean;
  metadata?: {
    achievement?: {
      name: string;
      description: string;
      rarity: string;
      points: number;
    };
    challenge?: {
      id: string;
      stake_amount: number;
      game_type: string;
      venue: string;
    };
    tournament?: {
      id: string;
      name: string;
      prize_pool: number;
      position?: number;
    };
    milestone?: {
      type: string;
      value: number;
      description: string;
    };
  };
  media?: {
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
  };
  location?: {
    name: string;
    address: string;
  };
  hashtags?: string[];
  mentions?: string[];
  is_trending?: boolean;
  engagement_rate?: number;
}

const Feed: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'following' | 'achievements' | 'trending'>('all');
  const [newPost, setNewPost] = useState('');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'achievements' | 'challenges' | 'tournaments'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPost, setSelectedPost] = useState<FeedPost | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch feed posts from real API
  const { data: feedData, isLoading: feedLoading } = useQuery({
    queryKey: ['feed', activeTab],
    queryFn: async () => {
      const response = await apiService.get('/feed', {
        type: activeTab === 'all' ? undefined : activeTab,
        limit: 20
      });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      // Fallback: generate posts from challenges and tournaments if feed API fails
      const challenges = await apiService.getChallenges();
      const tournaments = await apiService.getTournaments();
      
      // Transform challenges and tournaments into feed posts
      const challengePosts = challenges.data?.data?.slice(0, 3).map((challenge: any, index: number) => ({
        id: `challenge-${challenge.id}`,
        user: {
          id: challenge.challenger_id,
          name: challenge.challenger_nickname,
          avatar: '🎯',
          level: 'Advanced',
          skill_level: 'Advanced'
        },
        content: `New challenge posted: ${challenge.stake_amount}₦ stake! Who's ready? 🎱`,
        type: 'challenge' as const,
        timestamp: new Date(challenge.created_at).toLocaleString(),
        likes: Math.floor(Math.random() * 20) + 5,
        comments: Math.floor(Math.random() * 10) + 2,
        isLiked: false,
        metadata: challenge
      })) || [];

      const tournamentPosts = tournaments.data?.data?.slice(0, 2).map((tournament: any, index: number) => ({
        id: `tournament-${tournament.id}`,
        user: {
          id: tournament.created_by,
          name: 'Tournament Organizer',
          avatar: '🏆',
          level: 'Expert',
          skill_level: 'Expert'
        },
        content: `New tournament: ${tournament.name} - ${tournament.prize_pool}₦ prize pool! 🏆`,
        type: 'tournament' as const,
        timestamp: new Date(tournament.created_at).toLocaleString(),
        likes: Math.floor(Math.random() * 30) + 10,
        comments: Math.floor(Math.random() * 15) + 5,
        isLiked: false,
        metadata: tournament
      })) || [];

      return [...challengePosts, ...tournamentPosts];
    },
  });

  // Create post mutation
  const createPostMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiService.post('/feed/post', {
        content: content,
        type: 'text',
        visibility: 'public'
      });
      return response;
    },
    onSuccess: () => {
      showSuccess('Post created successfully!');
      setNewPost('');
      setShowCreatePost(false);
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to create post');
    }
  });

  // Like/Unlike post mutation
  const likeMutation = useMutation({
    mutationFn: async (postId: number) => {
      const response = await apiService.post(`/feed/post/${postId}/like`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to like post');
    }
  });

  // Share post mutation
  const shareMutation = useMutation({
    mutationFn: async (postId: number) => {
      const response = await apiService.post(`/feed/post/${postId}/share`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      showSuccess('Post shared successfully!');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to share post');
    }
  });

  // Bookmark post mutation
  const bookmarkMutation = useMutation({
    mutationFn: async (postId: number) => {
      const response = await apiService.post(`/feed/post/${postId}/bookmark`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      showSuccess('Post bookmarked!');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to bookmark post');
    }
  });

  const posts = feedData || [];

  // Helper functions
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'achievement': 
        return (
          <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center">
            <PoolIcons.Crown className="w-4 h-4 text-yellow-400" />
          </div>
        );
      case 'game': 
        return (
          <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
            <PoolIcons.Target className="w-4 h-4 text-oneshot-primary" />
          </div>
        );
      case 'tournament': 
        return (
          <div className="w-8 h-8 bg-oneshot-accent/20 rounded-full flex items-center justify-center">
            <PoolIcons.Crown className="w-4 h-4 text-oneshot-accent" />
          </div>
        );
      case 'crew': 
        return (
          <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
            <PoolIcons.Users className="w-4 h-4 text-green-400" />
          </div>
        );
      case 'challenge': 
        return (
          <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center">
            <PoolIcons.Target className="w-4 h-4 text-red-400" />
          </div>
        );
        default: 
          return (
            <div className="w-8 h-8 bg-oneshot-text-muted/20 rounded-full flex items-center justify-center">
              <PoolIcons.Profile className="w-4 h-4 text-oneshot-text-muted" />
            </div>
          );
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'achievement': return 'text-yellow-400';
      case 'game': return 'text-oneshot-primary';
      case 'tournament': return 'text-oneshot-accent';
      case 'crew': return 'text-green-400';
      case 'challenge': return 'text-red-400';
      case 'milestone': return 'text-purple-400';
      case 'social': return 'text-blue-400';
      default: return 'text-oneshot-text-muted';
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'rookie': return 'text-amber-500 bg-amber-500/10';
      case 'amateur': return 'text-gray-500 bg-gray-500/10';
      case 'professional': return 'text-yellow-500 bg-yellow-500/10';
      case 'expert': return 'text-blue-500 bg-blue-500/10';
      case 'master': return 'text-purple-500 bg-purple-500/10';
      case 'legend': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-500 bg-gray-500/10';
      case 'rare': return 'text-blue-500 bg-blue-500/10';
      case 'epic': return 'text-purple-500 bg-purple-500/10';
      case 'legendary': return 'text-yellow-500 bg-yellow-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const postTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - postTime.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const handleLike = (postId: number) => {
    likeMutation.mutate(postId);
  };

  const handleShare = (postId: number) => {
    shareMutation.mutate(postId);
  };

  const handleBookmark = (postId: number) => {
    bookmarkMutation.mutate(postId);
  };

  const handleCreatePost = () => {
    if (newPost.trim()) {
      createPostMutation.mutate(newPost.trim());
    }
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2">📱 Feed</h1>
          <p className="text-oneshot-text-muted lg:text-lg">Stay updated with the ONESHOT community</p>
        </div>

        {/* Create Post Section */}
        <div className="bg-oneshot-card p-4 rounded-lg mb-6">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
              <PoolIcons.Profile className="w-5 h-5 text-oneshot-primary" />
            </div>
            <button
              onClick={() => setShowCreatePost(!showCreatePost)}
              className="flex-1 text-left p-3 bg-oneshot-bg rounded-lg text-oneshot-text-muted hover:text-oneshot-text transition-colors"
            >
              What's happening in the pool world?
            </button>
          </div>
          
          {showCreatePost && (
            <div className="space-y-3">
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share your thoughts, achievements, or challenges..."
                className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none resize-none"
                rows={3}
              />
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowCreatePost(false)}
                  className="px-4 py-2 text-oneshot-text-muted hover:text-oneshot-text transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreatePost}
                  disabled={!newPost.trim() || createPostMutation.isPending}
                  className="px-6 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold hover:bg-green-400 disabled:opacity-50 transition-colors"
                >
                  {createPostMutation.isPending ? 'Posting...' : 'Post'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-oneshot-card rounded-lg p-1 mb-6 lg:mb-8">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'all'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab('following')}
            className={`flex-1 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'following'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Following
          </button>
          <button
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'achievements'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Achievements
          </button>
        </div>

        {/* Posts */}
        <div className="space-y-4 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-6 lg:space-y-0">
          {feedLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-oneshot-card p-4 rounded-lg animate-pulse">
                  <div className="flex items-start space-x-3 mb-3">
                    <div className="w-10 h-10 bg-oneshot-text-muted/20 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-oneshot-text-muted/20 rounded w-32 mb-2"></div>
                      <div className="h-3 bg-oneshot-text-muted/20 rounded w-20"></div>
                    </div>
                  </div>
                  <div className="h-4 bg-oneshot-text-muted/20 rounded w-full mb-2"></div>
                  <div className="h-4 bg-oneshot-text-muted/20 rounded w-3/4 mb-4"></div>
                  <div className="flex space-x-6">
                    <div className="h-4 bg-oneshot-text-muted/20 rounded w-12"></div>
                    <div className="h-4 bg-oneshot-text-muted/20 rounded w-12"></div>
                    <div className="h-4 bg-oneshot-text-muted/20 rounded w-12"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📱</div>
              <h3 className="text-xl font-bold mb-2">No Posts Yet</h3>
              <p className="text-oneshot-text-muted">Be the first to share something with the community!</p>
            </div>
          ) : (
            posts.map((post: FeedPost) => (
              <div key={post.id} className="bg-oneshot-card p-4 lg:p-6 rounded-lg hover:bg-oneshot-card/80 transition-colors">
                <div className="flex items-start space-x-3 lg:space-x-4 mb-3 lg:mb-4">
                  <div className="text-2xl lg:text-3xl">{post.user.avatar}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 lg:space-x-3">
                      <h3 className="font-bold lg:text-lg">{post.user.name}</h3>
                      <span className={`text-xs lg:text-sm font-bold ${getTypeColor(post.type)}`}>
                        {post.user.skill_level}
                      </span>
                      {getTypeIcon(post.type)}
                    </div>
                    <p className="text-sm lg:text-base text-oneshot-text-muted">{post.timestamp}</p>
                  </div>
                </div>

                <p className="text-oneshot-text lg:text-lg mb-4 lg:mb-6">{post.content}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-6 lg:space-x-8">
                    <button className={`flex items-center space-x-2 lg:space-x-3 ${post.isLiked ? 'text-red-400' : 'text-oneshot-text-muted'} hover:text-red-400 transition-colors`}>
                      <svg className="w-5 h-5 lg:w-6 lg:h-6" fill={post.isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      <span className="text-sm lg:text-base font-medium">{post.likes}</span>
                    </button>
                    <button className="flex items-center space-x-2 lg:space-x-3 text-oneshot-text-muted hover:text-oneshot-primary transition-colors">
                      <svg className="w-5 h-5 lg:w-6 lg:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <span className="text-sm lg:text-base font-medium">{post.comments}</span>
                    </button>
                    <button className="flex items-center space-x-2 lg:space-x-3 text-oneshot-text-muted hover:text-oneshot-accent transition-colors">
                      <svg className="w-5 h-5 lg:w-6 lg:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                      </svg>
                      <span className="text-sm lg:text-base font-medium">Share</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Empty State */}
        {activeTab === 'following' && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A1.5 1.5 0 0 0 18.54 8H16c-.8 0-1.54.37-2.01.99L12 11l-1.99-2.01A2.5 2.5 0 0 0 8 8H5.46c-.8 0-1.54.37-2.01.99L1 12.5V22h2v-6h2.5l2.54-7.63A1.5 1.5 0 0 1 9.46 8H12c.8 0 1.54.37 2.01.99L16 11l1.99-2.01A2.5 2.5 0 0 1 20 8h2.54c.8 0 1.54.37 2.01.99L27 12.5V22h-7z"/>
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Follow Players</h3>
            <p className="text-oneshot-text-muted">Follow other players to see their updates in your feed</p>
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Achievement Feed</h3>
            <p className="text-oneshot-text-muted">See all the amazing achievements from the ONESHOT community</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Feed;
