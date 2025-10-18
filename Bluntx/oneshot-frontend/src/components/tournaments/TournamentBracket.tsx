import React, { useState } from 'react';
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
import { Calendar, Clock, Crown, MapPin, Trophy, Users, Target, Sword } from 'phosphor-react';

interface Tournament {
  id: string;
  name: string;
  description: string;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  start_date: string;
  end_date: string;
  venue_id: string;
  venue: {
    id: string;
    name: string;
    address: string;
  };
  entry_fee: number;
  prize_pool: number;
  max_participants: number;
  current_participants: number;
  format: 'single_elimination' | 'double_elimination' | 'round_robin';
  game_type: string;
  rules: string[];
  created_by: string;
  created_at: string;
}

interface Match {
  id: string;
  tournament_id: string;
  round: number;
  match_number: number;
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
  winner_id?: string;
  score1?: number;
  score2?: number;
  scheduled_time?: string;
  completed_at?: string;
  venue_table?: string;
}

interface BracketRound {
  round: number;
  name: string;
  matches: Match[];
  is_completed: boolean;
}

const TournamentBracket: React.FC<{ tournamentId: string }> = ({ tournamentId }) => {
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'bracket' | 'standings' | 'matches'>('bracket');
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch tournament details
  const { data: tournament, isLoading: tournamentLoading } = useQuery({
    queryKey: ['tournament', tournamentId],
    queryFn: () => apiService.get(`/tournaments/${tournamentId}`),
  });

  // Fetch tournament matches
  const { data: matches, isLoading: matchesLoading } = useQuery({
    queryKey: ['tournament-matches', tournamentId],
    queryFn: () => apiService.get(`/tournaments/${tournamentId}/matches`),
  });

  // Fetch tournament bracket
  const { data: bracket, isLoading: bracketLoading } = useQuery({
    queryKey: ['tournament-bracket', tournamentId],
    queryFn: () => apiService.get(`/tournaments/${tournamentId}/bracket`),
  });

  // Submit match result mutation
  const submitResultMutation = useMutation({
    mutationFn: ({ matchId, winnerId, score1, score2 }: {
      matchId: string;
      winnerId: string;
      score1: number;
      score2: number;
    }) => apiService.post(`/tournaments/matches/${matchId}/result`, {
      winner_id: winnerId,
      score1,
      score2,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournament-matches', tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['tournament-bracket', tournamentId] });
      showSuccess('Match result submitted successfully');
      setShowMatchModal(false);
      setSelectedMatch(null);
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to submit match result');
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'text-blue-500 bg-blue-500/10';
      case 'active': return 'text-green-500 bg-green-500/10';
      case 'completed': return 'text-gray-500 bg-gray-500/10';
      case 'cancelled': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getMatchStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-500 bg-yellow-500/10';
      case 'active': return 'text-green-500 bg-green-500/10';
      case 'completed': return 'text-blue-500 bg-blue-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getRoundName = (round: number, totalRounds: number) => {
    if (round === totalRounds) return 'Final';
    if (round === totalRounds - 1) return 'Semi-Final';
    if (round === totalRounds - 2) return 'Quarter-Final';
    return `Round ${round}`;
  };

  const renderTournamentHeader = () => {
    if (!tournament) return null;

    return (
      <GlassCard className="p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-oneshot-text mb-2">{(tournament as any)?.name}</h1>
            <p className="text-oneshot-text-muted mb-4">{(tournament as any)?.description}</p>
            
            <div className="flex items-center gap-4 text-sm text-oneshot-text-muted">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{new Date((tournament as any)?.start_date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{(tournament as any)?.venue?.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>{(tournament as any)?.current_participants}/{(tournament as any)?.max_participants} players</span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <PremiumBadge className={getStatusColor((tournament as any)?.status)}>
              {((tournament as any)?.status || '').charAt(0).toUpperCase() + ((tournament as any)?.status || '').slice(1)}
            </PremiumBadge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-oneshot-card rounded-lg">
            <div className="text-2xl font-bold text-oneshot-text mb-1">
              ₦{(tournament as any)?.prize_pool?.toLocaleString()}
            </div>
            <div className="text-sm text-oneshot-text-muted">Prize Pool</div>
          </div>
          <div className="text-center p-4 bg-oneshot-card rounded-lg">
            <div className="text-2xl font-bold text-oneshot-text mb-1">
              ₦{(tournament as any)?.entry_fee?.toLocaleString()}
            </div>
            <div className="text-sm text-oneshot-text-muted">Entry Fee</div>
          </div>
          <div className="text-center p-4 bg-oneshot-card rounded-lg">
            <div className="text-2xl font-bold text-oneshot-text mb-1">
              {((tournament as any)?.format || '').replace('_', ' ')}
            </div>
            <div className="text-sm text-oneshot-text-muted">Format</div>
          </div>
          <div className="text-center p-4 bg-oneshot-card rounded-lg">
            <div className="text-2xl font-bold text-oneshot-text mb-1">
              {(tournament as any)?.game_type}
            </div>
            <div className="text-sm text-oneshot-text-muted">Game Type</div>
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderBracket = () => {
    if (bracketLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    if (!bracket || (bracket as any)?.length === 0) {
      return (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">No Bracket Available</h3>
          <p className="text-oneshot-text-muted">Tournament bracket will be generated once registration is complete.</p>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        {(bracket as any)?.map((round: any, roundIndex: number) => (
          <motion.div
            key={round.round}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: roundIndex * 0.1 }}
          >
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-oneshot-text">
                  {getRoundName(round.round, (bracket as any)?.length)}
                </h3>
                <PremiumBadge className={round.is_completed ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}>
                  {round.is_completed ? 'Completed' : 'In Progress'}
                </PremiumBadge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {round.matches.map((match: any) => (
                  <div
                    key={match.id}
                    className="p-4 bg-oneshot-card rounded-lg cursor-pointer hover:bg-oneshot-hover transition-colors"
                    onClick={() => {
                      setSelectedMatch(match);
                      setShowMatchModal(true);
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-oneshot-text-muted">
                        Match {match.match_number}
                      </span>
                      <PremiumBadge className={getMatchStatusColor(match.status)}>
                        {match.status}
                      </PremiumBadge>
                    </div>

                    {/* Player 1 */}
                    <div className="flex items-center justify-between p-2 rounded mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                          {match.player1.nickname.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-oneshot-text">{match.player1.nickname}</div>
                          {match.player1.crew && (
                            <div className="text-xs text-oneshot-text-muted">
                              {match.player1.crew.name}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {match.status === 'completed' && (
                          <div className="text-lg font-bold text-oneshot-text">
                            {match.score1}
                          </div>
                        )}
                        {match.winner_id === match.player1.id && (
                          <Crown className="w-5 h-5 text-yellow-500" />
                        )}
                      </div>
                    </div>

                    {/* VS */}
                    <div className="text-center text-sm text-oneshot-text-muted mb-2">VS</div>

                    {/* Player 2 */}
                    <div className="flex items-center justify-between p-2 rounded">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-oneshot-secondary rounded-full flex items-center justify-center text-white text-sm font-bold">
                          {match.player2.nickname.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-oneshot-text">{match.player2.nickname}</div>
                          {match.player2.crew && (
                            <div className="text-xs text-oneshot-text-muted">
                              {match.player2.crew.name}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {match.status === 'completed' && (
                          <div className="text-lg font-bold text-oneshot-text">
                            {match.score2}
                          </div>
                        )}
                        {match.winner_id === match.player2.id && (
                          <Crown className="w-5 h-5 text-yellow-500" />
                        )}
                      </div>
                    </div>

                    {/* Match Info */}
                    {match.scheduled_time && (
                      <div className="mt-3 pt-3 border-t border-oneshot-border">
                        <div className="flex items-center gap-2 text-xs text-oneshot-text-muted">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(match.scheduled_time).toLocaleString()}</span>
                        </div>
                        {match.venue_table && (
                          <div className="flex items-center gap-2 text-xs text-oneshot-text-muted mt-1">
                            <MapPin className="w-3 h-3" />
                            <span>Table {match.venue_table}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderStandings = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-4">Tournament Standings</h3>
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-oneshot-text mb-2">Standings Coming Soon</h4>
          <p className="text-oneshot-text-muted">
            Tournament standings will be available once matches begin.
          </p>
        </div>
      </GlassCard>
    </div>
  );

  const renderMatches = () => {
    if (matchesLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {(matches as any)?.map((match: any) => (
          <motion.div
            key={match.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard 
              className="p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => {
                setSelectedMatch(match);
                setShowMatchModal(true);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-oneshot-primary rounded-full flex items-center justify-center text-white font-bold">
                      {match.player1.nickname.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-sm font-medium text-oneshot-text mt-1">
                      {match.player1.nickname}
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-2xl font-bold text-oneshot-text">VS</div>
                    <div className="text-sm text-oneshot-text-muted">
                      {match.status === 'completed' ? `${match.score1} - ${match.score2}` : 'TBD'}
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-12 h-12 bg-oneshot-secondary rounded-full flex items-center justify-center text-white font-bold">
                      {match.player2.nickname.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-sm font-medium text-oneshot-text mt-1">
                      {match.player2.nickname}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <PremiumBadge className={getMatchStatusColor(match.status)}>
                    {match.status}
                  </PremiumBadge>
                  <div className="text-sm text-oneshot-text-muted mt-1">
                    Round {match.round}
                  </div>
                </div>
              </div>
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

  if (!tournament) {
    return (
      <div className="text-center py-12">
        <Trophy className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-oneshot-text mb-2">Tournament Not Found</h3>
        <p className="text-oneshot-text-muted">The requested tournament could not be found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {renderTournamentHeader()}

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit">
          {[
            { key: 'bracket', label: 'Bracket', icon: Trophy },
            { key: 'standings', label: 'Standings', icon: Target },
            { key: 'matches', label: 'Matches', icon: Sword },
          ].map(({ key, label, icon: IconComponent }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                activeTab === key
                  ? 'bg-oneshot-primary text-white'
                  : 'text-oneshot-text hover:bg-oneshot-hover'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'bracket' && renderBracket()}
        {activeTab === 'standings' && renderStandings()}
        {activeTab === 'matches' && renderMatches()}

        {/* Match Detail Modal */}
        {showMatchModal && selectedMatch && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-md">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-oneshot-text mb-2">Match Details</h3>
                  <PremiumBadge className={getMatchStatusColor(selectedMatch.status)}>
                    {selectedMatch.status}
                  </PremiumBadge>
                </div>

                <div className="space-y-4">
                  {/* Players */}
                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-2">
                        {selectedMatch.player1.nickname.charAt(0).toUpperCase()}
                      </div>
                      <div className="font-medium text-oneshot-text">{selectedMatch.player1.nickname}</div>
                      {selectedMatch.player1.crew && (
                        <div className="text-sm text-oneshot-text-muted">
                          {selectedMatch.player1.crew.name}
                        </div>
                      )}
                    </div>

                    <div className="text-center">
                      <div className="text-2xl font-bold text-oneshot-text">VS</div>
                      {selectedMatch.status === 'completed' && (
                        <div className="text-lg font-bold text-oneshot-text">
                          {selectedMatch.score1} - {selectedMatch.score2}
                        </div>
                      )}
                    </div>

                    <div className="text-center">
                      <div className="w-16 h-16 bg-oneshot-secondary rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-2">
                        {selectedMatch.player2.nickname.charAt(0).toUpperCase()}
                      </div>
                      <div className="font-medium text-oneshot-text">{selectedMatch.player2.nickname}</div>
                      {selectedMatch.player2.crew && (
                        <div className="text-sm text-oneshot-text-muted">
                          {selectedMatch.player2.crew.name}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Match Info */}
                  <div className="space-y-2 pt-4 border-t border-oneshot-border">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-oneshot-text-muted">Round</span>
                      <span className="font-medium text-oneshot-text">{selectedMatch.round}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-oneshot-text-muted">Match</span>
                      <span className="font-medium text-oneshot-text">{selectedMatch.match_number}</span>
                    </div>
                    {selectedMatch.scheduled_time && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-oneshot-text-muted">Scheduled</span>
                        <span className="font-medium text-oneshot-text">
                          {new Date(selectedMatch.scheduled_time).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {selectedMatch.venue_table && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-oneshot-text-muted">Table</span>
                        <span className="font-medium text-oneshot-text">{selectedMatch.venue_table}</span>
                      </div>
                    )}
                  </div>

                  {/* Winner */}
                  {selectedMatch.winner_id && (
                    <div className="text-center p-4 bg-green-500/10 rounded-lg">
                      <div className="flex items-center justify-center gap-2 text-green-500">
                        <Crown className="w-5 h-5" />
                        <span className="font-medium">
                          {selectedMatch.winner_id === selectedMatch.player1.id 
                            ? selectedMatch.player1.nickname 
                            : selectedMatch.player2.nickname
                          } Wins!
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  <AnimatedButton
                    onClick={() => setShowMatchModal(false)}
                    className="w-full"
                  >
                    Close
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

export default TournamentBracket;
