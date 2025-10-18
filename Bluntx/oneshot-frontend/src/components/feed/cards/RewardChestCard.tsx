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
  GiftIcon,
  CurrencyDollarIcon,
  StarIcon,
  SparklesIcon,
  FireIcon,
  TrophyIcon,
  EyeIcon,
  ShareIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { 
  GiftIcon as GiftSolidIcon,
  StarIcon as StarSolidIcon,
  FireIcon as FireSolidIcon,
  TrophyIcon as TrophySolidIcon
} from '@heroicons/react/24/solid';
import SocialInteractions from '../../social/SocialInteractions';

interface RewardChestCardProps {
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
      chestType: 'bronze' | 'silver' | 'gold' | 'epic';
      rewardAmount: number;
      rewardType: 'coins' | 'items' | 'badges' | 'xp';
      items?: Array<{
        name: string;
        type: string;
        rarity: string;
        value: number;
      }>;
      streakBonus?: boolean;
      dailySpin?: boolean;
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

const RewardChestCard: React.FC<RewardChestCardProps> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  const [showRewards, setShowRewards] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  // Get chest type emoji
  const getChestEmoji = () => {
    switch (post.metadata.chestType) {
      case 'bronze':
        return '🥉';
      case 'silver':
        return '🥈';
      case 'gold':
        return '🥇';
      case 'epic':
        return '💎';
      default:
        return '🎁';
    }
  };

  // Get chest type color
  const getChestColor = () => {
    switch (post.metadata.chestType) {
      case 'bronze':
        return 'from-orange-500 to-yellow-500';
      case 'silver':
        return 'from-gray-400 to-gray-600';
      case 'gold':
        return 'from-yellow-400 to-yellow-600';
      case 'epic':
        return 'from-purple-500 to-pink-500';
      default:
        return 'from-blue-500 to-cyan-500';
    }
  };

  // Get chest type icon
  const getChestIcon = () => {
    switch (post.metadata.chestType) {
      case 'bronze':
        return <GiftIcon className="w-6 h-6" />;
      case 'silver':
        return <StarIcon className="w-6 h-6" />;
      case 'gold':
        return <TrophyIcon className="w-6 h-6" />;
      case 'epic':
        return <FireIcon className="w-6 h-6" />;
      default:
        return <GiftIcon className="w-6 h-6" />;
    }
  };

  // Get reward type emoji
  const getRewardEmoji = () => {
    switch (post.metadata.rewardType) {
      case 'coins':
        return '💰';
      case 'items':
        return '🎁';
      case 'badges':
        return '🏆';
      case 'xp':
        return '⭐';
      default:
        return '🎁';
    }
  };

  // Get reward type color
  const getRewardColor = () => {
    switch (post.metadata.rewardType) {
      case 'coins':
        return 'text-green-500';
      case 'items':
        return 'text-blue-500';
      case 'badges':
        return 'text-purple-500';
      case 'xp':
        return 'text-yellow-500';
      default:
        return 'text-gray-500';
    }
  };

  // Get chest rarity badge
  const getChestRarityBadge = () => {
    switch (post.metadata.chestType) {
      case 'bronze':
        return <PremiumBadge variant="bronze" size="lg">🥉 BRONZE</PremiumBadge>;
      case 'silver':
        return <PremiumBadge variant="silver" size="lg">🥈 SILVER</PremiumBadge>;
      case 'gold':
        return <PremiumBadge variant="gold" size="lg">🥇 GOLD</PremiumBadge>;
      case 'epic':
        return <PremiumBadge variant="epic" size="lg">💎 EPIC</PremiumBadge>;
      default:
        return <PremiumBadge variant="secondary" size="lg">🎁 CHEST</PremiumBadge>;
    }
  };

  // Get item rarity color
  const getItemRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return 'text-gray-500';
      case 'rare':
        return 'text-blue-500';
      case 'epic':
        return 'text-purple-500';
      case 'legendary':
        return 'text-orange-500';
      default:
        return 'text-gray-500';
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
                <GiftIcon className="w-4 h-4 text-orange-500" />
                <span>Chest Opened</span>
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
                <FireIcon className="w-3 h-3 mr-1" />
                TRENDING
              </PremiumBadge>
            )}
            {post.isFeatured && (
              <PremiumBadge variant="featured" size="sm">
                <SparklesIcon className="w-3 h-3 mr-1" />
                FEATURED
              </PremiumBadge>
            )}
          </div>
        </div>

        {/* Chest Header */}
        <div className={`bg-gradient-to-r ${getChestColor()} rounded-lg p-4 mb-4 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">{getChestEmoji()}</div>
              <div>
                <div className="text-lg font-bold">CHEST OPENED!</div>
                <div className="text-sm opacity-90">
                  {post.metadata.chestType.toUpperCase()} Chest
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">
                {getRewardEmoji()}
              </div>
              <div className="text-xs opacity-90">Reward</div>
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

          {/* Chest Details */}
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <GiftSolidIcon className="w-4 h-4 text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Chest Type</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    {post.metadata.chestType.toUpperCase()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className={getRewardColor()}>
                  {getChestIcon()}
                </div>
                <div>
                  <div className="text-xs text-oneshot-text-muted">Reward Type</div>
                  <div className={`text-sm font-semibold ${getRewardColor()}`}>
                    {post.metadata.rewardType.toUpperCase()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <CurrencyDollarIcon className="w-4 h-4 text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Reward Amount</div>
                  <div className="text-sm font-semibold text-green-500">
                    {post.metadata.rewardAmount.toLocaleString()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <StarIcon className="w-4 h-4 text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Rarity</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    {post.metadata.chestType.toUpperCase()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chest Rarity Badge */}
          <div className="flex justify-center mb-4">
            {getChestRarityBadge()}
          </div>

          {/* Special Bonuses */}
          {(post.metadata.streakBonus || post.metadata.dailySpin) && (
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <SparklesIcon className="w-4 h-4 text-yellow-500" />
                <span className="text-yellow-500 font-semibold">Special Bonuses!</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {post.metadata.streakBonus && (
                  <PremiumBadge variant="streak" size="sm">
                    🔥 Streak Bonus
                  </PremiumBadge>
                )}
                {post.metadata.dailySpin && (
                  <PremiumBadge variant="daily" size="sm">
                    🎯 Daily Spin
                  </PremiumBadge>
                )}
              </div>
            </div>
          )}

          {/* Items List */}
          {post.metadata.items && post.metadata.items.length > 0 && (
            <div className="bg-oneshot-card rounded-lg p-3 mb-4">
              <div className="flex items-center space-x-2 mb-3">
                <GiftIcon className="w-4 h-4 text-oneshot-text-muted" />
                <span className="font-semibold text-oneshot-text">Items Found</span>
              </div>
              <div className="space-y-2">
                {post.metadata.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-oneshot-bg rounded">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-oneshot-primary/20 rounded flex items-center justify-center">
                        <GiftIcon className="w-4 h-4 text-oneshot-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-oneshot-text">
                          {item.name}
                        </div>
                        <div className={`text-xs ${getItemRarityColor(item.rarity)}`}>
                          {item.rarity.toUpperCase()}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-green-500">
                        ₦{item.value.toLocaleString()}
                      </div>
                      <div className="text-xs text-oneshot-text-muted">
                        {item.type}
                      </div>
                    </div>
                  </div>
                ))}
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
              onClick={() => setShowRewards(!showRewards)}
              className="flex items-center space-x-2"
            >
              <GiftIcon className="w-4 h-4" />
              <span>{showRewards ? 'Hide Rewards' : 'Show Rewards'}</span>
            </AnimatedButton>
            
            <AnimatedButton
              variant="outline"
              size="sm"
              onClick={onShareClick}
              className="flex items-center space-x-2"
            >
              <ShareIcon className="w-4 h-4" />
              <span>Share Loot</span>
            </AnimatedButton>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
            <div className="flex items-center space-x-1">
              <EyeIcon className="w-4 h-4" />
              <span>{post.stats.views.toLocaleString()}</span>
            </div>
            {post.metadata.chestType === 'epic' && (
              <div className="flex items-center space-x-1 text-purple-500">
                <FireSolidIcon className="w-4 h-4" />
                <span>Epic</span>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Rewards */}
        <AnimatePresence>
          {showRewards && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-oneshot-card rounded-lg p-4 mb-4"
            >
              <h4 className="font-semibold text-oneshot-text mb-3">Reward Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-oneshot-text-muted">Chest Type</div>
                  <div className="font-semibold text-oneshot-text">
                    {post.metadata.chestType.toUpperCase()}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Reward Type</div>
                  <div className={`font-semibold ${getRewardColor()}`}>
                    {post.metadata.rewardType.toUpperCase()}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Amount</div>
                  <div className="font-semibold text-green-500">
                    {post.metadata.rewardAmount.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Items Found</div>
                  <div className="font-semibold text-oneshot-text">
                    {post.metadata.items?.length || 0}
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

export default RewardChestCard;
