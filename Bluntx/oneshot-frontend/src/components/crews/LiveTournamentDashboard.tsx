import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { PoolIcons } from '../icons/PoolIcons';
import LiveScore from './LiveScore';

interface LiveMatch {
  id: number;
  tournament_id: number;
  round: number;
  match_number: number;
  crew1_id: number;
  crew2_id: number;
  crew1_score: number;
  crew2_score: number;
  winner_crew_id?: number;
  status: 'pending' | 'ongoing' | 'completed';
  scheduled_date?: string;
  scheduled_time?: string;
  venue_id?: string;
  table_id?: string;
  game_type: string;
  format: string;
  crew1?: {
    id: number;
    name: string;
  };
  crew2?: {
    id: number;
    name: string;
  };
  winner?: {
    id: number;
    name: string;
  };
  match_duration: number;
  created_at: string;
  updated_at: string;
}

interface LiveTournamentDashboardProps {
  tournamentId: number;
  tournament: {
    id: number;
    title: string;
    status: string;
  };
}

const LiveTournamentDashboard: React.FC<LiveTournamentDashboardProps> = ({ tournamentId, tournament }) => {
  const [selectedMatch, setSelectedMatch] = useState<LiveMatch | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'live-matches' | 'completed'>('overview');

  // Fetch live tournament matches
  const { data: matchesData, isLoading: matchesLoading, error: matchesError } = useQuery({
    queryKey: ['live-tournament-matches', tournamentId],
    queryFn: () => apiService.getLiveTournamentMatches(tournamentId),
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const matches: LiveMatch[] = matchesData?.data || [];
  
  // Filter matches by status
  const liveMatches = matches.filter(match => match.status === 'ongoing');
  const completedMatches = matches.filter(match => match.status === 'completed');
  const pendingMatches = matches.filter(match => match.status === 'pending');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'ongoing': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'ongoing': return '🔴';
      case 'completed': return '✅';
      default: return '❓';
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (matchesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (matchesError) {
    return (
      <div className="text-center py-8">
        <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading matches</h3>
        <p className="mt-1 text-sm text-gray-500">Unable to load tournament matches.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Live Tournament</h2>
          <p className="text-gray-600">{tournament.title}</p>
        </div>
        <div className="flex items-center space-x-2">
          {liveMatches.length > 0 && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-red-600">{liveMatches.length} Live</span>
            </div>
          )}
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            tournament.status === 'ongoing' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'overview', label: 'Overview', count: matches.length },
            { key: 'live-matches', label: 'Live Matches', count: liveMatches.length },
            { key: 'completed', label: 'Completed', count: completedMatches.length }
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
              {tab.label} ({tab.count})
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Tournament Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <PoolIcons.Trophy className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Matches</p>
                  <p className="text-2xl font-semibold text-gray-900">{matches.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                    <div className="h-3 w-3 bg-red-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Live Matches</p>
                  <p className="text-2xl font-semibold text-gray-900">{liveMatches.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <PoolIcons.CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Completed</p>
                  <p className="text-2xl font-semibold text-gray-900">{completedMatches.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <PoolIcons.Clock className="h-8 w-8 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Pending</p>
                  <p className="text-2xl font-semibold text-gray-900">{pendingMatches.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Matches */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Recent Matches</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {matches.slice(0, 5).map((match) => (
                <div key={match.id} className="px-6 py-4 hover:bg-gray-50 cursor-pointer"
                     onClick={() => setSelectedMatch(match)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className="text-lg">{getStatusIcon(match.status)}</span>
                      <div>
                        <p className="font-medium">
                          {match.crew1?.name || `Crew ${match.crew1_id}`} vs {match.crew2?.name || `Crew ${match.crew2_id}`}
                        </p>
                        <p className="text-sm text-gray-500">Round {match.round} • {match.game_type}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold">{match.crew1_score} - {match.crew2_score}</p>
                        {match.status === 'ongoing' && (
                          <p className="text-sm text-gray-500">{formatTime(match.match_duration)}</p>
                        )}
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
                        {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live Matches Tab */}
      {activeTab === 'live-matches' && (
        <div className="space-y-4">
          {liveMatches.length === 0 ? (
            <div className="text-center py-8">
              <PoolIcons.Clock className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No live matches</h3>
              <p className="mt-1 text-sm text-gray-500">No matches are currently in progress.</p>
            </div>
          ) : (
            liveMatches.map((match) => (
              <div key={match.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <h3 className="text-lg font-semibold">
                      {match.crew1?.name || `Crew ${match.crew1_id}`} vs {match.crew2?.name || `Crew ${match.crew2_id}`}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedMatch(match)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    View Live Score
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium">{match.crew1?.name || `Crew ${match.crew1_id}`}</h4>
                    <div className="text-3xl font-bold text-blue-600">{match.crew1_score}</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <h4 className="font-medium">{match.crew2?.name || `Crew ${match.crew2_id}`}</h4>
                    <div className="text-3xl font-bold text-red-600">{match.crew2_score}</div>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                  <span>Round {match.round} • {match.game_type}</span>
                  <span>Duration: {formatTime(match.match_duration)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Completed Matches Tab */}
      {activeTab === 'completed' && (
        <div className="space-y-4">
          {completedMatches.length === 0 ? (
            <div className="text-center py-8">
              <PoolIcons.CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No completed matches</h3>
              <p className="mt-1 text-sm text-gray-500">No matches have been completed yet.</p>
            </div>
          ) : (
            completedMatches.map((match) => (
              <div key={match.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">✅</span>
                    <h3 className="text-lg font-semibold">
                      {match.crew1?.name || `Crew ${match.crew1_id}`} vs {match.crew2?.name || `Crew ${match.crew2_id}`}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedMatch(match)}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                  >
                    View Results
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className={`text-center p-4 rounded-lg ${
                    match.winner_crew_id === match.crew1_id ? 'bg-green-50 border-2 border-green-500' : 'bg-gray-50'
                  }`}>
                    <h4 className="font-medium">{match.crew1?.name || `Crew ${match.crew1_id}`}</h4>
                    <div className="text-3xl font-bold text-blue-600">{match.crew1_score}</div>
                    {match.winner_crew_id === match.crew1_id && (
                      <div className="text-green-600 font-medium">🏆 Winner</div>
                    )}
                  </div>
                  <div className={`text-center p-4 rounded-lg ${
                    match.winner_crew_id === match.crew2_id ? 'bg-green-50 border-2 border-green-500' : 'bg-gray-50'
                  }`}>
                    <h4 className="font-medium">{match.crew2?.name || `Crew ${match.crew2_id}`}</h4>
                    <div className="text-3xl font-bold text-red-600">{match.crew2_score}</div>
                    {match.winner_crew_id === match.crew2_id && (
                      <div className="text-green-600 font-medium">🏆 Winner</div>
                    )}
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                  <span>Round {match.round} • {match.game_type}</span>
                  <span>Duration: {formatTime(match.match_duration)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Live Score Modal */}
      {selectedMatch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Live Match Details</h2>
                <button
                  onClick={() => setSelectedMatch(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <LiveScore 
                matchId={selectedMatch.id} 
                tournamentId={tournamentId}
                isSpectator={false}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveTournamentDashboard;
