import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';

interface Tournament {
  id: string;
  name: string;
  description: string;
  venue_id: string;
  venue_name: string;
  venue_address: string;
  start_date: string;
  end_date: string;
  registration_deadline: string;
  entry_fee: number;
  prize_pool: number;
  max_participants: number;
  current_participants: number;
  format: string;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  rules: any;
  bracket_data: any;
  is_public: boolean;
  created_at: string;
}

const Tournaments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'active' | 'completed'>('upcoming');
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  // Fetch tournaments from API
  const { data: tournamentsData, isLoading, error } = useQuery({
    queryKey: ['tournaments'],
    queryFn: () => apiService.getTournaments(),
  });

  const tournaments: Tournament[] = tournamentsData?.data || [];

  // Filter tournaments based on active tab
  const filteredTournaments = tournaments.filter(tournament => {
    switch (activeTab) {
      case 'upcoming':
        return tournament.status === 'upcoming';
      case 'active':
        return tournament.status === 'active';
      case 'completed':
        return tournament.status === 'completed';
      default:
        return true;
    }
  });

  // Register for tournament mutation
  const registerMutation = useMutation({
    mutationFn: (tournamentId: string) => apiService.registerForTournament(tournamentId),
    onSuccess: () => {
      showSuccess('Successfully registered for tournament!');
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to register for tournament');
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-500';
      case 'active': return 'bg-green-500';
      case 'completed': return 'bg-oneshot-text-muted';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-oneshot-text-muted';
    }
  };

  const getTypeIcon = (format: string) => {
    switch (format) {
      case 'single_elimination': return '👤';
      case 'double_elimination': return '👥';
      case 'round_robin': return '👥👥';
      default: return '🎯';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isRegistrationOpen = (tournament: Tournament) => {
    const now = new Date();
    const deadline = new Date(tournament.registration_deadline);
    return now < deadline && tournament.current_participants < tournament.max_participants;
  };

  const handleRegister = (tournamentId: string) => {
    registerMutation.mutate(tournamentId);
  };

  const handleViewDetails = (tournament: Tournament) => {
    setSelectedTournament(tournament);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-oneshot-primary"></div>
            <span className="ml-3">Loading tournaments...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">❌</div>
            <h3 className="text-xl font-bold mb-2">Error Loading Tournaments</h3>
            <p className="text-oneshot-text-muted">Please try again later</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">🏆 Tournaments</h1>
          <p className="text-oneshot-text-muted text-sm sm:text-base lg:text-lg">Compete for glory and big prizes</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-oneshot-card rounded-lg p-1 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors ${
              activeTab === 'upcoming'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            <span className="hidden sm:inline">Upcoming</span>
            <span className="sm:hidden">Upcoming</span>
            <span className="ml-1">({tournaments.filter(t => t.status === 'upcoming').length})</span>
          </button>
          <button
            onClick={() => setActiveTab('active')}
            className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors ${
              activeTab === 'active'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            <span className="hidden sm:inline">Active</span>
            <span className="sm:hidden">Active</span>
            <span className="ml-1">({tournaments.filter(t => t.status === 'active').length})</span>
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors ${
              activeTab === 'completed'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            <span className="hidden sm:inline">Completed</span>
            <span className="sm:hidden">Done</span>
            <span className="ml-1">({tournaments.filter(t => t.status === 'completed').length})</span>
          </button>
        </div>

        {/* Tournaments List */}
        <div className="space-y-4">
          {filteredTournaments.map((tournament) => (
            <div key={tournament.id} className="bg-oneshot-card p-4 rounded-lg">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg">{tournament.name}</h3>
                  <p className="text-oneshot-text-muted text-sm">{tournament.description}</p>
                  <p className="text-oneshot-text-muted text-sm">
                    {tournament.venue_name} • {tournament.venue_address}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{getTypeIcon(tournament.format)}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${getStatusColor(tournament.status)}`}>
                    {tournament.status.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4">
                <div className="text-center">
                  <div className="text-lg sm:text-xl font-bold text-oneshot-primary">₦{tournament.entry_fee.toLocaleString()}</div>
                  <div className="text-xs text-oneshot-text-muted">Entry Fee</div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-xl font-bold text-oneshot-accent">₦{tournament.prize_pool.toLocaleString()}</div>
                  <div className="text-xs text-oneshot-text-muted">Prize Pool</div>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Participants</span>
                  <span>{tournament.current_participants}/{tournament.max_participants}</span>
                </div>
                <div className="w-full bg-oneshot-bg rounded-full h-2">
                  <div 
                    className="bg-oneshot-primary h-2 rounded-full"
                    style={{ width: `${(tournament.current_participants / tournament.max_participants) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-oneshot-text-muted">
                  Starts: {formatDate(tournament.start_date)}
                </div>
                <div className="text-sm font-bold text-oneshot-primary">
                  {tournament.format.replace('_', ' ').toUpperCase()}
                </div>
              </div>

              <div className="text-sm text-oneshot-text-muted mb-4">
                Registration closes: {formatDateTime(tournament.registration_deadline)}
              </div>

              <div className="flex space-x-2">
                {tournament.status === 'upcoming' && isRegistrationOpen(tournament) && (
                  <button 
                    onClick={() => handleRegister(tournament.id)}
                    disabled={registerMutation.isPending}
                    className="flex-1 bg-oneshot-primary text-oneshot-bg py-2 rounded font-bold hover:bg-green-400 disabled:opacity-50 transition-colors"
                  >
                    {registerMutation.isPending ? 'Registering...' : 'Register Now'}
                  </button>
                )}
                {tournament.status === 'upcoming' && !isRegistrationOpen(tournament) && (
                  <div className="flex-1 bg-oneshot-text-muted text-oneshot-bg py-2 rounded font-bold text-center">
                    {tournament.current_participants >= tournament.max_participants ? 'Full' : 'Registration Closed'}
                  </div>
                )}
                {tournament.status === 'active' && (
                  <button className="flex-1 bg-green-400 text-oneshot-bg py-2 rounded font-bold">
                    View Bracket
                  </button>
                )}
                <button 
                  onClick={() => handleViewDetails(tournament)}
                  className="flex-1 bg-oneshot-accent text-oneshot-bg py-2 rounded font-bold"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredTournaments.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-xl font-bold mb-2">No {activeTab} tournaments</h3>
            <p className="text-oneshot-text-muted">
              {activeTab === 'upcoming' 
                ? "Check back later for new tournaments!"
                : `Your ${activeTab} tournaments will appear here.`
              }
            </p>
          </div>
        )}

        {/* Tournament Details Modal */}
        {selectedTournament && (
          <TournamentDetailsModal 
            tournament={selectedTournament}
            onClose={() => setSelectedTournament(null)}
            onRegister={() => {
              handleRegister(selectedTournament.id);
              setSelectedTournament(null);
            }}
            isRegistering={registerMutation.isPending}
          />
        )}
      </div>
    </div>
  );
};

// Tournament Details Modal Component
interface TournamentDetailsModalProps {
  tournament: Tournament;
  onClose: () => void;
  onRegister: () => void;
  isRegistering: boolean;
}

const TournamentDetailsModal: React.FC<TournamentDetailsModalProps> = ({ 
  tournament, 
  onClose, 
  onRegister, 
  isRegistering 
}) => {
  const [showParticipants, setShowParticipants] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  const fetchParticipants = async () => {
    setLoadingParticipants(true);
    try {
      const response = await apiService.getTournamentParticipants(parseInt(tournament.id));
      setParticipants(response.data);
    } catch (error) {
      console.error('Failed to fetch participants:', error);
    } finally {
      setLoadingParticipants(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric',
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      weekday: 'long', 
      year: 'numeric',
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isRegistrationOpen = () => {
    const now = new Date();
    const deadline = new Date(tournament.registration_deadline);
    return now < deadline && tournament.current_participants < tournament.max_participants;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-oneshot-card rounded-xl p-4 sm:p-6 w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">{tournament.name}</h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 bg-oneshot-bg rounded-full flex items-center justify-center hover:bg-oneshot-primary/20 transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="font-bold mb-2">Description</h4>
            <p className="text-oneshot-text-muted text-sm">{tournament.description}</p>
          </div>

          <div>
            <h4 className="font-bold mb-2">Venue</h4>
            <p className="text-oneshot-text-muted text-sm">
              {tournament.venue_name}<br />
              {tournament.venue_address}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-bold mb-2">Start Date</h4>
              <p className="text-oneshot-text-muted text-sm">{formatDate(tournament.start_date)}</p>
            </div>
            <div>
              <h4 className="font-bold mb-2">End Date</h4>
              <p className="text-oneshot-text-muted text-sm">{formatDate(tournament.end_date)}</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-2">Registration Deadline</h4>
            <p className="text-oneshot-text-muted text-sm">{formatDateTime(tournament.registration_deadline)}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-bold mb-2">Entry Fee</h4>
              <p className="text-oneshot-primary font-bold">₦{tournament.entry_fee.toLocaleString()}</p>
            </div>
            <div>
              <h4 className="font-bold mb-2">Prize Pool</h4>
              <p className="text-oneshot-accent font-bold">₦{tournament.prize_pool.toLocaleString()}</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-2">Participants</h4>
            <p className="text-oneshot-text-muted text-sm">
              {tournament.current_participants} / {tournament.max_participants}
            </p>
            <div className="w-full bg-oneshot-bg rounded-full h-2 mt-2">
              <div 
                className="bg-oneshot-primary h-2 rounded-full"
                style={{ width: `${(tournament.current_participants / tournament.max_participants) * 100}%` }}
              ></div>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-2">Format</h4>
            <p className="text-oneshot-text-muted text-sm">
              {tournament.format.replace('_', ' ').toUpperCase()}
            </p>
          </div>

          {tournament.rules && (
            <div>
              <h4 className="font-bold mb-2">Rules</h4>
              <div className="text-oneshot-text-muted text-sm">
                {typeof tournament.rules === 'string' ? tournament.rules : JSON.stringify(tournament.rules)}
              </div>
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            {tournament.status === 'upcoming' && isRegistrationOpen() && (
              <button
                onClick={onRegister}
                disabled={isRegistering}
                className="flex-1 py-3 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold hover:bg-green-400 disabled:opacity-50 transition-colors"
              >
                {isRegistering ? 'Registering...' : 'Register Now'}
              </button>
            )}
            <button
              onClick={() => {
                setShowParticipants(!showParticipants);
                if (!showParticipants && participants.length === 0) {
                  fetchParticipants();
                }
              }}
              className="flex-1 py-3 bg-oneshot-accent text-oneshot-bg rounded-lg font-bold hover:bg-orange-500 transition-colors"
            >
              {showParticipants ? 'Hide' : 'View'} Participants
            </button>
          </div>

          {showParticipants && (
            <div className="mt-4">
              <h4 className="font-bold mb-3">Participants ({participants.length})</h4>
              {loadingParticipants ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-oneshot-primary mx-auto"></div>
                </div>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {participants.map((participant: any) => (
                    <div key={participant.id} className="flex items-center space-x-3 p-2 bg-oneshot-bg rounded-lg">
                      <span className="text-lg">{participant.avatar}</span>
                      <div className="flex-1">
                        <div className="font-medium">{participant.nickname}</div>
                        <div className="text-xs text-oneshot-text-muted">
                          Level {participant.profile?.level} • {participant.skill_level}
                        </div>
                      </div>
                      {participant.seed && (
                        <div className="text-xs bg-oneshot-primary/20 text-oneshot-primary px-2 py-1 rounded">
                          #{participant.seed}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tournaments;