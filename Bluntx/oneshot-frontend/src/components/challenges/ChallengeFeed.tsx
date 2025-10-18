import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import TrustRankBadge from './TrustRankBadge';
import BackendStatus from '../common/BackendStatus';

interface ChallengeFeedItem {
  id: string;
  challenger_nickname: string;
  challenger_avatar: string;
  opponent_nickname: string;
  opponent_avatar: string;
  venue_name: string;
  stake_amount: number;
  category: string;
  game_type: string;
  status: string;
  created_at: string;
  challenger_trust_rank?: number;
  opponent_trust_rank?: number;
}

const ChallengeFeed: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'cash_match' | 'friendly_match' | 'tournament_qualifier' | 'skill_bet'>('all');

  // Fetch live challenge feed
  const { data: feedData, isLoading, error } = useQuery({
    queryKey: ['challenge-feed', filter],
    queryFn: () => apiService.getChallengeFeed({ limit: 50 }),
    retry: 2,
    retryDelay: 1000,
    staleTime: 10000, // 10 seconds for live feed
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const challenges: ChallengeFeedItem[] = feedData?.data || [];

  const filteredChallenges = challenges.filter(challenge => {
    if (filter === 'all') return true;
    return challenge.category === filter;
  });

  const getCategoryDisplay = (category: string) => {
    switch (category) {
      case 'cash_match': return 'Cash Match';
      case 'friendly_match': return 'Friendly Match';
      case 'tournament_qualifier': return 'Tournament Qualifier';
      case 'skill_bet': return 'Skill Bet';
      default: return category;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'cash_match': return 'bg-green-500/20 text-green-400';
      case 'friendly_match': return 'bg-blue-500/20 text-blue-400';
      case 'tournament_qualifier': return 'bg-purple-500/20 text-purple-400';
      case 'skill_bet': return 'bg-orange-500/20 text-orange-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'pending': return 'Waiting for opponent';
      case 'accepted': return 'Match accepted';
      case 'in_progress': return 'Playing now';
      case 'completed': return 'Match completed';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-400';
      case 'accepted': return 'text-green-400';
      case 'in_progress': return 'text-blue-400';
      case 'completed': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (error) {
    return <BackendStatus />;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-oneshot-text">Live Challenge Feed</h2>
          <p className="text-sm text-oneshot-text-muted">
            Watch challenges happening in real-time
          </p>
        </div>
        
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'cash_match', label: 'Cash' },
            { key: 'friendly_match', label: 'Friendly' },
            { key: 'tournament_qualifier', label: 'Tournament' },
            { key: 'skill_bet', label: 'Skill Bet' }
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key as any)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filter === key
                  ? 'bg-oneshot-primary text-black'
                  : 'bg-oneshot-card text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Items */}
      <div className="space-y-3">
        {isLoading ? (
          // Loading skeleton
          Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="bg-oneshot-card rounded-lg p-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-700 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))
        ) : filteredChallenges.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-oneshot-text-muted text-lg mb-2">No challenges found</div>
            <p className="text-sm text-oneshot-text-muted">
              Be the first to create a challenge!
            </p>
          </div>
        ) : (
          filteredChallenges.map((challenge) => (
            <div key={challenge.id} className="bg-oneshot-card rounded-lg p-4 hover:bg-oneshot-card-light transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  {/* Challenger */}
                  <div className="flex items-center gap-2">
                    <img
                      src={challenge.challenger_avatar || '/default-avatar.png'}
                      alt={challenge.challenger_nickname}
                      className="w-8 h-8 rounded-full border border-oneshot-border"
                    />
                    <div>
                      <div className="font-medium text-oneshot-text text-sm">
                        {challenge.challenger_nickname}
                      </div>
                      {challenge.challenger_trust_rank && (
                        <TrustRankBadge score={challenge.challenger_trust_rank} size="sm" showScore={false} />
                      )}
                    </div>
                  </div>

                  {/* VS */}
                  <div className="text-oneshot-text-muted font-bold">VS</div>

                  {/* Opponent */}
                  <div className="flex items-center gap-2">
                    <img
                      src={challenge.opponent_avatar || '/default-avatar.png'}
                      alt={challenge.opponent_nickname}
                      className="w-8 h-8 rounded-full border border-oneshot-border"
                    />
                    <div>
                      <div className="font-medium text-oneshot-text text-sm">
                        {challenge.opponent_nickname}
                      </div>
                      {challenge.opponent_trust_rank && (
                        <TrustRankBadge score={challenge.opponent_trust_rank} size="sm" showScore={false} />
                      )}
                    </div>
                  </div>
                </div>

                {/* Challenge Details */}
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(challenge.category)}`}>
                      {getCategoryDisplay(challenge.category)}
                    </span>
                    <span className={`text-xs font-medium ${getStatusColor(challenge.status)}`}>
                      {getStatusDisplay(challenge.status)}
                    </span>
                  </div>
                  <div className="text-sm text-oneshot-text-muted">
                    {challenge.stake_amount > 0 ? `₦${challenge.stake_amount.toLocaleString()}` : 'No stake'} • {challenge.game_type}
                  </div>
                  <div className="text-xs text-oneshot-text-muted">
                    {challenge.venue_name} • {formatTimeAgo(challenge.created_at)}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Refresh indicator */}
      {!isLoading && (
        <div className="text-center text-xs text-oneshot-text-muted">
          Live feed updates every 30 seconds
        </div>
      )}
    </div>
  );
};

export default ChallengeFeed;
