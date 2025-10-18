import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { PoolIcons } from '../icons/PoolIcons';
import CrewInvitations from './CrewInvitations';
import CrewCompetitions from './CrewCompetitions';
import CrewTournaments from './CrewTournaments';
import CrewChat from './CrewChat';
import ChatRoomsList from './ChatRoomsList';
import AchievementDashboard from './AchievementDashboard';
import RankingsDashboard from './RankingsDashboard';
import PrizeDistributionDashboard from './PrizeDistributionDashboard';

interface Crew {
  id: number;
  name: string;
  members: number;
  maxMembers: number;
  level: string;
  wins: number;
  losses: number;
  description: string;
  isJoined: boolean;
  isOwner: boolean;
}

const Crews: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'my-crews' | 'discover' | 'create' | 'invitations' | 'competitions' | 'tournaments' | 'chat' | 'achievements' | 'rankings' | 'prizes'>('my-crews');
  const [selectedCrew, setSelectedCrew] = useState<number | null>(null);
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    maxMembers: 6
  });
  
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch user profile
  const { data: profileData } = useQuery({
    queryKey: ['profile'],
    queryFn: () => apiService.getProfile(),
  });

  // Fetch crews from API
  const { data: crewsData, isLoading: crewsLoading, error: crewsError } = useQuery({
    queryKey: ['crews'],
    queryFn: () => apiService.getCrews(),
  });

  // Safely handle crews data - ensure it's an array
  const crewsArray = Array.isArray(crewsData?.data) ? crewsData?.data : [];
  const myCrews = (crewsArray || []).filter(crew => crew.isJoined) || [];
  const discoverCrews = (crewsArray || []).filter(crew => !crew.isJoined) || [];

  // Create crew mutation
  const createCrewMutation = useMutation({
    mutationFn: async (crewData: any) => {
      return await apiService.createCrew(crewData);
    },
    onSuccess: (response) => {
      if (response.success) {
        showSuccess('Crew created successfully!');
        setCreateForm({ name: '', description: '', maxMembers: 6 });
        queryClient.invalidateQueries({ queryKey: ['crews'] });
      } else {
        showError(response.message || 'Failed to create crew');
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to create crew');
    }
  });

  // Join crew mutation
  const joinCrewMutation = useMutation({
    mutationFn: async (crewId: number) => {
      return await apiService.joinCrew(crewId.toString());
    },
    onSuccess: (response) => {
      if (response.success) {
        showSuccess('Successfully joined crew!');
        queryClient.invalidateQueries({ queryKey: ['crews'] });
      } else {
        showError(response.message || 'Failed to join crew');
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to join crew');
    }
  });

  const handleCreateCrew = () => {
    if (createForm.name.trim() && createForm.description.trim()) {
      createCrewMutation.mutate({
        name: createForm.name,
        description: createForm.description,
        max_members: createForm.maxMembers,
        is_private: false
      });
    }
  };

  const handleJoinCrew = (crewId: number) => {
    joinCrewMutation.mutate(crewId);
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2">
            {activeTab === 'my-crews' && '👥 My Crews'}
            {activeTab === 'discover' && '🔍 Discover Crews'}
            {activeTab === 'create' && '🏗️ Create Crew'}
            {activeTab === 'invitations' && '📧 Crew Invitations'}
            {activeTab === 'competitions' && '🏆 Crew Competitions'}
            {activeTab === 'tournaments' && '⚔️ Crew Tournaments'}
            {activeTab === 'chat' && '💬 Crew Chat'}
            {activeTab === 'achievements' && '🏆 Achievements & Badges'}
            {activeTab === 'prizes' && '💰 Prize Distribution'}
          </h1>
          <p className="text-oneshot-text-muted lg:text-lg">
            {activeTab === 'my-crews' && 'Join crews, compete, and dominate together'}
            {activeTab === 'discover' && 'Find and join amazing crews in your area'}
            {activeTab === 'create' && 'Start your own crew and invite friends'}
            {activeTab === 'invitations' && 'Manage crew invitations and members'}
            {activeTab === 'competitions' && 'Create and manage crew competitions'}
            {activeTab === 'tournaments' && 'Organize crew wars, trybe wars, and multi-crew tournaments'}
            {activeTab === 'chat' && 'Chat with your crew members and tournament participants'}
            {activeTab === 'achievements' && 'Track your progress and unlock rewards'}
            {activeTab === 'rankings' && 'Track crew and player performance across the platform'}
            {activeTab === 'prizes' && 'Manage tournament prize pools and distributions'}
          </p>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="md:hidden mb-6">
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value as any)}
            className="w-full p-3 bg-oneshot-card border border-oneshot-primary/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
          >
            <option value="my-crews">👥 My Crews</option>
            <option value="discover">🔍 Discover Crews</option>
            <option value="create">🏗️ Create Crew</option>
            <option value="invitations">📧 Invitations</option>
            <option value="competitions">🏆 Competitions</option>
            <option value="tournaments">⚔️ Tournaments</option>
            <option value="chat">💬 Chat</option>
            <option value="achievements">🏆 Achievements</option>
            <option value="rankings">📊 Rankings</option>
            <option value="prizes">💰 Prizes</option>
          </select>
        </div>

        {/* Desktop Tab Navigation */}
        <div className="hidden md:flex bg-oneshot-card rounded-lg p-1 mb-6 lg:mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('my-crews')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'my-crews'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            My Crews
          </button>
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'discover'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Discover
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'create'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Create
          </button>
          <button
            onClick={() => setActiveTab('invitations')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'invitations'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Invitations
          </button>
          <button
            onClick={() => setActiveTab('competitions')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'competitions'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Competitions
          </button>
          <button
            onClick={() => setActiveTab('tournaments')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'tournaments'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Tournaments
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'chat'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab('achievements')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'achievements'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Achievements
          </button>
          <button
            onClick={() => setActiveTab('rankings')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'rankings'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Rankings
          </button>
          <button
            onClick={() => setActiveTab('prizes')}
            className={`flex-shrink-0 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors ${
              activeTab === 'prizes'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            Prizes
          </button>
        </div>

        {activeTab === 'my-crews' && (
          <div className="space-y-4">
            {crewsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-oneshot-primary mx-auto"></div>
                <p className="mt-4 text-oneshot-text-muted">Loading your crews...</p>
              </div>
            ) : crewsError ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-xl font-bold mb-2">Crews Feature Coming Soon</h3>
                <p className="text-oneshot-text-muted">The crews feature is currently under development. Check back later!</p>
              </div>
            ) : myCrews.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">👥</div>
                <h3 className="text-xl font-bold mb-2">No Crews Yet</h3>
                <p className="text-oneshot-text-muted">You haven't joined any crews yet. Discover some crews or create your own!</p>
              </div>
            ) : (
              myCrews.map((crew) => (
              <div 
                key={crew.id} 
                className={`bg-oneshot-card p-4 rounded-lg cursor-pointer transition-all ${
                  selectedCrew === crew.id ? 'ring-2 ring-oneshot-primary' : 'hover:bg-oneshot-card/80'
                }`}
                onClick={() => setSelectedCrew(selectedCrew === crew.id ? null : crew.id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{crew.name}</h3>
                    <p className="text-oneshot-text-muted text-sm">{crew.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {crew.isOwner && <span className="text-lg">👑</span>}
                    <span className="px-2 py-1 rounded-full text-xs font-bold text-orange-400 bg-oneshot-bg">
                      {crew.level}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-lg sm:text-xl font-bold text-oneshot-primary">{crew.members}/{crew.maxMembers}</div>
                    <div className="text-xs text-oneshot-text-muted">Members</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl font-bold text-green-400">{crew.wins}</div>
                    <div className="text-xs text-oneshot-text-muted">Wins</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl font-bold text-red-400">{crew.losses}</div>
                    <div className="text-xs text-oneshot-text-muted">Losses</div>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button 
                    className="flex-1 bg-oneshot-primary text-oneshot-bg py-2 rounded font-bold hover:bg-green-400 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCrew(crew.id);
                      setActiveTab('invitations');
                    }}
                  >
                    Invite Members
                  </button>
                  <button 
                    className="flex-1 bg-oneshot-accent text-oneshot-bg py-2 rounded font-bold hover:bg-blue-400 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCrew(crew.id);
                      setActiveTab('competitions');
                    }}
                  >
                    Competitions
                  </button>
                </div>
              </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'discover' && (
          <div className="space-y-4">
            {crewsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-oneshot-card p-4 rounded-lg animate-pulse">
                    <div className="h-6 bg-oneshot-text-muted/20 rounded w-32 mb-2"></div>
                    <div className="h-4 bg-oneshot-text-muted/20 rounded w-full mb-2"></div>
                    <div className="h-4 bg-oneshot-text-muted/20 rounded w-3/4 mb-4"></div>
                    <div className="flex space-x-2">
                      <div className="h-8 bg-oneshot-text-muted/20 rounded flex-1"></div>
                      <div className="h-8 bg-oneshot-text-muted/20 rounded flex-1"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : crewsError ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-xl font-bold mb-2">Crews Feature Coming Soon</h3>
                <p className="text-oneshot-text-muted">The crews feature is currently under development. Check back later!</p>
              </div>
            ) : discoverCrews.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold mb-2">No Crews Available</h3>
                <p className="text-oneshot-text-muted">Create your own crew or check back later!</p>
              </div>
            ) : (
              discoverCrews.map((crew) => (
                <div key={crew.id} className="bg-oneshot-card p-4 rounded-lg hover:bg-oneshot-card/80 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-lg">{crew.name}</h3>
                      <p className="text-oneshot-text-muted text-sm">{crew.description}</p>
                    </div>
                    <span className="px-2 py-1 rounded-full text-xs font-bold text-orange-400 bg-oneshot-bg">
                      {crew.level}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-oneshot-primary">{crew.members}/{crew.maxMembers}</div>
                      <div className="text-xs text-oneshot-text-muted">Members</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-green-400">{crew.wins}</div>
                      <div className="text-xs text-oneshot-text-muted">Wins</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-red-400">{crew.losses}</div>
                      <div className="text-xs text-oneshot-text-muted">Losses</div>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleJoinCrew(crew.id)}
                    disabled={joinCrewMutation.isPending || crew.members >= crew.maxMembers}
                    className="w-full bg-oneshot-primary text-oneshot-bg py-2 rounded font-bold hover:bg-green-400 disabled:opacity-50 transition-colors"
                  >
                    {joinCrewMutation.isPending ? 'Joining...' : crew.members >= crew.maxMembers ? 'Crew Full' : 'Join Crew'}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'create' && (
          <div className="bg-oneshot-card p-6 rounded-lg">
            <h3 className="font-bold text-lg mb-4">🏗️ Create New Crew</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Crew Name</label>
                <input 
                  type="text" 
                  value={createForm.name}
                  onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                  placeholder="Enter crew name"
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea 
                  value={createForm.description}
                  onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                  placeholder="Describe your crew..."
                  rows={3}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Max Members</label>
                <select 
                  value={createForm.maxMembers}
                  onChange={(e) => setCreateForm({...createForm, maxMembers: parseInt(e.target.value)})}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                >
                  <option value={4}>4 Members</option>
                  <option value={6}>6 Members</option>
                  <option value={8}>8 Members</option>
                  <option value={10}>10 Members</option>
                </select>
              </div>
              <button 
                onClick={handleCreateCrew}
                disabled={!createForm.name.trim() || !createForm.description.trim() || createCrewMutation.isPending}
                className="w-full bg-oneshot-primary text-oneshot-bg py-3 rounded font-bold hover:bg-green-400 disabled:opacity-50 transition-colors"
              >
                {createCrewMutation.isPending ? 'Creating...' : 'Create Crew'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'invitations' && (
          <CrewInvitations crewId={selectedCrew || undefined} />
        )}

        {activeTab === 'competitions' && (
          <CrewCompetitions crewId={selectedCrew || undefined} />
        )}

        {activeTab === 'tournaments' && (
          <CrewTournaments />
        )}

        {activeTab === 'chat' && (
          <div className="flex space-x-6 h-96">
            <ChatRoomsList />
            <div className="flex-1">
              <CrewChat 
                crewId={selectedCrew || 1} 
                tournamentId={undefined}
                tournamentTitle={undefined}
              />
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <AchievementDashboard />
        )}

        {activeTab === 'rankings' && (
          <RankingsDashboard />
        )}

        {activeTab === 'prizes' && (
          <PrizeDistributionDashboard />
        )}
      </div>
    </div>
  );
};

export default Crews;
