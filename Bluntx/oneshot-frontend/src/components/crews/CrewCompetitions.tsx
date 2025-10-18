import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';

interface CrewCompetition {
  id: number;
  title: string;
  description: string;
  competition_type: string;
  format: string;
  max_participants: number;
  entry_fee: number;
  prize_pool: number;
  competition_date: string;
  registration_deadline: string;
  status: string;
  votes_count: number;
  participants_count: number;
  crew: {
    id: number;
    name: string;
  };
  creator: {
    id: string;
    nickname: string;
  };
  venue?: {
    id: number;
    name: string;
  };
  table?: {
    id: number;
    name: string;
  };
  votes?: Array<{
    id: number;
    user_id: string;
    vote_type: string;
  }>;
}

interface CrewCompetitionsProps {
  crewId?: number;
}

const CrewCompetitions: React.FC<CrewCompetitionsProps> = ({ crewId }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'voting' | 'confirmed' | 'create'>('all');
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    competition_type: '8ball',
    format: 'single_elimination',
    max_participants: 16,
    entry_fee: 0,
    prize_pool: 0,
    venue_id: '',
    table_id: '',
    competition_date: '',
    registration_deadline: '',
  });

  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch competitions
  const { data: competitionsData, isLoading: competitionsLoading, error: competitionsError } = useQuery({
    queryKey: ['crew-competitions', crewId, activeTab],
    queryFn: () => apiService.getCrewCompetitions({
      crew_id: crewId,
      status: activeTab === 'all' ? undefined : activeTab
    }),
  });

  // Fetch venues for booking
  const { data: venuesData } = useQuery({
    queryKey: ['venues'],
    queryFn: () => apiService.getVenues(),
  });

  const competitionsArray = Array.isArray(competitionsData?.data?.data) ? competitionsData?.data?.data : [];

  // Create competition mutation
  const createCompetitionMutation = useMutation({
    mutationFn: async (competitionData: any) => {
      return await apiService.createCrewCompetition(competitionData);
    },
    onSuccess: (response) => {
      if (response.success) {
        showSuccess('Competition created successfully!');
        setCreateForm({
          title: '',
          description: '',
          competition_type: '8ball',
          format: 'single_elimination',
          max_participants: 16,
          entry_fee: 0,
          prize_pool: 0,
          venue_id: '',
          table_id: '',
          competition_date: '',
          registration_deadline: '',
        });
        queryClient.invalidateQueries({ queryKey: ['crew-competitions'] });
      } else {
        showError(response.message || 'Failed to create competition');
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to create competition');
    }
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: async ({ competitionId, voteType }: { competitionId: number; voteType: 'upvote' | 'downvote' }) => {
      return await apiService.voteOnCompetition(competitionId, voteType);
    },
    onSuccess: (response) => {
      if (response.success) {
        showSuccess('Vote recorded successfully!');
        queryClient.invalidateQueries({ queryKey: ['crew-competitions'] });
      } else {
        showError(response.message || 'Failed to record vote');
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to record vote');
    }
  });

  const handleCreateCompetition = () => {
    if (!createForm.title.trim() || !createForm.description.trim() || !createForm.competition_date || !createForm.registration_deadline) {
      showError('Please fill in all required fields');
      return;
    }

    if (!crewId) {
      showError('Crew ID is required');
      return;
    }

    createCompetitionMutation.mutate({
      crew_id: crewId,
      title: createForm.title,
      description: createForm.description,
      competition_type: createForm.competition_type,
      format: createForm.format,
      max_participants: createForm.max_participants,
      entry_fee: createForm.entry_fee,
      prize_pool: createForm.prize_pool,
      venue_id: createForm.venue_id ? parseInt(createForm.venue_id) : undefined,
      table_id: createForm.table_id ? parseInt(createForm.table_id) : undefined,
      competition_date: createForm.competition_date,
      registration_deadline: createForm.registration_deadline,
    });
  };

  const handleVote = (competitionId: number, voteType: 'upvote' | 'downvote') => {
    voteMutation.mutate({ competitionId, voteType });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'voting': return 'text-yellow-400';
      case 'confirmed': return 'text-green-400';
      case 'ongoing': return 'text-blue-400';
      case 'completed': return 'text-gray-400';
      case 'cancelled': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'voting': return 'Voting Open';
      case 'confirmed': return 'Confirmed';
      case 'ongoing': return 'Ongoing';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex bg-oneshot-card rounded-lg p-1">
        <button
          onClick={() => setActiveTab('all')}
          className={`flex-1 py-2 px-3 rounded-md font-bold text-sm transition-colors ${
            activeTab === 'all'
              ? 'bg-oneshot-primary text-oneshot-bg'
              : 'text-oneshot-text-muted hover:text-oneshot-text'
          }`}
        >
          All Competitions
        </button>
        <button
          onClick={() => setActiveTab('voting')}
          className={`flex-1 py-2 px-3 rounded-md font-bold text-sm transition-colors ${
            activeTab === 'voting'
              ? 'bg-oneshot-primary text-oneshot-bg'
              : 'text-oneshot-text-muted hover:text-oneshot-text'
          }`}
        >
          Voting
        </button>
        <button
          onClick={() => setActiveTab('confirmed')}
          className={`flex-1 py-2 px-3 rounded-md font-bold text-sm transition-colors ${
            activeTab === 'confirmed'
              ? 'bg-oneshot-primary text-oneshot-bg'
              : 'text-oneshot-text-muted hover:text-oneshot-text'
          }`}
        >
          Confirmed
        </button>
        <button
          onClick={() => setActiveTab('create')}
          className={`flex-1 py-2 px-3 rounded-md font-bold text-sm transition-colors ${
            activeTab === 'create'
              ? 'bg-oneshot-primary text-oneshot-bg'
              : 'text-oneshot-text-muted hover:text-oneshot-text'
          }`}
        >
          Create
        </button>
      </div>

      {/* Content */}
      {activeTab === 'create' && (
        <div className="bg-oneshot-card p-6 rounded-lg">
          <h3 className="text-xl font-bold mb-4">Create New Competition</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <input
                type="text"
                value={createForm.title}
                onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                placeholder="Competition title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description *</label>
              <textarea
                value={createForm.description}
                onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                rows={3}
                placeholder="Competition description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Game Type</label>
                <select
                  value={createForm.competition_type}
                  onChange={(e) => setCreateForm({...createForm, competition_type: e.target.value})}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                >
                  <option value="8ball">8-Ball</option>
                  <option value="9ball">9-Ball</option>
                  <option value="10ball">10-Ball</option>
                  <option value="snooker">Snooker</option>
                  <option value="carom">Carom</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Format</label>
                <select
                  value={createForm.format}
                  onChange={(e) => setCreateForm({...createForm, format: e.target.value})}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                >
                  <option value="single_elimination">Single Elimination</option>
                  <option value="double_elimination">Double Elimination</option>
                  <option value="round_robin">Round Robin</option>
                  <option value="swiss">Swiss</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Max Participants</label>
                <input
                  type="number"
                  value={createForm.max_participants}
                  onChange={(e) => setCreateForm({...createForm, max_participants: parseInt(e.target.value)})}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  min="2"
                  max="64"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Entry Fee ($)</label>
                <input
                  type="number"
                  value={createForm.entry_fee}
                  onChange={(e) => setCreateForm({...createForm, entry_fee: parseFloat(e.target.value)})}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Prize Pool ($)</label>
                <input
                  type="number"
                  value={createForm.prize_pool}
                  onChange={(e) => setCreateForm({...createForm, prize_pool: parseFloat(e.target.value)})}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Competition Date *</label>
                <input
                  type="datetime-local"
                  value={createForm.competition_date}
                  onChange={(e) => setCreateForm({...createForm, competition_date: e.target.value})}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Registration Deadline *</label>
                <input
                  type="datetime-local"
                  value={createForm.registration_deadline}
                  onChange={(e) => setCreateForm({...createForm, registration_deadline: e.target.value})}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                />
              </div>
            </div>
            <button
              onClick={handleCreateCompetition}
              disabled={!createForm.title.trim() || !createForm.description.trim() || !createForm.competition_date || !createForm.registration_deadline || createCompetitionMutation.isPending}
              className="w-full bg-oneshot-primary text-oneshot-bg py-3 rounded font-bold hover:bg-green-400 disabled:opacity-50 transition-colors"
            >
              {createCompetitionMutation.isPending ? 'Creating...' : 'Create Competition'}
            </button>
          </div>
        </div>
      )}

      {/* Competitions List */}
      {activeTab !== 'create' && (
        <div className="space-y-4">
          {competitionsLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-oneshot-primary mx-auto"></div>
              <p className="mt-4 text-oneshot-text-muted">Loading competitions...</p>
            </div>
          ) : competitionsError ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">⚠️</div>
              <h3 className="text-xl font-bold mb-2">Competitions Feature Coming Soon</h3>
              <p className="text-oneshot-text-muted">The competitions feature is currently under development. Check back later!</p>
            </div>
          ) : competitionsArray.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🏆</div>
              <h3 className="text-xl font-bold mb-2">No Competitions Yet</h3>
              <p className="text-oneshot-text-muted">Create your first crew competition to get started!</p>
            </div>
          ) : (
            competitionsArray.map((competition: CrewCompetition) => (
              <div key={competition.id} className="bg-oneshot-card p-4 rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{competition.title}</h3>
                    <p className="text-oneshot-text-muted text-sm">{competition.description}</p>
                    <p className="text-xs text-oneshot-text-muted mt-1">
                      Created by {competition.creator.nickname} • {competition.competition_type} • {competition.format}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(competition.status)} bg-oneshot-bg`}>
                    {getStatusText(competition.status)}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-xl font-bold text-oneshot-primary">{competition.max_participants}</div>
                    <div className="text-xs text-oneshot-text-muted">Max Players</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-green-400">${competition.entry_fee}</div>
                    <div className="text-xs text-oneshot-text-muted">Entry Fee</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-yellow-400">${competition.prize_pool}</div>
                    <div className="text-xs text-oneshot-text-muted">Prize Pool</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-blue-400">{competition.votes_count}</div>
                    <div className="text-xs text-oneshot-text-muted">Votes</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-oneshot-text-muted">
                    <p>Date: {new Date(competition.competition_date).toLocaleDateString()}</p>
                    <p>Registration: {new Date(competition.registration_deadline).toLocaleDateString()}</p>
                  </div>
                  <div className="flex space-x-2">
                    {competition.status === 'voting' && (
                      <>
                        <button
                          onClick={() => handleVote(competition.id, 'upvote')}
                          className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors"
                        >
                          👍 Upvote
                        </button>
                        <button
                          onClick={() => handleVote(competition.id, 'downvote')}
                          className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
                        >
                          👎 Downvote
                        </button>
                      </>
                    )}
                    {competition.status === 'confirmed' && (
                      <button className="px-3 py-1 bg-oneshot-primary text-oneshot-bg rounded text-sm hover:bg-green-400 transition-colors">
                        Book Venue
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CrewCompetitions;
