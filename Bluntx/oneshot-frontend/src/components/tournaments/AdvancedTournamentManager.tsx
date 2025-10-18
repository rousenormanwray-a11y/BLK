import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, Funnel, GameController, Gear, MapPin, PencilSimple, Play, Plus, Target, Trash, Trophy, Users, XCircle } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface Tournament {
  id: string;
  name: string;
  description: string;
  type: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss' | 'bracket';
  format: '8_ball' | '9_ball' | '10_ball' | 'straight_pool' | 'one_pocket';
  status: 'draft' | 'registration' | 'active' | 'completed' | 'cancelled';
  venue: {
    id: string;
    name: string;
    address: string;
    capacity: number;
  };
  schedule: {
    registration_start: string;
    registration_end: string;
    tournament_start: string;
    tournament_end: string;
    timezone: string;
  };
  entry_fee: number;
  prize_pool: number;
  max_participants: number;
  current_participants: number;
  participants: Array<{
    id: string;
    name: string;
    avatar: string;
    skill_level: string;
    registration_date: string;
    status: 'registered' | 'confirmed' | 'eliminated' | 'winner';
  }>;
  rules: string[];
  requirements: {
    min_skill_level: string;
    max_skill_level: string;
    age_requirement: number;
    equipment_required: string[];
  };
  prizes: Array<{
    position: number;
    amount: number;
    percentage: number;
    description: string;
  }>;
  brackets: Array<{
    id: string;
    name: string;
    round: number;
    matches: Array<{
      id: string;
      player1: string;
      player2: string;
      score1?: number;
      score2?: number;
      status: 'pending' | 'active' | 'completed';
      scheduled_time?: string;
      table_id?: string;
    }>;
  }>;
  live_streaming: {
    enabled: boolean;
    stream_url?: string;
    viewers: number;
    chat_enabled: boolean;
  };
  statistics: {
    total_matches: number;
    completed_matches: number;
    average_match_duration: number;
    total_viewers: number;
    peak_viewers: number;
  };
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface TournamentFilters {
  status: string;
  type: string;
  format: string;
  venue_id: string;
  date_range: string;
  entry_fee_range: {
    min: number;
    max: number;
  };
}

const AdvancedTournamentManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'create' | 'manage' | 'live' | 'analytics'>('overview');
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<TournamentFilters>({
    status: 'all',
    type: 'all',
    format: 'all',
    venue_id: 'all',
    date_range: 'all',
    entry_fee_range: { min: 0, max: 1000 }
  });
  const [newTournament, setNewTournament] = useState<Partial<Tournament>>({
    name: '',
    description: '',
    type: 'single_elimination',
    format: '8_ball',
    entry_fee: 0,
    max_participants: 32,
    rules: [],
    requirements: {
      min_skill_level: 'beginner',
      max_skill_level: 'expert',
      age_requirement: 18,
      equipment_required: []
    },
    prizes: []
  });
  const queryClient = useQueryClient();

  // Fetch tournaments
  const { data: tournaments, isLoading } = useQuery({
    queryKey: ['tournaments', filters],
    queryFn: async () => {
      const response = await apiService.get('/tournaments', {
        params: filters
      });
      return response.data || [];
    }
  });

  // Create tournament mutation
  const createTournamentMutation = useMutation({
    mutationFn: (tournamentData: Partial<Tournament>) => apiService.post('/tournaments', tournamentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      setShowCreateModal(false);
      setNewTournament({
        name: '',
        description: '',
        type: 'single_elimination',
        format: '8_ball',
        entry_fee: 0,
        max_participants: 32,
        rules: [],
        requirements: {
          min_skill_level: 'beginner',
          max_skill_level: 'expert',
          age_requirement: 18,
          equipment_required: []
        },
        prizes: []
      });
    }
  });

  // Update tournament mutation
  const updateTournamentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: Partial<Tournament> }) => 
      apiService.put(`/tournaments/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    }
  });

  // Delete tournament mutation
  const deleteTournamentMutation = useMutation({
    mutationFn: (tournamentId: string) => apiService.delete(`/tournaments/${tournamentId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    }
  });

  const handleCreateTournament = () => {
    createTournamentMutation.mutate(newTournament);
  };

  const handleUpdateTournament = (tournamentId: string, data: Partial<Tournament>) => {
    updateTournamentMutation.mutate({ id: tournamentId, data });
  };

  const handleDeleteTournament = (tournamentId: string) => {
    if (window.confirm('Are you sure you want to delete this tournament?')) {
      deleteTournamentMutation.mutate(tournamentId);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-500/20 text-gray-400';
      case 'registration': return 'bg-blue-500/20 text-blue-400';
      case 'active': return 'bg-green-500/20 text-green-400';
      case 'completed': return 'bg-purple-500/20 text-purple-400';
      case 'cancelled': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'single_elimination': return <Target className="w-4 h-4" />;
      case 'double_elimination': return <Target className="w-4 h-4" />;
      case 'round_robin': return <Users className="w-4 h-4" />;
      case 'swiss': return <Trophy className="w-4 h-4" />;
      case 'bracket': return <Target className="w-4 h-4" />;
      default: return <Trophy className="w-4 h-4" />;
    }
  };

  const renderTournamentCard = (tournament: Tournament) => (
    <GlassCard key={tournament.id} className="p-6 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedTournament(tournament)}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">{tournament.name}</h3>
          <p className="text-gray-400 text-sm mb-3">{tournament.description}</p>
          
          <div className="flex items-center space-x-4 mb-3">
            <div className="flex items-center space-x-2">
              {getTypeIcon(tournament.type)}
              <span className="text-gray-300 text-sm capitalize">{tournament.type.replace('_', ' ')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <GameController className="w-4 h-4 text-gray-400" />
              <span className="text-gray-300 text-sm">{tournament.format.replace('_', ' ')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="text-gray-300 text-sm">{tournament.venue.name}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-end space-y-2">
          <PremiumBadge className={getStatusColor(tournament.status)}>
            {tournament.status.replace('_', ' ')}
          </PremiumBadge>
          <div className="text-right">
            <p className="text-white font-semibold">{formatCurrency(tournament.prize_pool)}</p>
            <p className="text-gray-400 text-sm">Prize Pool</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="text-center">
          <p className="text-white font-semibold">{tournament.current_participants}/{tournament.max_participants}</p>
          <p className="text-gray-400 text-sm">Participants</p>
        </div>
        <div className="text-center">
          <p className="text-white font-semibold">{formatCurrency(tournament.entry_fee)}</p>
          <p className="text-gray-400 text-sm">Entry Fee</p>
        </div>
        <div className="text-center">
          <p className="text-white font-semibold">{formatDate(tournament.schedule.tournament_start)}</p>
          <p className="text-gray-400 text-sm">Start Date</p>
        </div>
        <div className="text-center">
          <p className="text-white font-semibold">{tournament.statistics.total_matches}</p>
          <p className="text-gray-400 text-sm">Total Matches</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {tournament.live_streaming.enabled && (
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-red-400 text-sm">Live</span>
            </div>
          )}
          <span className="text-gray-400 text-sm">
            Created {formatDate(tournament.created_at)}
          </span>
        </div>
        
        <div className="flex space-x-2">
          <AnimatedButton
            onClick={() => {
              setSelectedTournament(tournament);
            }}
            size="sm"
            variant="secondary"
          >
            <Eye className="w-4 h-4" />
          </AnimatedButton>
          <AnimatedButton
            onClick={() => {
              // PencilSimple tournament
            }}
            size="sm"
            variant="secondary"
          >
            <PencilSimple className="w-4 h-4" />
          </AnimatedButton>
          <AnimatedButton
            onClick={() => {
              handleDeleteTournament(tournament.id);
            }}
            size="sm"
            variant="secondary"
            className="text-red-400 hover:text-red-300"
          >
            <Trash className="w-4 h-4" />
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  );

  const renderCreateTournamentModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Create Tournament</h2>
            <button
              onClick={() => setShowCreateModal(false)}
              className="text-gray-400 hover:text-white"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Basic Information</h3>
              
              <div>
                <label className="block text-sm text-gray-400 mb-2">Tournament Name</label>
                <input
                  type="text"
                  value={newTournament.name}
                  onChange={(e) => setNewTournament({...newTournament, name: e.target.value})}
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  placeholder="Enter tournament name"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Description</label>
                <textarea
                  value={newTournament.description}
                  onChange={(e) => setNewTournament({...newTournament, description: e.target.value})}
                  rows={3}
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  placeholder="Enter tournament description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Tournament Type</label>
                  <select
                    value={newTournament.type}
                    onChange={(e) => setNewTournament({...newTournament, type: e.target.value as any})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="single_elimination">Single Elimination</option>
                    <option value="double_elimination">Double Elimination</option>
                    <option value="round_robin">Round Robin</option>
                    <option value="swiss">Swiss</option>
                    <option value="bracket">Bracket</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Game Format</label>
                  <select
                    value={newTournament.format}
                    onChange={(e) => setNewTournament({...newTournament, format: e.target.value as any})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="8_ball">8-Ball</option>
                    <option value="9_ball">9-Ball</option>
                    <option value="10_ball">10-Ball</option>
                    <option value="straight_pool">Straight Pool</option>
                    <option value="one_pocket">One Pocket</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Entry Fee ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newTournament.entry_fee}
                    onChange={(e) => setNewTournament({...newTournament, entry_fee: parseFloat(e.target.value)})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Max Participants</label>
                  <input
                    type="number"
                    min="2"
                    max="256"
                    value={newTournament.max_participants}
                    onChange={(e) => setNewTournament({...newTournament, max_participants: parseInt(e.target.value)})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
              </div>
            </div>

            {/* Schedule & Requirements */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Schedule & Requirements</h3>
              
              <div>
                <label className="block text-sm text-gray-400 mb-2">Tournament Start Date</label>
                <input
                  type="datetime-local"
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Registration End Date</label>
                <input
                  type="datetime-local"
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Min Skill Level</label>
                  <select
                    value={newTournament.requirements?.min_skill_level}
                    onChange={(e) => setNewTournament({
                      ...newTournament,
                      requirements: {...newTournament.requirements!, min_skill_level: e.target.value}
                    })}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                    <option value="professional">Professional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Max Skill Level</label>
                  <select
                    value={newTournament.requirements?.max_skill_level}
                    onChange={(e) => setNewTournament({
                      ...newTournament,
                      requirements: {...newTournament.requirements!, max_skill_level: e.target.value}
                    })}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                    <option value="professional">Professional</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Age Requirement</label>
                <input
                  type="number"
                  min="13"
                  max="100"
                  value={newTournament.requirements?.age_requirement}
                  onChange={(e) => setNewTournament({
                    ...newTournament,
                    requirements: {...newTournament.requirements!, age_requirement: parseInt(e.target.value)}
                  })}
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <AnimatedButton
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton
              onClick={handleCreateTournament}
              disabled={createTournamentMutation.isPending || !newTournament.name}
              className="flex-1"
            >
              {createTournamentMutation.isPending ? 'Creating...' : 'Create Tournament'}
            </AnimatedButton>
          </div>
        </GlassCard>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Tournament Manager</h1>
            <p className="text-gray-400">Create, manage, and monitor tournaments</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowFilters(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Funnel className="w-5 h-5" />
              <span>Filters</span>
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Create Tournament</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: Trophy },
            { id: 'create', label: 'Create', icon: Plus },
            { id: 'manage', label: 'Manage', icon: Gear },
            { id: 'live', label: 'Live', icon: Play },
            { id: 'analytics', label: 'Analytics', icon: Target }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-black font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <>
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <PremiumLoadingSpinner />
                </div>
              ) : tournaments?.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <Trophy className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Tournaments Found</h3>
                  <p className="text-gray-400 mb-4">Create your first tournament to get started.</p>
                  <AnimatedButton onClick={() => setShowCreateModal(true)}>
                    Create Tournament
                  </AnimatedButton>
                </GlassCard>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {tournaments?.map(renderTournamentCard)}
                </div>
              )}
            </>
          )}

          {activeTab === 'create' && (
            <GlassCard className="p-8 text-center">
              <Plus className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Create New Tournament</h3>
              <p className="text-gray-400 mb-4">Use the "Create Tournament" button above to start building your tournament.</p>
              <AnimatedButton onClick={() => setShowCreateModal(true)}>
                Start Creating
              </AnimatedButton>
            </GlassCard>
          )}

          {activeTab === 'manage' && (
            <GlassCard className="p-8 text-center">
              <Gear className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Tournament Management</h3>
              <p className="text-gray-400">Select a tournament from the overview to manage it.</p>
            </GlassCard>
          )}

          {activeTab === 'live' && (
            <GlassCard className="p-8 text-center">
              <Play className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Live Tournaments</h3>
              <p className="text-gray-400">No live tournaments at the moment.</p>
            </GlassCard>
          )}

          {activeTab === 'analytics' && (
            <GlassCard className="p-8 text-center">
              <Target className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Tournament Analytics</h3>
              <p className="text-gray-400">Analytics will appear here once tournaments are created.</p>
            </GlassCard>
          )}
        </div>

        {/* Modals */}
        {showCreateModal && renderCreateTournamentModal()}
      </div>
    </div>
  );
};

export default AdvancedTournamentManager;
