import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  UserPlusIcon,
  ShareIcon,
  QrCodeIcon,
  LinkIcon,
  ClipboardDocumentIcon,
  GiftIcon,
  TrophyIcon,
  FireIcon,
  StarIcon,
  SparklesIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { 
  UserPlusIcon as UserPlusSolidIcon,
  ShareIcon as ShareSolidIcon,
  QrCodeIcon as QrCodeSolidIcon
} from '@heroicons/react/24/solid';

interface InviteFriend {
  id: string;
  nickname: string;
  email?: string;
  phone?: string;
  status: 'pending' | 'accepted' | 'registered';
  invited_at: string;
  registered_at?: string;
  reward_earned: boolean;
}

interface ReferralStats {
  total_invites: number;
  successful_invites: number;
  pending_invites: number;
  total_rewards_earned: number;
  referral_code: string;
  referral_link: string;
  qr_code_url: string;
}

interface InviteReward {
  id: string;
  type: 'friend_registered' | 'friend_first_win' | 'friend_subscription';
  amount: number;
  description: string;
  earned_at: string;
  status: 'pending' | 'claimed';
}

const InviteFriendsSystem: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteMethod, setInviteMethod] = useState<'email' | 'phone' | 'link' | 'qr'>('email');
  const [inviteData, setInviteData] = useState({
    emails: '',
    phones: '',
    message: 'Join me on OneShot - Nigeria\'s premier snooker gaming platform! 🎱🔥'
  });
  const [copiedLink, setCopiedLink] = useState(false);
  const [showRewards, setShowRewards] = useState(false);

  // Fetch referral stats
  const { data: referralStats, isLoading: statsLoading } = useQuery({
    queryKey: ['referral-stats'],
    queryFn: async () => {
      const response = await apiService.get('/referrals/stats');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch invited friends
  const { data: invitedFriends, isLoading: friendsLoading } = useQuery({
    queryKey: ['invited-friends'],
    queryFn: async () => {
      const response = await apiService.get('/referrals/friends');
      return response.data.friends;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch invite rewards
  const { data: inviteRewards, isLoading: rewardsLoading } = useQuery({
    queryKey: ['invite-rewards'],
    queryFn: async () => {
      const response = await apiService.get('/referrals/rewards');
      return response.data.rewards;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Send invites mutation
  const sendInvitesMutation = useMutation({
    mutationFn: async (data: { emails?: string[], phones?: string[], message: string }) => {
      const response = await apiService.post('/referrals/invite', data);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(`Invites sent successfully! ${data.sent_count} invitations delivered.`);
      setShowInviteModal(false);
      setInviteData({ emails: '', phones: '', message: inviteData.message });
      queryClient.invalidateQueries({ queryKey: ['invited-friends'] });
      queryClient.invalidateQueries({ queryKey: ['referral-stats'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to send invites');
    }
  });

  // Copy referral link
  const copyReferralLink = async () => {
    if (referralStats?.referral_link) {
      try {
        await navigator.clipboard.writeText(referralStats.referral_link);
        setCopiedLink(true);
        showSuccess('Referral link copied to clipboard!');
        setTimeout(() => setCopiedLink(false), 2000);
      } catch (err) {
        showError('Failed to copy link');
      }
    }
  };

  // Handle invite submission
  const handleSendInvites = () => {
    if (inviteMethod === 'email' && !inviteData.emails.trim()) {
      showError('Please enter at least one email address');
      return;
    }
    
    if (inviteMethod === 'phone' && !inviteData.phones.trim()) {
      showError('Please enter at least one phone number');
      return;
    }

    const emails = inviteMethod === 'email' 
      ? inviteData.emails.split(',').map(email => email.trim()).filter(Boolean)
      : undefined;
    
    const phones = inviteMethod === 'phone'
      ? inviteData.phones.split(',').map(phone => phone.trim()).filter(Boolean)
      : undefined;

    sendInvitesMutation.mutate({
      emails,
      phones,
      message: inviteData.message
    });
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'registered':
        return <PremiumBadge variant="success" size="sm">Registered</PremiumBadge>;
      case 'accepted':
        return <PremiumBadge variant="primary" size="sm">Accepted</PremiumBadge>;
      case 'pending':
        return <PremiumBadge variant="warning" size="sm">Pending</PremiumBadge>;
      default:
        return <PremiumBadge variant="secondary" size="sm">{status}</PremiumBadge>;
    }
  };

  // Get reward type icon
  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'friend_registered':
        return <UserPlusSolidIcon className="w-5 h-5 text-green-500" />;
      case 'friend_first_win':
        return <TrophyIcon className="w-5 h-5 text-yellow-500" />;
      case 'friend_subscription':
        return <StarIcon className="w-5 h-5 text-purple-500" />;
      default:
        return <GiftIcon className="w-5 h-5 text-blue-500" />;
    }
  };

  if (statsLoading || friendsLoading || rewardsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="relative">
            <UserPlusSolidIcon className="w-12 h-12 text-oneshot-primary" />
            <SparklesIcon className="w-6 h-6 text-yellow-500 absolute -top-1 -right-1" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-oneshot-text mb-2">
          Invite Friends & Earn Rewards
        </h2>
        <p className="text-oneshot-text-muted">
          Get ₦1,000 for each friend who joins and plays their first match! 🎱💰
        </p>
      </div>

      {/* Referral Stats */}
      <PremiumCard className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-oneshot-primary mb-1">
              {referralStats?.total_invites || 0}
            </div>
            <div className="text-sm text-oneshot-text-muted">Total Invites</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-500 mb-1">
              {referralStats?.successful_invites || 0}
            </div>
            <div className="text-sm text-oneshot-text-muted">Successful</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-500 mb-1">
              {referralStats?.pending_invites || 0}
            </div>
            <div className="text-sm text-oneshot-text-muted">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-500 mb-1">
              ₦{(referralStats?.total_rewards_earned || 0).toLocaleString()}
            </div>
            <div className="text-sm text-oneshot-text-muted">Earned</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3 justify-center">
          <AnimatedButton
            variant="primary"
            onClick={() => setShowInviteModal(true)}
            className="flex items-center space-x-2"
          >
            <UserPlusIcon className="w-5 h-5" />
            <span>Invite Friends</span>
          </AnimatedButton>
          
          <AnimatedButton
            variant="outline"
            onClick={copyReferralLink}
            className="flex items-center space-x-2"
          >
            {copiedLink ? (
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
            ) : (
              <ClipboardDocumentIcon className="w-5 h-5" />
            )}
            <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
          </AnimatedButton>

          <AnimatedButton
            variant="outline"
            onClick={() => setShowRewards(true)}
            className="flex items-center space-x-2"
          >
            <GiftIcon className="w-5 h-5" />
            <span>View Rewards</span>
          </AnimatedButton>
        </div>
      </PremiumCard>

      {/* Referral Code & QR */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-oneshot-text mb-4 flex items-center">
          <QrCodeIcon className="w-5 h-5 mr-2" />
          Your Referral Code
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          {/* Referral Code */}
          <div>
            <label className="block text-sm font-medium text-oneshot-text-muted mb-2">
              Referral Code
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={referralStats?.referral_code || ''}
                readOnly
                className="flex-1 bg-oneshot-card border border-oneshot-border rounded-lg px-3 py-2 text-oneshot-text font-mono"
              />
              <AnimatedButton
                variant="ghost"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(referralStats?.referral_code || '');
                  showSuccess('Code copied!');
                }}
              >
                <ClipboardDocumentIcon className="w-4 h-4" />
              </AnimatedButton>
            </div>
          </div>

          {/* QR Code */}
          <div className="text-center">
            <label className="block text-sm font-medium text-oneshot-text-muted mb-2">
              QR Code
            </label>
            {referralStats?.qr_code_url && (
              <div className="bg-white p-4 rounded-lg inline-block">
                <img 
                  src={referralStats.qr_code_url} 
                  alt="Referral QR Code"
                  className="w-24 h-24"
                />
              </div>
            )}
            <p className="text-xs text-oneshot-text-muted mt-2">
              Share this QR code with friends
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Invited Friends */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-oneshot-text mb-4 flex items-center">
          <UserPlusIcon className="w-5 h-5 mr-2" />
          Invited Friends ({invitedFriends?.length || 0})
        </h3>
        
        {invitedFriends?.length === 0 ? (
          <div className="text-center py-8">
            <UserPlusIcon className="w-12 h-12 text-oneshot-text-muted mx-auto mb-3" />
            <p className="text-oneshot-text-muted mb-2">No friends invited yet</p>
            <p className="text-oneshot-text-muted text-sm">
              Start inviting friends to earn rewards!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {invitedFriends?.map((friend: InviteFriend) => (
              <motion.div
                key={friend.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg border border-oneshot-border"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <UserPlusIcon className="w-5 h-5 text-oneshot-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-oneshot-text">
                      {friend.nickname}
                    </div>
                    <div className="text-sm text-oneshot-text-muted">
                      {friend.email || friend.phone}
                    </div>
                    <div className="text-xs text-oneshot-text-muted">
                      Invited {new Date(friend.invited_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {getStatusBadge(friend.status)}
                  {friend.reward_earned && (
                    <PremiumBadge variant="success" size="sm">
                      <CurrencyDollarIcon className="w-3 h-3 mr-1" />
                      ₦1,000
                    </PremiumBadge>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Invite Modal */}
      <PremiumModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title="Invite Friends"
        size="lg"
      >
        <div className="p-6 space-y-6">
          {/* Invite Method Tabs */}
          <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
            {[
              { id: 'email', label: 'Email', icon: <ShareIcon className="w-4 h-4" /> },
              { id: 'phone', label: 'Phone', icon: <ShareIcon className="w-4 h-4" /> },
              { id: 'link', label: 'Link', icon: <LinkIcon className="w-4 h-4" /> },
              { id: 'qr', label: 'QR Code', icon: <QrCodeIcon className="w-4 h-4" /> }
            ].map((method) => (
              <AnimatedButton
                key={method.id}
                variant={inviteMethod === method.id ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setInviteMethod(method.id as any)}
                className="flex items-center space-x-2 flex-1"
              >
                {method.icon}
                <span>{method.label}</span>
              </AnimatedButton>
            ))}
          </div>

          {/* Invite Content */}
          {inviteMethod === 'email' && (
            <div>
              <label className="block text-sm font-medium text-oneshot-text-muted mb-2">
                Email Addresses (comma-separated)
              </label>
              <textarea
                value={inviteData.emails}
                onChange={(e) => setInviteData(prev => ({ ...prev, emails: e.target.value }))}
                placeholder="friend1@example.com, friend2@example.com"
                className="w-full bg-oneshot-card border border-oneshot-border rounded-lg px-3 py-2 text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
                rows={3}
              />
            </div>
          )}

          {inviteMethod === 'phone' && (
            <div>
              <label className="block text-sm font-medium text-oneshot-text-muted mb-2">
                Phone Numbers (comma-separated)
              </label>
              <textarea
                value={inviteData.phones}
                onChange={(e) => setInviteData(prev => ({ ...prev, phones: e.target.value }))}
                placeholder="+2348012345678, +2348098765432"
                className="w-full bg-oneshot-card border border-oneshot-border rounded-lg px-3 py-2 text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
                rows={3}
              />
            </div>
          )}

          {inviteMethod === 'link' && (
            <div>
              <label className="block text-sm font-medium text-oneshot-text-muted mb-2">
                Referral Link
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={referralStats?.referral_link || ''}
                  readOnly
                  className="flex-1 bg-oneshot-card border border-oneshot-border rounded-lg px-3 py-2 text-oneshot-text"
                />
                <AnimatedButton
                  variant="outline"
                  size="sm"
                  onClick={copyReferralLink}
                >
                  <ClipboardDocumentIcon className="w-4 h-4" />
                </AnimatedButton>
              </div>
            </div>
          )}

          {inviteMethod === 'qr' && (
            <div className="text-center">
              <label className="block text-sm font-medium text-oneshot-text-muted mb-4">
                QR Code
              </label>
              {referralStats?.qr_code_url && (
                <div className="bg-white p-6 rounded-lg inline-block">
                  <img 
                    src={referralStats.qr_code_url} 
                    alt="Referral QR Code"
                    className="w-32 h-32"
                  />
                </div>
              )}
              <p className="text-sm text-oneshot-text-muted mt-3">
                Show this QR code to friends to scan and join
              </p>
            </div>
          )}

          {/* Custom Message */}
          {(inviteMethod === 'email' || inviteMethod === 'phone') && (
            <div>
              <label className="block text-sm font-medium text-oneshot-text-muted mb-2">
                Custom Message
              </label>
              <textarea
                value={inviteData.message}
                onChange={(e) => setInviteData(prev => ({ ...prev, message: e.target.value }))}
                className="w-full bg-oneshot-card border border-oneshot-border rounded-lg px-3 py-2 text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
                rows={3}
                maxLength={200}
              />
              <div className="text-xs text-oneshot-text-muted mt-1">
                {inviteData.message.length}/200 characters
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <AnimatedButton
              variant="outline"
              onClick={() => setShowInviteModal(false)}
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton
              variant="primary"
              onClick={handleSendInvites}
              disabled={sendInvitesMutation.isPending}
              className="flex-1"
            >
              {sendInvitesMutation.isPending ? (
                <>
                  <PremiumLoadingSpinner size="sm" />
                  <span className="ml-2">Sending...</span>
                </>
              ) : (
                <>
                  <ShareIcon className="w-4 h-4 mr-2" />
                  Send Invites
                </>
              )}
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Rewards Modal */}
      <PremiumModal
        isOpen={showRewards}
        onClose={() => setShowRewards(false)}
        title="Invite Rewards"
        size="lg"
      >
        <div className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <GiftIcon className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-oneshot-text mb-2">
              Your Reward History
            </h3>
            <p className="text-oneshot-text-muted">
              Track all rewards earned from inviting friends
            </p>
          </div>

          {inviteRewards?.length === 0 ? (
            <div className="text-center py-8">
              <GiftIcon className="w-12 h-12 text-oneshot-text-muted mx-auto mb-3" />
              <p className="text-oneshot-text-muted">No rewards earned yet</p>
              <p className="text-oneshot-text-muted text-sm">
                Start inviting friends to earn rewards!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {inviteRewards?.map((reward: InviteReward) => (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-4 bg-oneshot-card rounded-lg border border-oneshot-border"
                >
                  <div className="flex items-center space-x-3">
                    {getRewardIcon(reward.type)}
                    <div>
                      <div className="font-semibold text-oneshot-text">
                        {reward.description}
                      </div>
                      <div className="text-sm text-oneshot-text-muted">
                        {new Date(reward.earned_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <PremiumBadge 
                      variant={reward.status === 'claimed' ? 'success' : 'warning'} 
                      size="sm"
                    >
                      {reward.status === 'claimed' ? 'Claimed' : 'Pending'}
                    </PremiumBadge>
                    <div className="text-lg font-bold text-green-500">
                      ₦{reward.amount.toLocaleString()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </PremiumModal>
    </div>
  );
};

export default InviteFriendsSystem;
