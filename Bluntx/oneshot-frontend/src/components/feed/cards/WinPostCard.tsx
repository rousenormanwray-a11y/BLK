import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { useFeedback } from '../../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumBadge,
  PremiumLoadingSpinner
} from '../../ui';
import { PoolIcons } from '../../icons/PoolIcons';
import { 
  Trophy,
  CurrencyDollar,
  User,
  MapPin,
  Target,
  Share,
  Play,
  Eye,
  Fire,
  Star
} from 'phosphor-react';
import SocialInteractions from '../../social/SocialInteractions';

interface WinPostCardProps {
  post: {
    id: string;
    user: {
      id: string;
      nickname: string;
      avatar: string;
      level: number;
      tier: string;
      isVerified: boolean;
      trustScore?: number;
    };
    content: {
      text: string;
      emoji?: string;
      highlight?: string;
    };
    metadata: {
      stakeAmount: number;
      opponent: string;
      venue: string;
      gameType: string;
      videoUrl?: string;
      photoUrl?: string;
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
  };
  onCommentClick?: () => void;
  onShareClick?: () => void;
}

const WinPostCard: React.FC<WinPostCardProps> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  const [showVideo, setShowVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Challenge opponent mutation
  const challengeMutation = useMutation({
    mutationFn: async (opponentId: string) => {
      const response = await apiService.post('/challenges/create', {
        opponent_id: opponentId,
        stake_amount: post.metadata.stakeAmount,
        game_type: post.metadata.gameType,
        venue_id: post.location?.name
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Challenge sent successfully!');
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to send challenge');
    }
  });

  // Handle challenge opponent
  const handleChallengeOpponent = () => {
    challengeMutation.mutate(post.user.id);
  };

  // Get win celebration emoji based on stake amount
  const getWinEmoji = () => {
    if (post.metadata.stakeAmount >= 100000) return '👑';
    if (post.metadata.stakeAmount >= 50000) return '🏆';
    if (post.metadata.stakeAmount >= 10000) return '🥇';
    return '🎱';
  };

  // Get win tier color
  const getWinTierColor = () => {
    if (post.metadata.stakeAmount >= 100000) return 'from-purple-500 to-pink-500';
    if (post.metadata.stakeAmount >= 50000) return 'from-yellow-500 to-orange-500';
    if (post.metadata.stakeAmount >= 10000) return 'from-green-500 to-blue-500';
    return 'from-gray-500 to-gray-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <GlassCard 
        className={`p-6 cursor-pointer hover:scale-[1.02] transition-all duration-200 ${
          post.isTrending ? 'border-orange-400' : 
          post.isFeatured ? 'border-purple-400' : 
          'border-gray-700'
        }`}
      >
        {/* Post Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <img 
                src={post.user.avatar} 
                alt={post.user.nickname}
                className="w-12 h-12 rounded-full border-2 border-oneshot-primary"
              />
              {post.user.isVerified && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                  <PoolIcons.Verified className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-oneshot-text">{post.user.nickname}</h3>
                <PremiumBadge variant={post.user.tier} size="sm">
                  {post.user.tier.toUpperCase()}
                </PremiumBadge>
                {post.user.trustScore && (
                  <span className="text-xs text-oneshot-text-muted">
                    {post.user.trustScore}★
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2 text-xs text-oneshot-text-muted">
                <Trophy size={16} className="text-yellow-500" />
                <span>Victory</span>
                <span>•</span>
                <span>{post.timestamp}</span>
                {post.location && (
                  <>
                    <span>•</span>
                    <span>{post.location.name}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {post.isTrending && (
              <PremiumBadge variant="trending" size="sm">
                <Fire size={12} className="mr-1" />
                TRENDING
              </PremiumBadge>
            )}
            {post.isFeatured && (
              <PremiumBadge variant="featured" size="sm">
                <Star size={12} className="mr-1" />
                FEATURED
              </PremiumBadge>
            )}
          </div>
        </div>

        {/* Win Celebration Header */}
        <div className={`bg-gradient-to-r ${getWinTierColor()} rounded-lg p-4 mb-4 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">{getWinEmoji()}</div>
              <div>
                <div className="text-lg font-bold">VICTORY!</div>
                <div className="text-sm opacity-90">
                  Won ₦{post.metadata.stakeAmount.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">
                ₦{post.metadata.stakeAmount.toLocaleString()}
              </div>
              <div className="text-xs opacity-90">Prize Money</div>
            </div>
          </div>
        </div>

        {/* Post Content */}
        <div className="mb-4">
          <p className="text-oneshot-text mb-3">
            {post.content.text}
            {post.content.emoji && <span className="ml-2">{post.content.emoji}</span>}
          </p>
          
          {post.content.highlight && (
            <div className="bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg p-3 mb-3">
              <p className="text-oneshot-primary font-semibold">{post.content.highlight}</p>
            </div>
          )}

          {/* Win Details */}
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <User size={16} className="text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Opponent</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    {post.metadata.opponent}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Target size={16} className="text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Game Type</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    {post.metadata.gameType}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <MapPin size={16} className="text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Venue</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    {post.metadata.venue}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <CurrencyDollar size={16} className="text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Stake</div>
                  <div className="text-sm font-semibold text-green-500">
                    ₦{post.metadata.stakeAmount.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Media Content */}
          {post.metadata.photoUrl && (
            <div className="mb-4">
              <img 
                src={post.metadata.photoUrl} 
                alt="Win photo"
                className="w-full h-64 object-cover rounded-lg"
              />
            </div>
          )}

          {post.metadata.videoUrl && (
            <div className="mb-4">
              <div className="relative">
                {!showVideo ? (
                  <div 
                    className="w-full h-64 bg-black rounded-lg flex items-center justify-center cursor-pointer"
                    onClick={() => setShowVideo(true)}
                  >
                    <div className="text-center">
                      <Play size={64} className="text-white mx-auto mb-2" />
                      <p className="text-white">Watch Victory Video</p>
                    </div>
                  </div>
                ) : (
                  <video 
                    src={post.metadata.videoUrl}
                    controls
                    autoPlay
                    className="w-full h-64 object-cover rounded-lg"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex space-x-2">
            <AnimatedButton
              variant="primary"
              size="sm"
              onClick={handleChallengeOpponent}
              disabled={challengeMutation.isPending || post.user.id === user?.id}
              className="flex items-center space-x-2"
            >
              {challengeMutation.isPending ? (
                <PremiumLoadingSpinner size="sm" />
              ) : (
                <Target size={16} />
              )}
              <span>Challenge</span>
            </AnimatedButton>
            
            <AnimatedButton
              variant="outline"
              size="sm"
              onClick={onShareClick}
              className="flex items-center space-x-2"
            >
              <Share size={16} />
              <span>Share Win</span>
            </AnimatedButton>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
            <div className="flex items-center space-x-1">
              <Eye size={16} />
              <span>{post.stats.views.toLocaleString()}</span>
            </div>
            {post.isTrending && (
              <div className="flex items-center space-x-1 text-orange-500">
                <Fire size={16} weight="fill" />
                <span>Trending</span>
              </div>
            )}
          </div>
        </div>

        {/* Social Interactions */}
        <SocialInteractions
          postId={post.id}
          userId={post.user.id}
          initialStats={post.stats}
          initialEngagement={post.engagement}
          onCommentClick={onCommentClick}
          onShareClick={onShareClick}
        />
      </GlassCard>
    </motion.div>
  );
};

export default WinPostCard;
