import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  ChartBar,
  Trophy,
  Fire,
  Star,
  Crown,
  ArrowUp,
  ArrowDown,
  TrendUp,
  TrendDown,
  Eye,
  Share
} from 'phosphor-react';
// Solid icons are handled by weight="fill" prop in Phosphor React
import SocialInteractions from '../../social/SocialInteractions';

interface RankUpCardProps {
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
      oldRank: number;
      newRank: number;
      rankChange: number;
      tierChange?: string;
      xpGained?: number;
      achievements?: string[];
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

const RankUpCard: React.FC<RankUpCardProps> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  const [showDetails, setShowDetails] = useState(false);

  // Get rank change emoji
  const getRankEmoji = () => {
    if (post.metadata.rankChange > 0) {
      if (post.metadata.newRank <= 10) return '👑';
      if (post.metadata.newRank <= 50) return '🏆';
      if (post.metadata.newRank <= 100) return '🥇';
      return '📈';
    } else {
      return '📉';
    }
  };

  // Get rank change color
  const getRankColor = () => {
    if (post.metadata.rankChange > 0) {
      if (post.metadata.newRank <= 10) return 'from-purple-500 to-pink-500';
      if (post.metadata.newRank <= 50) return 'from-yellow-500 to-orange-500';
      if (post.metadata.newRank <= 100) return 'from-green-500 to-blue-500';
      return 'from-blue-500 to-cyan-500';
    } else {
      return 'from-red-500 to-orange-500';
    }
  };

  // Get rank change icon
  const getRankIcon = () => {
    if (post.metadata.rankChange > 0) {
      return <TrendUp size={24} />;
    } else {
      return <TrendDown size={24} />;
    }
  };

  // Get rank tier badge
  const getRankTierBadge = () => {
    if (post.metadata.newRank <= 10) {
      return <PremiumBadge variant="king" size="lg">👑 KING</PremiumBadge>;
    } else if (post.metadata.newRank <= 50) {
      return <PremiumBadge variant="elite" size="lg">🏆 ELITE</PremiumBadge>;
    } else if (post.metadata.newRank <= 100) {
      return <PremiumBadge variant="pro" size="lg">🥇 PRO</PremiumBadge>;
    } else {
      return <PremiumBadge variant="rookie" size="lg">🎯 ROOKIE</PremiumBadge>;
    }
  };

  // Get rank change text
  const getRankChangeText = () => {
    if (post.metadata.rankChange > 0) {
      return `Moved up ${post.metadata.rankChange} spots!`;
    } else {
      return `Dropped ${Math.abs(post.metadata.rankChange)} spots`;
    }
  };

  // Get rank change color class
  const getRankChangeColor = () => {
    return post.metadata.rankChange > 0 ? 'text-green-500' : 'text-red-500';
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
                <ChartBar size={16} className="text-green-500" />
                <span>Rank Update</span>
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

        {/* Rank Up Header */}
        <div className={`bg-gradient-to-r ${getRankColor()} rounded-lg p-4 mb-4 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">{getRankEmoji()}</div>
              <div>
                <div className="text-lg font-bold">
                  {post.metadata.rankChange > 0 ? 'RANK UP!' : 'RANK UPDATE'}
                </div>
                <div className="text-sm opacity-90">
                  {getRankChangeText()}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">
                #{post.metadata.newRank}
              </div>
              <div className="text-xs opacity-90">Current Rank</div>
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

          {/* Rank Details */}
          <div className="bg-gray-500/10 border border-gray-500/20 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <ChartBar size={16} weight="fill" className="text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Previous Rank</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    #{post.metadata.oldRank}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className={getRankChangeColor()}>
                  {getRankIcon()}
                </div>
                <div>
                  <div className="text-xs text-oneshot-text-muted">Rank Change</div>
                  <div className={`text-sm font-semibold ${getRankChangeColor()}`}>
                    {post.metadata.rankChange > 0 ? '+' : ''}{post.metadata.rankChange}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Trophy size={16} weight="fill" className="text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Current Rank</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    #{post.metadata.newRank}
                  </div>
                </div>
              </div>
              
              {post.metadata.xpGained && (
                <div className="flex items-center space-x-2">
                  <Star size={16} className="text-oneshot-text-muted" />
                  <div>
                    <div className="text-xs text-oneshot-text-muted">XP Gained</div>
                    <div className="text-sm font-semibold text-green-500">
                      +{post.metadata.xpGained}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Rank Tier Badge */}
          <div className="flex justify-center mb-4">
            {getRankTierBadge()}
          </div>

          {/* Achievements */}
          {post.metadata.achievements && post.metadata.achievements.length > 0 && (
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <Trophy size={16} className="text-yellow-500" />
                <span className="text-yellow-500 font-semibold">New Achievements!</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {post.metadata.achievements.map((achievement, index) => (
                  <PremiumBadge key={index} variant="achievement" size="sm">
                    {achievement}
                  </PremiumBadge>
                ))}
              </div>
            </div>
          )}

          {/* Rank Progress */}
          <div className="bg-oneshot-card rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-oneshot-text">Rank Progress</span>
              <span className="text-xs text-oneshot-text-muted">
                #{post.metadata.newRank} of 1000
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-oneshot-primary to-green-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${((1000 - post.metadata.newRank) / 1000) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-oneshot-text-muted mt-1">
              <span>Rookie</span>
              <span>Pro</span>
              <span>Elite</span>
              <span>King</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex space-x-2">
            <AnimatedButton
              variant="primary"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center space-x-2"
            >
              <ChartBar size={16} />
              <span>{showDetails ? 'Hide Details' : 'Show Details'}</span>
            </AnimatedButton>
            
            <AnimatedButton
              variant="outline"
              size="sm"
              onClick={onShareClick}
              className="flex items-center space-x-2"
            >
              <Share size={16} />
              <span>Share Achievement</span>
            </AnimatedButton>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
            <div className="flex items-center space-x-1">
              <Eye size={16} />
              <span>{post.stats.views.toLocaleString()}</span>
            </div>
            {post.metadata.newRank <= 10 && (
              <div className="flex items-center space-x-1 text-purple-500">
                <Crown size={16} weight="fill" />
                <span>Top 10</span>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Stats */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-oneshot-card rounded-lg p-4 mb-4"
            >
              <h4 className="font-semibold text-oneshot-text mb-3">Rank Statistics</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-oneshot-text-muted">Rank Change</div>
                  <div className={`font-semibold ${getRankChangeColor()}`}>
                    {post.metadata.rankChange > 0 ? '+' : ''}{post.metadata.rankChange} spots
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Previous Rank</div>
                  <div className="font-semibold text-oneshot-text">
                    #{post.metadata.oldRank}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Current Rank</div>
                  <div className="font-semibold text-oneshot-text">
                    #{post.metadata.newRank}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Rank Tier</div>
                  <div className="font-semibold text-oneshot-text">
                    {post.metadata.newRank <= 10 ? 'King' :
                     post.metadata.newRank <= 50 ? 'Elite' :
                     post.metadata.newRank <= 100 ? 'Pro' : 'Rookie'}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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

export default RankUpCard;
