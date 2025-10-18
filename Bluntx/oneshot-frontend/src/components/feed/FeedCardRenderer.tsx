import React from 'react';
import { motion } from 'framer-motion';
import WinPostCard from './cards/WinPostCard';
import ChallengeAcceptedCard from './cards/ChallengeAcceptedCard';
import RankUpCard from './cards/RankUpCard';
import RewardChestCard from './cards/RewardChestCard';
import InsuranceClaimCard from './cards/InsuranceClaimCard';
import { PoolIcons } from '../icons/PoolIcons';

interface FeedPost {
  id: string;
  type: 'win' | 'challenge_accepted' | 'rank_up' | 'reward_chest' | 'insurance_claim' | 'crew_win' | 'shoutout' | 'achievement';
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
  metadata: any;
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

interface FeedCardRendererProps {
  post: FeedPost;
  onCommentClick?: () => void;
  onShareClick?: () => void;
  onLikeClick?: () => void;
  onFollowClick?: () => void;
}

const FeedCardRenderer: React.FC<FeedCardRendererProps> = ({
  post,
  onCommentClick,
  onShareClick,
  onLikeClick,
  onFollowClick
}) => {
  // Render different card types based on post type
  const renderCard = () => {
    switch (post.type) {
      case 'win':
        return (
          <WinPostCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
      
      case 'challenge_accepted':
        return (
          <ChallengeAcceptedCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
      
      case 'rank_up':
        return (
          <RankUpCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
      
      case 'reward_chest':
        return (
          <RewardChestCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
      
      case 'insurance_claim':
        return (
          <InsuranceClaimCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
      
      case 'crew_win':
        return (
          <CrewWinCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
      
      case 'shoutout':
        return (
          <ShoutoutCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
      
      case 'achievement':
        return (
          <AchievementCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
      
      default:
        return (
          <DefaultCard
            post={post}
            onCommentClick={onCommentClick}
            onShareClick={onShareClick}
          />
        );
    }
  };

  return (
    <div className="w-full">
      {renderCard()}
    </div>
  );
};

// Default card for unknown post types
const DefaultCard: React.FC<{ post: FeedPost; onCommentClick?: () => void; onShareClick?: () => void }> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-oneshot-card border border-gray-700 rounded-lg p-6"
    >
      <div className="flex items-center space-x-3 mb-4">
        <img 
          src={post.user.avatar} 
          alt={post.user.nickname}
          className="w-12 h-12 rounded-full border-2 border-oneshot-primary"
        />
        <div>
          <h3 className="font-semibold text-oneshot-text">{post.user.nickname}</h3>
          <p className="text-xs text-oneshot-text-muted">{post.timestamp}</p>
        </div>
      </div>
      
      <p className="text-oneshot-text mb-4">{post.content.text}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
          <span>{post.stats.likes} likes</span>
          <span>{post.stats.comments} comments</span>
          <span>{post.stats.shares} shares</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={onCommentClick}
            className="text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
          >
            <PoolIcons.Comment className="w-5 h-5" />
          </button>
          <button
            onClick={onShareClick}
            className="text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
          >
            <PoolIcons.Share className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Crew Win Card (placeholder - would be implemented similarly to other cards)
const CrewWinCard: React.FC<{ post: FeedPost; onCommentClick?: () => void; onShareClick?: () => void }> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-oneshot-card border border-gray-700 rounded-lg p-6"
    >
      <div className="flex items-center space-x-3 mb-4">
        <img 
          src={post.user.avatar} 
          alt={post.user.nickname}
          className="w-12 h-12 rounded-full border-2 border-oneshot-primary"
        />
        <div>
          <h3 className="font-semibold text-oneshot-text">{post.user.nickname}</h3>
          <p className="text-xs text-oneshot-text-muted">Crew Victory • {post.timestamp}</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-4 mb-4 text-white">
        <div className="flex items-center space-x-3">
          <div className="text-3xl">🏆</div>
          <div>
            <div className="text-lg font-bold">CREW VICTORY!</div>
            <div className="text-sm opacity-90">Team {post.user.nickname} won!</div>
          </div>
        </div>
      </div>
      
      <p className="text-oneshot-text mb-4">{post.content.text}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
          <span>{post.stats.likes} likes</span>
          <span>{post.stats.comments} comments</span>
          <span>{post.stats.shares} shares</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={onCommentClick}
            className="text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
          >
            <PoolIcons.Comment className="w-5 h-5" />
          </button>
          <button
            onClick={onShareClick}
            className="text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
          >
            <PoolIcons.Share className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Shoutout Card (placeholder - would be implemented similarly to other cards)
const ShoutoutCard: React.FC<{ post: FeedPost; onCommentClick?: () => void; onShareClick?: () => void }> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-oneshot-card border border-yellow-400 rounded-lg p-6"
    >
      <div className="flex items-center space-x-3 mb-4">
        <img 
          src={post.user.avatar} 
          alt={post.user.nickname}
          className="w-12 h-12 rounded-full border-2 border-yellow-400"
        />
        <div>
          <h3 className="font-semibold text-oneshot-text">{post.user.nickname}</h3>
          <p className="text-xs text-oneshot-text-muted">Shoutout • {post.timestamp}</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg p-4 mb-4 text-white">
        <div className="flex items-center space-x-3">
          <div className="text-3xl">📢</div>
          <div>
            <div className="text-lg font-bold">SHOUTOUT!</div>
            <div className="text-sm opacity-90">Audio message</div>
          </div>
        </div>
      </div>
      
      <p className="text-oneshot-text mb-4">{post.content.text}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
          <span>{post.stats.likes} likes</span>
          <span>{post.stats.comments} comments</span>
          <span>{post.stats.shares} shares</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={onCommentClick}
            className="text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
          >
            <PoolIcons.Comment className="w-5 h-5" />
          </button>
          <button
            onClick={onShareClick}
            className="text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
          >
            <PoolIcons.Share className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Achievement Card (placeholder - would be implemented similarly to other cards)
const AchievementCard: React.FC<{ post: FeedPost; onCommentClick?: () => void; onShareClick?: () => void }> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-oneshot-card border border-gray-700 rounded-lg p-6"
    >
      <div className="flex items-center space-x-3 mb-4">
        <img 
          src={post.user.avatar} 
          alt={post.user.nickname}
          className="w-12 h-12 rounded-full border-2 border-oneshot-primary"
        />
        <div>
          <h3 className="font-semibold text-oneshot-text">{post.user.nickname}</h3>
          <p className="text-xs text-oneshot-text-muted">Achievement • {post.timestamp}</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-lg p-4 mb-4 text-white">
        <div className="flex items-center space-x-3">
          <div className="text-3xl">🏅</div>
          <div>
            <div className="text-lg font-bold">ACHIEVEMENT UNLOCKED!</div>
            <div className="text-sm opacity-90">New milestone reached</div>
          </div>
        </div>
      </div>
      
      <p className="text-oneshot-text mb-4">{post.content.text}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
          <span>{post.stats.likes} likes</span>
          <span>{post.stats.comments} comments</span>
          <span>{post.stats.shares} shares</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={onCommentClick}
            className="text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
          >
            <PoolIcons.Comment className="w-5 h-5" />
          </button>
          <button
            onClick={onShareClick}
            className="text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
          >
            <PoolIcons.Share className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default FeedCardRenderer;
