import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
  UsersIcon,
  TrophyIcon,
  FireIcon,
  ClockIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  StarIcon,
  SparklesIcon,
  UserGroupIcon,
  CalendarIcon,
  PlayIcon,
  PauseIcon,
  CheckCircleIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { 
  UsersIcon as UsersSolidIcon,
  TrophyIcon as TrophySolidIcon,
  FireIcon as FireSolidIcon
} from '@heroicons/react/24/solid';

interface CrewBattle {
  id: string;
  title: string;
  description: string;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  startDate: string;
  endDate: string;
  venue: {
    id: string;
    name: string;
    address: string;
    city: string;
  };
  prizePool: number;
  entryFee: number;
  maxCrews: number;
  currentCrews: number;
  gameType: string;
  format: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
  rules: string[];
  participatingCrews: CrewBattleParticipant[];
  winner?: {
    crewId: string;
    crewName: string;
    prize: number;
  };
  createdBy: {
    id: string;
    nickname: string;
    avatar: string;
  };
}

interface CrewBattleParticipant {
  crewId: string;
  crewName: string;
  crewAvatar: string;
  members: number;
  wins: number;
  losses: number;
  points: number;
  rank: number;
  isRegistered: boolean;
  registrationDate: string;
}

interface CrewBattleStats {
  totalBattles: number;
  battlesWon: number;
  battlesLost: number;
  totalPrizeMoney: number;
  currentRank: number;
  winRate: number;
}

const CrewBattles: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [activeTab, setActiveTab] = useState<'upcoming' | 'active' | 'completed'>('upcoming');
  const [selectedBattle, setSelectedBattle] = useState<CrewBattle | null>(null);
  const [showBattleModal, setShowBattleModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Fetch crew battles
  const { data: crewBattles, isLoading: battlesLoading } = useQuery({
    queryKey: ['crew-battles', activeTab],
    queryFn: async () => {
      const response = await apiService.get(`/crew-battles?status=${activeTab}`);
      return response.data.battles;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Fetch crew battle stats
  const { data: battleStats, isLoading: statsLoading } = useQuery({
    queryKey: ['crew-battle-stats'],
    queryFn: async () => {
      const response = await apiService.get('/crew-battles/stats');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Register for battle mutation
  const registerMutation = useMutation({
    mutationFn: async (battleId: string) => {
      const response = await apiService.post(`/crew-battles/${battleId}/register`);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Successfully registered for crew battle!');
      queryClient.invalidateQueries({ queryKey: ['crew-battles'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to register for battle');
    }
  });

  // Unregister from battle mutation
  const unregisterMutation = useMutation({
    mutationFn: async (battleId: string) => {
      const response = await apiService.post(`/crew-battles/${battleId}/unregister`);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Successfully unregistered from crew battle');
      queryClient.invalidateQueries({ queryKey: ['crew-battles'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to unregister from battle');
    }
  });

  // Handle battle registration
  const handleRegister = (battleId: string) => {
    registerMutation.mutate(battleId);
  };

  const handleUnregister = (battleId: string) => {
    unregisterMutation.mutate(battleId);
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <PremiumBadge variant="warning" size="sm">Upcoming</PremiumBadge>;
      case 'active':
        return <PremiumBadge variant="success" size="sm">Active</PremiumBadge>;
      case 'completed':
        return <PremiumBadge variant="secondary" size="sm">Completed</PremiumBadge>;
      case 'cancelled':
        return <PremiumBadge variant="danger" size="sm">Cancelled</PremiumBadge>;
      default:
        return <PremiumBadge variant="secondary" size="sm">{status}</PremiumBadge>;
    }
  };

  // Get format display name
  const getFormatName = (format: string) => {
    switch (format) {
      case 'single_elimination':
        return 'Single Elimination';
      case 'double_elimination':
        return 'Double Elimination';
      case 'round_robin':
        return 'Round Robin';
      case 'swiss':
        return 'Swiss System';
      default:
        return format;
    }
  };

  // Check if user's crew is registered
  const isCrewRegistered = (battle: CrewBattle) => {
    return battle.participatingCrews.some(crew => crew.isRegistered);
  };

  if (battlesLoading || statsLoading) {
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
            <UsersSolidIcon className="w-12 h-12 text-oneshot-primary" />
            <FireSolidIcon className="w-6 h-6 text-orange-500 absolute -top-1 -right-1" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-oneshot-text mb-2">
          Crew Battles
        </h2>
        <p className="text-oneshot-text-muted">
          Epic crew vs crew competitions with massive prize pools! 🏆⚔️
        </p>
      </div>

      {/* Battle Stats */}
      <PremiumCard className="p-6">
        <h3 className="text-lg font-semibold text-oneshot-text mb-4 flex items-center">
          <ChartBarIcon className="w-5 h-5 mr-2" />
          Your Battle Stats
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-oneshot-primary mb-1">
              {battleStats?.totalBattles || 0}
            </div>
            <div className="text-sm text-oneshot-text-muted">Total Battles</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-500 mb-1">
              {battleStats?.battlesWon || 0}
            </div>
            <div className="text-sm text-oneshot-text-muted">Battles Won</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-500 mb-1">
              ₦{(battleStats?.totalPrizeMoney || 0).toLocaleString()}
            </div>
            <div className="text-sm text-oneshot-text-muted">Prize Money</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-500 mb-1">
              {battleStats?.winRate || 0}%
            </div>
            <div className="text-sm text-oneshot-text-muted">Win Rate</div>
          </div>
        </div>
      </PremiumCard>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
        {[
          { id: 'upcoming', label: 'Upcoming', icon: <CalendarIcon className="w-4 h-4" /> },
          { id: 'active', label: 'Active', icon: <PlayIcon className="w-4 h-4" /> },
          { id: 'completed', label: 'Completed', icon: <CheckCircleIcon className="w-4 h-4" /> }
        ].map((tab) => (
          <AnimatedButton
            key={tab.id}
            variant={activeTab === tab.id ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab(tab.id as any)}
            className="flex items-center space-x-2 flex-1"
          >
            {tab.icon}
            <span>{tab.label}</span>
          </AnimatedButton>
        ))}
      </div>

      {/* Create Battle Button */}
      <div className="text-center">
        <AnimatedButton
          variant="primary"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-2"
        >
          <SparklesIcon className="w-5 h-5" />
          <span>Create Crew Battle</span>
        </AnimatedButton>
      </div>

      {/* Battles List */}
      <div className="space-y-4">
        {crewBattles?.length === 0 ? (
          <div className="text-center py-12">
            <TrophyIcon className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-oneshot-text mb-2">
              No {activeTab} battles
            </h3>
            <p className="text-oneshot-text-muted">
              {activeTab === 'upcoming' 
                ? 'No upcoming crew battles scheduled'
                : activeTab === 'active'
                ? 'No active crew battles at the moment'
                : 'No completed crew battles yet'
              }
            </p>
          </div>
        ) : (
          <AnimatePresence>
            {crewBattles?.map((battle: CrewBattle) => (
              <motion.div
                key={battle.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <GlassCard 
                  className="p-6 cursor-pointer hover:scale-[1.02] transition-all duration-200"
                  onClick={() => {
                    setSelectedBattle(battle);
                    setShowBattleModal(true);
                  }}
                >
                  {/* Battle Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <TrophyIcon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-oneshot-text">
                          {battle.title}
                        </h3>
                        <p className="text-oneshot-text-muted text-sm">
                          by {battle.createdBy.nickname}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(battle.status)}
                      {isCrewRegistered(battle) && (
                        <PremiumBadge variant="success" size="sm">
                          Registered
                        </PremiumBadge>
                      )}
                    </div>
                  </div>

                  {/* Battle Details */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <CalendarIcon className="w-4 h-4 text-oneshot-text-muted" />
                      <div>
                        <div className="text-sm font-medium text-oneshot-text">
                          {new Date(battle.startDate).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-oneshot-text-muted">
                          {new Date(battle.startDate).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <MapPinIcon className="w-4 h-4 text-oneshot-text-muted" />
                      <div>
                        <div className="text-sm font-medium text-oneshot-text">
                          {battle.venue.name}
                        </div>
                        <div className="text-xs text-oneshot-text-muted">
                          {battle.venue.city}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <CurrencyDollarIcon className="w-4 h-4 text-oneshot-text-muted" />
                      <div>
                        <div className="text-sm font-medium text-oneshot-text">
                          ₦{battle.prizePool.toLocaleString()}
                        </div>
                        <div className="text-xs text-oneshot-text-muted">
                          Prize Pool
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <UsersIcon className="w-4 h-4 text-oneshot-text-muted" />
                      <div>
                        <div className="text-sm font-medium text-oneshot-text">
                          {battle.currentCrews}/{battle.maxCrews}
                        </div>
                        <div className="text-xs text-oneshot-text-muted">
                          Crews Registered
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Battle Info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
                      <span>🎱 {battle.gameType}</span>
                      <span>⚔️ {getFormatName(battle.format)}</span>
                      <span>💰 ₦{battle.entryFee.toLocaleString()} entry</span>
                    </div>
                    
                    {battle.status === 'upcoming' && (
                      <div className="flex space-x-2">
                        {isCrewRegistered(battle) ? (
                          <AnimatedButton
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUnregister(battle.id);
                            }}
                            disabled={unregisterMutation.isPending}
                          >
                            Unregister
                          </AnimatedButton>
                        ) : (
                          <AnimatedButton
                            variant="primary"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRegister(battle.id);
                            }}
                            disabled={registerMutation.isPending || battle.currentCrews >= battle.maxCrews}
                          >
                            Register
                          </AnimatedButton>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Winner Display */}
                  {battle.winner && (
                    <div className="mt-4 p-3 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <TrophySolidIcon className="w-5 h-5 text-yellow-500" />
                        <span className="text-yellow-500 font-semibold">
                          Winner: {battle.winner.crewName}
                        </span>
                        <span className="text-oneshot-text-muted">
                          (₦{battle.winner.prize.toLocaleString()})
                        </span>
                      </div>
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Battle Details Modal */}
      <PremiumModal
        isOpen={showBattleModal}
        onClose={() => setShowBattleModal(false)}
        title={selectedBattle?.title || 'Battle Details'}
        size="lg"
      >
        {selectedBattle && (
          <div className="p-6 space-y-6">
            {/* Battle Overview */}
            <div>
              <h3 className="text-lg font-semibold text-oneshot-text mb-3">
                Battle Overview
              </h3>
              <p className="text-oneshot-text-muted mb-4">
                {selectedBattle.description}
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-oneshot-card rounded-lg">
                  <div className="text-sm text-oneshot-text-muted">Prize Pool</div>
                  <div className="text-xl font-bold text-oneshot-primary">
                    ₦{selectedBattle.prizePool.toLocaleString()}
                  </div>
                </div>
                <div className="p-3 bg-oneshot-card rounded-lg">
                  <div className="text-sm text-oneshot-text-muted">Entry Fee</div>
                  <div className="text-xl font-bold text-oneshot-text">
                    ₦{selectedBattle.entryFee.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Participating Crews */}
            <div>
              <h3 className="text-lg font-semibold text-oneshot-text mb-3">
                Participating Crews ({selectedBattle.participatingCrews.length})
              </h3>
              <div className="space-y-2">
                {selectedBattle.participatingCrews.map((crew, index) => (
                  <div key={crew.crewId} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                        <span className="text-oneshot-primary font-bold text-sm">
                          {crew.rank}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-oneshot-text">
                          {crew.crewName}
                        </div>
                        <div className="text-sm text-oneshot-text-muted">
                          {crew.members} members
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="text-center">
                        <div className="font-semibold text-green-500">{crew.wins}</div>
                        <div className="text-oneshot-text-muted">Wins</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-red-500">{crew.losses}</div>
                        <div className="text-oneshot-text-muted">Losses</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-oneshot-primary">{crew.points}</div>
                        <div className="text-oneshot-text-muted">Points</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules */}
            <div>
              <h3 className="text-lg font-semibold text-oneshot-text mb-3">
                Battle Rules
              </h3>
              <ul className="space-y-2">
                {selectedBattle.rules.map((rule, index) => (
                  <li key={index} className="flex items-start space-x-2 text-oneshot-text-muted">
                    <span className="text-oneshot-primary mt-1">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </PremiumModal>
    </div>
  );
};

export default CrewBattles;
