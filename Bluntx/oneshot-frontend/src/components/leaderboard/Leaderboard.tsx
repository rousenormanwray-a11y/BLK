import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';

interface LeaderboardUser {
  id: string;
  nickname: string;
  avatar_url?: string;
  xp_points: number;
  level: number;
  rank: number;
  profile?: {
    skill_level: string;
  };
  wallet?: {
    cash_balance: number;
  };
}

const Leaderboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'challenges' | 'xp' | 'wins'>('challenges');
  
  // Fetch leaderboard data
  const { data: leaderboardData, isLoading, error } = useQuery({
    queryKey: ['leaderboard', activeTab],
    queryFn: () => apiService.get(`/leaderboard/${activeTab}`),
  });

  // Fetch user's position
  const { data: userPositionData } = useQuery({
    queryKey: ['leaderboard-position', activeTab],
    queryFn: () => apiService.get(`/leaderboard/${activeTab}/position`),
  });

  const leaderboard = leaderboardData?.data?.users || [];
  const userPosition = userPositionData?.data;

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case 'challenges': return '⚔️';
      case 'xp': return '⭐';
      case 'wins': return '🏆';
      default: return '📊';
    }
  };

  const getTabTitle = (tab: string) => {
    switch (tab) {
      case 'challenges': return 'Most Active';
      case 'xp': return 'Experience';
      case 'wins': return 'Victories';
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-gray-300';
    if (rank === 3) return 'text-orange-400';
    return 'text-oneshot-text-muted';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-oneshot-primary"></div>
            <span className="ml-3">Loading leaderboard...</span>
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
          <p className="text-oneshot-text-muted text-sm sm:text-base lg:text-lg">See who's dominating the tables</p>
        </div>

        {/* User Position Card */}
        {userPosition && (
          <div className="bg-gradient-to-r from-oneshot-primary/20 to-green-400/20 p-4 rounded-xl mb-6 border border-oneshot-primary/30">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">Your Position</h3>
                <p className="text-oneshot-text-muted text-sm">
                  {getTabTitle(activeTab)} • Rank #{userPosition.position}
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-oneshot-primary">
                  #{userPosition.position}
                </div>
                <div className="text-sm text-oneshot-text-muted">
                  of {userPosition.total_users}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex bg-oneshot-card rounded-lg p-1 mb-6 overflow-x-auto">
          {(['challenges', 'xp', 'wins'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors ${
                activeTab === tab
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              <div className="flex items-center justify-center space-x-1">
                <span>{getTabIcon(tab)}</span>
                <span className="hidden sm:inline">{getTabTitle(tab)}</span>
                <span className="sm:hidden">{getTabTitle(tab)?.split(' ')[0]}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {leaderboard.map((user: LeaderboardUser) => (
            <div key={user.id} className="bg-oneshot-card p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl font-bold w-8 text-center">
                    <span className={getRankColor(user.rank)}>
                      {getRankIcon(user.rank)}
                    </span>
                  </div>
                  <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <span className="text-lg">
                      {user.avatar_url ? '🖼️' : '👤'}
                    </span>
                  </div>
                  <div>
                    <div className="font-bold">{user.nickname}</div>
                    <div className="text-sm text-oneshot-text-muted">
                      Level {user.level} • {user.profile?.skill_level || 'Beginner'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-oneshot-primary">
                    {activeTab === 'challenges' && 'Active'}
                    {activeTab === 'xp' && `${user.xp_points.toLocaleString()} XP`}
                    {activeTab === 'wins' && 'Wins'}
                  </div>
                  {user.wallet && (
                    <div className="text-xs text-oneshot-text-muted">
                      ₦{user.wallet.cash_balance.toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {leaderboard.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-xl font-bold mb-2">No data available</h3>
            <p className="text-oneshot-text-muted">
              The leaderboard is empty. Be the first to make your mark!
            </p>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 p-4 bg-oneshot-accent/10 rounded-lg">
          <h4 className="font-bold mb-2">📊 How Rankings Work</h4>
          <div className="text-sm text-oneshot-text-muted space-y-1">
            <div>• <strong>Most Active:</strong> Based on total challenges played</div>
            <div>• <strong>Experience:</strong> Based on XP points earned</div>
            <div>• <strong>Victories:</strong> Based on matches won</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
