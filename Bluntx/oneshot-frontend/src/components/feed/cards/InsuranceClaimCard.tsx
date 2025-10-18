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
  ShieldCheckIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentTextIcon,
  EyeIcon,
  ShareIcon,
  ArrowPathIcon,
  FireIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { 
  ShieldCheckIcon as ShieldCheckSolidIcon,
  ExclamationTriangleIcon as ExclamationTriangleSolidIcon,
  CheckCircleIcon as CheckCircleSolidIcon
} from '@heroicons/react/24/solid';
import SocialInteractions from '../../social/SocialInteractions';

interface InsuranceClaimCardProps {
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
      claimId: string;
      claimType: 'loss_protection' | 'technical_issue' | 'venue_problem' | 'opponent_no_show';
      originalStake: number;
      claimAmount: number;
      coveragePercentage: number;
      status: 'pending' | 'approved' | 'rejected' | 'processing';
      reason: string;
      evidence?: string[];
      processedAt?: string;
      approvedBy?: string;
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

const InsuranceClaimCard: React.FC<InsuranceClaimCardProps> = ({
  post,
  onCommentClick,
  onShareClick
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  const [showDetails, setShowDetails] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Get claim type emoji
  const getClaimEmoji = () => {
    switch (post.metadata.claimType) {
      case 'loss_protection':
        return '🛡️';
      case 'technical_issue':
        return '🔧';
      case 'venue_problem':
        return '🏢';
      case 'opponent_no_show':
        return '👤';
      default:
        return '📋';
    }
  };

  // Get claim type color
  const getClaimColor = () => {
    switch (post.metadata.claimType) {
      case 'loss_protection':
        return 'from-blue-500 to-cyan-500';
      case 'technical_issue':
        return 'from-orange-500 to-red-500';
      case 'venue_problem':
        return 'from-purple-500 to-pink-500';
      case 'opponent_no_show':
        return 'from-gray-500 to-gray-600';
      default:
        return 'from-green-500 to-blue-500';
    }
  };

  // Get claim type icon
  const getClaimIcon = () => {
    switch (post.metadata.claimType) {
      case 'loss_protection':
        return <ShieldCheckIcon className="w-6 h-6" />;
      case 'technical_issue':
        return <ExclamationTriangleIcon className="w-6 h-6" />;
      case 'venue_problem':
        return <DocumentTextIcon className="w-6 h-6" />;
      case 'opponent_no_show':
        return <ClockIcon className="w-6 h-6" />;
      default:
        return <ShieldCheckIcon className="w-6 h-6" />;
    }
  };

  // Get status color
  const getStatusColor = () => {
    switch (post.metadata.status) {
      case 'pending':
        return 'text-yellow-500';
      case 'approved':
        return 'text-green-500';
      case 'rejected':
        return 'text-red-500';
      case 'processing':
        return 'text-blue-500';
      default:
        return 'text-gray-500';
    }
  };

  // Get status icon
  const getStatusIcon = () => {
    switch (post.metadata.status) {
      case 'pending':
        return <ClockIcon className="w-5 h-5" />;
      case 'approved':
        return <CheckCircleSolidIcon className="w-5 h-5" />;
      case 'rejected':
        return <ExclamationTriangleSolidIcon className="w-5 h-5" />;
      case 'processing':
        return <ArrowPathIcon className="w-5 h-5" />;
      default:
        return <ShieldCheckIcon className="w-5 h-5" />;
    }
  };

  // Get claim type display name
  const getClaimTypeName = () => {
    switch (post.metadata.claimType) {
      case 'loss_protection':
        return 'Loss Protection';
      case 'technical_issue':
        return 'Technical Issue';
      case 'venue_problem':
        return 'Venue Problem';
      case 'opponent_no_show':
        return 'Opponent No-Show';
      default:
        return 'Insurance Claim';
    }
  };

  // Get status badge
  const getStatusBadge = () => {
    switch (post.metadata.status) {
      case 'pending':
        return <PremiumBadge variant="warning" size="sm">PENDING</PremiumBadge>;
      case 'approved':
        return <PremiumBadge variant="success" size="sm">APPROVED</PremiumBadge>;
      case 'rejected':
        return <PremiumBadge variant="danger" size="sm">REJECTED</PremiumBadge>;
      case 'processing':
        return <PremiumBadge variant="info" size="sm">PROCESSING</PremiumBadge>;
      default:
        return <PremiumBadge variant="secondary" size="sm">UNKNOWN</PremiumBadge>;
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
                <ShieldCheckIcon className="w-4 h-4 text-blue-500" />
                <span>Insurance Claim</span>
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

        {/* Claim Header */}
        <div className={`bg-gradient-to-r ${getClaimColor()} rounded-lg p-4 mb-4 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">{getClaimEmoji()}</div>
              <div>
                <div className="text-lg font-bold">INSURANCE CLAIM</div>
                <div className="text-sm opacity-90">
                  {getClaimTypeName()}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">
                ₦{post.metadata.claimAmount.toLocaleString()}
              </div>
              <div className="text-xs opacity-90">Claim Amount</div>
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

          {/* Claim Details */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <ShieldCheckSolidIcon className="w-4 h-4 text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Claim Type</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    {getClaimTypeName()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <CurrencyDollarIcon className="w-4 h-4 text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Original Stake</div>
                  <div className="text-sm font-semibold text-oneshot-text">
                    ₦{post.metadata.originalStake.toLocaleString()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className={getStatusColor()}>
                  {getStatusIcon()}
                </div>
                <div>
                  <div className="text-xs text-oneshot-text-muted">Status</div>
                  <div className={`text-sm font-semibold ${getStatusColor()}`}>
                    {post.metadata.status.toUpperCase()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <DocumentTextIcon className="w-4 h-4 text-oneshot-text-muted" />
                <div>
                  <div className="text-xs text-oneshot-text-muted">Coverage</div>
                  <div className="text-sm font-semibold text-blue-500">
                    {post.metadata.coveragePercentage}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Claim Reason */}
          <div className="bg-gray-500/10 border border-gray-500/20 rounded-lg p-3 mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <DocumentTextIcon className="w-4 h-4 text-oneshot-text-muted" />
              <span className="font-semibold text-oneshot-text">Claim Reason</span>
            </div>
            <p className="text-oneshot-text-muted text-sm">
              {post.metadata.reason}
            </p>
          </div>

          {/* Status Badge */}
          <div className="flex justify-center mb-4">
            {getStatusBadge()}
          </div>

          {/* Evidence */}
          {post.metadata.evidence && post.metadata.evidence.length > 0 && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <DocumentTextIcon className="w-4 h-4 text-green-500" />
                <span className="text-green-500 font-semibold">Evidence Submitted</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {post.metadata.evidence.map((evidence, index) => (
                  <PremiumBadge key={index} variant="evidence" size="sm">
                    📎 {evidence}
                  </PremiumBadge>
                ))}
              </div>
            </div>
          )}

          {/* Processing Info */}
          {post.metadata.status === 'processing' && (
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 mb-4">
              <div className="flex items-center space-x-2">
                <ArrowPathIcon className="w-4 h-4 text-blue-500 animate-spin" />
                <span className="text-blue-500 font-semibold">
                  Your claim is being processed...
                </span>
              </div>
            </div>
          )}

          {/* Approval Info */}
          {post.metadata.status === 'approved' && post.metadata.processedAt && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <CheckCircleSolidIcon className="w-4 h-4 text-green-500" />
                <span className="text-green-500 font-semibold">Claim Approved!</span>
              </div>
              <div className="text-sm text-oneshot-text-muted">
                Processed on {new Date(post.metadata.processedAt).toLocaleDateString()}
                {post.metadata.approvedBy && ` by ${post.metadata.approvedBy}`}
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
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center space-x-2"
            >
              <DocumentTextIcon className="w-4 h-4" />
              <span>{showDetails ? 'Hide Details' : 'Show Details'}</span>
            </AnimatedButton>
            
            <AnimatedButton
              variant="outline"
              size="sm"
              onClick={onShareClick}
              className="flex items-center space-x-2"
            >
              <ShareIcon className="w-4 h-4" />
              <span>Share Claim</span>
            </AnimatedButton>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
            <div className="flex items-center space-x-1">
              <EyeIcon className="w-4 h-4" />
              <span>{post.stats.views.toLocaleString()}</span>
            </div>
            {post.metadata.status === 'approved' && (
              <div className="flex items-center space-x-1 text-green-500">
                <CheckCircleSolidIcon className="w-4 h-4" />
                <span>Approved</span>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Claim Info */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-oneshot-card rounded-lg p-4 mb-4"
            >
              <h4 className="font-semibold text-oneshot-text mb-3">Claim Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-oneshot-text-muted">Claim ID</div>
                  <div className="font-semibold text-oneshot-text">
                    {post.metadata.claimId}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Claim Type</div>
                  <div className="font-semibold text-oneshot-text">
                    {getClaimTypeName()}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Original Stake</div>
                  <div className="font-semibold text-oneshot-text">
                    ₦{post.metadata.originalStake.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Claim Amount</div>
                  <div className="font-semibold text-green-500">
                    ₦{post.metadata.claimAmount.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Coverage</div>
                  <div className="font-semibold text-blue-500">
                    {post.metadata.coveragePercentage}%
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Status</div>
                  <div className={`font-semibold ${getStatusColor()}`}>
                    {post.metadata.status.toUpperCase()}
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

export default InsuranceClaimCard;
