import React, { useState } from 'react';
import { useRankings } from '../../contexts/RankingsContext';
import { PoolIcons } from '../icons/PoolIcons';

const RankingsDashboard: React.FC = () => {
  const {
    crewRankings,
    crewRankingsLoading,
    crewRankingsError,
    playerRankings,
    playerRankingsLoading,
    playerRankingsError,
    tournamentRankings,
    tournamentRankingsLoading,
    tournamentRankingsError,
    rankingPeriods,
    activePeriod,
    loadCrewRankings,
    loadPlayerRankings,
    loadTournamentRankings,
    setActivePeriod,
    totalCrews,
    totalPlayers,
    totalTournaments,
    averageWinRate,
    topPerformingRegion
  } = useRankings();

  const [activeTab, setActiveTab] = useState<'crews' | 'players' | 'tournaments'>('crews');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');

  const regions = ['all', 'North America', 'Europe', 'Asia', 'South America', 'Africa', 'Oceania'];
  const periods = ['all', 'daily', 'weekly', 'monthly', 'seasonal', 'all_time'];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankChangeIcon = (change: number) => {
    if (change > 0) return '📈';
    if (change < 0) return '📉';
    return '➡️';
  };

  const getRankChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getStreakIcon = (streak: number, type: string) => {
    if (type === 'win') return `🔥 ${streak}`;
    if (type === 'loss') return `❄️ ${streak}`;
    return '➖';
  };

  const getStreakColor = (type: string) => {
    if (type === 'win') return 'text-orange-600';
    if (type === 'loss') return 'text-blue-600';
    return 'text-gray-600';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
    const periodObj = rankingPeriods.find(p => p.id === period);
    if (periodObj) {
      setActivePeriod(periodObj);
    }
  };

  const handleRegionChange = (region: string) => {
    setSelectedRegion(region);
    // Reload rankings with new region filter
    if (activePeriod) {
      loadCrewRankings(activePeriod.id, region === 'all' ? undefined : region);
      loadPlayerRankings(activePeriod.id, region === 'all' ? undefined : region);
      loadTournamentRankings(activePeriod.id, region === 'all' ? undefined : region);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-gray-600">Track crew and player performance across the platform</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{totalCrews}</div>
              <div className="text-sm text-gray-600">Total Crews</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{totalPlayers}</div>
              <div className="text-sm text-gray-600">Total Players</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{totalTournaments}</div>
              <div className="text-sm text-gray-600">Tournaments</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Period</label>
            <select
              value={selectedPeriod}
              onChange={(e) => handlePeriodChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {periods.map((period) => (
                <option key={period} value={period}>
                  {period.charAt(0).toUpperCase() + period.slice(1).replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Region</label>
            <select
              value={selectedRegion}
              onChange={(e) => handleRegionChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {regions.map((region) => (
                <option key={region} value={region}>
                  {region === 'all' ? 'All Regions' : region}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">📊</span>
              <div>
                <div className="text-sm text-gray-600">Average Win Rate</div>
                <div className="text-lg font-semibold text-blue-600">
                  {(averageWinRate * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🌍</span>
              <div>
                <div className="text-sm text-gray-600">Top Region</div>
                <div className="text-lg font-semibold text-green-600">{topPerformingRegion}</div>
              </div>
            </div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">⚡</span>
              <div>
                <div className="text-sm text-gray-600">Active Period</div>
                <div className="text-lg font-semibold text-purple-600">
                  {activePeriod?.name || 'All Time'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'crews', label: 'Crew Rankings', icon: '👥' },
            { key: 'players', label: 'Player Rankings', icon: '🎯' },
            { key: 'tournaments', label: 'Tournament Rankings', icon: '🏆' }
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

      {/* Crew Rankings Tab */}
      {activeTab === 'crews' && (
        <div className="space-y-6">
          {crewRankingsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : crewRankingsError ? (
            <div className="text-center py-8">
              <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading crew rankings</h3>
              <p className="mt-1 text-sm text-gray-500">{crewRankingsError}</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold">Crew Rankings</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {crewRankings.map((crew) => (
                  <div key={crew.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="text-xl">{crew.avatar}</span>
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold text-gray-900">{crew.name}</h4>
                            <span className="text-2xl">{getRankIcon(crew.rank)}</span>
                          </div>
                          <p className="text-sm text-gray-600">{crew.description}</p>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className="text-sm text-gray-500">
                              {crew.total_members} members
                            </span>
                            <span className="text-sm text-gray-500">
                              {crew.region}
                            </span>
                            <span className={`text-sm font-medium ${getStreakColor(crew.streak_type)}`}>
                              {getStreakIcon(crew.streak, crew.streak_type)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-blue-600">
                            {formatNumber(crew.total_points)}
                          </span>
                          <span className={`text-sm ${getRankChangeColor(crew.rank_change)}`}>
                            {getRankChangeIcon(crew.rank_change)} {Math.abs(crew.rank_change)}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          {crew.wins}W - {crew.losses}L ({(crew.win_rate * 100).toFixed(1)}%)
                        </div>
                        <div className="text-xs text-gray-500">
                          {crew.achievements_count} achievements
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Player Rankings Tab */}
      {activeTab === 'players' && (
        <div className="space-y-6">
          {playerRankingsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : playerRankingsError ? (
            <div className="text-center py-8">
              <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading player rankings</h3>
              <p className="mt-1 text-sm text-gray-500">{playerRankingsError}</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold">Player Rankings</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {playerRankings.map((player) => (
                  <div key={player.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="text-lg">{player.avatar}</span>
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold text-gray-900">{player.nickname}</h4>
                            <span className="text-xl">{getRankIcon(player.rank)}</span>
                          </div>
                          <p className="text-sm text-gray-600">{player.crew_name}</p>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className="text-sm text-gray-500">
                              {player.skill_level}
                            </span>
                            <span className="text-sm text-gray-500">
                              {player.region}
                            </span>
                            <span className={`text-sm font-medium ${getStreakColor(player.streak_type)}`}>
                              {getStreakIcon(player.streak, player.streak_type)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-blue-600">
                            {formatNumber(player.total_points)}
                          </span>
                          <span className={`text-sm ${getRankChangeColor(player.rank_change)}`}>
                            {getRankChangeIcon(player.rank_change)} {Math.abs(player.rank_change)}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          {player.wins}W - {player.losses}L ({(player.win_rate * 100).toFixed(1)}%)
                        </div>
                        <div className="text-xs text-gray-500">
                          {player.achievements_count} achievements
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tournament Rankings Tab */}
      {activeTab === 'tournaments' && (
        <div className="space-y-6">
          {tournamentRankingsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : tournamentRankingsError ? (
            <div className="text-center py-8">
              <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading tournament rankings</h3>
              <p className="mt-1 text-sm text-gray-500">{tournamentRankingsError}</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold">Tournament Rankings</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {tournamentRankings.map((tournament) => (
                  <div key={tournament.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="text-xl">🏆</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{tournament.title}</h4>
                          <p className="text-sm text-gray-600">
                            {tournament.game_type} • {tournament.format.replace('_', ' ')}
                          </p>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className="text-sm text-gray-500">
                              {tournament.total_participants} participants
                            </span>
                            <span className="text-sm text-gray-500">
                              {tournament.region}
                            </span>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              tournament.status === 'completed' ? 'bg-green-100 text-green-800' :
                              tournament.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {tournament.status}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          ${formatNumber(tournament.prize_pool)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Winner: {tournament.winner_crew_name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatDate(tournament.end_date)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RankingsDashboard;
