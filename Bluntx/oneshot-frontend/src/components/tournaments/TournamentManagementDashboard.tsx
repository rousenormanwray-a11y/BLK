// @ts-nocheck
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Calendar, CheckCircle, Clock, Eye, Funnel, GameController, MapPin, Money, PencilSimple, Plus, Target, Timer, Trophy, Users, VideoCamera, ChartBar } from 'phosphor-react';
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

const TournamentManagementDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'participants' | 'brackets' | 'matches' | 'streaming' | 'analytics'>('overview');
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<TournamentFilters>({
    status: 'all',
    type: 'all',
    format: 'all',
    venue_id: 'all',
    date_range: 'all',
    entry_fee_range: { min: 0, max: 1000 }
  });
  const [showParticipantModal, setShowParticipantModal] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [editingMatch, setPencilSimpleingMatch] = useState<any>(null);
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

  // Update tournament mutation
  const updateTournamentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: Partial<Tournament> }) => 
      apiService.put(`/tournaments/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    }
  });

  // Update match result mutation
  const updateMatchMutation = useMutation({
    mutationFn: ({ tournamentId, matchId, data }: { tournamentId: string, matchId: string, data: any }) => 
      apiService.put(`/tournaments/${tournamentId}/matches/${matchId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    }
  });

  const handleUpdateTournament = (tournamentId: string, data: Partial<Tournament>) => {
    updateTournamentMutation.mutate({ id: tournamentId, data });
  };

  const handleUpdateMatch = (tournamentId: string, matchId: string, data: any) => {
    updateMatchMutation.mutate({ tournamentId, matchId, data });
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

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Tournament Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Participants</p>
              <p className="text-2xl font-bold text-white">{selectedTournament?.current_participants || 0}</p>
            </div>
            <Users className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Prize Pool</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(selectedTournament?.prize_pool || 0)}</p>
            </div>
            <Trophy className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Matches Completed</p>
              <p className="text-2xl font-bold text-white">{selectedTournament?.statistics.completed_matches || 0}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Live Viewers</p>
              <p className="text-2xl font-bold text-white">{selectedTournament?.live_streaming.viewers || 0}</p>
            </div>
            <Eye className="w-8 h-8 text-red-400" />
          </div>
        </GlassCard>
      </div>

      {/* Tournament Details */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Tournament Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-400 text-sm">Start Date</p>
                <p className="text-white">{formatDate(selectedTournament?.schedule.tournament_start || '')}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <MapPin className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-400 text-sm">Venue</p>
                <p className="text-white">{selectedTournament?.venue.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <GameController className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-400 text-sm">Format</p>
                <p className="text-white">{selectedTournament?.format.replace('_', ' ')}</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Target className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-400 text-sm">Type</p>
                <p className="text-white">{selectedTournament?.type.replace('_', ' ')}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Money className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-400 text-sm">Entry Fee</p>
                <p className="text-white">{formatCurrency(selectedTournament?.entry_fee || 0)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Clock className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-400 text-sm">Registration Ends</p>
                <p className="text-white">{formatDate(selectedTournament?.schedule.registration_end || '')}</p>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <AnimatedButton
            onClick={() => setActiveTab('participants')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Users className="w-4 h-4" />
            <span>Manage Participants</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('brackets')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Target className="w-4 h-4" />
            <span>View Brackets</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('matches')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <GameController className="w-4 h-4" />
            <span>Manage Matches</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('streaming')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <VideoCamera className="w-4 h-4" />
            <span>Live Streaming</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderParticipants = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Participants</h3>
        <AnimatedButton
          onClick={() => setShowParticipantModal(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Participant</span>
        </AnimatedButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {selectedTournament?.participants.map((participant) => (
          <GlassCard key={participant.id} className="p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {participant.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <h4 className="text-white font-medium">{participant.name}</h4>
                <p className="text-gray-400 text-sm">{participant.skill_level}</p>
              </div>
              <PremiumBadge className={getStatusColor(participant.status)}>
                {participant.status}
              </PremiumBadge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Registered</span>
              <span className="text-white">{formatDate(participant.registration_date)}</span>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderBrackets = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Tournament Brackets</h3>
      
      {selectedTournament?.brackets.map((bracket) => (
        <GlassCard key={bracket.id} className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-medium">{bracket.name}</h4>
            <PremiumBadge className="bg-blue-500/20 text-blue-400">
              Round {bracket.round}
            </PremiumBadge>
          </div>
          
          <div className="space-y-3">
            {bracket.matches.map((match) => (
              <div key={match.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="text-white font-medium">{match.player1}</div>
                  <div className="text-gray-400">vs</div>
                  <div className="text-white font-medium">{match.player2}</div>
                </div>
                <div className="flex items-center space-x-3">
                  {match.status === 'completed' && (
                    <div className="text-white font-semibold">
                      {match.score1} - {match.score2}
                    </div>
                  )}
                  <PremiumBadge className={getStatusColor(match.status)}>
                    {match.status}
                  </PremiumBadge>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );

  const renderMatches = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Match Management</h3>
        <AnimatedButton
          onClick={() => setShowMatchModal(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Match</span>
        </AnimatedButton>
      </div>

      <div className="space-y-4">
        {selectedTournament?.brackets.flatMap(bracket => bracket.matches).map((match) => (
          <GlassCard key={match.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-white font-medium">{match.player1}</div>
                <div className="text-gray-400">vs</div>
                <div className="text-white font-medium">{match.player2}</div>
                {match.table_id && (
                  <div className="text-gray-400 text-sm">Table {match.table_id}</div>
                )}
              </div>
              <div className="flex items-center space-x-3">
                {match.status === 'completed' ? (
                  <div className="text-white font-semibold">
                    {match.score1} - {match.score2}
                  </div>
                ) : (
                  <AnimatedButton
                    onClick={() => {
                      setPencilSimpleingMatch(match);
                      setShowMatchModal(true);
                    }}
                    size="sm"
                    variant="secondary"
                  >
                    <PencilSimple className="w-4 h-4" />
                  </AnimatedButton>
                )}
                <PremiumBadge className={getStatusColor(match.status)}>
                  {match.status}
                </PremiumBadge>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderStreaming = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Live Streaming</h3>
      
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-white font-medium">Streaming Status</h4>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${selectedTournament?.live_streaming.enabled ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
            <span className="text-white text-sm">
              {selectedTournament?.live_streaming.enabled ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>

        {selectedTournament?.live_streaming.enabled && (
          <div className="space-y-4">
            <div className="aspect-video bg-gray-800 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <VideoCamera className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">Live Stream Player</p>
                <p className="text-gray-500 text-sm">Stream URL: {selectedTournament.live_streaming.stream_url}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{selectedTournament.live_streaming.viewers}</p>
                <p className="text-gray-400 text-sm">Current Viewers</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{selectedTournament.statistics.peak_viewers}</p>
                <p className="text-gray-400 text-sm">Peak Viewers</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{selectedTournament.live_streaming.chat_enabled ? 'On' : 'Off'}</p>
                <p className="text-gray-400 text-sm">Chat Status</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex space-x-3 mt-6">
          <AnimatedButton
            onClick={() => handleUpdateTournament(selectedTournament!.id, {
              live_streaming: { ...selectedTournament!.live_streaming, enabled: !selectedTournament!.live_streaming.enabled }
            })}
            variant="secondary"
          >
            {selectedTournament?.live_streaming.enabled ? 'Stop Stream' : 'Start Stream'}
          </AnimatedButton>
          <AnimatedButton
            onClick={() => handleUpdateTournament(selectedTournament!.id, {
              live_streaming: { ...selectedTournament!.live_streaming, chat_enabled: !selectedTournament!.live_streaming.chat_enabled }
            })}
            variant="secondary"
          >
            {selectedTournament?.live_streaming.chat_enabled ? 'Disable Chat' : 'Enable Chat'}
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Tournament Analytics</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Matches</p>
              <p className="text-2xl font-bold text-white">{selectedTournament?.statistics.total_matches || 0}</p>
            </div>
            <GameController className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Avg Match Duration</p>
              <p className="text-2xl font-bold text-white">{selectedTournament?.statistics.average_match_duration || 0}m</p>
            </div>
            <Timer className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Viewers</p>
              <p className="text-2xl font-bold text-white">{selectedTournament?.statistics.total_viewers || 0}</p>
            </div>
            <Eye className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Performance Metrics</h4>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Completion Rate</span>
            <span className="text-white font-semibold">
              {(selectedTournament as any)?.statistics?.total_matches > 0 
                ? Math.round(((selectedTournament as any).statistics.completed_matches / (selectedTournament as any).statistics.total_matches) * 100)
                : 0}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Average Viewers per Match</span>
            <span className="text-white font-semibold">
              {(selectedTournament as any)?.statistics?.total_matches > 0 
                ? Math.round((selectedTournament as any).statistics.total_viewers / (selectedTournament as any).statistics.total_matches)
                : 0}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Engagement Score</span>
            <span className="text-white font-semibold">
              {(selectedTournament as any)?.statistics?.total_matches > 0 
                ? Math.round(((selectedTournament as any).statistics.completed_matches / (selectedTournament as any).statistics.total_matches) * 
                  ((selectedTournament as any).statistics.total_viewers / (selectedTournament as any).statistics.total_matches))
                : 0}
            </span>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  if (!selectedTournament) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
        <div className="max-w-7xl mx-auto">
          <GlassCard className="p-8 text-center">
            <Trophy className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Select a Tournament</h3>
            <p className="text-gray-400">Choose a tournament from the list to manage it.</p>
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{selectedTournament.name}</h1>
            <p className="text-gray-400">Tournament Management Dashboard</p>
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
              onClick={() => setSelectedTournament(null)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to List</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'participants', label: 'Participants', icon: Users },
            { id: 'brackets', label: 'Brackets', icon: Target },
            { id: 'matches', label: 'Matches', icon: GameController },
            { id: 'streaming', label: 'Streaming', icon: VideoCamera },
            { id: 'analytics', label: 'Analytics', icon: ChartBar }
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
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'participants' && renderParticipants()}
          {activeTab === 'brackets' && renderBrackets()}
          {activeTab === 'matches' && renderMatches()}
          {activeTab === 'streaming' && renderStreaming()}
          {activeTab === 'analytics' && renderAnalytics()}
        </div>
      </div>
    </div>
  );
};

export default TournamentManagementDashboard;
