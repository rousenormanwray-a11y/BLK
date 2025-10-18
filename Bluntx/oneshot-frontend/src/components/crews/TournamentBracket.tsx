import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { PoolIcons } from '../icons/PoolIcons';

interface TournamentMatch {
  id: number;
  tournament_id: number;
  round: number;
  match_number: number;
  crew1_id: number;
  crew2_id: number;
  crew1_score?: number;
  crew2_score?: number;
  winner_crew_id?: number;
  status: 'pending' | 'ongoing' | 'completed';
  scheduled_date?: string;
  scheduled_time?: string;
  venue_id?: string;
  table_id?: string;
  created_at: string;
  updated_at: string;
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
}

interface TournamentBracketProps {
  tournamentId: number;
  tournament: {
    id: number;
    title: string;
    format: string;
    status: string;
    max_crews: number;
  };
}

const TournamentBracket: React.FC<TournamentBracketProps> = ({ tournamentId, tournament }) => {
  const [selectedMatch, setSelectedMatch] = useState<TournamentMatch | null>(null);
  const [scoreForm, setScoreForm] = useState({
    crew1_score: '',
    crew2_score: ''
  });
  const [scheduleForm, setScheduleForm] = useState({
    scheduled_date: '',
    scheduled_time: '',
    venue_id: '',
    table_id: ''
  });

  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch tournament matches
  const { data: matchesData, isLoading: matchesLoading } = useQuery({
    queryKey: ['tournament-matches', tournamentId],
    queryFn: () => apiService.getTournamentMatches(tournamentId),
  });

  // Fetch venues for scheduling
  const { data: venuesData } = useQuery({
    queryKey: ['venues'],
    queryFn: () => apiService.getVenues(),
  });

  const matches: TournamentMatch[] = matchesData?.data || [];
  const venues = venuesData?.data || [];

  // Submit match result mutation
  const submitResultMutation = useMutation({
    mutationFn: ({ matchId, resultData }: { matchId: number; resultData: any }) => 
      apiService.submitMatchResult(matchId, resultData),
    onSuccess: () => {
      showSuccess('Match result submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['tournament-matches', tournamentId] });
      setSelectedMatch(null);
      setScoreForm({ crew1_score: '', crew2_score: '' });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to submit match result');
    }
  });

  // Schedule match mutation
  const scheduleMatchMutation = useMutation({
    mutationFn: ({ matchId, scheduleData }: { matchId: number; scheduleData: any }) => 
      apiService.scheduleMatch(matchId, scheduleData),
    onSuccess: () => {
      showSuccess('Match scheduled successfully!');
      queryClient.invalidateQueries({ queryKey: ['tournament-matches', tournamentId] });
      setSelectedMatch(null);
      setScheduleForm({ scheduled_date: '', scheduled_time: '', venue_id: '', table_id: '' });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to schedule match');
    }
  });

  // Generate bracket rounds
  const generateBracketRounds = () => {
    const rounds = [];
    const maxRounds = Math.ceil(Math.log2(tournament.max_crews));
    
    for (let round = 1; round <= maxRounds; round++) {
      const roundMatches = matches.filter(match => match.round === round);
      rounds.push({
        round,
        matches: roundMatches,
        isFinal: round === maxRounds,
        isSemiFinal: round === maxRounds - 1
      });
    }
    
    return rounds;
  };

  const handleSubmitResult = (matchId: number) => {
    if (!scoreForm.crew1_score || !scoreForm.crew2_score) {
      showError('Please enter scores for both crews');
      return;
    }

    const crew1Score = parseInt(scoreForm.crew1_score);
    const crew2Score = parseInt(scoreForm.crew2_score);

    if (crew1Score === crew2Score) {
      showError('Scores cannot be equal');
      return;
    }

    const resultData = {
      crew1_score: crew1Score,
      crew2_score: crew2Score,
      winner_crew_id: crew1Score > crew2Score ? selectedMatch?.crew1_id : selectedMatch?.crew2_id
    };

    submitResultMutation.mutate({ matchId, resultData });
  };

  const handleScheduleMatch = (matchId: number) => {
    if (!scheduleForm.scheduled_date || !scheduleForm.scheduled_time) {
      showError('Please select date and time');
      return;
    }

    scheduleMatchMutation.mutate({ matchId, scheduleData: scheduleForm });
  };

  const getMatchStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'ongoing': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const rounds = generateBracketRounds();

  if (matchesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tournament Bracket</h2>
          <p className="text-gray-600">{tournament.title} - {tournament.format.replace('_', ' ')}</p>
        </div>
        <div className="flex space-x-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            tournament.status === 'ongoing' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
          </span>
        </div>
      </div>

      {/* Bracket Display */}
      <div className="bg-white rounded-lg shadow p-6">
        {rounds.length === 0 ? (
          <div className="text-center py-8">
            <PoolIcons.Trophy className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No matches yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tournament bracket will be generated once registration is complete.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {rounds.map((round) => (
              <div key={round.round} className="space-y-4">
                <div className="flex items-center space-x-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {round.isFinal ? 'Final' : 
                     round.isSemiFinal ? 'Semi-Final' : 
                     `Round ${round.round}`}
                  </h3>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>
                
                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${round.matches.length}, 1fr)` }}>
                  {round.matches.map((match) => (
                    <div key={match.id} className="bg-gray-50 rounded-lg p-4 border">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-600">
                          Match {match.match_number}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMatchStatusColor(match.status)}`}>
                          {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className={`flex items-center justify-between p-2 rounded ${
                          match.winner_crew_id === match.crew1_id ? 'bg-green-100' : 'bg-white'
                        }`}>
                          <span className="font-medium">{match.crew1?.name || `Crew ${match.crew1_id}`}</span>
                          <span className="font-bold">{match.crew1_score || '-'}</span>
                        </div>
                        
                        <div className="text-center text-gray-400 text-sm">VS</div>
                        
                        <div className={`flex items-center justify-between p-2 rounded ${
                          match.winner_crew_id === match.crew2_id ? 'bg-green-100' : 'bg-white'
                        }`}>
                          <span className="font-medium">{match.crew2?.name || `Crew ${match.crew2_id}`}</span>
                          <span className="font-bold">{match.crew2_score || '-'}</span>
                        </div>
                      </div>
                      
                      {match.scheduled_date && (
                        <div className="mt-3 text-xs text-gray-500">
                          <div>📅 {new Date(match.scheduled_date).toLocaleDateString()}</div>
                          <div>🕐 {match.scheduled_time}</div>
                        </div>
                      )}
                      
                      <div className="mt-3 flex space-x-2">
                        <button
                          onClick={() => setSelectedMatch(match)}
                          className="flex-1 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                        >
                          {match.status === 'completed' ? 'View' : 'Manage'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Match Management Modal */}
      {selectedMatch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">
                  {selectedMatch.status === 'completed' ? 'Match Result' : 'Manage Match'}
                </h2>
                <button
                  onClick={() => setSelectedMatch(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Match Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Crew 1:</span>
                      <p>{selectedMatch.crew1?.name || `Crew ${selectedMatch.crew1_id}`}</p>
                    </div>
                    <div>
                      <span className="font-medium">Crew 2:</span>
                      <p>{selectedMatch.crew2?.name || `Crew ${selectedMatch.crew2_id}`}</p>
                    </div>
                    <div>
                      <span className="font-medium">Round:</span>
                      <p>{selectedMatch.round}</p>
                    </div>
                    <div>
                      <span className="font-medium">Status:</span>
                      <p className="capitalize">{selectedMatch.status}</p>
                    </div>
                  </div>
                </div>

                {selectedMatch.status !== 'completed' && (
                  <>
                    {/* Schedule Match */}
                    {selectedMatch.status === 'pending' && (
                      <div className="border-t pt-4">
                        <h4 className="font-semibold mb-3">Schedule Match</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Date
                            </label>
                            <input
                              type="date"
                              value={scheduleForm.scheduled_date}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, scheduled_date: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Time
                            </label>
                            <input
                              type="time"
                              value={scheduleForm.scheduled_time}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, scheduled_time: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Venue
                            </label>
                            <select
                              value={scheduleForm.venue_id}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, venue_id: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Select venue</option>
                              {venues.map((venue: any) => (
                                <option key={venue.id} value={venue.id}>
                                  {venue.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Table
                            </label>
                            <input
                              type="text"
                              value={scheduleForm.table_id}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, table_id: e.target.value })}
                              placeholder="Table number"
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                        <button
                          onClick={() => handleScheduleMatch(selectedMatch.id)}
                          disabled={scheduleMatchMutation.isPending}
                          className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                          {scheduleMatchMutation.isPending ? 'Scheduling...' : 'Schedule Match'}
                        </button>
                      </div>
                    )}

                    {/* Submit Result */}
                    {selectedMatch.status === 'ongoing' && (
                      <div className="border-t pt-4">
                        <h4 className="font-semibold mb-3">Submit Match Result</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {selectedMatch.crew1?.name || `Crew ${selectedMatch.crew1_id}`} Score
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={scoreForm.crew1_score}
                              onChange={(e) => setScoreForm({ ...scoreForm, crew1_score: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {selectedMatch.crew2?.name || `Crew ${selectedMatch.crew2_id}`} Score
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={scoreForm.crew2_score}
                              onChange={(e) => setScoreForm({ ...scoreForm, crew2_score: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                        <button
                          onClick={() => handleSubmitResult(selectedMatch.id)}
                          disabled={submitResultMutation.isPending}
                          className="mt-4 w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
                        >
                          {submitResultMutation.isPending ? 'Submitting...' : 'Submit Result'}
                        </button>
                      </div>
                    )}
                  </>
                )}

                {selectedMatch.status === 'completed' && (
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Match Result</h4>
                    <div className="bg-green-50 border border-green-200 rounded-md p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-green-800">Winner</p>
                          <p className="text-green-700">{selectedMatch.winner?.name || `Crew ${selectedMatch.winner_crew_id}`}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-green-600">Final Score</p>
                          <p className="font-bold text-green-800">
                            {selectedMatch.crew1_score} - {selectedMatch.crew2_score}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TournamentBracket;
