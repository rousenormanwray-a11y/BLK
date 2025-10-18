import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { PoolIcons } from '../icons/PoolIcons';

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
    members: any[];
  };
  crew2?: {
    id: number;
    name: string;
    members: any[];
  };
  winner?: {
    id: number;
    name: string;
  };
  current_player?: {
    id: string;
    nickname: string;
    avatar: string;
  };
  break_count: number;
  foul_count: number;
  last_shot_type?: 'break' | 'pocket' | 'foul' | 'safety';
  match_duration: number; // in minutes
  created_at: string;
  updated_at: string;
}

interface LiveScoreProps {
  matchId: number;
  tournamentId: number;
  isSpectator?: boolean;
}

const LiveScore: React.FC<LiveScoreProps> = ({ matchId, tournamentId, isSpectator = false }) => {
  const [scoreForm, setScoreForm] = useState({
    crew1_score: 0,
    crew2_score: 0,
    shot_type: 'pocket' as 'break' | 'pocket' | 'foul' | 'safety',
    notes: ''
  });
  const [isLive, setIsLive] = useState(false);
  const [matchTimer, setMatchTimer] = useState(0);

  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch live match data with real-time updates
  const { data: matchData, isLoading: matchLoading } = useQuery({
    queryKey: ['live-match', matchId],
    queryFn: () => apiService.getLiveMatch(matchId),
    refetchInterval: isLive ? 2000 : false, // Refresh every 2 seconds when live
  });

  const match: LiveMatch = matchData?.data;

  // Update score mutation
  const updateScoreMutation = useMutation({
    mutationFn: (scoreData: {
      match_id: number;
      crew1_score: number;
      crew2_score: number;
      shot_type: string;
      notes?: string;
    }) => apiService.updateLiveScore(scoreData),
    onSuccess: () => {
      showSuccess('Score updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['live-match', matchId] });
      queryClient.invalidateQueries({ queryKey: ['tournament-matches', tournamentId] });
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to update score');
    }
  });

  // Start/stop match mutation
  const toggleMatchMutation = useMutation({
    mutationFn: (action: 'start' | 'stop' | 'pause' | 'resume') => 
      apiService.toggleMatchStatus(matchId, action),
    onSuccess: () => {
      const action = match?.status === 'ongoing' ? 'stopped' : 'started';
      showSuccess(`Match ${action} successfully!`);
      queryClient.invalidateQueries({ queryKey: ['live-match', matchId] });
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to update match status');
    }
  });

  // End match mutation
  const endMatchMutation = useMutation({
    mutationFn: (resultData: {
      match_id: number;
      winner_crew_id: number;
      final_crew1_score: number;
      final_crew2_score: number;
    }) => apiService.endMatch(resultData),
    onSuccess: () => {
      showSuccess('Match ended successfully!');
      queryClient.invalidateQueries({ queryKey: ['live-match', matchId] });
      queryClient.invalidateQueries({ queryKey: ['tournament-matches', tournamentId] });
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to end match');
    }
  });

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLive && match?.status === 'ongoing') {
      interval = setInterval(() => {
        setMatchTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLive, match?.status]);

  // Initialize score form when match data loads
  useEffect(() => {
    if (match) {
      setScoreForm({
        crew1_score: match.crew1_score,
        crew2_score: match.crew2_score,
        shot_type: 'pocket',
        notes: ''
      });
      setMatchTimer(match.match_duration || 0);
    }
  }, [match]);

  const handleScoreUpdate = () => {
    if (scoreForm.crew1_score < 0 || scoreForm.crew2_score < 0) {
      showError('Scores cannot be negative');
      return;
    }

    updateScoreMutation.mutate({
      match_id: matchId,
      crew1_score: scoreForm.crew1_score,
      crew2_score: scoreForm.crew2_score,
      shot_type: scoreForm.shot_type,
      notes: scoreForm.notes
    });
  };

  const handleEndMatch = () => {
    if (scoreForm.crew1_score === scoreForm.crew2_score) {
      showError('Scores cannot be equal. Please determine a winner.');
      return;
    }

    const winnerId = scoreForm.crew1_score > scoreForm.crew2_score ? match?.crew1_id : match?.crew2_id;
    
    if (!winnerId) {
      showError('Unable to determine winner');
      return;
    }

    endMatchMutation.mutate({
      match_id: matchId,
      winner_crew_id: winnerId,
      final_crew1_score: scoreForm.crew1_score,
      final_crew2_score: scoreForm.crew2_score
    });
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

  const getShotTypeIcon = (type: string) => {
    switch (type) {
      case 'break': return '💥';
      case 'pocket': return '🎯';
      case 'foul': return '⚠️';
      case 'safety': return '🛡️';
      default: return '🎱';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-oneshot-card-light text-oneshot-text';
      case 'ongoing': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-oneshot-card-light text-oneshot-text';
    }
  };

  if (matchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="text-center py-8">
        <div className="mx-auto h-12 w-12 text-oneshot-text-muted flex items-center justify-center">
          <span className="text-4xl">⚠️</span>
        </div>
        <h3 className="mt-2 text-sm font-medium text-oneshot-text">Match not found</h3>
        <p className="mt-1 text-sm text-oneshot-text-muted">The requested match could not be found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Match Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Live Match</h2>
            <p className="text-gray-600">
              {match.crew1?.name || `Crew ${match.crew1_id}`} vs {match.crew2?.name || `Crew ${match.crew2_id}`}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(match.status)}`}>
              {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
            </span>
            {match.status === 'ongoing' && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-red-600">LIVE</span>
              </div>
            )}
          </div>
        </div>

        {/* Match Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="font-medium text-oneshot-text-muted">Round:</span>
            <p className="text-gray-600">{match.round}</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Game:</span>
            <p className="text-gray-600">{match.game_type}</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Format:</span>
            <p className="text-gray-600">{match.format.replace('_', ' ')}</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Duration:</span>
            <p className="text-gray-600">{formatTime(matchTimer)}</p>
          </div>
        </div>
      </div>

      {/* Live Score Display */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Live Score</h3>
          {match.status === 'ongoing' && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-600">Live Updates</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Crew 1 Score */}
          <div className={`text-center p-6 rounded-lg border-2 ${
            match.winner_crew_id === match.crew1_id ? 'border-green-500 bg-green-50' : 'border-gray-200'
          }`}>
            <h4 className="font-semibold text-lg mb-2">
              {match.crew1?.name || `Crew ${match.crew1_id}`}
            </h4>
            <div className="text-4xl font-bold text-blue-600 mb-2">
              {match.crew1_score}
            </div>
            {match.winner_crew_id === match.crew1_id && (
              <div className="text-green-600 font-medium">🏆 Winner</div>
            )}
          </div>

          {/* Crew 2 Score */}
          <div className={`text-center p-6 rounded-lg border-2 ${
            match.winner_crew_id === match.crew2_id ? 'border-green-500 bg-green-50' : 'border-gray-200'
          }`}>
            <h4 className="font-semibold text-lg mb-2">
              {match.crew2?.name || `Crew ${match.crew2_id}`}
            </h4>
            <div className="text-4xl font-bold text-red-600 mb-2">
              {match.crew2_score}
            </div>
            {match.winner_crew_id === match.crew2_id && (
              <div className="text-green-600 font-medium">🏆 Winner</div>
            )}
          </div>
        </div>

        {/* Match Stats */}
        <div className="mt-6 grid grid-cols-3 gap-4 text-center">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-800">{match.break_count}</div>
            <div className="text-sm text-gray-600">Breaks</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-800">{match.foul_count}</div>
            <div className="text-sm text-gray-600">Fouls</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-800">
              {getShotTypeIcon(match.last_shot_type || 'pocket')}
            </div>
            <div className="text-sm text-gray-600">Last Shot</div>
          </div>
        </div>
      </div>

      {/* Score Control Panel (for authorized users) */}
      {!isSpectator && match.status === 'ongoing' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Score Control</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Score Input */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {match.crew1?.name || `Crew ${match.crew1_id}`} Score
                </label>
                <input
                  type="number"
                  min="0"
                  value={scoreForm.crew1_score}
                  onChange={(e) => setScoreForm({ ...scoreForm, crew1_score: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {match.crew2?.name || `Crew ${match.crew2_id}`} Score
                </label>
                <input
                  type="number"
                  min="0"
                  value={scoreForm.crew2_score}
                  onChange={(e) => setScoreForm({ ...scoreForm, crew2_score: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Shot Type and Notes */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shot Type
                </label>
                <select
                  value={scoreForm.shot_type}
                  onChange={(e) => setScoreForm({ ...scoreForm, shot_type: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pocket">🎯 Pocket</option>
                  <option value="break">💥 Break</option>
                  <option value="foul">⚠️ Foul</option>
                  <option value="safety">🛡️ Safety</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  value={scoreForm.notes}
                  onChange={(e) => setScoreForm({ ...scoreForm, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add notes about the shot..."
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex space-x-4">
            <button
              onClick={handleScoreUpdate}
              disabled={updateScoreMutation.isPending}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {updateScoreMutation.isPending ? 'Updating...' : 'Update Score'}
            </button>
            
            <button
              onClick={handleEndMatch}
              disabled={endMatchMutation.isPending}
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
            >
              {endMatchMutation.isPending ? 'Ending...' : 'End Match'}
            </button>
          </div>
        </div>
      )}

      {/* Match Controls (for authorized users) */}
      {!isSpectator && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Match Controls</h3>
          
          <div className="flex space-x-4">
            {match.status === 'pending' && (
              <button
                onClick={() => toggleMatchMutation.mutate('start')}
                disabled={toggleMatchMutation.isPending}
                className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {toggleMatchMutation.isPending ? 'Starting...' : 'Start Match'}
              </button>
            )}
            
            {match.status === 'ongoing' && (
              <>
                <button
                  onClick={() => toggleMatchMutation.mutate('pause')}
                  disabled={toggleMatchMutation.isPending}
                  className="bg-yellow-600 text-white px-6 py-2 rounded-md hover:bg-yellow-700 disabled:opacity-50"
                >
                  {toggleMatchMutation.isPending ? 'Pausing...' : 'Pause Match'}
                </button>
                
                <button
                  onClick={() => toggleMatchMutation.mutate('stop')}
                  disabled={toggleMatchMutation.isPending}
                  className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 disabled:opacity-50"
                >
                  {toggleMatchMutation.isPending ? 'Stopping...' : 'Stop Match'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Live Updates Feed */}
      {isLive && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Live Updates</h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Match is live - Updates every 2 seconds</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Current time: {formatTime(matchTimer)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveScore;
