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
  CheckCircleIcon,
  XCircleIcon,
  UsersIcon,
  CalendarIcon,
  MapPinIcon,
  ClockIcon,
  TrophyIcon,
  StarIcon,
  FireIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  EyeIcon,
  ChatBubbleLeftIcon,
  ShareIcon,
  HeartIcon,
  UserIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import { 
  CheckCircleIcon as CheckCircleSolidIcon,
  XCircleIcon as XCircleSolidIcon,
  UsersIcon as UsersSolidIcon,
  TrophyIcon as TrophySolidIcon,
  StarIcon as StarSolidIcon,
  FireIcon as FireSolidIcon,
  HeartIcon as HeartSolidIcon,
  ChatBubbleLeftIcon as ChatBubbleLeftSolidIcon
} from '@heroicons/react/24/solid';

interface CrewVote {
  id: string;
  title: string;
  description: string;
  type: 'competition' | 'venue' | 'date' | 'rules' | 'captain' | 'expense';
  status: 'active' | 'completed' | 'cancelled';
  options: VoteOption[];
  totalVotes: number;
  userVote?: string;
  createdAt: string;
  expiresAt: string;
  createdBy: {
    id: string;
    nickname: string;
    avatar: string;
    role: 'captain' | 'member';
  };
  crewId: string;
  results?: VoteResult[];
}

interface VoteOption {
  id: string;
  text: string;
  description?: string;
  votes: number;
  percentage: number;
  voters: VoteVoter[];
}

interface VoteVoter {
  id: string;
  nickname: string;
  avatar: string;
  role: 'captain' | 'member';
  weight: number;
  votedAt: string;
}

interface VoteResult {
  optionId: string;
  optionText: string;
  votes: number;
  percentage: number;
  isWinner: boolean;
}

const CrewVotingSystem: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [selectedVote, setSelectedVote] = useState<CrewVote | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'my_votes'>('active');
  const [filterType, setFilterType] = useState<string>('all');

  // Fetch crew votes
  const { data: crewVotes, isLoading: votesLoading } = useQuery({
    queryKey: ['crew-votes', activeTab, filterType],
    queryFn: async () => {
      const response = await apiService.get('/crew-votes', {
        params: { status: activeTab, type: filterType }
      });
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
  });

  // Fetch user's crew
  const { data: userCrew } = useQuery({
    queryKey: ['user-crew'],
    queryFn: async () => {
      const response = await apiService.get('/crews/my-crew');
      return response.data;
    },
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: async (data: { voteId: string; optionId: string }) => {
      const response = await apiService.post(`/crew-votes/${data.voteId}/vote`, {
        option_id: data.optionId
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Vote submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-votes'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to submit vote');
    }
  });

  // Create vote mutation
  const createVoteMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiService.post('/crew-votes', data);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Vote created successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-votes'] });
      setShowCreateModal(false);
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to create vote');
    }
  });

  // Handle vote submission
  const handleVote = (voteId: string, optionId: string) => {
    voteMutation.mutate({ voteId, optionId });
  };

  // Get vote type display
  const getVoteTypeDisplay = (type: string) => {
    switch (type) {
      case 'competition': return 'Competition';
      case 'venue': return 'Venue';
      case 'date': return 'Date';
      case 'rules': return 'Rules';
      case 'captain': return 'Captain';
      case 'expense': return 'Expense';
      default: return type;
    }
  };

  // Get vote type icon
  const getVoteTypeIcon = (type: string) => {
    switch (type) {
      case 'competition': return <TrophyIcon className="w-5 h-5" />;
      case 'venue': return <MapPinIcon className="w-5 h-5" />;
      case 'date': return <CalendarIcon className="w-5 h-5" />;
      case 'rules': return <InformationCircleIcon className="w-5 h-5" />;
      case 'captain': return <UserIcon className="w-5 h-5" />;
      case 'expense': return <CurrencyDollarIcon className="w-5 h-5" />;
      default: return <CheckCircleIcon className="w-5 h-5" />;
    }
  };

  // Get vote status color
  const getVoteStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'completed': return 'bg-blue-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // Get vote status display
  const getVoteStatusDisplay = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get time until expiry
  const getTimeUntilExpiry = (expiryDate: string) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  // Check if user can vote
  const canVote = (vote: CrewVote) => {
    if (!userCrew) return false;
    if (vote.status !== 'active') return false;
    if (vote.userVote) return false;
    if (new Date(vote.expiresAt) < new Date()) return false;
    return true;
  };

  // Check if user is captain
  const isCaptain = () => {
    return userCrew?.members?.some(member => 
      member.id === user?.id && member.role === 'captain'
    );
  };

  if (votesLoading) {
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
            <CheckCircleSolidIcon className="w-12 h-12 text-oneshot-primary" />
            <UsersSolidIcon className="w-6 h-6 text-blue-500 absolute -top-1 -right-1" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-oneshot-text mb-2">
          Crew Voting
        </h1>
        <p className="text-oneshot-text-muted">
          Democratic decision making for your crew
        </p>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex space-x-2">
          <AnimatedButton
            variant={activeTab === 'active' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('active')}
            size="sm"
          >
            Active
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'completed' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('completed')}
            size="sm"
          >
            Completed
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'my_votes' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('my_votes')}
            size="sm"
          >
            My Votes
          </AnimatedButton>
        </div>

        <div className="flex space-x-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
          >
            <option value="all">All Types</option>
            <option value="competition">Competition</option>
            <option value="venue">Venue</option>
            <option value="date">Date</option>
            <option value="rules">Rules</option>
            <option value="captain">Captain</option>
            <option value="expense">Expense</option>
          </select>

          {userCrew && isCaptain() && (
            <AnimatedButton
              variant="primary"
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2"
            >
              <CheckCircleIcon className="w-4 h-4" />
              <span>Create Vote</span>
            </AnimatedButton>
          )}
        </div>
      </div>

      {/* Votes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {crewVotes?.map((vote: CrewVote) => (
          <motion.div
            key={vote.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedVote(vote);
                setShowDetailsModal(true);
              }}
            >
              {/* Vote Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-oneshot-text mb-1">
                    {vote.title}
                  </h3>
                  <div className="flex items-center space-x-2 mb-2">
                    <PremiumBadge 
                      variant="secondary" 
                      size="sm"
                      className={getVoteStatusColor(vote.status)}
                    >
                      {getVoteStatusDisplay(vote.status)}
                    </PremiumBadge>
                    <PremiumBadge variant="outline" size="sm">
                      {getVoteTypeDisplay(vote.type)}
                    </PremiumBadge>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold text-oneshot-primary">
                    {vote.totalVotes}
                  </div>
                  <div className="text-xs text-oneshot-text-muted">Votes</div>
                </div>
              </div>

              {/* Vote Description */}
              <p className="text-sm text-oneshot-text-muted mb-4 line-clamp-2">
                {vote.description}
              </p>

              {/* Vote Options Preview */}
              <div className="space-y-2 mb-4">
                {vote.options.slice(0, 2).map((option) => (
                  <div key={option.id} className="flex items-center justify-between">
                    <span className="text-sm text-oneshot-text truncate">
                      {option.text}
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-oneshot-card rounded-full h-2">
                        <div 
                          className="bg-oneshot-primary h-2 rounded-full"
                          style={{ width: `${option.percentage}%` }}
                        />
                      </div>
                      <span className="text-xs text-oneshot-text-muted">
                        {option.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
                {vote.options.length > 2 && (
                  <div className="text-xs text-oneshot-text-muted">
                    +{vote.options.length - 2} more options
                  </div>
                )}
              </div>

              {/* Vote Info */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-sm">
                  <CalendarIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    Expires: {formatDate(vote.expiresAt)}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2 text-sm">
                  <UserIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    By: {vote.createdBy.nickname}
                  </span>
                </div>
              </div>

              {/* User Vote Status */}
              {vote.userVote && (
                <div className="mb-4 p-2 bg-green-500/10 border border-green-500/20 rounded">
                  <div className="flex items-center space-x-2">
                    <CheckCircleSolidIcon className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-500">
                      You voted for: {vote.options.find(o => o.id === vote.userVote)?.text}
                    </span>
                  </div>
                </div>
              )}

              {/* Time Until Expiry */}
              {vote.status === 'active' && (
                <div className="mb-4 p-2 bg-blue-500/10 border border-blue-500/20 rounded">
                  <div className="flex items-center space-x-2">
                    <ClockIcon className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-blue-500">
                      {getTimeUntilExpiry(vote.expiresAt)} left
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <AnimatedButton
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedVote(vote);
                    setShowDetailsModal(true);
                  }}
                  className="flex-1"
                >
                  <EyeIcon className="w-4 h-4 mr-1" />
                  View Details
                </AnimatedButton>
                
                {canVote(vote) && (
                  <AnimatedButton
                    variant="primary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedVote(vote);
                      setShowDetailsModal(true);
                    }}
                    className="flex-1"
                  >
                    <CheckCircleIcon className="w-4 h-4 mr-1" />
                    Vote Now
                  </AnimatedButton>
                )}
              </div>
            </PremiumCard>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {crewVotes?.length === 0 && (
        <div className="text-center py-12">
          <CheckCircleIcon className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">
            No votes found
          </h3>
          <p className="text-oneshot-text-muted mb-4">
            {activeTab === 'active' 
              ? 'No active votes at the moment'
              : activeTab === 'completed'
              ? 'No completed votes yet'
              : 'You haven\'t voted on any polls yet'
            }
          </p>
          {userCrew && isCaptain() && (
            <AnimatedButton
              variant="primary"
              onClick={() => setShowCreateModal(true)}
            >
              Create First Vote
            </AnimatedButton>
          )}
        </div>
      )}

      {/* Details Modal */}
      <PremiumModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Vote Details"
        size="lg"
      >
        {selectedVote && (
          <div className="space-y-6">
            {/* Vote Info */}
            <div className="text-center">
              <h2 className="text-2xl font-bold text-oneshot-text mb-2">
                {selectedVote.title}
              </h2>
              <p className="text-oneshot-text-muted mb-4">
                {selectedVote.description}
              </p>
              <div className="flex justify-center space-x-4">
                <PremiumBadge 
                  variant="secondary"
                  className={getVoteStatusColor(selectedVote.status)}
                >
                  {getVoteStatusDisplay(selectedVote.status)}
                </PremiumBadge>
                <PremiumBadge variant="outline">
                  {getVoteTypeDisplay(selectedVote.type)}
                </PremiumBadge>
              </div>
            </div>

            {/* Vote Options */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-oneshot-text">Options</h3>
              {selectedVote.options.map((option) => (
                <div key={option.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {canVote(selectedVote) && (
                        <AnimatedButton
                          variant={selectedVote.userVote === option.id ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => handleVote(selectedVote.id, option.id)}
                          disabled={voteMutation.isPending}
                        >
                          {voteMutation.isPending ? (
                            <PremiumLoadingSpinner size="sm" />
                          ) : (
                            <CheckCircleIcon className="w-4 h-4" />
                          )}
                        </AnimatedButton>
                      )}
                      <div>
                        <div className="font-semibold text-oneshot-text">
                          {option.text}
                        </div>
                        {option.description && (
                          <div className="text-sm text-oneshot-text-muted">
                            {option.description}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-oneshot-primary">
                        {option.votes}
                      </div>
                      <div className="text-sm text-oneshot-text-muted">
                        {option.percentage}%
                      </div>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-oneshot-card rounded-full h-3">
                    <div 
                      className="bg-oneshot-primary h-3 rounded-full transition-all duration-300"
                      style={{ width: `${option.percentage}%` }}
                    />
                  </div>
                  
                  {/* Voters */}
                  {option.voters.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {option.voters.map((voter) => (
                        <div key={voter.id} className="flex items-center space-x-1">
                          <div className="w-6 h-6 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                            <UserIcon className="w-3 h-3 text-oneshot-primary" />
                          </div>
                          <span className="text-xs text-oneshot-text">
                            {voter.nickname}
                          </span>
                          {voter.role === 'captain' && (
                            <StarIcon className="w-3 h-3 text-yellow-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Vote Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-oneshot-text">
                  {selectedVote.totalVotes}
                </div>
                <div className="text-sm text-oneshot-text-muted">Total Votes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-oneshot-text">
                  {formatDate(selectedVote.expiresAt)}
                </div>
                <div className="text-sm text-oneshot-text-muted">Expires</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <AnimatedButton
                variant="outline"
                onClick={() => setShowDetailsModal(false)}
                className="flex-1"
              >
                Close
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>
    </div>
  );
};

export default CrewVotingSystem;
