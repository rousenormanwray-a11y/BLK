import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  HeartIcon, 
  ChatBubbleLeftIcon, 
  ShareIcon, 
  BookmarkIcon,
  UserPlusIcon,
  UserMinusIcon,
  FaceSmileIcon,
  HandThumbUpIcon,
  FireIcon,
  TrophyIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { 
  HeartIcon as HeartSolidIcon,
  BookmarkIcon as BookmarkSolidIcon,
  HandThumbUpIcon as HandThumbUpSolidIcon
} from '@heroicons/react/24/solid';
import { AnimatedButton, PremiumBadge } from '../ui';

interface SocialInteractionsProps {
  postId: string;
  userId: string;
  initialStats: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  initialEngagement: {
    isLiked: boolean;
    isShared: boolean;
    isBookmarked: boolean;
    isFollowing: boolean;
  };
  onCommentClick?: () => void;
  onShareClick?: () => void;
  className?: string;
}

interface LiveReaction {
  id: string;
  emoji: string;
  x: number;
  y: number;
  timestamp: number;
}

const SocialInteractions: React.FC<SocialInteractionsProps> = ({
  postId,
  userId,
  initialStats,
  initialEngagement,
  onCommentClick,
  onShareClick,
  className = ''
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  // State management
  const [stats, setStats] = useState(initialStats);
  const [engagement, setEngagement] = useState(initialEngagement);
  const [liveReactions, setLiveReactions] = useState<LiveReaction[]>([]);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const reactionTimeoutRef = useRef<NodeJS.Timeout>();

  // Available reaction emojis
  const reactionEmojis = [
    { emoji: '❤️', label: 'Love', color: 'text-red-500' },
    { emoji: '🔥', label: 'Fire', color: 'text-orange-500' },
    { emoji: '👑', label: 'King', color: 'text-yellow-500' },
    { emoji: '🎯', label: 'Target', color: 'text-blue-500' },
    { emoji: '💪', label: 'Strong', color: 'text-green-500' },
    { emoji: '🎉', label: 'Celebrate', color: 'text-purple-500' },
    { emoji: '🏆', label: 'Trophy', color: 'text-yellow-600' },
    { emoji: '⭐', label: 'Star', color: 'text-yellow-400' }
  ];

  // Like/Unlike mutation
  const likeMutation = useMutation({
    mutationFn: async (reactionType: 'like' | 'unlike' = 'like') => {
      const response = await apiService.post(`/feed/${postId}/like`, {
        reaction_type: reactionType
      });
      return response.data;
    },
    onSuccess: (data) => {
      setStats(prev => ({
        ...prev,
        likes: data.likes_count
      }));
      setEngagement(prev => ({
        ...prev,
        isLiked: data.is_liked
      }));
      
      // Trigger live reaction animation
      if (data.is_liked) {
        triggerLiveReaction('❤️');
      }
    },
    onError: () => {
      showError('Failed to update like status');
    }
  });

  // Follow/Unfollow mutation
  const followMutation = useMutation({
    mutationFn: async (action: 'follow' | 'unfollow') => {
      const response = await apiService.post(`/users/${userId}/${action}`);
      return response.data;
    },
    onSuccess: (data) => {
      setEngagement(prev => ({
        ...prev,
        isFollowing: data.is_following
      }));
      showSuccess(data.is_following ? 'User followed!' : 'User unfollowed!');
    },
    onError: () => {
      showError('Failed to update follow status');
    }
  });

  // Share mutation
  const shareMutation = useMutation({
    mutationFn: async () => {
      const response = await apiService.post(`/feed/${postId}/share`);
      return response.data;
    },
    onSuccess: (data) => {
      setStats(prev => ({
        ...prev,
        shares: data.shares_count
      }));
      setEngagement(prev => ({
        ...prev,
        isShared: true
      }));
      showSuccess('Post shared successfully!');
      onShareClick?.();
    },
    onError: () => {
      showError('Failed to share post');
    }
  });

  // Bookmark mutation
  const bookmarkMutation = useMutation({
    mutationFn: async (action: 'bookmark' | 'unbookmark') => {
      const response = await apiService.post(`/feed/${postId}/${action}`);
      return response.data;
    },
    onSuccess: (data) => {
      setEngagement(prev => ({
        ...prev,
        isBookmarked: data.is_bookmarked
      }));
      showSuccess(data.is_bookmarked ? 'Post bookmarked!' : 'Post removed from bookmarks');
    },
    onError: () => {
      showError('Failed to update bookmark status');
    }
  });

  // Custom reaction mutation
  const reactionMutation = useMutation({
    mutationFn: async (emoji: string) => {
      const response = await apiService.post(`/feed/${postId}/reaction`, {
        emoji: emoji
      });
      return response.data;
    },
    onSuccess: (data, emoji) => {
      triggerLiveReaction(emoji);
      setShowReactionPicker(false);
    },
    onError: () => {
      showError('Failed to add reaction');
    }
  });

  // Trigger live reaction animation
  const triggerLiveReaction = (emoji: string) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.random() * (rect.width - 40) + 20;
    const y = Math.random() * (rect.height - 40) + 20;

    const newReaction: LiveReaction = {
      id: Math.random().toString(36).substr(2, 9),
      emoji,
      x,
      y,
      timestamp: Date.now()
    };

    setLiveReactions(prev => [...prev, newReaction]);

    // Remove reaction after animation
    setTimeout(() => {
      setLiveReactions(prev => prev.filter(r => r.id !== newReaction.id));
    }, 2000);
  };

  // Handle like with animation
  const handleLike = () => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    const action = engagement.isLiked ? 'unlike' : 'like';
    likeMutation.mutate(action);
    
    setTimeout(() => setIsAnimating(false), 300);
  };

  // Handle follow
  const handleFollow = () => {
    const action = engagement.isFollowing ? 'unfollow' : 'follow';
    followMutation.mutate(action);
  };

  // Handle share
  const handleShare = () => {
    shareMutation.mutate();
  };

  // Handle bookmark
  const handleBookmark = () => {
    const action = engagement.isBookmarked ? 'unbookmark' : 'bookmark';
    bookmarkMutation.mutate(action);
  };

  // Handle custom reaction
  const handleReaction = (emoji: string) => {
    reactionMutation.mutate(emoji);
  };

  // Clean up live reactions
  useEffect(() => {
    return () => {
      if (reactionTimeoutRef.current) {
        clearTimeout(reactionTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Main Interaction Buttons */}
      <div className="flex items-center justify-between pt-3 border-t border-oneshot-border">
        <div className="flex items-center space-x-6">
          {/* Like Button */}
          <AnimatedButton
            variant="ghost"
            size="sm"
            onClick={handleLike}
            disabled={likeMutation.isPending || isAnimating}
            className={`flex items-center space-x-2 transition-all duration-200 ${
              engagement.isLiked 
                ? 'text-red-500 scale-110' 
                : 'text-oneshot-text-muted hover:text-red-500'
            } ${isAnimating ? 'animate-pulse' : ''}`}
          >
            <motion.div
              animate={isAnimating ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              {engagement.isLiked ? (
                <HeartSolidIcon className="w-5 h-5" />
              ) : (
                <HeartIcon className="w-5 h-5" />
              )}
            </motion.div>
            <span className="font-medium">{stats.likes}</span>
          </AnimatedButton>

          {/* Comment Button */}
          <AnimatedButton
            variant="ghost"
            size="sm"
            onClick={onCommentClick}
            className="flex items-center space-x-2 text-oneshot-text-muted hover:text-blue-500"
          >
            <ChatBubbleLeftIcon className="w-5 h-5" />
            <span className="font-medium">{stats.comments}</span>
          </AnimatedButton>

          {/* Share Button */}
          <AnimatedButton
            variant="ghost"
            size="sm"
            onClick={handleShare}
            disabled={shareMutation.isPending}
            className={`flex items-center space-x-2 transition-colors duration-200 ${
              engagement.isShared 
                ? 'text-green-500' 
                : 'text-oneshot-text-muted hover:text-green-500'
            }`}
          >
            <ShareIcon className="w-5 h-5" />
            <span className="font-medium">{stats.shares}</span>
          </AnimatedButton>

          {/* Reaction Picker */}
          <div className="relative">
            <AnimatedButton
              variant="ghost"
              size="sm"
              onClick={() => setShowReactionPicker(!showReactionPicker)}
              className="flex items-center space-x-2 text-oneshot-text-muted hover:text-yellow-500"
            >
              <FaceSmileIcon className="w-5 h-5" />
            </AnimatedButton>

            {/* Reaction Picker Popup */}
            <AnimatePresence>
              {showReactionPicker && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 10 }}
                  className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-oneshot-card border border-oneshot-border rounded-lg p-2 shadow-lg z-10"
                >
                  <div className="flex space-x-1">
                    {reactionEmojis.map((reaction) => (
                      <AnimatedButton
                        key={reaction.emoji}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleReaction(reaction.emoji)}
                        className={`w-8 h-8 flex items-center justify-center hover:scale-110 transition-transform duration-200 ${reaction.color}`}
                        title={reaction.label}
                      >
                        <span className="text-lg">{reaction.emoji}</span>
                      </AnimatedButton>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Follow Button */}
          {userId !== user?.id && (
            <AnimatedButton
              variant={engagement.isFollowing ? "outline" : "primary"}
              size="sm"
              onClick={handleFollow}
              disabled={followMutation.isPending}
              className="flex items-center space-x-1"
            >
              {engagement.isFollowing ? (
                <>
                  <UserMinusIcon className="w-4 h-4" />
                  <span>Unfollow</span>
                </>
              ) : (
                <>
                  <UserPlusIcon className="w-4 h-4" />
                  <span>Follow</span>
                </>
              )}
            </AnimatedButton>
          )}
          
          {/* Bookmark Button */}
          <AnimatedButton
            variant="ghost"
            size="sm"
            onClick={handleBookmark}
            disabled={bookmarkMutation.isPending}
            className={`transition-colors duration-200 ${
              engagement.isBookmarked 
                ? 'text-yellow-500' 
                : 'text-oneshot-text-muted hover:text-yellow-500'
            }`}
          >
            {engagement.isBookmarked ? (
              <BookmarkSolidIcon className="w-5 h-5" />
            ) : (
              <BookmarkIcon className="w-5 h-5" />
            )}
          </AnimatedButton>
        </div>
      </div>

      {/* Live Reactions Overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <AnimatePresence>
          {liveReactions.map((reaction) => (
            <motion.div
              key={reaction.id}
              initial={{ 
                opacity: 0, 
                scale: 0, 
                x: reaction.x, 
                y: reaction.y 
              }}
              animate={{ 
                opacity: [0, 1, 0], 
                scale: [0, 1.2, 0.8], 
                x: reaction.x, 
                y: reaction.y - 50 
              }}
              exit={{ 
                opacity: 0, 
                scale: 0 
              }}
              transition={{ 
                duration: 2, 
                ease: "easeOut" 
              }}
              className="absolute text-2xl pointer-events-none"
            >
              {reaction.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Engagement Stats */}
      <div className="mt-2 text-xs text-oneshot-text-muted">
        {stats.views > 0 && (
          <span>{stats.views.toLocaleString()} views</span>
        )}
        {stats.views > 0 && (stats.likes > 0 || stats.comments > 0 || stats.shares > 0) && (
          <span className="mx-2">•</span>
        )}
        {(stats.likes > 0 || stats.comments > 0 || stats.shares > 0) && (
          <span>
            {stats.likes > 0 && `${stats.likes} likes`}
            {stats.likes > 0 && stats.comments > 0 && ', '}
            {stats.comments > 0 && `${stats.comments} comments`}
            {stats.shares > 0 && (stats.likes > 0 || stats.comments > 0) && ', '}
            {stats.shares > 0 && `${stats.shares} shares`}
          </span>
        )}
      </div>
    </div>
  );
};

export default SocialInteractions;
