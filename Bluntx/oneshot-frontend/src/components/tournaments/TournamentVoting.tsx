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
import { CheckCircle, Clock, Lightning, Star, Sword, Trophy, Users, Heart } from 'phosphor-react';

interface VotingOption {
  id: string;
  type: 'player' | 'crew' | 'match' | 'tournament';
  name: string;
  description?: string;
  image_url?: string;
  votes: number;
  percentage: number;
  is_winner?: boolean;
  metadata?: {
    player_id?: string;
    crew_id?: string;
    match_id?: string;
    tournament_id?: string;
    nickname?: string;
    crew_name?: string;
    avatar?: string;
    crew_color?: string;
  };
}

interface VotingPoll {
  id: string;
  title: string;
  description: string;
  type: 'player_of_tournament' | 'crew_of_tournament' | 'match_of_tournament' | 'upset_of_tournament' | 'custom';
  status: 'active' | 'completed' | 'upcoming';
  start_date: string;
  end_date: string;
  max_votes_per_user: number;
  allow_multiple_votes: boolean;
  total_votes: number;
  total_voters: number;
  options: VotingOption[];
  created_by: string;
  tournament_id: string;
  is_featured: boolean;
}

interface UserVote {
  id: string;
  poll_id: string;
  option_id: string;
  voted_at: string;
  user_id: string;
}

const TournamentVoting: React.FC<{ tournamentId: string }> = ({ tournamentId }) => {
  const [selectedPoll, setSelectedPoll] = useState<VotingPoll | null>(null);
  const [showPollModal, setShowPollModal] = useState(false);
  const [userVotes, setUserVotes] = useState<Record<string, string[]>>({});
  const [activeTab, setActiveTab] = useState<'polls' | 'results' | 'history'>('polls');
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch voting polls
  const { data: polls, isLoading: pollsLoading } = useQuery({
    queryKey: ['tournament-polls', tournamentId],
    queryFn: () => apiService.get(`/tournaments/${tournamentId}/polls`),
  });

  // Fetch user votes
  const { data: userVotesData } = useQuery({
    queryKey: ['user-votes', tournamentId],
    queryFn: () => apiService.get(`/tournaments/${tournamentId}/user-votes`),
  });

  // Submit vote mutation
  const submitVoteMutation = useMutation({
    mutationFn: ({ pollId, optionIds }: { pollId: string; optionIds: string[] }) =>
      apiService.post(`/tournaments/polls/${pollId}/vote`, { option_ids: optionIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournament-polls', tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['user-votes', tournamentId] });
      showSuccess('Vote submitted successfully!');
      setShowPollModal(false);
      setSelectedPoll(null);
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to submit vote');
    },
  });

  const getPollTypeIcon = (type: string) => {
    switch (type) {
      case 'player_of_tournament': return <Trophy className="w-5 h-5" />;
      case 'crew_of_tournament': return <Users className="w-5 h-5" />;
      case 'match_of_tournament': return <Sword className="w-5 h-5" />;
      case 'upset_of_tournament': return <Lightning className="w-5 h-5" />;
      default: return <CheckCircle className="w-5 h-5" />;
    }
  };

  const getPollTypeColor = (type: string) => {
    switch (type) {
      case 'player_of_tournament': return 'text-yellow-500 bg-yellow-500/10';
      case 'crew_of_tournament': return 'text-blue-500 bg-blue-500/10';
      case 'match_of_tournament': return 'text-red-500 bg-red-500/10';
      case 'upset_of_tournament': return 'text-purple-500 bg-purple-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getPollTypeDisplay = (type: string) => {
    switch (type) {
      case 'player_of_tournament': return 'Player of Tournament';
      case 'crew_of_tournament': return 'Crew of Tournament';
      case 'match_of_tournament': return 'Match of Tournament';
      case 'upset_of_tournament': return 'Upset of Tournament';
      default: return type.replace('_', ' ');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-500 bg-green-500/10';
      case 'completed': return 'text-blue-500 bg-blue-500/10';
      case 'upcoming': return 'text-yellow-500 bg-yellow-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const handleVoteSelection = (pollId: string, optionId: string) => {
    const currentVotes = userVotes[pollId] || [];
    const poll = (polls as any)?.find((p: any) => p.id === pollId);
    
    if (!poll) return;

    if (poll.allow_multiple_votes) {
      // Toggle vote
      if (currentVotes.includes(optionId)) {
        setUserVotes({
          ...userVotes,
          [pollId]: currentVotes.filter(id => id !== optionId)
        });
      } else {
        setUserVotes({
          ...userVotes,
          [pollId]: [...currentVotes, optionId]
        });
      }
    } else {
      // Single vote
      setUserVotes({
        ...userVotes,
        [pollId]: [optionId]
      });
    }
  };

  const submitVote = () => {
    if (!selectedPoll) return;

    const votes = userVotes[selectedPoll.id] || [];
    if (votes.length === 0) {
      showError('Please select at least one option');
      return;
    }

    submitVoteMutation.mutate({
      pollId: selectedPoll.id,
      optionIds: votes
    });
  };

  const renderPolls = () => {
    if (pollsLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {(polls as any)?.map((poll: any) => (
          <motion.div
            key={poll.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xl font-bold text-oneshot-text">{poll.title}</h3>
                    {poll.is_featured && (
                      <PremiumBadge className="bg-red-500/10 text-red-500">
                        <Star className="w-3 h-3 mr-1" />
                        Featured
                      </PremiumBadge>
                    )}
                  </div>
                  <p className="text-oneshot-text-muted mb-3">{poll.description}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-oneshot-text-muted">
                    <div className="flex items-center gap-1">
                      {getPollTypeIcon(poll.type)}
                      <span>{getPollTypeDisplay(poll.type)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>{poll.total_votes} votes</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{poll.total_voters} voters</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <PremiumBadge className={getStatusColor(poll.status)}>
                    {poll.status.charAt(0).toUpperCase() + poll.status.slice(1)}
                  </PremiumBadge>
                </div>
              </div>

              {/* Poll Options Preview */}
              <div className="space-y-3 mb-4">
                {poll.options.slice(0, 3).map((option: any) => (
                  <div key={option.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-oneshot-primary rounded-full flex items-center justify-center text-white font-bold">
                        {option.metadata?.nickname?.charAt(0) || option.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-medium text-oneshot-text">{option.name}</h4>
                        {option.metadata?.crew_name && (
                          <p className="text-sm text-oneshot-text-muted">{option.metadata.crew_name}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-oneshot-text">{option.votes}</div>
                      <div className="text-sm text-oneshot-text-muted">{option.percentage}%</div>
                    </div>
                  </div>
                ))}
                
                {poll.options.length > 3 && (
                  <div className="text-center text-sm text-oneshot-text-muted">
                    +{poll.options.length - 3} more options
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-oneshot-border">
                <div className="text-sm text-oneshot-text-muted">
                  {poll.allow_multiple_votes ? 'Multiple votes allowed' : 'Single vote only'}
                </div>
                <AnimatedButton
                  onClick={() => {
                    setSelectedPoll(poll);
                    setShowPollModal(true);
                  }}
                  disabled={poll.status !== 'active'}
                >
                  {poll.status === 'active' ? 'Vote Now' : 'View Results'}
                </AnimatedButton>
              </div>
            </PremiumCard>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderResults = () => (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-oneshot-text">Poll Results</h3>
      {(polls as any)?.filter((poll: any) => poll.status === 'completed').map((poll: any) => (
        <GlassCard key={poll.id} className="p-6">
          <div className="mb-4">
            <h4 className="text-lg font-semibold text-oneshot-text">{poll.title}</h4>
            <p className="text-sm text-oneshot-text-muted">{poll.description}</p>
          </div>
          
          <div className="space-y-3">
            {poll.options
              .sort((a: any, b: any) => b.votes - a.votes)
              .map((option: any, index: number) => (
                <div key={option.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-oneshot-primary text-white font-bold">
                      {index + 1}
                    </div>
                    <div className="w-10 h-10 bg-oneshot-secondary rounded-full flex items-center justify-center text-white font-bold">
                      {option.metadata?.nickname?.charAt(0) || option.name.charAt(0)}
                    </div>
                    <div>
                      <h5 className="font-medium text-oneshot-text">{option.name}</h5>
                      {option.metadata?.crew_name && (
                        <p className="text-sm text-oneshot-text-muted">{option.metadata.crew_name}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-oneshot-text">{option.votes} votes</div>
                    <div className="text-sm text-oneshot-text-muted">{option.percentage}%</div>
                  </div>
                </div>
              ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-oneshot-text mb-2">Tournament Voting</h1>
          <p className="text-oneshot-text-muted">
            Vote for your favorites and help decide tournament awards
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit mx-auto">
          {[
            { key: 'polls', label: 'Active Polls', icon: Heart },
            { key: 'results', label: 'Results', icon: Trophy },
            { key: 'history', label: 'History', icon: Clock },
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
        {activeTab === 'polls' && renderPolls()}
        {activeTab === 'results' && renderResults()}
        {activeTab === 'history' && (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-oneshot-text mb-2">Voting History</h3>
            <p className="text-oneshot-text-muted">
              Your voting history will be displayed here
            </p>
          </div>
        )}

        {/* Poll Modal */}
        {showPollModal && selectedPoll && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-oneshot-text mb-2">{selectedPoll.title}</h3>
                  <p className="text-oneshot-text-muted mb-4">{selectedPoll.description}</p>
                  <div className="flex items-center justify-center gap-2">
                    <PremiumBadge className={getPollTypeColor(selectedPoll.type)}>
                      {getPollTypeIcon(selectedPoll.type)}
                      <span className="ml-1">{getPollTypeDisplay(selectedPoll.type)}</span>
                    </PremiumBadge>
                    <PremiumBadge className={getStatusColor(selectedPoll.status)}>
                      {selectedPoll.status}
                    </PremiumBadge>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  {selectedPoll.options.map((option) => {
                    const isSelected = userVotes[selectedPoll.id]?.includes(option.id) || false;
                    return (
                      <div
                        key={option.id}
                        className={`p-4 rounded-lg cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-oneshot-primary/10 border-2 border-oneshot-primary' 
                            : 'bg-oneshot-card hover:bg-oneshot-hover'
                        }`}
                        onClick={() => handleVoteSelection(selectedPoll.id, option.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                              isSelected 
                                ? 'border-oneshot-primary bg-oneshot-primary' 
                                : 'border-oneshot-border'
                            }`}>
                              {isSelected && <CheckCircle className="w-4 h-4 text-white" />}
                            </div>
                            <div className="w-12 h-12 bg-oneshot-secondary rounded-full flex items-center justify-center text-white font-bold">
                              {option.metadata?.nickname?.charAt(0) || option.name.charAt(0)}
                            </div>
                            <div>
                              <h4 className="font-medium text-oneshot-text">{option.name}</h4>
                              {option.metadata?.crew_name && (
                                <p className="text-sm text-oneshot-text-muted">{option.metadata.crew_name}</p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-oneshot-text">{option.votes}</div>
                            <div className="text-sm text-oneshot-text-muted">{option.percentage}%</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-3">
                  <AnimatedButton
                    onClick={() => setShowPollModal(false)}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={submitVote}
                    disabled={submitVoteMutation.isPending || (userVotes[selectedPoll.id]?.length || 0) === 0}
                    className="flex-1"
                  >
                    {submitVoteMutation.isPending ? 'Submitting...' : 'Submit Vote'}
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

export default TournamentVoting;
