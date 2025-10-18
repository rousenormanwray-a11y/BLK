import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { PoolIcons } from '../icons/PoolIcons';
import TournamentBracket from './TournamentBracket';
import TournamentBooking from './TournamentBooking';
import LiveTournamentDashboard from './LiveTournamentDashboard';
import TournamentSpectator from './TournamentSpectator';
import TournamentAnalytics from './TournamentAnalytics';

interface CrewTournament {
  id: number;
  title: string;
  description: string;
  tournament_type: 'crew_war' | 'trybe_war' | 'crew_vs_crew' | 'multi_crew';
  format: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
  game_type: '8ball' | '9ball' | '10ball' | 'snooker' | 'carom' | 'mixed';
  organizing_crew_id: number;
  created_by_user_id: string;
  max_crews: number;
  max_members_per_crew: number;
  entry_fee: number;
  prize_pool: number;
  proposed_dates: string[];
  proposed_venues: string[];
  voting_deadline: string;
  registration_deadline: string;
  selected_venue_id?: string;
  selected_table_id?: string;
  selected_date?: string;
  start_time?: string;
  end_time?: string;
  venue_attendant_id?: string;
  admin_id?: string;
  status: 'draft' | 'voting' | 'confirmed' | 'ongoing' | 'completed' | 'cancelled';
  total_votes: number;
  voting_results?: any;
  created_at: string;
  updated_at: string;
  organizingCrew?: {
    id: number;
    name: string;
  };
  creator?: {
    id: string;
    nickname: string;
  };
  selectedVenue?: {
    id: string;
    name: string;
  };
  selectedTable?: {
    id: string;
    name: string;
  };
  venueAttendant?: {
    id: string;
    nickname: string;
  };
  admin?: {
    id: string;
    nickname: string;
  };
  participants?: any[];
  votes?: any[];
}

interface Crew {
  id: number;
  name: string;
  description: string;
  max_members: number;
  owner_id: string;
  is_private: boolean;
  status: string;
}

interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
}

const CrewTournaments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'my-tournaments' | 'all-tournaments' | 'create' | 'voting' | 'participants' | 'bracket' | 'booking' | 'live' | 'spectate' | 'analytics'>('my-tournaments');
  const [selectedTournament, setSelectedTournament] = useState<CrewTournament | null>(null);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    tournament_type: 'crew_war' as const,
    format: 'single_elimination' as const,
    game_type: '8ball' as const,
    organizing_crew_id: 0,
    max_crews: 8,
    max_members_per_crew: 5,
    entry_fee: 0,
    proposed_dates: [] as string[],
    proposed_venues: [] as string[],
    voting_deadline: '',
    registration_deadline: ''
  });
  const [voteForm, setVoteForm] = useState({
    vote_type: 'both' as 'date' | 'venue' | 'both',
    voted_date: '',
    voted_time: '',
    voted_venue_id: '',
    voted_table_id: ''
  });
  
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch user profile
  const { data: profileData } = useQuery({
    queryKey: ['profile'],
    queryFn: () => apiService.getProfile(),
  });

  // Fetch crews for the user
  const { data: crewsData } = useQuery({
    queryKey: ['crews'],
    queryFn: () => apiService.getCrews(),
  });

  // Fetch venues for tournament creation
  const { data: venuesData } = useQuery({
    queryKey: ['venues'],
    queryFn: () => apiService.getVenues(),
  });

  // Fetch crew tournaments
  const { data: tournamentsData, isLoading: tournamentsLoading, error: tournamentsError } = useQuery({
    queryKey: ['crew-tournaments'],
    queryFn: () => apiService.getCrewTournaments(),
  });

  const crews: Crew[] = crewsData?.data || [];
  const venues: Venue[] = venuesData?.data || [];
  const tournaments: CrewTournament[] = tournamentsData?.data || [];

  // Filter tournaments based on active tab
  const filteredTournaments = tournaments.filter(tournament => {
    switch (activeTab) {
      case 'my-tournaments':
        return tournament.organizing_crew_id && crews.some(crew => crew.id === tournament.organizing_crew_id);
      case 'all-tournaments':
        return true;
      case 'voting':
        return tournament.status === 'voting';
      case 'participants':
        return tournament.participants && tournament.participants.length > 0;
      default:
        return true;
    }
  });

  // Create tournament mutation
  const createTournamentMutation = useMutation({
    mutationFn: (tournamentData: typeof createForm) => apiService.createCrewTournament(tournamentData),
    onSuccess: () => {
      showSuccess('Tournament created successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-tournaments'] });
      setCreateForm({
        title: '',
        description: '',
        tournament_type: 'crew_war',
        format: 'single_elimination',
        game_type: '8ball',
        organizing_crew_id: 0,
        max_crews: 8,
        max_members_per_crew: 5,
        entry_fee: 0,
        proposed_dates: [],
        proposed_venues: [],
        voting_deadline: '',
        registration_deadline: ''
      });
      setActiveTab('my-tournaments');
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to create tournament');
    }
  });

  // Vote on tournament mutation
  const voteTournamentMutation = useMutation({
    mutationFn: ({ tournamentId, voteData }: { tournamentId: number; voteData: typeof voteForm }) => 
      apiService.voteOnTournament(tournamentId, voteData),
    onSuccess: () => {
      showSuccess('Vote recorded successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-tournaments'] });
      setVoteForm({
        vote_type: 'both' as 'date' | 'venue' | 'both',
        voted_date: '',
        voted_time: '',
        voted_venue_id: '',
        voted_table_id: ''
      });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to record vote');
    }
  });

  // Register crew for tournament mutation
  const registerCrewMutation = useMutation({
    mutationFn: ({ tournamentId, crewId }: { tournamentId: number; crewId: number }) => 
      apiService.registerCrewForTournament(tournamentId, crewId),
    onSuccess: () => {
      showSuccess('Crew registered successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-tournaments'] });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to register crew');
    }
  });

  // Finalize voting mutation
  const finalizeVotingMutation = useMutation({
    mutationFn: (tournamentId: number) => apiService.finalizeTournamentVoting(tournamentId),
    onSuccess: () => {
      showSuccess('Voting finalized successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-tournaments'] });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to finalize voting');
    }
  });

  // Assign management mutation
  const assignManagementMutation = useMutation({
    mutationFn: ({ tournamentId, managementData }: { tournamentId: number; managementData: any }) => 
      apiService.assignTournamentManagement(tournamentId, managementData),
    onSuccess: () => {
      showSuccess('Management assigned successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-tournaments'] });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to assign management');
    }
  });

  const handleCreateTournament = () => {
    if (!createForm.title || !createForm.description || !createForm.organizing_crew_id) {
      showError('Please fill in all required fields');
      return;
    }

    if (createForm.proposed_dates.length === 0 || createForm.proposed_venues.length === 0) {
      showError('Please add at least one proposed date and venue');
      return;
    }

    createTournamentMutation.mutate(createForm);
  };

  const handleVote = (tournamentId: number) => {
    if (!voteForm.voted_date && !voteForm.voted_venue_id) {
      showError('Please select at least one option to vote on');
      return;
    }

    voteTournamentMutation.mutate({ tournamentId, voteData: voteForm });
  };

  const handleRegisterCrew = (tournamentId: number, crewId: number) => {
    registerCrewMutation.mutate({ tournamentId, crewId });
  };

  const handleFinalizeVoting = (tournamentId: number) => {
    finalizeVotingMutation.mutate(tournamentId);
  };

  const handleAssignManagement = (tournamentId: number, managementData: any) => {
    assignManagementMutation.mutate({ tournamentId, managementData });
  };

  const getTournamentTypeIcon = (type: string) => {
    switch (type) {
      case 'crew_war': return '⚔️';
      case 'trybe_war': return '🏆';
      case 'crew_vs_crew': return '🥊';
      case 'multi_crew': return '🎯';
      default: return '🏆';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'voting': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'ongoing': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (tournamentsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (tournamentsError) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error loading tournaments: {tournamentsError instanceof Error ? tournamentsError.message : 'Unknown error'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Crew Tournaments</h2>
          <p className="text-gray-600">Manage crew wars, trybe wars, and multi-crew tournaments</p>
        </div>
        <button
          onClick={() => setActiveTab('create')}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create Tournament
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'my-tournaments', label: 'My Tournaments' },
            { key: 'all-tournaments', label: 'All Tournaments' },
            { key: 'voting', label: 'Voting Open' },
            { key: 'participants', label: 'Participants' },
            { key: 'bracket', label: 'Bracket' },
            { key: 'booking', label: 'Booking' },
            { key: 'live', label: 'Live' },
            { key: 'spectate', label: 'Spectate' },
            { key: 'analytics', label: 'Analytics' },
            { key: 'create', label: 'Create' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'create' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Create New Tournament</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tournament Title *
              </label>
              <input
                type="text"
                value={createForm.title}
                onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter tournament title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Organizing Crew *
              </label>
              <select
                value={createForm.organizing_crew_id}
                onChange={(e) => setCreateForm({ ...createForm, organizing_crew_id: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={0}>Select a crew</option>
                {crews.map((crew) => (
                  <option key={crew.id} value={crew.id}>
                    {crew.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tournament Type *
              </label>
              <select
                value={createForm.tournament_type}
                onChange={(e) => setCreateForm({ ...createForm, tournament_type: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="crew_war">Crew War</option>
                <option value="trybe_war">Trybe War</option>
                <option value="crew_vs_crew">Crew vs Crew</option>
                <option value="multi_crew">Multi-Crew</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Game Type *
              </label>
              <select
                value={createForm.game_type}
                onChange={(e) => setCreateForm({ ...createForm, game_type: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="8ball">8-Ball</option>
                <option value="9ball">9-Ball</option>
                <option value="10ball">10-Ball</option>
                <option value="snooker">Snooker</option>
                <option value="carom">Carom</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Format *
              </label>
              <select
                value={createForm.format}
                onChange={(e) => setCreateForm({ ...createForm, format: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="single_elimination">Single Elimination</option>
                <option value="double_elimination">Double Elimination</option>
                <option value="round_robin">Round Robin</option>
                <option value="swiss">Swiss</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Crews *
              </label>
              <input
                type="number"
                min="2"
                max="16"
                value={createForm.max_crews}
                onChange={(e) => setCreateForm({ ...createForm, max_crews: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Members per Crew *
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={createForm.max_members_per_crew}
                onChange={(e) => setCreateForm({ ...createForm, max_members_per_crew: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Entry Fee (NGN) *
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={createForm.entry_fee}
                onChange={(e) => setCreateForm({ ...createForm, entry_fee: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe the tournament rules, format, and any special requirements"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Voting Deadline *
              </label>
              <input
                type="datetime-local"
                value={createForm.voting_deadline}
                onChange={(e) => setCreateForm({ ...createForm, voting_deadline: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registration Deadline *
              </label>
              <input
                type="datetime-local"
                value={createForm.registration_deadline}
                onChange={(e) => setCreateForm({ ...createForm, registration_deadline: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-4">
            <button
              onClick={() => setActiveTab('my-tournaments')}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateTournament}
              disabled={createTournamentMutation.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {createTournamentMutation.isPending ? 'Creating...' : 'Create Tournament'}
            </button>
          </div>
        </div>
      )}

      {/* Bracket Management */}
      {activeTab === 'bracket' && selectedTournament && (
        <TournamentBracket 
          tournamentId={selectedTournament.id} 
          tournament={selectedTournament}
        />
      )}

      {/* Tournament Booking */}
      {activeTab === 'booking' && selectedTournament && (
        <TournamentBooking 
          tournamentId={selectedTournament.id} 
          tournament={selectedTournament}
        />
      )}

      {/* Live Tournament Dashboard */}
      {activeTab === 'live' && selectedTournament && (
        <LiveTournamentDashboard 
          tournamentId={selectedTournament.id} 
          tournament={selectedTournament}
        />
      )}

      {/* Tournament Spectator Mode */}
      {activeTab === 'spectate' && selectedTournament && (
        <TournamentSpectator 
          tournamentId={selectedTournament.id} 
          tournament={selectedTournament}
        />
      )}

      {/* Tournament Analytics */}
      {activeTab === 'analytics' && selectedTournament && (
        <TournamentAnalytics 
          tournamentId={selectedTournament.id} 
          tournament={selectedTournament}
        />
      )}

      {/* Tournament List */}
      {activeTab !== 'create' && activeTab !== 'bracket' && activeTab !== 'booking' && activeTab !== 'live' && activeTab !== 'spectate' && activeTab !== 'analytics' && (
        <div className="space-y-4">
          {filteredTournaments.length === 0 ? (
            <div className="text-center py-8">
              <PoolIcons.Trophy className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No tournaments found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {activeTab === 'my-tournaments' 
                  ? 'You haven\'t created any tournaments yet.'
                  : 'No tournaments match your current filter.'}
              </p>
            </div>
          ) : (
            filteredTournaments.map((tournament) => (
              <div key={tournament.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-2xl">{getTournamentTypeIcon(tournament.tournament_type)}</span>
                      <h3 className="text-lg font-semibold text-gray-900">{tournament.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(tournament.status)}`}>
                        {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{tournament.description}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Type:</span>
                        <p className="text-gray-600">{tournament.tournament_type.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Game:</span>
                        <p className="text-gray-600">{tournament.game_type}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Format:</span>
                        <p className="text-gray-600">{tournament.format.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Entry Fee:</span>
                        <p className="text-gray-600">₦{tournament.entry_fee.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Max Crews:</span>
                        <p className="text-gray-600">{tournament.max_crews}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Prize Pool:</span>
                        <p className="text-gray-600">₦{tournament.prize_pool.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Votes:</span>
                        <p className="text-gray-600">{tournament.total_votes}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Organizer:</span>
                        <p className="text-gray-600">{tournament.organizingCrew?.name || 'Unknown'}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-2 ml-4">
                    <button
                      onClick={() => setSelectedTournament(tournament)}
                      className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                    >
                      View Details
                    </button>
                    
                    <button
                      onClick={() => {
                        setSelectedTournament(tournament);
                        setActiveTab('spectate');
                      }}
                      className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                    >
                      🎥 Spectate
                    </button>
                    
                    <button
                      onClick={() => {
                        setSelectedTournament(tournament);
                        setActiveTab('analytics');
                      }}
                      className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                    >
                      📊 Analytics
                    </button>
                    
                    {tournament.status === 'ongoing' && (
                      <>
                        <button
                          onClick={() => {
                            setSelectedTournament(tournament);
                            setActiveTab('live');
                          }}
                          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                        >
                          🔴 Live
                        </button>
                        <button
                          onClick={() => {
                            setSelectedTournament(tournament);
                            setActiveTab('bracket');
                          }}
                          className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                        >
                          Manage Bracket
                        </button>
                      </>
                    )}
                    
                    {tournament.status === 'confirmed' && (
                      <button
                        onClick={() => {
                          setSelectedTournament(tournament);
                          setActiveTab('booking');
                        }}
                        className="px-3 py-1 text-sm bg-orange-100 text-orange-700 rounded hover:bg-orange-200"
                      >
                        Book Venue
                      </button>
                    )}
                    
                    {tournament.status === 'voting' && (
                      <>
                        <button
                          onClick={() => setSelectedTournament(tournament)}
                          className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                        >
                          Vote
                        </button>
                        {/* Show finalize voting button for tournament creators/managers */}
                        {(tournament.created_by_user_id === profileData?.data?.id || tournament.venue_attendant_id === profileData?.data?.id || tournament.admin_id === profileData?.data?.id) && (
                          <button
                            onClick={() => handleFinalizeVoting(tournament.id)}
                            disabled={finalizeVotingMutation.isPending}
                            className="px-3 py-1 text-sm bg-orange-100 text-orange-700 rounded hover:bg-orange-200 disabled:opacity-50"
                          >
                            {finalizeVotingMutation.isPending ? 'Finalizing...' : 'Finalize Voting'}
                          </button>
                        )}
                      </>
                    )}
                    
                    {tournament.status === 'confirmed' && (
                      <button
                        onClick={() => {
                          const userCrew = crews.find(crew => crew.id !== tournament.organizing_crew_id);
                          if (userCrew) {
                            handleRegisterCrew(tournament.id, userCrew.id);
                          }
                        }}
                        className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                      >
                        Register
                      </button>
                    )}

                    {/* Management assignment button for tournament creators */}
                    {tournament.created_by_user_id === profileData?.data?.id && (
                      <button
                        onClick={() => setSelectedTournament(tournament)}
                        className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                      >
                        Manage
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tournament Details Modal */}
      {selectedTournament && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{selectedTournament.title}</h2>
                <button
                  onClick={() => setSelectedTournament(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <p className="text-gray-600">{selectedTournament.description}</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Tournament Details</h4>
                    <ul className="space-y-1 text-sm">
                      <li><span className="font-medium">Type:</span> {selectedTournament.tournament_type}</li>
                      <li><span className="font-medium">Game:</span> {selectedTournament.game_type}</li>
                      <li><span className="font-medium">Format:</span> {selectedTournament.format}</li>
                      <li><span className="font-medium">Max Crews:</span> {selectedTournament.max_crews}</li>
                      <li><span className="font-medium">Entry Fee:</span> ₦{selectedTournament.entry_fee.toLocaleString()}</li>
                      <li><span className="font-medium">Prize Pool:</span> ₦{selectedTournament.prize_pool.toLocaleString()}</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Voting & Registration</h4>
                    <ul className="space-y-1 text-sm">
                      <li><span className="font-medium">Voting Deadline:</span> {new Date(selectedTournament.voting_deadline).toLocaleString()}</li>
                      <li><span className="font-medium">Registration Deadline:</span> {new Date(selectedTournament.registration_deadline).toLocaleString()}</li>
                      <li><span className="font-medium">Total Votes:</span> {selectedTournament.total_votes}</li>
                      <li><span className="font-medium">Status:</span> {selectedTournament.status}</li>
                    </ul>
                  </div>
                </div>

                {selectedTournament.proposed_dates && selectedTournament.proposed_dates.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Proposed Dates</h4>
                    <ul className="space-y-1 text-sm">
                      {selectedTournament.proposed_dates.map((date, index) => (
                        <li key={index} className="text-gray-600">
                          {new Date(date).toLocaleString()}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedTournament.proposed_venues && selectedTournament.proposed_venues.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Proposed Venues</h4>
                    <ul className="space-y-1 text-sm">
                      {selectedTournament.proposed_venues.map((venueId, index) => {
                        const venue = venues.find(v => v.id === venueId);
                        return (
                          <li key={index} className="text-gray-600">
                            {venue ? venue.name : `Venue ID: ${venueId}`}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {selectedTournament.status === 'voting' && (
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Cast Your Vote</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Vote Type
                        </label>
                        <select
                          value={voteForm.vote_type}
                          onChange={(e) => setVoteForm({ ...voteForm, vote_type: e.target.value as any })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="date">Date Only</option>
                          <option value="venue">Venue Only</option>
                          <option value="both">Both Date & Venue</option>
                        </select>
                      </div>

                      {(voteForm.vote_type === 'date' || voteForm.vote_type === 'both') && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Preferred Date
                          </label>
                          <select
                            value={voteForm.voted_date}
                            onChange={(e) => setVoteForm({ ...voteForm, voted_date: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select a date</option>
                            {selectedTournament.proposed_dates?.map((date, index) => (
                              <option key={index} value={date}>
                                {new Date(date).toLocaleString()}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {(voteForm.vote_type === 'venue' || voteForm.vote_type === 'both') && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Preferred Venue
                          </label>
                          <select
                            value={voteForm.voted_venue_id}
                            onChange={(e) => setVoteForm({ ...voteForm, voted_venue_id: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select a venue</option>
                            {selectedTournament.proposed_venues?.map((venueId) => {
                              const venue = venues.find(v => v.id === venueId);
                              return (
                                <option key={venueId} value={venueId}>
                                  {venue ? venue.name : `Venue ID: ${venueId}`}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      )}

                      <button
                        onClick={() => handleVote(selectedTournament.id)}
                        disabled={voteTournamentMutation.isPending}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        {voteTournamentMutation.isPending ? 'Submitting Vote...' : 'Submit Vote'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Tournament Management Section */}
                {(selectedTournament.created_by_user_id === profileData?.data?.id || selectedTournament.venue_attendant_id === profileData?.data?.id || selectedTournament.admin_id === profileData?.data?.id) && (
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Tournament Management</h4>
                    <div className="space-y-4">
                      {selectedTournament.status === 'voting' && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                          <h5 className="font-medium text-yellow-800 mb-2">Voting Phase</h5>
                          <p className="text-sm text-yellow-700 mb-3">
                            Voting is currently open. You can finalize voting after the deadline passes.
                          </p>
                          <button
                            onClick={() => handleFinalizeVoting(selectedTournament.id)}
                            disabled={finalizeVotingMutation.isPending}
                            className="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 disabled:opacity-50"
                          >
                            {finalizeVotingMutation.isPending ? 'Finalizing...' : 'Finalize Voting'}
                          </button>
                        </div>
                      )}

                      {selectedTournament.status === 'confirmed' && (
                        <div className="bg-green-50 border border-green-200 rounded-md p-4">
                          <h5 className="font-medium text-green-800 mb-2">Tournament Confirmed</h5>
                          <p className="text-sm text-green-700">
                            Tournament details have been finalized. Ready for crew registrations.
                          </p>
                        </div>
                      )}

                      {/* Management Assignment */}
                      {selectedTournament.created_by_user_id === profileData?.data?.id && (
                        <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                          <h5 className="font-medium text-gray-800 mb-2">Assign Management</h5>
                          <p className="text-sm text-gray-600 mb-3">
                            Assign venue attendants and admins to manage this tournament.
                          </p>
                          <div className="space-y-2">
                            <button
                              onClick={() => {
                                // This would open a user selection modal
                                showSuccess('Management assignment feature coming soon!');
                              }}
                              className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
                            >
                              Assign Venue Attendant
                            </button>
                            <button
                              onClick={() => {
                                // This would open a user selection modal
                                showSuccess('Management assignment feature coming soon!');
                              }}
                              className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 ml-2"
                            >
                              Assign Admin
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CrewTournaments;
