import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useNotifications } from '../../contexts/NotificationContext';
import { PoolIcons } from '../icons/PoolIcons';
import LiveScore from './LiveScore';

interface TournamentSpectatorProps {
  tournamentId: number;
  tournament: {
    id: number;
    title: string;
    status: string;
    description: string;
    game_type: string;
    format: string;
  };
}

const TournamentSpectator: React.FC<TournamentSpectatorProps> = ({ tournamentId, tournament }) => {
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [favoriteMatches, setFavoriteMatches] = useState<number[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { addNotification } = useNotifications();

  // Fetch live tournament matches
  const { data: matchesData, isLoading: matchesLoading } = useQuery({
    queryKey: ['spectator-matches', tournamentId],
    queryFn: () => apiService.getLiveTournamentMatches(tournamentId),
    refetchInterval: 3000, // Refresh every 3 seconds for spectators
  });

  const matches = matchesData?.data || [];
  const liveMatches = matches.filter((match: any) => match.status === 'ongoing');
  const upcomingMatches = matches.filter((match: any) => match.status === 'pending');
  const completedMatches = matches.filter((match: any) => match.status === 'completed');

  // Tournament statistics
  const totalMatches = matches.length;
  const completedCount = completedMatches.length;
  const liveCount = liveMatches.length;
  const upcomingCount = upcomingMatches.length;

  // Toggle favorite match
  const toggleFavorite = (matchId: number) => {
    setFavoriteMatches(prev => 
      prev.includes(matchId) 
        ? prev.filter(id => id !== matchId)
        : [...prev, matchId]
    );
  };

  // Enable/disable notifications for this tournament
  const toggleNotifications = () => {
    setNotificationsEnabled(!notificationsEnabled);
    if (!notificationsEnabled) {
      addNotification({
        type: 'system',
        title: 'Notifications Enabled',
        message: `You'll receive updates for ${tournament.title}`,
        priority: 'low'
      });
    }
  };

  // Simulate live updates for spectators
  useEffect(() => {
    if (!notificationsEnabled) return;

    const interval = setInterval(() => {
      // Notify about new live matches
      liveMatches.forEach((match: any) => {
        if (favoriteMatches.includes(match.id)) {
          addNotification({
            type: 'match',
            title: 'Favorite Match Update',
            message: `${match.crew1?.name || `Crew ${match.crew1_id}`} vs ${match.crew2?.name || `Crew ${match.crew2_id}`} - Score: ${match.crew1_score}-${match.crew2_score}`,
            priority: 'medium',
            action_url: `/tournaments/${tournamentId}/spectate`,
            action_text: 'Watch Live'
          });
        }
      });
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [liveMatches, favoriteMatches, notificationsEnabled, tournament.title, tournamentId, addNotification]);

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

  return (
    <div className="space-y-6">
      {/* Tournament Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">🎥 Spectator Mode</h2>
            <p className="text-gray-600">{tournament.title}</p>
            <p className="text-sm text-gray-500 mt-1">{tournament.description}</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleNotifications}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                notificationsEnabled
                  ? 'bg-green-100 text-green-800 hover:bg-green-200'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              {notificationsEnabled ? '🔔 Notifications On' : '🔕 Notifications Off'}
            </button>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              tournament.status === 'ongoing' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
            }`}>
              {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
            </span>
          </div>
        </div>

        {/* Tournament Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{totalMatches}</div>
            <div className="text-sm text-gray-600">Total Matches</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{liveCount}</div>
            <div className="text-sm text-gray-600">Live Now</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{completedCount}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{upcomingCount}</div>
            <div className="text-sm text-gray-600">Upcoming</div>
          </div>
        </div>
      </div>

      {/* Live Matches */}
      {liveMatches.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <h3 className="text-lg font-semibold">🔴 Live Matches</h3>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {liveMatches.map((match: any) => (
              <div key={match.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => toggleFavorite(match.id)}
                      className={`text-lg ${
                        favoriteMatches.includes(match.id) ? 'text-red-500' : 'text-gray-400'
                      } hover:text-red-500`}
                    >
                      {favoriteMatches.includes(match.id) ? '❤️' : '🤍'}
                    </button>
                    <div>
                      <p className="font-medium">
                        {match.crew1?.name || `Crew ${match.crew1_id}`} vs {match.crew2?.name || `Crew ${match.crew2_id}`}
                      </p>
                      <p className="text-sm text-gray-500">Round {match.round} • {match.game_type}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        <span className="text-blue-600">{match.crew1_score}</span>
                        <span className="mx-2 text-gray-400">-</span>
                        <span className="text-red-600">{match.crew2_score}</span>
                      </div>
                      <div className="text-xs text-gray-500">{formatTime(match.match_duration)}</div>
                    </div>
                    <button
                      onClick={() => setSelectedMatch(match)}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                    >
                      Watch Live
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Matches */}
      {upcomingMatches.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">⏳ Upcoming Matches</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {upcomingMatches.slice(0, 5).map((match: any) => (
              <div key={match.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => toggleFavorite(match.id)}
                      className={`text-lg ${
                        favoriteMatches.includes(match.id) ? 'text-red-500' : 'text-gray-400'
                      } hover:text-red-500`}
                    >
                      {favoriteMatches.includes(match.id) ? '❤️' : '🤍'}
                    </button>
                    <div>
                      <p className="font-medium">
                        {match.crew1?.name || `Crew ${match.crew1_id}`} vs {match.crew2?.name || `Crew ${match.crew2_id}`}
                      </p>
                      <p className="text-sm text-gray-500">Round {match.round} • {match.game_type}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
                      {getStatusIcon(match.status)} {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                    </span>
                    {match.scheduled_time && (
                      <span className="text-sm text-gray-500">
                        {new Date(match.scheduled_time).toLocaleTimeString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Results */}
      {completedMatches.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">✅ Recent Results</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {completedMatches.slice(0, 5).map((match: any) => (
              <div key={match.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-lg">✅</span>
                    <div>
                      <p className="font-medium">
                        {match.crew1?.name || `Crew ${match.crew1_id}`} vs {match.crew2?.name || `Crew ${match.crew2_id}`}
                      </p>
                      <p className="text-sm text-gray-500">Round {match.round} • {match.game_type}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-lg font-bold">
                        <span className={match.winner_crew_id === match.crew1_id ? 'text-green-600' : 'text-blue-600'}>
                          {match.crew1_score}
                        </span>
                        <span className="mx-2 text-gray-400">-</span>
                        <span className={match.winner_crew_id === match.crew2_id ? 'text-green-600' : 'text-red-600'}>
                          {match.crew2_score}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Winner: {match.winner?.name || `Crew ${match.winner_crew_id}`}
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedMatch(match)}
                      className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No matches message */}
      {matches.length === 0 && (
        <div className="text-center py-12">
          <PoolIcons.Trophy className="mx-auto h-16 w-16 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No matches yet</h3>
          <p className="mt-2 text-gray-500">Matches will appear here once the tournament begins.</p>
        </div>
      )}

      {/* Live Score Modal */}
      {selectedMatch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">🎥 Spectator View</h2>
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
                isSpectator={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TournamentSpectator;
