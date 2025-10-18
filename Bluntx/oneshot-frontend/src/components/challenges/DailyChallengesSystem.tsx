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
  Trophy,
  Fire,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Eye,
  Play,
  Pause,
  Stop,
  User,
  CurrencyDollar,
  Gift,
  Star as Sparkles,
  Lightning,
  Heart,
  ChatCircle,
  Share,
  Warning,
  Info,
  CaretRight,
  CaretDown,
  Calendar,
  MapPin,
  Target
} from 'phosphor-react';
// Solid icons are handled by weight="fill" prop in Phosphor React

interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  type: 'win' | 'play' | 'social' | 'streak' | 'skill' | 'venue' | 'crew' | 'special';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  status: 'available' | 'in_progress' | 'completed' | 'expired' | 'locked';
  progress: {
    current: number;
    target: number;
    percentage: number;
  };
  rewards: {
    coins: number;
    xp: number;
    items?: ChallengeReward[];
    badges?: string[];
  };
  requirements: {
    minLevel?: number;
    minRank?: number;
    venueRequired?: boolean;
    crewRequired?: boolean;
    skillLevel?: string;
  };
  timeLimit?: {
    hours: number;
    expiresAt: string;
  };
  streakBonus?: {
    days: number;
    multiplier: number;
    bonusReward: number;
  };
  isPremium: boolean;
  isRepeatable: boolean;
  maxCompletions?: number;
  completions: number;
  createdAt: string;
  expiresAt: string;
}

interface ChallengeReward {
  id: string;
  name: string;
  type: 'coin' | 'xp' | 'item' | 'badge' | 'chest';
  amount: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
}

interface ChallengeStreak {
  currentStreak: number;
  longestStreak: number;
  lastCompleted: string;
  streakBonus: number;
  nextMilestone: number;
  milestones: ChallengeMilestone[];
}

interface ChallengeMilestone {
  days: number;
  reward: number;
  type: 'coin' | 'xp' | 'item';
  isAchieved: boolean;
  achievedAt?: string;
}

const DailyChallengesSystem: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [selectedChallenge, setSelectedChallenge] = useState<DailyChallenge | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'special' | 'streak'>('daily');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [showStreakModal, setShowStreakModal] = useState(false);

  // Fetch daily challenges
  const { data: challenges, isLoading: challengesLoading } = useQuery({
    queryKey: ['daily-challenges', activeTab, filterDifficulty],
    queryFn: async () => {
      const response = await apiService.get('/challenges/daily', {
        params: { type: activeTab, difficulty: filterDifficulty }
      });
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch challenge streak
  const { data: streak } = useQuery({
    queryKey: ['challenge-streak'],
    queryFn: async () => {
      const response = await apiService.get('/challenges/streak');
      return response.data;
    },
    staleTime: 60 * 1000, // 1 minute
  });

  // Complete challenge mutation
  const completeChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      const response = await apiService.post(`/challenges/${challengeId}/complete`);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(`Challenge completed! Earned ${data.rewards.coins} coins and ${data.rewards.xp} XP!`);
      queryClient.invalidateQueries({ queryKey: ['daily-challenges'] });
      queryClient.invalidateQueries({ queryKey: ['challenge-streak'] });
      queryClient.invalidateQueries({ queryKey: ['user-wallet'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to complete challenge');
    }
  });

  // Start challenge mutation
  const startChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      const response = await apiService.post(`/challenges/${challengeId}/start`);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Challenge started! Good luck!');
      queryClient.invalidateQueries({ queryKey: ['daily-challenges'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to start challenge');
    }
  });

  // Handle challenge completion
  const handleCompleteChallenge = (challengeId: string) => {
    completeChallengeMutation.mutate(challengeId);
  };

  // Handle challenge start
  const handleStartChallenge = (challengeId: string) => {
    startChallengeMutation.mutate(challengeId);
  };

  // Get challenge type display
  const getChallengeTypeDisplay = (type: string) => {
    switch (type) {
      case 'win': return 'Win';
      case 'play': return 'Play';
      case 'social': return 'Social';
      case 'streak': return 'Streak';
      case 'skill': return 'Skill';
      case 'venue': return 'Venue';
      case 'crew': return 'Crew';
      case 'special': return 'Special';
      default: return type;
    }
  };

  // Get challenge type icon
  const getChallengeTypeIcon = (type: string) => {
    switch (type) {
      case 'win': return <Trophy size={20} />;
      case 'play': return <Play size={20} />;
      case 'social': return <ChatCircle size={20} />;
      case 'streak': return <Fire size={20} />;
      case 'skill': return <Star size={20} />;
      case 'venue': return <MapPin size={20} />;
      case 'crew': return <User size={20} />;
      case 'special': return <Sparkles size={20} />;
      default: return <Target size={20} />;
    }
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-orange-500';
      case 'expert': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // Get difficulty display
  const getDifficultyDisplay = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'Easy';
      case 'medium': return 'Medium';
      case 'hard': return 'Hard';
      case 'expert': return 'Expert';
      default: return difficulty;
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-blue-500';
      case 'in_progress': return 'bg-yellow-500';
      case 'completed': return 'bg-green-500';
      case 'expired': return 'bg-red-500';
      case 'locked': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  // Get status display
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'available': return 'Available';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'expired': return 'Expired';
      case 'locked': return 'Locked';
      default: return status;
    }
  };

  // Format time remaining
  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  // Check if challenge can be started
  const canStartChallenge = (challenge: DailyChallenge) => {
    if (challenge.status !== 'available') return false;
    if (challenge.requirements.minLevel && user?.xp < challenge.requirements.minLevel * 100) return false;
    if (challenge.requirements.minRank && user?.xp < challenge.requirements.minRank * 50) return false;
    return true;
  };

  // Check if challenge can be completed
  const canCompleteChallenge = (challenge: DailyChallenge) => {
    return challenge.status === 'in_progress' && challenge.progress.current >= challenge.progress.target;
  };

  if (challengesLoading) {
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
            <Trophy size={48} weight="fill" className="text-oneshot-primary" />
            <Fire size={24} weight="fill" className="text-orange-500 absolute -top-1 -right-1" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-oneshot-text mb-2">
          Daily Challenges
        </h1>
        <p className="text-oneshot-text-muted">
          Complete challenges to earn rewards and build your streak
        </p>
      </div>

      {/* Streak Display */}
      {streak && (
        <PremiumCard className="p-6 bg-gradient-to-r from-orange-500/10 to-red-500/10 border-orange-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center">
                <Fire size={32} weight="fill" className="text-orange-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-oneshot-text">
                  {streak.currentStreak} Day Streak
                </h3>
                <p className="text-oneshot-text-muted">
                  Longest: {streak.longestStreak} days • Bonus: +{streak.streakBonus}%
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-orange-500">
                {streak.nextMilestone}
              </div>
              <div className="text-sm text-oneshot-text-muted">Next Milestone</div>
            </div>
          </div>
          
          {/* Streak Progress */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-oneshot-text-muted mb-2">
              <span>Progress to next milestone</span>
              <span>{Math.round((streak.currentStreak / streak.nextMilestone) * 100)}%</span>
            </div>
            <div className="w-full bg-oneshot-card rounded-full h-3">
              <div 
                className="bg-orange-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${Math.min((streak.currentStreak / streak.nextMilestone) * 100, 100)}%` }}
              />
            </div>
          </div>
          
          <AnimatedButton
            variant="neutral"
            onClick={() => setShowStreakModal(true)}
            className="mt-4 w-full"
          >
            View Streak Details
          </AnimatedButton>
        </PremiumCard>
      )}

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex space-x-2">
          <AnimatedButton
            variant={activeTab === 'daily' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('daily')}
            size="sm"
          >
            Daily
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'weekly' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('weekly')}
            size="sm"
          >
            Weekly
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'special' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('special')}
            size="sm"
          >
            Special
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'streak' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('streak')}
            size="sm"
          >
            Streak
          </AnimatedButton>
        </div>

        <div className="flex space-x-2">
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="expert">Expert</option>
          </select>
        </div>
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {challenges?.map((challenge: DailyChallenge) => (
          <motion.div
            key={challenge.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedChallenge(challenge);
                setShowDetailsModal(true);
              }}
            >
              {/* Challenge Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-oneshot-text mb-1">
                    {challenge.title}
                  </h3>
                  <div className="flex items-center space-x-2 mb-2">
                    <PremiumBadge 
                      variant="neutral" 
                      size="sm"
                      className={getDifficultyColor(challenge.difficulty)}
                    >
                      {getDifficultyDisplay(challenge.difficulty)}
                    </PremiumBadge>
                    <PremiumBadge variant="neutral" size="sm">
                      {getChallengeTypeDisplay(challenge.type)}
                    </PremiumBadge>
                    {challenge.isPremium && (
                      <PremiumBadge variant="accent" size="sm">
                        Premium
                      </PremiumBadge>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold text-oneshot-primary">
                    {challenge.rewards.coins}
                  </div>
                  <div className="text-xs text-oneshot-text-muted">Coins</div>
                </div>
              </div>

              {/* Challenge Description */}
              <p className="text-sm text-oneshot-text-muted mb-4 line-clamp-2">
                {challenge.description}
              </p>

              {/* Progress Bar */}
              {challenge.status === 'in_progress' && (
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-oneshot-text-muted mb-2">
                    <span>Progress</span>
                    <span>{challenge.progress.current}/{challenge.progress.target}</span>
                  </div>
                  <div className="w-full bg-oneshot-card rounded-full h-3">
                    <div 
                      className="bg-oneshot-primary h-3 rounded-full transition-all duration-300"
                      style={{ width: `${challenge.progress.percentage}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Rewards */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  <CurrencyDollar size={16} className="text-yellow-500" />
                  <span className="text-sm text-oneshot-text">
                    {challenge.rewards.coins}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star size={16} className="text-blue-500" />
                  <span className="text-sm text-oneshot-text">
                    {challenge.rewards.xp} XP
                  </span>
                </div>
                {challenge.streakBonus && (
                  <div className="flex items-center space-x-1">
                    <Fire size={16} className="text-orange-500" />
                    <span className="text-sm text-oneshot-text">
                      +{challenge.streakBonus.multiplier}x
                    </span>
                  </div>
                )}
              </div>

              {/* Time Limit */}
              {challenge.timeLimit && (
                <div className="mb-4 p-2 bg-blue-500/10 border border-blue-500/20 rounded">
                  <div className="flex items-center space-x-2">
                    <Clock size={16} className="text-blue-500" />
                    <span className="text-sm text-blue-500">
                      {getTimeRemaining(challenge.expiresAt)} left
                    </span>
                  </div>
                </div>
              )}

              {/* Status */}
              <div className="mb-4">
                <PremiumBadge 
                  variant="neutral"
                  size="sm"
                  className={getStatusColor(challenge.status)}
                >
                  {getStatusDisplay(challenge.status)}
                </PremiumBadge>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <AnimatedButton
                  variant="neutral"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedChallenge(challenge);
                    setShowDetailsModal(true);
                  }}
                  className="flex-1"
                >
                  <Eye size={16} className="mr-1" />
                  View Details
                </AnimatedButton>
                
                {canStartChallenge(challenge) && (
                  <AnimatedButton
                    variant="primary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartChallenge(challenge.id);
                    }}
                    disabled={startChallengeMutation.isPending}
                    className="flex-1"
                  >
                    {startChallengeMutation.isPending ? (
                      <PremiumLoadingSpinner size="sm" />
                    ) : (
                      <>
                        <Play size={16} className="mr-1" />
                        Start
                      </>
                    )}
                  </AnimatedButton>
                )}
                
                {canCompleteChallenge(challenge) && (
                  <AnimatedButton
                    variant="success"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCompleteChallenge(challenge.id);
                    }}
                    disabled={completeChallengeMutation.isPending}
                    className="flex-1"
                  >
                    {completeChallengeMutation.isPending ? (
                      <PremiumLoadingSpinner size="sm" />
                    ) : (
                      <>
                        <CheckCircle size={16} className="mr-1" />
                        Complete
                      </>
                    )}
                  </AnimatedButton>
                )}
              </div>
            </PremiumCard>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {challenges?.length === 0 && (
        <div className="text-center py-12">
          <Trophy size={64} className="text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">
            No challenges available
          </h3>
          <p className="text-oneshot-text-muted mb-4">
            {activeTab === 'daily' 
              ? 'No daily challenges available at the moment'
              : activeTab === 'weekly'
              ? 'No weekly challenges available right now'
              : activeTab === 'special'
              ? 'No special challenges available'
              : 'No streak challenges available'
            }
          </p>
        </div>
      )}

      {/* Details Modal */}
      <PremiumModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Challenge Details"
        size="lg"
      >
        {selectedChallenge && (
          <div className="space-y-6">
            {/* Challenge Info */}
            <div className="text-center">
              <h2 className="text-2xl font-bold text-oneshot-text mb-2">
                {selectedChallenge.title}
              </h2>
              <p className="text-oneshot-text-muted mb-4">
                {selectedChallenge.description}
              </p>
              <div className="flex justify-center space-x-4">
                <PremiumBadge 
                  variant="neutral"
                  className={getDifficultyColor(selectedChallenge.difficulty)}
                >
                  {getDifficultyDisplay(selectedChallenge.difficulty)}
                </PremiumBadge>
                <PremiumBadge variant="neutral">
                  {getChallengeTypeDisplay(selectedChallenge.type)}
                </PremiumBadge>
                {selectedChallenge.isPremium && (
                  <PremiumBadge variant="accent">
                    Premium
                  </PremiumBadge>
                )}
              </div>
            </div>

            {/* Progress */}
            {selectedChallenge.status === 'in_progress' && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-oneshot-text">Progress</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-oneshot-text-muted">
                    <span>Progress</span>
                    <span>{selectedChallenge.progress.current}/{selectedChallenge.progress.target}</span>
                  </div>
                  <div className="w-full bg-oneshot-card rounded-full h-4">
                    <div 
                      className="bg-oneshot-primary h-4 rounded-full transition-all duration-300"
                      style={{ width: `${selectedChallenge.progress.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Rewards */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-oneshot-text">Rewards</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-yellow-500/10 border border-yellow-500/20 rounded">
                  <CurrencyDollar size={32} className="text-yellow-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-yellow-500">
                    {selectedChallenge.rewards.coins}
                  </div>
                  <div className="text-sm text-oneshot-text-muted">Coins</div>
                </div>
                <div className="text-center p-4 bg-blue-500/10 border border-blue-500/20 rounded">
                  <Star size={32} className="text-blue-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-500">
                    {selectedChallenge.rewards.xp}
                  </div>
                  <div className="text-sm text-oneshot-text-muted">XP</div>
                </div>
              </div>
            </div>

            {/* Requirements */}
            {selectedChallenge.requirements && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-oneshot-text">Requirements</h3>
                <div className="space-y-2">
                  {selectedChallenge.requirements.minLevel && (
                    <div className="flex items-center space-x-2">
                      <CheckCircle size={16} className="text-green-500" />
                      <span className="text-sm text-oneshot-text">
                        Minimum Level: {selectedChallenge.requirements.minLevel}
                      </span>
                    </div>
                  )}
                  {selectedChallenge.requirements.minRank && (
                    <div className="flex items-center space-x-2">
                      <CheckCircle size={16} className="text-green-500" />
                      <span className="text-sm text-oneshot-text">
                        Maximum Rank: #{selectedChallenge.requirements.minRank}
                      </span>
                    </div>
                  )}
                  {selectedChallenge.requirements.venueRequired && (
                    <div className="flex items-center space-x-2">
                      <CheckCircle size={16} className="text-green-500" />
                      <span className="text-sm text-oneshot-text">
                        Venue Required
                      </span>
                    </div>
                  )}
                  {selectedChallenge.requirements.crewRequired && (
                    <div className="flex items-center space-x-2">
                      <CheckCircle size={16} className="text-green-500" />
                      <span className="text-sm text-oneshot-text">
                        Crew Required
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <AnimatedButton
                variant="neutral"
                onClick={() => setShowDetailsModal(false)}
                className="flex-1"
              >
                Close
              </AnimatedButton>
              
              {canStartChallenge(selectedChallenge) && (
                <AnimatedButton
                  variant="primary"
                  onClick={() => {
                    handleStartChallenge(selectedChallenge.id);
                    setShowDetailsModal(false);
                  }}
                  disabled={startChallengeMutation.isPending}
                  className="flex-1"
                >
                  {startChallengeMutation.isPending ? (
                    <PremiumLoadingSpinner size="sm" />
                  ) : (
                    'Start Challenge'
                  )}
                </AnimatedButton>
              )}
              
              {canCompleteChallenge(selectedChallenge) && (
                <AnimatedButton
                  variant="success"
                  onClick={() => {
                    handleCompleteChallenge(selectedChallenge.id);
                    setShowDetailsModal(false);
                  }}
                  disabled={completeChallengeMutation.isPending}
                  className="flex-1"
                >
                  {completeChallengeMutation.isPending ? (
                    <PremiumLoadingSpinner size="sm" />
                  ) : (
                    'Complete Challenge'
                  )}
                </AnimatedButton>
              )}
            </div>
          </div>
        )}
      </PremiumModal>
    </div>
  );
};

export default DailyChallengesSystem;
