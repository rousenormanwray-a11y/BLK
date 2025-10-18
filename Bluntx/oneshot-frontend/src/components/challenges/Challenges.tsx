import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { 
  AnimatedButton, 
  GlassCard, 
  PageTransition,
  PremiumTrophyIcon,
  PremiumPoolBallIcon,
  PremiumCueStickIcon,
  useConfetti,
  useAnalytics,
  useTheme,
  PremiumProgressBar,
  PremiumBadge
} from '../ui';
import { NigerianChallengeSkeleton } from '../ui/PremiumLoadingStates';
import { NigerianEmptyCard } from '../ui/PremiumEmptyStates';
import { NigerianErrorCard } from '../ui/PremiumErrorStates';
import PremiumChallengeCard from './PremiumChallengeCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Fire, Lightning, Medal, Trophy, Star, Target, Flag } from 'phosphor-react';

// Create Challenge Modal Component
interface CreateChallengeModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CreateChallengeModal: React.FC<CreateChallengeModalProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    opponent_phone: '',
    venue_id: '',
    table_id: '',
    challenge_date: '',
    start_time: '',
    stake_amount: '',
    description: '',
    insurance_enabled: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-oneshot-card rounded-xl p-4 sm:p-6 w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">Create Challenge</h3>
          <button 
            onClick={onClose}
            className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Opponent Phone</label>
            <input
              type="tel"
              value={formData.opponent_phone}
              onChange={(e) => setFormData({...formData, opponent_phone: e.target.value})}
              className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              placeholder="Enter opponent's phone number"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Stake Amount (₦)</label>
            <input
              type="number"
              value={formData.stake_amount}
              onChange={(e) => setFormData({...formData, stake_amount: e.target.value})}
              className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              placeholder="Enter stake amount"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              placeholder="Challenge description (optional)"
              rows={3}
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="insurance"
              checked={formData.insurance_enabled}
              onChange={(e) => setFormData({...formData, insurance_enabled: e.target.checked})}
              className="rounded"
            />
            <label htmlFor="insurance" className="text-sm">Enable insurance</label>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg font-bold hover:bg-oneshot-card transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold hover:opacity-80 transition-opacity"
            >
              Create Challenge
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Counter Offer Modal Component
interface CounterOfferData {
  counter_stake_amount: number;
  counter_message: string;
}

interface CounterOfferModalProps {
  challenge: Challenge;
  onClose: () => void;
  onSubmit: (data: CounterOfferData) => void;
  isLoading: boolean;
}

const CounterOfferModal: React.FC<CounterOfferModalProps> = ({ challenge, onClose, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    counter_stake_amount: challenge.stake_amount.toString(),
    counter_message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      counter_stake_amount: parseFloat(formData.counter_stake_amount),
      counter_message: formData.counter_message
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-oneshot-card rounded-xl p-4 sm:p-6 w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">Counter Offer</h3>
          <button 
            onClick={onClose}
            className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">New Stake Amount (₦)</label>
            <input
              type="number"
              value={formData.counter_stake_amount}
              onChange={(e) => setFormData({...formData, counter_stake_amount: e.target.value})}
              className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              placeholder="Enter new stake amount"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Message</label>
            <textarea
              value={formData.counter_message}
              onChange={(e) => setFormData({...formData, counter_message: e.target.value})}
              className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              placeholder="Optional message for your counter offer"
              rows={3}
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg font-bold hover:bg-oneshot-card transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold hover:opacity-80 transition-opacity disabled:opacity-50"
            >
              {isLoading ? 'Submitting...' : 'Submit Counter Offer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Dispute Modal Component
interface DisputeData {
  dispute_reason: string;
}

interface DisputeModalProps {
  challenge: Challenge;
  onClose: () => void;
  onSubmit: (data: DisputeData) => void;
  isLoading: boolean;
}

const DisputeModal: React.FC<DisputeModalProps> = ({ challenge, onClose, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    dispute_reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-oneshot-card rounded-xl p-4 sm:p-6 w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">File Dispute</h3>
          <button 
            onClick={onClose}
            className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Dispute Reason</label>
            <textarea
              value={formData.dispute_reason}
              onChange={(e) => setFormData({...formData, dispute_reason: e.target.value})}
              className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              placeholder="Please describe the reason for filing this dispute"
              rows={4}
              required
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg font-bold hover:bg-oneshot-card transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-bold hover:opacity-80 transition-opacity disabled:opacity-50"
            >
              {isLoading ? 'Filing...' : 'File Dispute'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface Challenge {
  id: string;
  challenger_id: string;
  opponent_id: string;
  venue_id: string;
  table_id: string;
  challenge_date: string;
  start_time: string;
  stake_amount: number;
  challenge_fee: number;
  insurance_fee: number;
  insurance_enabled: boolean;
  status: 'pending' | 'accepted' | 'declined' | 'countered' | 'expired' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
  description: string;
  reference: string;
  winner_id?: string;
  challenger_score?: number;
  opponent_score?: number;
  notes?: string;
  expires_at?: string;
  accepted_at?: string;
  started_at?: string;
  completed_at?: string;
  venue_name: string;
  venue_address: string;
  table_number: string;
  challenger_nickname: string;
  challenger_avatar: string;
  opponent_nickname: string;
  opponent_avatar: string;
  winner_nickname?: string;
  created_at: string;
  updated_at: string;
  counter_offers?: CounterOffer[];
  disputes?: Dispute[];
}

interface CounterOffer {
  id: string;
  challenge_id: string;
  countered_by_id: string;
  counter_stake_amount: number;
  counter_message: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  updated_at: string;
}

interface Dispute {
  id: string;
  challenge_id: string;
  disputed_by_id: string;
  dispute_reason: string;
  status: 'pending' | 'resolved' | 'rejected';
  created_at: string;
  updated_at: string;
}

const Challenges: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'completed' | 'countered' | 'disputed'>('pending');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCounterOfferModal, setShowCounterOfferModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState<'win' | 'achievement' | 'levelup' | 'tournament'>('win');
  const [challengeStats, setChallengeStats] = useState({
    totalChallenges: 0,
    wins: 0,
    losses: 0,
    winRate: 0,
    totalEarnings: 0
  });

  const queryClient = useQueryClient();
  
  // Premium UI hooks
  const { triggerCelebration, triggerNigerianCelebration } = useConfetti();
  const { trackEvent } = useAnalytics();
  const { currentTheme } = useTheme();
  
  // Fetch challenges from API
  const { data: challengesData, isLoading, error } = useQuery({
    queryKey: ['challenges'],
    queryFn: () => apiService.getChallenges(),
    retry: 2,
  });

  const challenges = challengesData?.data || [];

  // Calculate challenge statistics
  useEffect(() => {
    if (challenges.length > 0) {
      const completedChallenges = challenges.filter((c: Challenge) => c.status === 'completed');
      const wins = completedChallenges.filter((c: Challenge) => c.winner_id === 'current_user_id').length; // Replace with actual user ID
      const losses = completedChallenges.length - wins;
      const totalEarnings = completedChallenges
        .filter((c: Challenge) => c.winner_id === 'current_user_id')
        .reduce((sum: number, c: Challenge) => sum + c.stake_amount, 0);
      
      setChallengeStats({
        totalChallenges: challenges.length,
        wins,
        losses,
        winRate: completedChallenges.length > 0 ? (wins / completedChallenges.length) * 100 : 0,
        totalEarnings
      });
    }
  }, [challenges]);

  // Track page view
  useEffect(() => {
    // trackEvent({
    //   action: 'page_view',
    //   label: 'challenges_page'
    // });
  }, [activeTab, currentTheme, challenges.length, trackEvent]);

  // Filter challenges based on active tab
  const filteredChallenges = challenges.filter((challenge: Challenge) => {
    switch (activeTab) {
      case 'pending':
        return challenge.status === 'pending';
      case 'accepted':
        return challenge.status === 'accepted';
      case 'completed':
        return challenge.status === 'completed';
      case 'countered':
        return challenge.status === 'countered';
      case 'disputed':
        return challenge.status === 'disputed';
      default:
        return true;
    }
  });

  // Mutations with enhanced feedback
  const acceptChallengeMutation = useMutation({
    mutationFn: (challengeId: string) => apiService.acceptChallenge(challengeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      // trackEvent({
      //   action: 'accept',
      //   label: 'challenge_accept'
      // });
      triggerCelebration('achievement');
    },
    onError: (error) => {
      // trackEvent({
      //   action: 'accept_failed',
      //   label: 'challenge_accept_error'
      // });
      console.error('Challenge accept failed:', error);
    },
  });

  const declineChallengeMutation = useMutation({
    mutationFn: (challengeId: string) => apiService.declineChallenge(challengeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      // trackEvent({
      //   action: 'decline',
      //   label: 'challenge_decline'
      // });
    },
  });

  const createCounterOfferMutation = useMutation({
    mutationFn: ({ challengeId, counterData }: { challengeId: string; counterData: CounterOfferData }) => 
      apiService.createCounterOffer(challengeId, counterData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      // trackEvent({
      //   action: 'counter_offer',
      //   label: 'counter_offer_create'
      // });
      triggerCelebration('achievement');
    },
  });

  const createDisputeMutation = useMutation({
    mutationFn: ({ challengeId, disputeData }: { challengeId: string; disputeData: DisputeData }) => 
      apiService.createDispute(challengeId, disputeData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      // trackEvent({
      //   action: 'dispute',
      //   label: 'dispute_create'
      // });
    },
  });

  const handleAcceptChallenge = (challengeId: string) => {
    acceptChallengeMutation.mutate(challengeId);
  };

  const handleDeclineChallenge = (challengeId: string) => {
    declineChallengeMutation.mutate(challengeId);
  };

  const handleViewChallenge = (challengeId: string) => {
    const challenge = challenges.find((c: Challenge) => c.id === challengeId);
    if (challenge) {
      setSelectedChallenge(challenge);
      // Handle view logic
    }
  };

  if (isLoading) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <NigerianChallengeSkeleton count={5} />
          </div>
        </div>
      </PageTransition>
    );
  }

  if (error) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-center py-12">
              <NigerianErrorCard 
                type="server" 
                onRetry={() => window.location.reload()} 
              />
            </div>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Enhanced Header with Statistics */}
          <motion.div 
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
                <PremiumTrophyIcon size={24} variant="nigerian" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-headline text-gradient">
                  Challenges
                </h1>
                <p className="text-oneshot-text-muted text-sm sm:text-base lg:text-lg font-body">Accept or create challenges to compete</p>
              </div>
            </div>

            {/* Premium Statistics Dashboard */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <GlassCard className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Target size={24} className="text-oneshot-primary" />
                </div>
                <div className="text-2xl font-bold text-oneshot-text">{challengeStats.totalChallenges}</div>
                <div className="text-sm text-oneshot-text-muted">Total Challenges</div>
              </GlassCard>

              <GlassCard className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Trophy size={24} className="text-oneshot-gold" />
                </div>
                <div className="text-2xl font-bold text-oneshot-text">{challengeStats.wins}</div>
                <div className="text-sm text-oneshot-text-muted">Wins</div>
              </GlassCard>

              <GlassCard className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <PremiumProgressBar 
                    progress={challengeStats.winRate} 
                    size="sm" 
                    className="w-12 h-12"
                    showPercentage={false}
                  />
                </div>
                <div className="text-2xl font-bold text-oneshot-text">{challengeStats.winRate.toFixed(0)}%</div>
                <div className="text-sm text-oneshot-text-muted">Win Rate</div>
              </GlassCard>

              <GlassCard className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Star size={24} className="text-oneshot-accent" />
                </div>
                <div className="text-2xl font-bold text-oneshot-text">₦{challengeStats.totalEarnings.toLocaleString()}</div>
                <div className="text-sm text-oneshot-text-muted">Total Earnings</div>
              </GlassCard>
            </div>
          </motion.div>

          {/* Enhanced Create Challenge Button */}
          <motion.div 
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <AnimatedButton 
              onClick={() => setShowCreateModal(true)}
              variant="primary"
              size="lg"
              icon="plus"
              className="w-full sm:w-auto"
            >
              Create New Challenge
            </AnimatedButton>
          </motion.div>

          {/* Enhanced Tab Navigation with Premium Badges */}
          <motion.div 
            className="flex bg-oneshot-card rounded-lg p-1 mb-6 overflow-x-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <button
              onClick={() => {
                setActiveTab('pending');
                // trackEvent({
                //   action: 'tab_click',
                //   label: 'pending_tab'
                // });
              }}
              className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors flex items-center space-x-1 ${
                activeTab === 'pending'
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span className="hidden sm:inline">Pending</span>
              <span className="sm:hidden">Pending</span>
              <PremiumBadge 
                variant="info" 
                size="sm" 
                className="ml-1"
              >
                {challenges.filter((c: any) => c.status === 'pending').length}
              </PremiumBadge>
            </button>

            <button
              onClick={() => {
                setActiveTab('accepted');
                // trackEvent({
                //   action: 'tab_click',
                //   label: 'accepted_tab'
                // });
              }}
              className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors flex items-center space-x-1 ${
                activeTab === 'accepted'
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">Accepted</span>
              <span className="sm:hidden">Accepted</span>
              <PremiumBadge 
                variant="success" 
                size="sm" 
                className="ml-1"
              >
                {challenges.filter((c: any) => c.status === 'accepted').length}
              </PremiumBadge>
            </button>

            <button
              onClick={() => {
                setActiveTab('completed');
                // trackEvent({
                //   action: 'tab_click',
                //   label: 'completed_tab'
                // });
                // Trigger celebration for completed challenges
                if (challenges.filter((c: any) => c.status === 'completed').length > 0) {
                  triggerCelebration('win');
                }
              }}
              className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors flex items-center space-x-1 ${
                activeTab === 'completed'
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              <Medal className="w-4 h-4" />
              <span className="hidden sm:inline">Completed</span>
              <span className="sm:hidden">Completed</span>
              <PremiumBadge 
                variant="warning" 
                size="sm" 
                className="ml-1"
              >
                {challenges.filter((c: any) => c.status === 'completed').length}
              </PremiumBadge>
            </button>

            <button
              onClick={() => {
                setActiveTab('countered');
                // trackEvent({
                //   action: 'tab_click',
                //   label: 'countered_tab'
                // });
              }}
              className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors flex items-center space-x-1 ${
                activeTab === 'countered'
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              <Lightning className="w-4 h-4" />
              <span className="hidden sm:inline">Countered</span>
              <span className="sm:hidden">Countered</span>
              <PremiumBadge 
                variant="warning" 
                size="sm" 
                className="ml-1"
              >
                {challenges.filter((c: any) => c.status === 'countered').length}
              </PremiumBadge>
            </button>

            <button
              onClick={() => {
                setActiveTab('disputed');
                // trackEvent({
                //   action: 'tab_click',
                //   label: 'disputed_tab'
                // });
              }}
              className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors flex items-center space-x-1 ${
                activeTab === 'disputed'
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              <Fire className="w-4 h-4" />
              <span className="hidden sm:inline">Disputed</span>
              <span className="sm:hidden">Disputed</span>
              <PremiumBadge 
                variant="danger" 
                size="sm" 
                className="ml-1"
              >
                {challenges.filter((c: any) => c.status === 'disputed').length}
              </PremiumBadge>
            </button>
          </motion.div>

          {/* Enhanced Challenges List */}
          {filteredChallenges.length > 0 ? (
            <motion.div 
              className="space-y-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              {filteredChallenges.map((challenge: Challenge, index: number) => (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
              <PremiumChallengeCard
                key={challenge.id}
                challenge={challenge}
                onAccept={() => handleAcceptChallenge(challenge.id)}
                onDecline={() => handleDeclineChallenge(challenge.id)}
                onView={handleViewChallenge}
                showActions={true}
                />
                </motion.div>
              ))}
            </motion.div>
        ) : (
          <div className="flex items-center justify-center py-12">
            <NigerianEmptyCard 
              type="challenges"
              onAction={() => setShowCreateModal(true)}
            />
          </div>
        )}
      </div>

      {/* Create Challenge Modal */}
      {showCreateModal && (
        <CreateChallengeModal 
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            queryClient.invalidateQueries({ queryKey: ['challenges'] });
          }}
        />
      )}

      {/* Counter Offer Modal */}
      {showCounterOfferModal && selectedChallenge && (
        <CounterOfferModal 
          challenge={selectedChallenge}
          onClose={() => {
            setShowCounterOfferModal(false);
            setSelectedChallenge(null);
          }}
          onSubmit={(counterData: CounterOfferData) => {
            if (selectedChallenge) {
              createCounterOfferMutation.mutate({
                challengeId: selectedChallenge.id,
                counterData
              });
            }
          }}
          isLoading={createCounterOfferMutation.isPending}
        />
      )}

      {/* Dispute Modal */}
      {showDisputeModal && selectedChallenge && (
        <DisputeModal 
          challenge={selectedChallenge}
          onClose={() => {
            setShowDisputeModal(false);
            setSelectedChallenge(null);
          }}
          onSubmit={(disputeData: DisputeData) => {
            if (selectedChallenge) {
              createDisputeMutation.mutate({
                challengeId: selectedChallenge.id,
                disputeData
              });
            }
          }}
          isLoading={createDisputeMutation.isPending}
        />
      )}

      {/* Premium Celebration Components */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="bg-oneshot-card border border-oneshot-primary rounded-lg p-6 text-center shadow-glow"
            >
              <PremiumTrophyIcon size={48} variant="nigerian" className="mx-auto mb-4" />
              <h3 className="text-xl font-bold text-oneshot-text mb-2">
                {celebrationType === 'win' ? "You don win! Congrats, my guy!" : 
                 celebrationType === 'achievement' ? "New achievement unlocked! You too much!" :
                 celebrationType === 'levelup' ? "Level up! You dey improve!" :
                 "Tournament victory! Naija no dey carry last!"}
              </h3>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Celebration Buttons for Testing */}
      <div className="fixed bottom-4 right-4 z-40 space-y-2">
        <AnimatedButton
          variant="secondary"
          size="sm"
          onClick={() => {
            setCelebrationType('win');
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 3000);
          }}
          className="opacity-50 hover:opacity-100"
        >
          <Trophy size={16} />
        </AnimatedButton>
        <AnimatedButton
          variant="secondary"
          size="sm"
          onClick={() => {
            setCelebrationType('achievement');
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 3000);
          }}
          className="opacity-50 hover:opacity-100"
        >
          <Medal size={16} />
        </AnimatedButton>
        <AnimatedButton
          variant="secondary"
          size="sm"
          onClick={() => {
            setCelebrationType('tournament');
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 3000);
          }}
          className="opacity-50 hover:opacity-100"
        >
          <Flag size={16} />
        </AnimatedButton>
      </div>
      </div>
    </PageTransition>
  );
};

export default Challenges;
