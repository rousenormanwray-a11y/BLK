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
  Target,
  CurrencyDollar,
  User,
  MapPin,
  Clock,
  Calendar,
  CheckCircle,
  X,
  Fire,
  Star,
  Trophy
} from 'phosphor-react';
import SocialInteractions from '../../social/SocialInteractions';

interface ChallengeAcceptedCardProps {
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
      challengeId: string;
      challengeType: string;
      stakeAmount: number;
      opponent: string;
      venue: string;
      gameType: string;
      scheduledDate?: string;
      status: 'pending' | 'accepted' | 'in_progress' | 'completed';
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

const ChallengeAcceptedCard: React.FC<ChallengeAcceptedCardProps> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  const [isAccepting, setIsAccepting] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);

  // Accept challenge mutation
  const acceptChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      const response = await apiService.post(`/challenges/${challengeId}/accept`);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Challenge accepted! Good luck!');
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to accept challenge');
    }
  });

  // Decline challenge mutation
  const declineChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      const response = await apiService.post(`/challenges/${challengeId}/decline`);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Challenge declined');
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to decline challenge');
    }
  });

  // Handle accept challenge
  const handleAcceptChallenge = () => {
    setIsAccepting(true);
    acceptChallengeMutation.mutate(post.metadata.challengeId);
    setTimeout(() => setIsAccepting(false), 2000);
  };

  // Handle decline challenge
  const handleDeclineChallenge = () => {
    setIsDeclining(true);
    declineChallengeMutation.mutate(post.metadata.challengeId);
    setTimeout(() => setIsDeclining(false), 2000);
  };

  // Get challenge status color
  const getStatusColor = () => {
    switch (post.metadata.status) {
      case 'pending':
        return 'text-yellow-500';
      case 'accepted':
        return 'text-green-500';
      case 'in_progress':
        return 'text-blue-500';
      case 'completed':
        return 'text-purple-500';
      default:
        return 'text-gray-500';
    }
  };

  // Get challenge status icon
  const getStatusIcon = () => {
    switch (post.metadata.status) {
      case 'pending':
        return <Clock size={20} />;
      case 'accepted':
        return <CheckCircle size={20} weight="fill" />;
      case 'in_progress':
        return <Target size={20} weight="fill" />;
      case 'completed':
        return <Trophy size={20} />;
      default:
        return <Target size={20} />;
    }
  };

  // Get challenge type emoji
  const getChallengeEmoji = () => {
    switch (post.metadata.challengeType) {
      case 'friendly':
        return '🤝';
      case 'competitive':
        return '⚔️';
      case 'high_stakes':
        return '💰';
      case 'tournament':
        return '🏆';
      default:
        return '🎯';
    }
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
                <Target size={16} className="text-blue-500" />
                <span>Challenge Accepted</span>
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

        {/* Challenge Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg p-4 mb-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">{getChallengeEmoji()}</div>
              <div>
                <div className="text-lg font-bold">CHALLENGE ACCEPTED!</div>
                <div className="text-sm opacity-90">
                  {post.metadata.challengeType.replace('_', ' ').toUpperCase()} Match
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">
                ₦{post.metadata.stakeAmount.toLocaleString()}
              </div>
              <div className="text-xs opacity-90">Stake Amount</div>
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

          {/* Challenge Details */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-4">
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
                  <div className="text-sm font-semibold text-blue-500">
                    ₦{post.metadata.stakeAmount.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Challenge Status */}
          <div className="bg-gray-500/10 border border-gray-500/20 rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={getStatusColor()}>
                  {getStatusIcon()}
                </div>
                <span className={`font-semibold ${getStatusColor()}`}>
                  Status: {post.metadata.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              
              {post.metadata.scheduledDate && (
                <div className="flex items-center space-x-2 text-oneshot-text-muted">
                  <Calendar size={16} />
                  <span className="text-sm">
                    {new Date(post.metadata.scheduledDate).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {post.metadata.status === 'pending' && post.user.id !== user?.id && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex space-x-3">
              <AnimatedButton
                variant="primary"
                size="sm"
                onClick={handleAcceptChallenge}
                disabled={acceptChallengeMutation.isPending || isAccepting}
                className="flex items-center space-x-2"
              >
                {acceptChallengeMutation.isPending || isAccepting ? (
                  <PremiumLoadingSpinner size="sm" />
                ) : (
                  <CheckCircle size={16} />
                )}
                <span>{isAccepting ? 'Accepting...' : 'Accept Challenge'}</span>
              </AnimatedButton>
              
              <AnimatedButton
                variant="outline"
                size="sm"
                onClick={handleDeclineChallenge}
                disabled={declineChallengeMutation.isPending || isDeclining}
                className="flex items-center space-x-2"
              >
                {declineChallengeMutation.isPending || isDeclining ? (
                  <PremiumLoadingSpinner size="sm" />
                ) : (
                  <X size={16} />
                )}
                <span>{isDeclining ? 'Declining...' : 'Decline'}</span>
              </AnimatedButton>
            </div>
          </div>
        )}

        {/* Challenge Actions for Accepted Challenges */}
        {post.metadata.status === 'accepted' && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex space-x-2">
              <AnimatedButton
                variant="primary"
                size="sm"
                className="flex items-center space-x-2"
              >
                <Trophy size={16} />
                <span>View Match Details</span>
              </AnimatedButton>
              
              <AnimatedButton
                variant="outline"
                size="sm"
                onClick={onShareClick}
                className="flex items-center space-x-2"
              >
                <Star size={16} />
                <span>Share Challenge</span>
              </AnimatedButton>
            </div>
          </div>
        )}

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

export default ChallengeAcceptedCard;
