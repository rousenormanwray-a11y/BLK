import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner
} from '../ui';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Eye, Fire, Lightning, Play, Star, Timer, Trophy } from 'phosphor-react';

interface LiveMatch {
  id: string;
  tournament_id: string;
  player1_id: string;
  player2_id: string;
  player1: {
    id: string;
    nickname: string;
    avatar: string;
    crew_id?: string;
    crew?: {
      id: string;
      name: string;
      color: string;
    };
  };
  player2: {
    id: string;
    nickname: string;
    avatar: string;
    crew_id?: string;
    crew?: {
      id: string;
      name: string;
      color: string;
    };
  };
  status: 'pending' | 'active' | 'completed';
  current_frame: number;
  total_frames: number;
  score1: number;
  score2: number;
  frame_scores: Array<{
    frame: number;
    player1_score: number;
    player2_score: number;
    winner_id?: string;
  }>;
  start_time?: string;
  end_time?: string;
  estimated_duration?: number;
  venue_table?: string;
  spectators: number;
  is_featured: boolean;
}

interface LiveTournament {
  id: string;
  name: string;
  status: 'upcoming' | 'active' | 'completed';
  current_round: number;
  total_rounds: number;
  active_matches: number;
  completed_matches: number;
  total_matches: number;
  live_matches: LiveMatch[];
  featured_match?: LiveMatch;
}

const LiveScoring: React.FC<{ tournamentId: string }> = ({ tournamentId }) => {
  const [selectedMatch, setSelectedMatch] = useState<LiveMatch | null>(null);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const [watchList, setWatchList] = useState<string[]>([]);
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch live tournament data
  const { data: liveTournament, isLoading: tournamentLoading } = useQuery({
    queryKey: ['live-tournament', tournamentId],
    queryFn: () => apiService.get(`/tournaments/${tournamentId}/live`),
    refetchInterval: 5000, // Refresh every 5 seconds for live updates
  });

  // Fetch live matches
  const { data: liveMatches, isLoading: matchesLoading } = useQuery({
    queryKey: ['live-matches', tournamentId],
    queryFn: () => apiService.get(`/tournaments/${tournamentId}/live-matches`),
    refetchInterval: 3000, // Refresh every 3 seconds for live scoring
  });

  // Submit score update mutation
  const updateScoreMutation = useMutation({
    mutationFn: ({ matchId, playerId, action }: {
      matchId: string;
      playerId: string;
      action: 'increment' | 'decrement';
    }) => apiService.post(`/tournaments/matches/${matchId}/score`, {
      player_id: playerId,
      action,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-matches', tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['live-tournament', tournamentId] });
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to update score');
    },
  });

  // Start/stop match mutation
  const toggleMatchMutation = useMutation({
    mutationFn: ({ matchId, action }: { matchId: string; action: 'start' | 'stop' | 'pause' }) =>
      apiService.post(`/tournaments/matches/${matchId}/${action}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-matches', tournamentId] });
      showSuccess('Match status updated successfully');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to update match status');
    },
  });

  // Add to watch list mutation
  const addToWatchListMutation = useMutation({
    mutationFn: (matchId: string) => apiService.post(`/tournaments/matches/${matchId}/watch`),
    onSuccess: () => {
      showSuccess('Added to watch list');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to add to watch list');
    },
  });

  const getMatchStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-500 bg-yellow-500/10';
      case 'active': return 'text-green-500 bg-green-500/10';
      case 'completed': return 'text-blue-500 bg-blue-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getMatchStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'active': return <Play className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const renderTournamentOverview = () => {
    if (!liveTournament) return null;

    return (
      <GlassCard className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-oneshot-text mb-2">{(liveTournament as any)?.name}</h2>
            <p className="text-oneshot-text-muted">
              Round {(liveTournament as any)?.current_round} of {(liveTournament as any)?.total_rounds}
            </p>
          </div>
          <PremiumBadge className={getMatchStatusColor((liveTournament as any)?.status)}>
            {((liveTournament as any)?.status || '').charAt(0).toUpperCase() + ((liveTournament as any)?.status || '').slice(1)}
          </PremiumBadge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-oneshot-card rounded-lg">
            <div className="text-2xl font-bold text-oneshot-text mb-1">
              {(liveTournament as any)?.active_matches}
            </div>
            <div className="text-sm text-oneshot-text-muted">Live Matches</div>
          </div>
          <div className="text-center p-4 bg-oneshot-card rounded-lg">
            <div className="text-2xl font-bold text-oneshot-text mb-1">
              {(liveTournament as any)?.completed_matches}
            </div>
            <div className="text-sm text-oneshot-text-muted">Completed</div>
          </div>
          <div className="text-center p-4 bg-oneshot-card rounded-lg">
            <div className="text-2xl font-bold text-oneshot-text mb-1">
              {(liveTournament as any)?.total_matches}
            </div>
            <div className="text-sm text-oneshot-text-muted">Total Matches</div>
          </div>
          <div className="text-center p-4 bg-oneshot-card rounded-lg">
            <div className="text-2xl font-bold text-oneshot-text mb-1">
              {(liveTournament as any)?.live_matches?.reduce((sum: any, match: any) => sum + match.spectators, 0) || 0}
            </div>
            <div className="text-sm text-oneshot-text-muted">Spectators</div>
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderFeaturedMatch = () => {
    if (!(liveTournament as any)?.featured_match) return null;

    const match = (liveTournament as any).featured_match;

    return (
      <GlassCard className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-oneshot-text">Featured Match</h3>
          <div className="flex items-center gap-2">
            <PremiumBadge className="bg-red-500/10 text-red-500">
              <Fire className="w-3 h-3 mr-1" />
              LIVE
            </PremiumBadge>
            <PremiumBadge className="bg-blue-500/10 text-blue-500">
              <Eye className="w-3 h-3 mr-1" />
              {match.spectators} watching
            </PremiumBadge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Player 1 */}
          <div className="text-center">
            <div className="w-20 h-20 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
              {match.player1.nickname.charAt(0).toUpperCase()}
            </div>
            <h4 className="font-bold text-oneshot-text text-lg">{match.player1.nickname}</h4>
            {match.player1.crew && (
              <p className="text-sm text-oneshot-text-muted">{match.player1.crew.name}</p>
            )}
            <div className="text-3xl font-bold text-oneshot-text mt-2">{match.score1}</div>
          </div>

          {/* VS Section */}
          <div className="text-center flex flex-col justify-center">
            <div className="text-2xl font-bold text-oneshot-text mb-2">VS</div>
            <div className="text-sm text-oneshot-text-muted mb-2">
              Frame {match.current_frame} of {match.total_frames}
            </div>
            <PremiumBadge className={getMatchStatusColor(match.status)}>
              {getMatchStatusIcon(match.status)}
              <span className="ml-1">{match.status}</span>
            </PremiumBadge>
            {match.estimated_duration && (
              <div className="text-xs text-oneshot-text-muted mt-2">
                <Timer className="w-3 h-3 inline mr-1" />
                {formatDuration(match.estimated_duration)}
              </div>
            )}
          </div>

          {/* Player 2 */}
          <div className="text-center">
            <div className="w-20 h-20 bg-oneshot-secondary rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
              {match.player2.nickname.charAt(0).toUpperCase()}
            </div>
            <h4 className="font-bold text-oneshot-text text-lg">{match.player2.nickname}</h4>
            {match.player2.crew && (
              <p className="text-sm text-oneshot-text-muted">{match.player2.crew.name}</p>
            )}
            <div className="text-3xl font-bold text-oneshot-text mt-2">{match.score2}</div>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <AnimatedButton
            onClick={() => {
              setSelectedMatch(match);
              setShowMatchModal(true);
            }}
            className="flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Watch Live
          </AnimatedButton>
        </div>
      </GlassCard>
    );
  };

  const renderLiveMatches = () => {
    if (matchesLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-oneshot-text mb-4">Live Matches</h3>
        
        {(liveMatches as any)?.map((match: any) => (
          <motion.div
            key={match.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <PremiumBadge className={getMatchStatusColor(match.status)}>
                    {getMatchStatusIcon(match.status)}
                    <span className="ml-1">{match.status}</span>
                  </PremiumBadge>
                  {match.is_featured && (
                    <PremiumBadge className="bg-red-500/10 text-red-500">
                      <Star className="w-3 h-3 mr-1" />
                      Featured
                    </PremiumBadge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-sm text-oneshot-text-muted">
                    <Eye className="w-4 h-4" />
                    <span>{match.spectators}</span>
                  </div>
                  <AnimatedButton
                    onClick={() => {
                      setSelectedMatch(match);
                      setShowMatchModal(true);
                    }}
                    className="text-sm"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Watch
                  </AnimatedButton>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Player 1 */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-2">
                    {match.player1.nickname.charAt(0).toUpperCase()}
                  </div>
                  <h4 className="font-medium text-oneshot-text">{match.player1.nickname}</h4>
                  {match.player1.crew && (
                    <p className="text-xs text-oneshot-text-muted">{match.player1.crew.name}</p>
                  )}
                  <div className="text-2xl font-bold text-oneshot-text mt-1">{match.score1}</div>
                </div>

                {/* VS Section */}
                <div className="text-center flex flex-col justify-center">
                  <div className="text-lg font-bold text-oneshot-text mb-1">VS</div>
                  <div className="text-xs text-oneshot-text-muted">
                    Frame {match.current_frame}/{match.total_frames}
                  </div>
                  {match.venue_table && (
                    <div className="text-xs text-oneshot-text-muted mt-1">
                      Table {match.venue_table}
                    </div>
                  )}
                </div>

                {/* Player 2 */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-oneshot-secondary rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-2">
                    {match.player2.nickname.charAt(0).toUpperCase()}
                  </div>
                  <h4 className="font-medium text-oneshot-text">{match.player2.nickname}</h4>
                  {match.player2.crew && (
                    <p className="text-xs text-oneshot-text-muted">{match.player2.crew.name}</p>
                  )}
                  <div className="text-2xl font-bold text-oneshot-text mt-1">{match.score2}</div>
                </div>
              </div>

              {/* Frame Scores */}
              {match.frame_scores.length > 0 && (
                <div className="mt-4 pt-4 border-t border-oneshot-border">
                  <h5 className="text-sm font-medium text-oneshot-text mb-2">Frame Scores</h5>
                  <div className="flex gap-2 overflow-x-auto">
                    {match.frame_scores.map((frame: any, index: number) => (
                      <div key={index} className="flex-shrink-0 text-center p-2 bg-oneshot-card rounded text-xs">
                        <div className="font-medium text-oneshot-text">Frame {frame.frame}</div>
                        <div className="text-oneshot-text-muted">
                          {frame.player1_score} - {frame.player2_score}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </PremiumCard>
          </motion.div>
        ))}
      </div>
    );
  };

  if (tournamentLoading) {
    return (
      <div className="flex justify-center py-12">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  if (!liveTournament) {
    return (
      <div className="text-center py-12">
        <Trophy className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-oneshot-text mb-2">No Live Data</h3>
        <p className="text-oneshot-text-muted">Live scoring data is not available for this tournament.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {renderTournamentOverview()}
        {renderFeaturedMatch()}
        {renderLiveMatches()}

        {/* Live Match Modal */}
        {showMatchModal && selectedMatch && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-2xl">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-oneshot-text mb-2">Live Match</h3>
                  <div className="flex items-center justify-center gap-2">
                    <PremiumBadge className="bg-red-500/10 text-red-500">
                      <Lightning className="w-3 h-3 mr-1" />
                      LIVE
                    </PremiumBadge>
                    <PremiumBadge className="bg-blue-500/10 text-blue-500">
                      <Eye className="w-3 h-3 mr-1" />
                      {selectedMatch.spectators} watching
                    </PremiumBadge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  {/* Player 1 */}
                  <div className="text-center">
                    <div className="w-24 h-24 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-3">
                      {selectedMatch.player1.nickname.charAt(0).toUpperCase()}
                    </div>
                    <h4 className="font-bold text-oneshot-text text-xl">{selectedMatch.player1.nickname}</h4>
                    {selectedMatch.player1.crew && (
                      <p className="text-sm text-oneshot-text-muted">{selectedMatch.player1.crew.name}</p>
                    )}
                    <div className="text-4xl font-bold text-oneshot-text mt-3">{selectedMatch.score1}</div>
                  </div>

                  {/* VS Section */}
                  <div className="text-center flex flex-col justify-center">
                    <div className="text-3xl font-bold text-oneshot-text mb-2">VS</div>
                    <div className="text-sm text-oneshot-text-muted mb-2">
                      Frame {selectedMatch.current_frame} of {selectedMatch.total_frames}
                    </div>
                    <PremiumBadge className={getMatchStatusColor(selectedMatch.status)}>
                      {getMatchStatusIcon(selectedMatch.status)}
                      <span className="ml-1">{selectedMatch.status}</span>
                    </PremiumBadge>
                  </div>

                  {/* Player 2 */}
                  <div className="text-center">
                    <div className="w-24 h-24 bg-oneshot-secondary rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-3">
                      {selectedMatch.player2.nickname.charAt(0).toUpperCase()}
                    </div>
                    <h4 className="font-bold text-oneshot-text text-xl">{selectedMatch.player2.nickname}</h4>
                    {selectedMatch.player2.crew && (
                      <p className="text-sm text-oneshot-text-muted">{selectedMatch.player2.crew.name}</p>
                    )}
                    <div className="text-4xl font-bold text-oneshot-text mt-3">{selectedMatch.score2}</div>
                  </div>
                </div>

                {/* Frame Scores */}
                {selectedMatch.frame_scores.length > 0 && (
                  <div className="mb-6">
                    <h5 className="text-lg font-semibold text-oneshot-text mb-3">Frame History</h5>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {selectedMatch.frame_scores.map((frame, index) => (
                        <div key={index} className="p-3 bg-oneshot-card rounded-lg text-center">
                          <div className="font-medium text-oneshot-text mb-1">Frame {frame.frame}</div>
                          <div className="text-sm text-oneshot-text-muted">
                            {frame.player1_score} - {frame.player2_score}
                          </div>
                          {frame.winner_id && (
                            <div className="text-xs text-green-500 mt-1">
                              {frame.winner_id === selectedMatch.player1.id 
                                ? selectedMatch.player1.nickname 
                                : selectedMatch.player2.nickname
                              } wins
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <AnimatedButton
                    onClick={() => setShowMatchModal(false)}
                    className="flex-1"
                  >
                    Close
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => {
                      addToWatchListMutation.mutate(selectedMatch.id);
                    }}
                    variant="secondary"
                    className="flex-1"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Add to Watch List
                  </AnimatedButton>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveScoring;
