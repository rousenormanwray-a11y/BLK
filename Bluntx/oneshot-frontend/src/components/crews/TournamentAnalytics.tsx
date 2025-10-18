import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { PoolIcons } from '../icons/PoolIcons';

interface TournamentAnalyticsProps {
  tournamentId: number;
  tournament: {
    id: number;
    title: string;
    status: string;
    game_type: string;
    format: string;
    created_at: string;
  };
}

interface TournamentStats {
  total_matches: number;
  completed_matches: number;
  live_matches: number;
  pending_matches: number;
  total_participants: number;
  total_crews: number;
  average_match_duration: number;
  total_tournament_duration: number;
  most_active_crew: {
    id: number;
    name: string;
    matches_played: number;
  };
  top_performers: Array<{
    id: string;
    nickname: string;
    avatar: string;
    crew_name: string;
    matches_won: number;
    win_rate: number;
  }>;
  game_statistics: {
    total_breaks: number;
    total_fouls: number;
    average_break_count: number;
    average_foul_count: number;
    highest_break: number;
  };
  venue_statistics: {
    total_venues_used: number;
    most_used_venue: {
      id: string;
      name: string;
      matches_played: number;
    };
    total_tables_used: number;
  };
  time_statistics: {
    peak_hours: string[];
    average_match_start_delay: number;
    total_booking_time: number;
  };
}

const TournamentAnalytics: React.FC<TournamentAnalyticsProps> = ({ tournamentId, tournament }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'venues' | 'timing' | 'crews'>('overview');

  // Fetch tournament analytics
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ['tournament-analytics', tournamentId],
    queryFn: () => apiService.getTournamentAnalytics(tournamentId),
  });

  const stats: TournamentStats = analyticsData?.data || {
    total_matches: 0,
    completed_matches: 0,
    live_matches: 0,
    pending_matches: 0,
    total_participants: 0,
    total_crews: 0,
    average_match_duration: 0,
    total_tournament_duration: 0,
    most_active_crew: { id: 0, name: '', matches_played: 0 },
    top_performers: [],
    game_statistics: {
      total_breaks: 0,
      total_fouls: 0,
      average_break_count: 0,
      average_foul_count: 0,
      highest_break: 0,
    },
    venue_statistics: {
      total_venues_used: 0,
      most_used_venue: { id: '', name: '', matches_played: 0 },
      total_tables_used: 0,
    },
    time_statistics: {
      peak_hours: [],
      average_match_start_delay: 0,
      total_booking_time: 0,
    },
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  if (analyticsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">📊 Tournament Analytics</h2>
            <p className="text-gray-600">{tournament.title}</p>
            <p className="text-sm text-gray-500">
              {tournament.game_type} • {tournament.format.replace('_', ' ')} • 
              Started {new Date(tournament.created_at).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              tournament.status === 'ongoing' ? 'bg-green-100 text-green-800' : 
              tournament.status === 'completed' ? 'bg-blue-100 text-blue-800' : 
              'bg-gray-100 text-gray-800'
            }`}>
              {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
            </span>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.total_matches}</div>
            <div className="text-sm text-gray-600">Total Matches</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.total_crews}</div>
            <div className="text-sm text-gray-600">Participating Crews</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.total_participants}</div>
            <div className="text-sm text-gray-600">Total Players</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">{formatDuration(stats.total_tournament_duration)}</div>
            <div className="text-sm text-gray-600">Tournament Duration</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'overview', label: 'Overview', icon: '📊' },
            { key: 'performance', label: 'Performance', icon: '🏆' },
            { key: 'venues', label: 'Venues', icon: '🏢' },
            { key: 'timing', label: 'Timing', icon: '⏰' },
            { key: 'crews', label: 'Crews', icon: '👥' }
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
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Match Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Match Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Completed Matches</span>
                  <span className="font-semibold">{stats.completed_matches}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Live Matches</span>
                  <span className="font-semibold text-green-600">{stats.live_matches}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Pending Matches</span>
                  <span className="font-semibold text-yellow-600">{stats.pending_matches}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Average Match Duration</span>
                  <span className="font-semibold">{formatDuration(stats.average_match_duration)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Game Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Breaks</span>
                  <span className="font-semibold">{stats.game_statistics.total_breaks}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Fouls</span>
                  <span className="font-semibold">{stats.game_statistics.total_fouls}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Average Breaks per Match</span>
                  <span className="font-semibold">{stats.game_statistics.average_break_count.toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Highest Break</span>
                  <span className="font-semibold text-green-600">{stats.game_statistics.highest_break}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Most Active Crew */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Most Active Crew</h3>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-xl">👥</span>
              </div>
              <div>
                <h4 className="font-semibold">{stats.most_active_crew.name}</h4>
                <p className="text-gray-600">{stats.most_active_crew.matches_played} matches played</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Performance Tab */}
      {activeTab === 'performance' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Top Performers</h3>
            <div className="space-y-4">
              {stats.top_performers.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No performance data available yet</p>
              ) : (
                stats.top_performers.map((performer, index) => (
                  <div key={performer.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold">#{index + 1}</span>
                      </div>
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-lg">{performer.avatar}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold">{performer.nickname}</h4>
                        <p className="text-sm text-gray-600">{performer.crew_name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{performer.matches_won} wins</div>
                      <div className="text-sm text-gray-600">{formatPercentage(performer.win_rate)} win rate</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Venues Tab */}
      {activeTab === 'venues' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Venue Usage</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Venues Used</span>
                  <span className="font-semibold">{stats.venue_statistics.total_venues_used}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Tables Used</span>
                  <span className="font-semibold">{stats.venue_statistics.total_tables_used}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Most Used Venue</h3>
              {stats.venue_statistics.most_used_venue.name ? (
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-xl">🏢</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">{stats.venue_statistics.most_used_venue.name}</h4>
                    <p className="text-gray-600">{stats.venue_statistics.most_used_venue.matches_played} matches</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">No venue data available</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Timing Tab */}
      {activeTab === 'timing' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Timing Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Average Start Delay</span>
                  <span className="font-semibold">{formatDuration(stats.time_statistics.average_match_start_delay)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Booking Time</span>
                  <span className="font-semibold">{formatDuration(stats.time_statistics.total_booking_time)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Peak Hours</h3>
              <div className="space-y-2">
                {stats.time_statistics.peak_hours.length === 0 ? (
                  <p className="text-gray-500">No peak hour data available</p>
                ) : (
                  stats.time_statistics.peak_hours.map((hour, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span className="text-sm">{hour}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Crews Tab */}
      {activeTab === 'crews' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Crew Performance</h3>
            <div className="text-center py-8">
              <PoolIcons.Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Crew Analytics</h3>
              <p className="mt-1 text-sm text-gray-500">Detailed crew performance metrics coming soon.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TournamentAnalytics;
