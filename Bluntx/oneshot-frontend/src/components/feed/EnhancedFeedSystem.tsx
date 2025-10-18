import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bookmark, ChartBar, ChatCircle, CheckCircle, Eye, FileText, Flag, Globe, Heart, Image, MapPin, Plus, Share, Star, Target, TrendUp, Trophy, User, UserCircle, VideoCamera, XCircle, Clock } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface FeedPost {
  id: string;
  user_id: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'challenge' | 'tournament' | 'achievement' | 'location';
  media_urls?: string[];
  location?: {
    name: string;
    latitude: number;
    longitude: number;
  };
  metadata?: {
    challenge_id?: string;
    tournament_id?: string;
    achievement_id?: string;
    score?: number;
    venue_name?: string;
  };
  likes_count: number;
  comments_count: number;
  shares_count: number;
  is_liked: boolean;
  is_bookmarked: boolean;
  created_at: string;
  updated_at: string;
  user: {
    id: string;
    nickname: string;
    avatar?: string;
    tier: string;
    is_verified: boolean;
  };
  comments?: FeedComment[];
  hashtags?: string[];
  mentions?: string[];
}

interface FeedComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  parent_id?: string;
  likes_count: number;
  is_liked: boolean;
  created_at: string;
  user: {
    id: string;
    nickname: string;
    avatar?: string;
    tier: string;
  };
  replies?: FeedComment[];
}

interface FeedStats {
  total_posts: number;
  total_likes: number;
  total_comments: number;
  total_shares: number;
  engagement_rate: number;
  top_hashtags: Array<{
    tag: string;
    count: number;
  }>;
  post_types: {
    text: number;
    image: number;
    video: number;
    challenge: number;
    tournament: number;
    achievement: number;
    location: number;
  };
}

const EnhancedFeedSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'discover' | 'my-posts' | 'stats'>('timeline');
  const [selectedPost, setSelectedPost] = useState<FeedPost | null>(null);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostType, setNewPostType] = useState<'text' | 'image' | 'video' | 'challenge' | 'tournament' | 'achievement' | 'location'>('text');
  const [filterType, setFilterType] = useState<'all' | 'text' | 'image' | 'video' | 'challenge' | 'tournament' | 'achievement' | 'location'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'trending'>('recent');
  const queryClient = useQueryClient();

  // Fetch feed posts
  const { data: feedPosts, isLoading: postsLoading, refetch: refetchPosts } = useQuery({
    queryKey: ['feed-posts', filterType, sortBy],
    queryFn: () => apiService.get(`/feed?type=${filterType}&sort=${sortBy}`),
    select: (response) => response.data?.posts || []
  });

  // Fetch user's posts
  const { data: userPosts, isLoading: userPostsLoading } = useQuery({
    queryKey: ['user-posts'],
    queryFn: () => apiService.get('/feed/user-posts'),
    select: (response) => response.data?.posts || []
  });

  // Fetch feed statistics
  const { data: feedStats, isLoading: statsLoading } = useQuery({
    queryKey: ['feed-stats'],
    queryFn: () => apiService.get('/feed/stats'),
    select: (response) => response.data?.stats
  });

  // Create new post
  const createPostMutation = useMutation({
    mutationFn: (postData: { content: string; type: string; media_urls?: string[]; location?: any; metadata?: any }) => 
      apiService.post('/feed', postData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
      queryClient.invalidateQueries({ queryKey: ['feed-stats'] });
      setNewPostContent('');
      setShowCreatePost(false);
    }
  });

  // Like/unlike post
  const toggleLikeMutation = useMutation({
    mutationFn: (postId: string) => apiService.post(`/feed/${postId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
    }
  });

  // Bookmark/unbookmark post
  const toggleBookmarkMutation = useMutation({
    mutationFn: (postId: string) => apiService.post(`/feed/${postId}/bookmark`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
    }
  });

  // Share post
  const sharePostMutation = useMutation({
    mutationFn: (postId: string) => apiService.post(`/feed/${postId}/share`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
    }
  });

  // Report post
  const reportPostMutation = useMutation({
    mutationFn: (data: { postId: string; reason: string; description?: string }) => 
      apiService.post(`/feed/${data.postId}/report`, { reason: data.reason, description: data.description }),
    onSuccess: () => {
      // Show success message
      console.log('Post reported successfully');
    }
  });

  // Add comment
  const addCommentMutation = useMutation({
    mutationFn: (data: { postId: string; content: string; parentId?: string }) => 
      apiService.post(`/feed/${data.postId}/comment`, { content: data.content, parent_id: data.parentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
    }
  });

  // Like/unlike comment
  const toggleCommentLikeMutation = useMutation({
    mutationFn: (commentId: string) => apiService.post(`/feed/comments/${commentId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
    }
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case 'text': return <FileText className="w-4 h-4 text-blue-400" />;
      case 'image': return <Image className="w-4 h-4 text-green-400" />;
      case 'video': return <VideoCamera className="w-4 h-4 text-purple-400" />;
      case 'challenge': return <Target className="w-4 h-4 text-orange-400" />;
      case 'tournament': return <Trophy className="w-4 h-4 text-yellow-400" />;
      case 'achievement': return <Star className="w-4 h-4 text-pink-400" />;
      case 'location': return <MapPin className="w-4 h-4 text-cyan-400" />;
      default: return <FileText className="w-4 h-4 text-gray-400" />;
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

  const renderPost = (post: FeedPost) => (
    <GlassCard key={post.id} className="p-6 hover:scale-105 transition-transform">
      {/* Post Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
            {post.user.avatar ? (
              <img 
                src={post.user.avatar} 
                alt={post.user.nickname}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <UserCircle className="w-8 h-8 text-white" />
            )}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-white">{post.user.nickname}</h3>
              {post.user.is_verified && (
                <CheckCircle className="w-4 h-4 text-blue-400" />
              )}
              <div className={`text-xs ${getTierColor(post.user.tier)}`}>
                {post.user.tier}
              </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-oneshot-text-muted">
              <span>{formatDate(post.created_at)}</span>
              {getPostTypeIcon(post.type)}
              <span className="capitalize">{post.type}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <AnimatedButton
            variant="secondary"
            onClick={() => setSelectedPost(post)}
            className="px-2 py-1 text-xs"
          >
            <Eye className="w-4 h-4" />
          </AnimatedButton>
          
          <AnimatedButton
            variant="secondary"
            onClick={() => reportPostMutation.mutate({ postId: post.id, reason: 'spam' })}
            className="px-2 py-1 text-xs"
          >
            <Flag className="w-4 h-4" />
          </AnimatedButton>
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className="text-white whitespace-pre-wrap">{post.content}</p>
        
        {/* Media Content */}
        {post.media_urls && post.media_urls.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2">
            {post.media_urls.map((url, index) => (
              <div key={index} className="relative">
                {post.type === 'image' ? (
                  <img 
                    src={url} 
                    alt={`Post media ${index + 1}`}
                    className="w-full h-48 object-cover rounded-lg"
                  />
                ) : post.type === 'video' ? (
                  <video 
                    src={url} 
                    controls
                    className="w-full h-48 object-cover rounded-lg"
                  />
                ) : null}
              </div>
            ))}
          </div>
        )}

        {/* Location */}
        {post.location && (
          <div className="mt-4 flex items-center space-x-2 text-sm text-oneshot-text-muted">
            <MapPin className="w-4 h-4" />
            <span>{post.location.name}</span>
          </div>
        )}

        {/* Hashtags and Mentions */}
        <div className="mt-4 flex flex-wrap gap-2">
          {post.hashtags?.map((tag, index) => (
            <span key={index} className="text-oneshot-primary text-sm">#{tag}</span>
          ))}
          {post.mentions?.map((mention, index) => (
            <span key={index} className="text-oneshot-accent text-sm">@{mention}</span>
          ))}
        </div>
      </div>

      {/* Post Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-oneshot-border">
        <div className="flex items-center space-x-6">
          <AnimatedButton
            variant="secondary"
            onClick={() => toggleLikeMutation.mutate(post.id)}
            className={`flex items-center space-x-2 px-3 py-1 text-sm ${post.is_liked ? 'text-red-400' : 'text-oneshot-text-muted'}`}
            disabled={toggleLikeMutation.isPending}
          >
            <Heart className={`w-4 h-4 ${post.is_liked ? 'fill-current' : ''}`} />
            <span>{post.likes_count}</span>
          </AnimatedButton>
          
          <AnimatedButton
            variant="secondary"
            onClick={() => setSelectedPost(post)}
            className="flex items-center space-x-2 px-3 py-1 text-sm text-oneshot-text-muted"
          >
            <ChatCircle className="w-4 h-4" />
            <span>{post.comments_count}</span>
          </AnimatedButton>
          
          <AnimatedButton
            variant="secondary"
            onClick={() => sharePostMutation.mutate(post.id)}
            className="flex items-center space-x-2 px-3 py-1 text-sm text-oneshot-text-muted"
            disabled={sharePostMutation.isPending}
          >
            <Share className="w-4 h-4" />
            <span>{post.shares_count}</span>
          </AnimatedButton>
        </div>
        
        <AnimatedButton
          variant="secondary"
          onClick={() => toggleBookmarkMutation.mutate(post.id)}
          className={`px-3 py-1 text-sm ${post.is_bookmarked ? 'text-yellow-400' : 'text-oneshot-text-muted'}`}
          disabled={toggleBookmarkMutation.isPending}
        >
          <Bookmark className={`w-4 h-4 ${post.is_bookmarked ? 'fill-current' : ''}`} />
        </AnimatedButton>
      </div>
    </GlassCard>
  );

  const renderCreatePostModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <GlassCard className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Create Post</h3>
            <AnimatedButton
              variant="secondary"
              onClick={() => setShowCreatePost(false)}
            >
              <XCircle className="w-4 h-4" />
            </AnimatedButton>
          </div>
          
          <div className="space-y-4">
            {/* Post Type Selection */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">Post Type</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { key: 'text', label: 'Text', icon: FileText },
                  { key: 'image', label: 'Image', icon: Image },
                  { key: 'video', label: 'Video', icon: VideoCamera },
                  { key: 'challenge', label: 'Challenge', icon: Target },
                  { key: 'tournament', label: 'Tournament', icon: Trophy },
                  { key: 'achievement', label: 'Achievement', icon: Star },
                  { key: 'location', label: 'Location', icon: MapPin }
                ].map((type) => (
                  <button
                    key={type.key}
                    onClick={() => setNewPostType(type.key as any)}
                    className={`flex flex-col items-center space-y-2 p-3 rounded-lg transition-all ${
                      newPostType === type.key
                        ? 'bg-oneshot-primary text-black'
                        : 'bg-oneshot-card text-oneshot-text-muted hover:text-white'
                    }`}
                  >
                    <type.icon className="w-5 h-5" />
                    <span className="text-xs">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Post Content */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">Content</label>
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
                rows={4}
              />
            </div>
            
            {/* Actions */}
            <div className="flex items-center justify-end space-x-3">
              <AnimatedButton
                variant="secondary"
                onClick={() => setShowCreatePost(false)}
              >
                Cancel
              </AnimatedButton>
              
              <AnimatedButton
                variant="primary"
                onClick={() => createPostMutation.mutate({
                  content: newPostContent,
                  type: newPostType
                })}
                disabled={!newPostContent.trim() || createPostMutation.isPending}
              >
                {createPostMutation.isPending ? 'Posting...' : 'Post'}
              </AnimatedButton>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  if (postsLoading) {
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

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Enhanced Feed</h1>
              <p className="text-oneshot-text-muted">Connect with the community and share your pool journey</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{feedPosts?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Posts</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{feedStats?.total_likes || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Likes</div>
              </div>
            </div>
          </div>
        </div>

        {/* Create Post Button */}
        <div className="mb-6">
          <AnimatedButton
            variant="primary"
            onClick={() => setShowCreatePost(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Post
          </AnimatedButton>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'timeline', label: 'Timeline', icon: Clock },
            { key: 'discover', label: 'Discover', icon: Globe },
            { key: 'my-posts', label: 'My Posts', icon: User },
            { key: 'stats', label: 'Statistics', icon: ChartBar }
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

        {/* Filters */}
        {activeTab === 'timeline' && (
          <div className="flex flex-wrap gap-4 mb-6">
            {/* Type Filter */}
            <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
              {[
                { key: 'all', label: 'All', icon: Globe },
                { key: 'text', label: 'Text', icon: FileText },
                { key: 'image', label: 'Images', icon: Image },
                { key: 'video', label: 'Videos', icon: VideoCamera },
                { key: 'challenge', label: 'Challenges', icon: Target },
                { key: 'tournament', label: 'Tournaments', icon: Trophy },
                { key: 'achievement', label: 'Achievements', icon: Star },
                { key: 'location', label: 'Locations', icon: MapPin }
              ].map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => setFilterType(filter.key as any)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                    filterType === filter.key
                      ? 'bg-oneshot-primary text-black font-semibold'
                      : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                  }`}
                >
                  <filter.icon className="w-4 h-4" />
                  <span>{filter.label}</span>
                </button>
              ))}
            </div>

            {/* Sort Filter */}
            <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
              {[
                { key: 'recent', label: 'Recent', icon: Clock },
                { key: 'popular', label: 'Popular', icon: Heart },
                { key: 'trending', label: 'Trending', icon: TrendUp }
              ].map((sort) => (
                <button
                  key={sort.key}
                  onClick={() => setSortBy(sort.key as any)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                    sortBy === sort.key
                      ? 'bg-oneshot-primary text-black font-semibold'
                      : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                  }`}
                >
                  <sort.icon className="w-4 h-4" />
                  <span>{sort.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'timeline' && (
            <div>
              {feedPosts && feedPosts.length > 0 ? (
                <div className="space-y-6">
                  {feedPosts.map(renderPost)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Globe className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Posts Yet</h4>
                  <p className="text-oneshot-text-muted">Be the first to share something with the community!</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'discover' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Discover Trending Content</h3>
              <GlassCard className="p-8 text-center">
                <TrendUp className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-white mb-2">Discover Feature Coming Soon</h4>
                <p className="text-oneshot-text-muted">AI-powered content discovery will be available in a future update.</p>
              </GlassCard>
            </div>
          )}

          {activeTab === 'my-posts' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">My Posts</h3>
              {userPostsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : userPosts && userPosts.length > 0 ? (
                <div className="space-y-6">
                  {userPosts.map(renderPost)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <User className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Posts Yet</h4>
                  <p className="text-oneshot-text-muted">Start sharing your pool journey with the community!</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Feed Statistics</h3>
              {statsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : feedStats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{feedStats.total_posts}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Posts</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Heart className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{feedStats.total_likes}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Likes</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <ChatCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{feedStats.total_comments}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Comments</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Share className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{feedStats.total_shares}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Shares</div>
                  </GlassCard>
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Statistics Available</h4>
                  <p className="text-oneshot-text-muted">Feed statistics will appear here once you start posting.</p>
                </GlassCard>
              )}
            </div>
          )}
        </div>

        {/* Create Post Modal */}
        {showCreatePost && renderCreatePostModal()}
      </div>
    </div>
  );
};

export default EnhancedFeedSystem;

