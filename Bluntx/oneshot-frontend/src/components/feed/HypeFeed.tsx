import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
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
  PremiumModal,
  PremiumToast
} from '../ui';
import { PoolIcons } from '../icons/PoolIcons';
import { 
  PlusIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  FireIcon,
  TrophyIcon,
  GiftIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import SocialInteractions from '../social/SocialInteractions';
import CommentSystem from '../social/CommentSystem';
import FeedCardRenderer from './FeedCardRenderer';

// Enhanced Feed Post Types based on update.md specifications
interface HypeFeedPost {
  id: string;
  type: 'win' | 'challenge_accepted' | 'crew_win' | 'rank_up' | 'reward_chest' | 'insurance_claim' | 'shoutout' | 'tournament' | 'achievement';
  user: {
    id: string;
    nickname: string;
    avatar: string;
    level: number;
    tier: 'rookie' | 'pro' | 'elite' | 'king';
    crew?: {
      id: string;
      name: string;
      color: string;
    };
    isVerified?: boolean;
    trustScore?: number;
  };
  content: {
    text: string;
    emoji?: string;
    highlight?: string;
  };
  metadata: {
    // Win Post metadata
    stakeAmount?: number;
    opponent?: string;
    venue?: string;
    gameType?: string;
    videoUrl?: string;
    photoUrl?: string;
    
    // Challenge metadata
    challengeId?: string;
    challengeType?: string;
    
    // Crew Win metadata
    crewId?: string;
    tournamentName?: string;
    prizePool?: number;
    
    // Rank Up metadata
    oldRank?: number;
    newRank?: number;
    rankChange?: number;
    
    // Reward Chest metadata
    chestType?: 'bronze' | 'silver' | 'gold' | 'epic';
    rewardAmount?: number;
    rewardType?: 'coins' | 'items' | 'badges';
    
    // Insurance Claim metadata
    claimAmount?: number;
    coveragePercentage?: number;
    
    // Shoutout metadata
    audioUrl?: string;
    duration?: number;
    isGolden?: boolean;
  };
  stats: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  engagement: {
    isLiked: boolean;
    isShared: boolean;
    isBookmarked: boolean;
    isFollowing: boolean;
  };
  timestamp: string;
  isTrending: boolean;
  isFeatured: boolean;
  location?: {
    name: string;
    city: string;
  };
}

interface FeedFilter {
  id: string;
  label: string;
  icon: React.ReactNode;
  count?: number;
}

const HypeFeed: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  // State management
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [selectedPost, setSelectedPost] = useState<HypeFeedPost | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  
  // Refs for infinite scroll
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Filter tabs based on update.md specifications
  const feedFilters: FeedFilter[] = [
    { id: 'all', label: 'All', icon: <PoolIcons.Feed className="w-4 h-4" /> },
    { id: 'wins', label: 'Wins', icon: <TrophyIcon className="w-4 h-4" /> },
    { id: 'challenges', label: 'Challenges', icon: <PoolIcons.Target className="w-4 h-4" /> },
    { id: 'trending', label: 'Trending', icon: <FireIcon className="w-4 h-4" /> },
    { id: 'crew', label: 'Crew', icon: <PoolIcons.Users className="w-4 h-4" /> },
    { id: 'achievements', label: 'Achievements', icon: <GiftIcon className="w-4 h-4" /> }
  ];

  // Infinite query for feed posts
  const {
    data: feedData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
    refetch
  } = useInfiniteQuery({
    queryKey: ['hype-feed', activeFilter, searchQuery],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await apiService.get(`/feed/hype?filter=${activeFilter}&search=${searchQuery}&page=${pageParam}&limit=20`);
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.has_more ? lastPage.next_page : undefined;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchOnWindowFocus: false,
  });

  // Flatten pages data
  const posts = feedData?.pages.flatMap(page => page.posts) || [];

  // Like/Unlike mutation
  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiService.post(`/feed/${postId}/like`);
      return response.data;
    },
    onSuccess: (data, postId) => {
      queryClient.setQueryData(['hype-feed', activeFilter, searchQuery], (oldData: any) => {
        if (!oldData) return oldData;
        
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            posts: page.posts.map((post: HypeFeedPost) => 
              post.id === postId 
                ? {
                    ...post,
                    stats: {
                      ...post.stats,
                      likes: data.likes_count
                    },
                    engagement: {
                      ...post.engagement,
                      isLiked: data.is_liked
                    }
                  }
                : post
            )
          }))
        };
      });
    },
    onError: () => {
      showError('Failed to update like status');
    }
  });

  // Share mutation
  const shareMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiService.post(`/feed/${postId}/share`);
      return response.data;
    },
    onSuccess: (data, postId) => {
      queryClient.setQueryData(['hype-feed', activeFilter, searchQuery], (oldData: any) => {
        if (!oldData) return oldData;
        
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            posts: page.posts.map((post: HypeFeedPost) => 
              post.id === postId 
                ? {
                    ...post,
                    stats: {
                      ...post.stats,
                      shares: data.shares_count
                    },
                    engagement: {
                      ...post.engagement,
                      isShared: true
                    }
                  }
                : post
            )
          }))
        };
      });
      showSuccess('Post shared successfully!');
    },
    onError: () => {
      showError('Failed to share post');
    }
  });

  // Follow/Unfollow mutation
  const followMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiService.post(`/users/${userId}/follow`);
      return response.data;
    },
    onSuccess: (data, userId) => {
      queryClient.setQueryData(['hype-feed', activeFilter, searchQuery], (oldData: any) => {
        if (!oldData) return oldData;
        
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            posts: page.posts.map((post: HypeFeedPost) => 
              post.user.id === userId 
                ? {
                    ...post,
                    engagement: {
                      ...post.engagement,
                      isFollowing: data.is_following
                    }
                  }
                : post
            )
          }))
        };
      });
      showSuccess(data.is_following ? 'User followed!' : 'User unfollowed!');
    },
    onError: () => {
      showError('Failed to update follow status');
    }
  });

  // Infinite scroll setup
  const lastPostElementRef = useCallback((node: HTMLDivElement) => {
    if (isLoading) return;
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage();
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isLoading, hasNextPage, fetchNextPage]);

  // Pull to refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  // Handle post interactions
  const handlePostClick = (post: HypeFeedPost) => {
    setSelectedPost(post);
    setShowPostModal(true);
  };

  const handleCommentClick = (post: HypeFeedPost) => {
    setSelectedPost(post);
    setShowComments(true);
  };

  // Render post card using FeedCardRenderer
  const renderPostCard = (post: HypeFeedPost, isLast: boolean = false) => {
    return (
      <motion.div
        key={post.id}
        ref={isLast ? lastPostElementRef : null}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="mb-4"
      >
        <FeedCardRenderer
          post={post}
          onCommentClick={() => handleCommentClick(post)}
          onShareClick={() => {
            // Handle share action
          }}
        />
      </motion.div>
    );
  };

  if (error) {
    return (
      <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-oneshot-text-muted mb-4">Failed to load feed</p>
          <AnimatedButton onClick={() => refetch()}>
            Try Again
          </AnimatedButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-oneshot-bg/80 backdrop-blur-md border-b border-oneshot-border">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <h1 className="text-xl font-bold text-oneshot-text">🌟 Hype Feed</h1>
              {isRefreshing && (
                <PremiumLoadingSpinner size="sm" />
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <AnimatedButton
                variant="ghost"
                size="sm"
                onClick={() => setShowSearch(!showSearch)}
                className="text-oneshot-text-muted"
              >
                <MagnifyingGlassIcon className="w-5 h-5" />
              </AnimatedButton>
              
              <AnimatedButton
                variant="primary"
                size="sm"
                onClick={() => setShowCreatePost(true)}
                className="flex items-center space-x-1"
              >
                <PlusIcon className="w-4 h-4" />
                <span>Share Win</span>
              </AnimatedButton>
            </div>
          </div>

          {/* Search Bar */}
          <AnimatePresence>
            {showSearch && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3"
              >
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-oneshot-text-muted" />
                  <input
                    type="text"
                    placeholder="Search posts, users, venues..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Filter Tabs */}
          <div className="mt-4">
            <div className="flex space-x-1 overflow-x-auto pb-2">
              {feedFilters.map((filter) => (
                <AnimatedButton
                  key={filter.id}
                  variant={activeFilter === filter.id ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`flex items-center space-x-2 whitespace-nowrap ${
                    activeFilter === filter.id 
                      ? 'bg-oneshot-primary text-black' 
                      : 'text-oneshot-text-muted'
                  }`}
                >
                  {filter.icon}
                  <span>{filter.label}</span>
                  {filter.count && (
                    <PremiumBadge variant="secondary" size="xs">
                      {filter.count}
                    </PremiumBadge>
                  )}
                </AnimatedButton>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Feed Content */}
      <div className="px-4 py-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, index) => (
              <PremiumLoadingSpinner key={index} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <PoolIcons.Feed className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-oneshot-text mb-2">No posts yet</h3>
            <p className="text-oneshot-text-muted mb-4">
              Be the first to share your win and start the hype!
            </p>
            <AnimatedButton onClick={() => setShowCreatePost(true)}>
              Share Your First Win
            </AnimatedButton>
          </div>
        ) : (
          <AnimatePresence>
            {posts.map((post, index) => 
              renderPostCard(post, index === posts.length - 1)
            )}
          </AnimatePresence>
        )}

        {/* Load More */}
        {isFetchingNextPage && (
          <div className="flex justify-center py-4">
            <PremiumLoadingSpinner />
          </div>
        )}

        {!hasNextPage && posts.length > 0 && (
          <div className="text-center py-8">
            <p className="text-oneshot-text-muted">You've reached the end of the feed</p>
          </div>
        )}
      </div>

      {/* Post Modal */}
      <PremiumModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        title="Post Details"
      >
        {selectedPost && (
          <div className="p-4">
            {/* Post content would be expanded here */}
            <p className="text-oneshot-text">{selectedPost.content.text}</p>
          </div>
        )}
      </PremiumModal>

      {/* Comment System */}
      {selectedPost && (
        <CommentSystem
          postId={selectedPost.id}
          isOpen={showComments}
          onClose={() => setShowComments(false)}
        />
      )}
    </div>
  );
};

export default HypeFeed;
