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
  UsersIcon,
  TrophyIcon,
  CalendarIcon,
  MapPinIcon,
  ClockIcon,
  CurrencyDollarIcon,
  FireIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlusIcon,
  EyeIcon,
  PlayIcon,
  PauseIcon,
  StopIcon,
  UserPlusIcon,
  UserMinusIcon,
  ChatBubbleLeftIcon,
  ShareIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ChevronRightIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import { 
  UsersIcon as UsersSolidIcon,
  TrophyIcon as TrophySolidIcon,
  FireIcon as FireSolidIcon,
  StarIcon as StarSolidIcon,
  HeartIcon as HeartSolidIcon,
  ChatBubbleLeftIcon as ChatBubbleLeftSolidIcon
} from '@heroicons/react/24/solid';

interface CrewWar {
  id: string;
  name: string;
  description: string;
  type: 'elimination' | 'round_robin' | 'bracket' | 'crew_battle';
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  entryFee: number;
  prizePool: number;
  maxCrews: number;
  currentCrews: number;
  startDate: string;
  endDate: string;
  venue: {
    id: string;
    name: string;
    address: string;
  };
  gameType: string;
  rules: string[];
  requirements: {
    minMembers: number;
    maxMembers: number;
    skillLevel: string;
    verificationRequired: boolean;
  };
  participants: CrewWarParticipant[];
  brackets?: CrewWarBracket[];
  results?: CrewWarResult[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface CrewWarParticipant {
  id: string;
  crewId: string;
  crewName: string;
  crewAvatar: string;
  members: CrewWarMember[];
  captain: CrewWarMember;
  registeredAt: string;
  status: 'registered' | 'active' | 'eliminated' | 'disqualified';
  wins: number;
  losses: number;
  points: number;
}

interface CrewWarMember {
  id: string;
  nickname: string;
  avatar: string;
  skillLevel: string;
  role: 'captain' | 'member' | 'substitute';
  isActive: boolean;
}

interface CrewWarBracket {
  id: string;
  round: number;
  matches: CrewWarMatch[];
  status: 'upcoming' | 'active' | 'completed';
}

interface CrewWarMatch {
  id: string;
  crew1: CrewWarParticipant;
  crew2: CrewWarParticipant;
  status: 'upcoming' | 'active' | 'completed';
  winner?: CrewWarParticipant;
  score: {
    crew1: number;
    crew2: number;
  };
  scheduledAt: string;
  completedAt?: string;
}

interface CrewWarResult {
  position: number;
  crew: CrewWarParticipant;
  prize: number;
  points: number;
}

const CrewWarsSystem: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [selectedWar, setSelectedWar] = useState<CrewWar | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'active' | 'completed'>('upcoming');
  const [filterType, setFilterType] = useState<string>('all');

  // Fetch crew wars
  const { data: crewWars, isLoading: warsLoading } = useQuery({
    queryKey: ['crew-wars', activeTab, filterType],
    queryFn: async () => {
      const response = await apiService.get('/crew-wars', {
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

  // Register for crew war mutation
  const registerMutation = useMutation({
    mutationFn: async (warId: string) => {
      const response = await apiService.post(`/crew-wars/${warId}/register`);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Successfully registered for crew war!');
      queryClient.invalidateQueries({ queryKey: ['crew-wars'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to register for crew war');
    }
  });

  // Unregister from crew war mutation
  const unregisterMutation = useMutation({
    mutationFn: async (warId: string) => {
      const response = await apiService.post(`/crew-wars/${warId}/unregister`);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Successfully unregistered from crew war');
      queryClient.invalidateQueries({ queryKey: ['crew-wars'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to unregister from crew war');
    }
  });

  // Handle registration
  const handleRegister = (warId: string) => {
    registerMutation.mutate(warId);
  };

  // Handle unregistration
  const handleUnregister = (warId: string) => {
    unregisterMutation.mutate(warId);
  };

  // Check if user's crew is registered
  const isRegistered = (war: CrewWar) => {
    if (!userCrew) return false;
    return war.participants.some(p => p.crewId === userCrew.id);
  };

  // Get war type display
  const getWarTypeDisplay = (type: string) => {
    switch (type) {
      case 'elimination': return 'Elimination';
      case 'round_robin': return 'Round Robin';
      case 'bracket': return 'Bracket';
      case 'crew_battle': return 'Crew Battle';
      default: return type;
    }
  };

  // Get war status color
  const getWarStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-500';
      case 'active': return 'bg-green-500';
      case 'completed': return 'bg-gray-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // Get war status display
  const getWarStatusDisplay = (status: string) => {
    switch (status) {
      case 'upcoming': return 'Upcoming';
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

  // Get time until start
  const getTimeUntilStart = (startDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const diff = start.getTime() - now.getTime();
    
    if (diff <= 0) return 'Started';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  if (warsLoading) {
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
            <TrophySolidIcon className="w-12 h-12 text-oneshot-primary" />
            <FireSolidIcon className="w-6 h-6 text-orange-500 absolute -top-1 -right-1" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-oneshot-text mb-2">
          Crew Wars
        </h1>
        <p className="text-oneshot-text-muted">
          Battle it out in epic crew vs crew competitions
        </p>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex space-x-2">
          <AnimatedButton
            variant={activeTab === 'upcoming' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('upcoming')}
            size="sm"
          >
            Upcoming
          </AnimatedButton>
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
        </div>

        <div className="flex space-x-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
          >
            <option value="all">All Types</option>
            <option value="elimination">Elimination</option>
            <option value="round_robin">Round Robin</option>
            <option value="bracket">Bracket</option>
            <option value="crew_battle">Crew Battle</option>
          </select>

          {userCrew && (
            <AnimatedButton
              variant="primary"
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Create War</span>
            </AnimatedButton>
          )}
        </div>
      </div>

      {/* Crew Wars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {crewWars?.map((war: CrewWar) => (
          <motion.div
            key={war.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedWar(war);
                setShowDetailsModal(true);
              }}
            >
              {/* War Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-oneshot-text mb-1">
                    {war.name}
                  </h3>
                  <div className="flex items-center space-x-2 mb-2">
                    <PremiumBadge 
                      variant="secondary" 
                      size="sm"
                      className={getWarStatusColor(war.status)}
                    >
                      {getWarStatusDisplay(war.status)}
                    </PremiumBadge>
                    <PremiumBadge variant="outline" size="sm">
                      {getWarTypeDisplay(war.type)}
                    </PremiumBadge>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold text-oneshot-primary">
                    ₦{war.prizePool.toLocaleString()}
                  </div>
                  <div className="text-xs text-oneshot-text-muted">Prize Pool</div>
                </div>
              </div>

              {/* War Details */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center space-x-2 text-sm">
                  <CalendarIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    {formatDate(war.startDate)}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2 text-sm">
                  <MapPinIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    {war.venue.name}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2 text-sm">
                  <PoolIcons.Target className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    {war.gameType}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2 text-sm">
                  <UsersIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    {war.currentCrews}/{war.maxCrews} crews
                  </span>
                </div>
              </div>

              {/* Entry Fee */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <CurrencyDollarIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-sm text-oneshot-text">
                    Entry: ₦{war.entryFee.toLocaleString()}
                  </span>
                </div>
                
                {war.status === 'upcoming' && (
                  <div className="text-sm text-oneshot-text-muted">
                    Starts in {getTimeUntilStart(war.startDate)}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <AnimatedButton
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedWar(war);
                    setShowDetailsModal(true);
                  }}
                  className="flex-1"
                >
                  <EyeIcon className="w-4 h-4 mr-1" />
                  View Details
                </AnimatedButton>
                
                {userCrew && war.status === 'upcoming' && (
                  <AnimatedButton
                    variant={isRegistered(war) ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isRegistered(war)) {
                        handleUnregister(war.id);
                      } else {
                        handleRegister(war.id);
                      }
                    }}
                    disabled={registerMutation.isPending || unregisterMutation.isPending}
                    className="flex-1"
                  >
                    {registerMutation.isPending || unregisterMutation.isPending ? (
                      <PremiumLoadingSpinner size="sm" />
                    ) : isRegistered(war) ? (
                      <>
                        <UserMinusIcon className="w-4 h-4 mr-1" />
                        Unregister
                      </>
                    ) : (
                      <>
                        <UserPlusIcon className="w-4 h-4 mr-1" />
                        Register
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
      {crewWars?.length === 0 && (
        <div className="text-center py-12">
          <TrophyIcon className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">
            No crew wars found
          </h3>
          <p className="text-oneshot-text-muted mb-4">
            {activeTab === 'upcoming' 
              ? 'No upcoming crew wars at the moment'
              : activeTab === 'active'
              ? 'No active crew wars right now'
              : 'No completed crew wars yet'
            }
          </p>
          {userCrew && (
            <AnimatedButton
              variant="primary"
              onClick={() => setShowCreateModal(true)}
            >
              Create First War
            </AnimatedButton>
          )}
        </div>
      )}

      {/* Details Modal */}
      <PremiumModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Crew War Details"
        size="lg"
      >
        {selectedWar && (
          <div className="space-y-6">
            {/* War Info */}
            <div className="text-center">
              <h2 className="text-2xl font-bold text-oneshot-text mb-2">
                {selectedWar.name}
              </h2>
              <p className="text-oneshot-text-muted mb-4">
                {selectedWar.description}
              </p>
              <div className="flex justify-center space-x-4">
                <PremiumBadge 
                  variant="secondary"
                  className={getWarStatusColor(selectedWar.status)}
                >
                  {getWarStatusDisplay(selectedWar.status)}
                </PremiumBadge>
                <PremiumBadge variant="outline">
                  {getWarTypeDisplay(selectedWar.type)}
                </PremiumBadge>
              </div>
            </div>

            {/* Prize Pool */}
            <div className="text-center">
              <div className="text-4xl font-bold text-oneshot-primary mb-2">
                ₦{selectedWar.prizePool.toLocaleString()}
              </div>
              <div className="text-oneshot-text-muted">Total Prize Pool</div>
            </div>

            {/* War Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-oneshot-text">
                  {selectedWar.currentCrews}/{selectedWar.maxCrews}
                </div>
                <div className="text-sm text-oneshot-text-muted">Crews Registered</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-oneshot-text">
                  ₦{selectedWar.entryFee.toLocaleString()}
                </div>
                <div className="text-sm text-oneshot-text-muted">Entry Fee</div>
              </div>
            </div>

            {/* Schedule */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-oneshot-text">Schedule</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <CalendarIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    Start: {formatDate(selectedWar.startDate)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CalendarIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    End: {formatDate(selectedWar.endDate)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPinIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text">
                    Venue: {selectedWar.venue.name}
                  </span>
                </div>
              </div>
            </div>

            {/* Rules */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-oneshot-text">Rules</h3>
              <ul className="space-y-1">
                {selectedWar.rules.map((rule, index) => (
                  <li key={index} className="flex items-start space-x-2 text-sm">
                    <CheckCircleIcon className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-oneshot-text">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Requirements */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-oneshot-text">Requirements</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-oneshot-text-muted">Min Members</div>
                  <div className="text-oneshot-text font-semibold">
                    {selectedWar.requirements.minMembers}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Max Members</div>
                  <div className="text-oneshot-text font-semibold">
                    {selectedWar.requirements.maxMembers}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Skill Level</div>
                  <div className="text-oneshot-text font-semibold">
                    {selectedWar.requirements.skillLevel}
                  </div>
                </div>
                <div>
                  <div className="text-oneshot-text-muted">Verification</div>
                  <div className="text-oneshot-text font-semibold">
                    {selectedWar.requirements.verificationRequired ? 'Required' : 'Not Required'}
                  </div>
                </div>
              </div>
            </div>

            {/* Participants */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-oneshot-text">Participants</h3>
              <div className="space-y-2">
                {selectedWar.participants.map((participant) => (
                  <div key={participant.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                        <UsersIcon className="w-5 h-5 text-oneshot-primary" />
                      </div>
                      <div>
                        <div className="font-semibold text-oneshot-text">
                          {participant.crewName}
                        </div>
                        <div className="text-sm text-oneshot-text-muted">
                          {participant.members.length} members
                        </div>
                      </div>
                    </div>
                    <PremiumBadge 
                      variant="secondary"
                      size="sm"
                      className={getWarStatusColor(participant.status)}
                    >
                      {participant.status}
                    </PremiumBadge>
                  </div>
                ))}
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
              
              {userCrew && selectedWar.status === 'upcoming' && (
                <AnimatedButton
                  variant={isRegistered(selectedWar) ? 'secondary' : 'primary'}
                  onClick={() => {
                    if (isRegistered(selectedWar)) {
                      handleUnregister(selectedWar.id);
                    } else {
                      handleRegister(selectedWar.id);
                    }
                  }}
                  disabled={registerMutation.isPending || unregisterMutation.isPending}
                  className="flex-1"
                >
                  {registerMutation.isPending || unregisterMutation.isPending ? (
                    <PremiumLoadingSpinner size="sm" />
                  ) : isRegistered(selectedWar) ? (
                    'Unregister'
                  ) : (
                    'Register'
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

export default CrewWarsSystem;
