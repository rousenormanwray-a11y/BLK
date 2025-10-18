import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, GameController, MapPin, Plus, Share, Trophy, Users, XCircle } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface FriendlyDuel {
  id: string;
  creator: {
    id: string;
    name: string;
    avatar: string;
    skill_level: string;
    tier: string;
    crew?: {
      id: string;
      name: string;
      color: string;
    };
  };
  game_type: string;
  stake_amount: number;
  venue: {
    id: string;
    name: string;
    address: string;
    distance: number;
    image?: string;
  };
  table: {
    id: string;
    name: string;
    type: string;
  };
  max_participants: number;
  current_participants: number;
  participants: Array<{
    id: string;
    name: string;
    avatar: string;
    skill_level: string;
  }>;
  status: 'open' | 'full' | 'in_progress' | 'completed' | 'cancelled';
  created_at: string;
  expires_at: string;
  time_limit: number; // minutes
  rules: string[];
  special_conditions?: string[];
  is_public: boolean;
  location: {
    latitude: number;
    longitude: number;
  };
  difficulty: 'casual' | 'competitive' | 'expert';
  rewards: {
    xp: number;
    achievement?: string;
    badge?: string;
  };
}

interface CreateDuelData {
  game_type: string;
  stake_amount: number;
  venue_id: string;
  table_id: string;
  max_participants: number;
  time_limit: number;
  rules: string[];
  special_conditions?: string[];
  is_public: boolean;
  difficulty: 'casual' | 'competitive' | 'expert';
}

const FriendlyDuels: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'nearby' | 'create' | 'my_duels' | 'history'>('nearby');
  const [selectedDuel, setSelectedDuel] = useState<FriendlyDuel | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filters, setFilters] = useState({
    game_type: '',
    difficulty: '',
    stake_range: '',
    distance: 10,
    status: 'open'
  });
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const queryClient = useQueryClient();

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.log('Location access denied:', error);
        }
      );
    }
  }, []);

  // Fetch nearby duels
  const { data: nearbyDuels, isLoading: loadingDuels } = useQuery({
    queryKey: ['friendly-duels', 'nearby', filters, userLocation],
    queryFn: async () => {
      if (!userLocation) return [];
      
      const response = await apiService.get('/friendly-duels/nearby', {
        params: {
          latitude: userLocation.lat,
          longitude: userLocation.lng,
          radius: filters.distance,
          game_type: filters.game_type,
          difficulty: filters.difficulty,
          stake_range: filters.stake_range,
          status: filters.status
        }
      });
      return response.data || [];
    },
    enabled: !!userLocation
  });

  // Fetch user's duels
  const { data: myDuels } = useQuery({
    queryKey: ['friendly-duels', 'my-duels'],
    queryFn: async () => {
      const response = await apiService.get('/friendly-duels/my-duels');
      return response.data || [];
    }
  });

  // Fetch duel history
  const { data: duelHistory } = useQuery({
    queryKey: ['friendly-duels', 'history'],
    queryFn: async () => {
      const response = await apiService.get('/friendly-duels/history');
      return response.data || [];
    }
  });

  // Join duel mutation
  const joinDuelMutation = useMutation({
    mutationFn: (duelId: string) => apiService.post(`/friendly-duels/${duelId}/join`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friendly-duels'] });
      setSelectedDuel(null);
    }
  });

  // Leave duel mutation
  const leaveDuelMutation = useMutation({
    mutationFn: (duelId: string) => apiService.post(`/friendly-duels/${duelId}/leave`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friendly-duels'] });
    }
  });

  // Create duel mutation
  const createDuelMutation = useMutation({
    mutationFn: (duelData: CreateDuelData) => apiService.post('/friendly-duels', duelData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friendly-duels'] });
      setShowCreateModal(false);
    }
  });

  const handleJoinDuel = (duelId: string) => {
    joinDuelMutation.mutate(duelId);
  };

  const handleLeaveDuel = (duelId: string) => {
    leaveDuelMutation.mutate(duelId);
  };

  const formatTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'casual': return 'bg-green-500/20 text-green-400';
      case 'competitive': return 'bg-yellow-500/20 text-yellow-400';
      case 'expert': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-500/20 text-green-400';
      case 'full': return 'bg-yellow-500/20 text-yellow-400';
      case 'in_progress': return 'bg-blue-500/20 text-blue-400';
      case 'completed': return 'bg-purple-500/20 text-purple-400';
      case 'cancelled': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const renderDuelCard = (duel: FriendlyDuel) => (
    <GlassCard key={duel.id} className="p-4 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedDuel(duel)}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <img 
            src={duel.creator.avatar} 
            alt={duel.creator.name}
            className="w-10 h-10 rounded-full border-2 border-oneshot-primary"
          />
          <div>
            <h3 className="font-semibold text-white">{duel.creator.name}</h3>
            <p className="text-sm text-gray-400">{duel.creator.skill_level}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <PremiumBadge className={getDifficultyColor(duel.difficulty)}>
            {duel.difficulty}
          </PremiumBadge>
          <PremiumBadge className={getStatusColor(duel.status)}>
            {duel.status.replace('_', ' ')}
          </PremiumBadge>
        </div>
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex items-center space-x-2">
          <GameController className="w-4 h-4 text-oneshot-primary" />
          <span className="text-white font-medium">{duel.game_type}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300 text-sm">{duel.venue.name}</span>
          <span className="text-gray-500 text-sm">• {duel.venue.distance.toFixed(1)}km</span>
        </div>

        <div className="flex items-center space-x-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span className="text-white font-medium">${duel.stake_amount}</span>
        </div>

        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300 text-sm">
            {duel.current_participants}/{duel.max_participants} players
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300 text-sm">
            {formatTimeRemaining(duel.expires_at)} remaining
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {duel.participants.slice(0, 3).map((participant) => (
            <img 
              key={participant.id}
              src={participant.avatar} 
              alt={participant.name}
              className="w-6 h-6 rounded-full border-2 border-gray-800"
            />
          ))}
          {duel.participants.length > 3 && (
            <div className="w-6 h-6 rounded-full border-2 border-gray-800 bg-gray-700 flex items-center justify-center">
              <span className="text-xs text-white">+{duel.participants.length - 3}</span>
            </div>
          )}
        </div>
        
        <AnimatedButton
          onClick={() => {
            handleJoinDuel(duel.id);
          }}
          disabled={duel.status !== 'open' || duel.current_participants >= duel.max_participants}
          className="text-sm"
        >
          {duel.status === 'open' ? 'Join' : 'View'}
        </AnimatedButton>
      </div>
    </GlassCard>
  );

  const renderCreateDuelModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <GlassCard className="w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Create Friendly Duel</h2>
          <button
            onClick={() => setShowCreateModal(false)}
            className="text-gray-400 hover:text-white"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          const duelData: CreateDuelData = {
            game_type: formData.get('game_type') as string,
            stake_amount: parseFloat(formData.get('stake_amount') as string),
            venue_id: formData.get('venue_id') as string,
            table_id: formData.get('table_id') as string,
            max_participants: parseInt(formData.get('max_participants') as string),
            time_limit: parseInt(formData.get('time_limit') as string),
            rules: (formData.get('rules') as string).split('\n').filter(rule => rule.trim()),
            is_public: formData.get('is_public') === 'on',
            difficulty: formData.get('difficulty') as 'casual' | 'competitive' | 'expert'
          };
          createDuelMutation.mutate(duelData);
        }}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Game Type</label>
              <select name="game_type" required className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white">
                <option value="">Select game type</option>
                <option value="8-ball">8-Ball</option>
                <option value="9-ball">9-Ball</option>
                <option value="10-ball">10-Ball</option>
                <option value="straight-pool">Straight Pool</option>
                <option value="one-pocket">One Pocket</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Stake Amount ($)</label>
              <input
                type="number"
                name="stake_amount"
                min="0"
                step="0.01"
                required
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Max Participants</label>
              <select name="max_participants" required className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white">
                <option value="2">2 Players</option>
                <option value="3">3 Players</option>
                <option value="4">4 Players</option>
                <option value="6">6 Players</option>
                <option value="8">8 Players</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Time Limit (minutes)</label>
              <select name="time_limit" required className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white">
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Difficulty</label>
              <select name="difficulty" required className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white">
                <option value="casual">Casual</option>
                <option value="competitive">Competitive</option>
                <option value="expert">Expert</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Rules (one per line)</label>
              <textarea
                name="rules"
                rows={3}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                placeholder="Enter custom rules..."
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="is_public"
                id="is_public"
                className="w-4 h-4 text-oneshot-primary bg-gray-800 border-gray-600 rounded"
              />
              <label htmlFor="is_public" className="text-sm text-gray-300">
                Make this duel public
              </label>
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <AnimatedButton
              type="button"
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton
              type="submit"
              disabled={createDuelMutation.isPending}
              className="flex-1"
            >
              {createDuelMutation.isPending ? 'Creating...' : 'Create Duel'}
            </AnimatedButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );

  const renderDuelDetailModal = () => {
    if (!selectedDuel) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <GlassCard className="w-full max-w-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Duel Details</h2>
            <button
              onClick={() => setSelectedDuel(null)}
              className="text-gray-400 hover:text-white"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <img 
                src={selectedDuel.creator.avatar} 
                alt={selectedDuel.creator.name}
                className="w-12 h-12 rounded-full border-2 border-oneshot-primary"
              />
              <div>
                <h3 className="font-semibold text-white">{selectedDuel.creator.name}</h3>
                <p className="text-sm text-gray-400">{selectedDuel.creator.skill_level}</p>
                {selectedDuel.creator.crew && (
                  <PremiumBadge className="bg-blue-500/20 text-blue-400 text-xs mt-1">
                    {selectedDuel.creator.crew.name}
                  </PremiumBadge>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-800/30 p-3 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  <GameController className="w-4 h-4 text-oneshot-primary" />
                  <span className="text-sm text-gray-400">Game</span>
                </div>
                <p className="text-white font-medium">{selectedDuel.game_type}</p>
              </div>

              <div className="bg-gray-800/30 p-3 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  <Trophy className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm text-gray-400">Stake</span>
                </div>
                <p className="text-white font-medium">${selectedDuel.stake_amount}</p>
              </div>

              <div className="bg-gray-800/30 p-3 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-400">Players</span>
                </div>
                <p className="text-white font-medium">
                  {selectedDuel.current_participants}/{selectedDuel.max_participants}
                </p>
              </div>

              <div className="bg-gray-800/30 p-3 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-400">Time Limit</span>
                </div>
                <p className="text-white font-medium">{selectedDuel.time_limit}m</p>
              </div>
            </div>

            <div className="bg-gray-800/30 p-3 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-400">Location</span>
              </div>
              <p className="text-white font-medium">{selectedDuel.venue.name}</p>
              <p className="text-gray-400 text-sm">{selectedDuel.venue.address}</p>
              <p className="text-gray-500 text-sm">{selectedDuel.venue.distance.toFixed(1)}km away</p>
            </div>

            {selectedDuel.rules.length > 0 && (
              <div className="bg-gray-800/30 p-3 rounded-lg">
                <h4 className="text-white font-medium mb-2">Rules</h4>
                <ul className="space-y-1">
                  {selectedDuel.rules.map((rule, index) => (
                    <li key={index} className="text-gray-300 text-sm flex items-start space-x-2">
                      <span className="text-oneshot-primary mt-1">•</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-gray-800/30 p-3 rounded-lg">
              <h4 className="text-white font-medium mb-2">Participants</h4>
              <div className="space-y-2">
                {selectedDuel.participants.map((participant) => (
                  <div key={participant.id} className="flex items-center space-x-3">
                    <img 
                      src={participant.avatar} 
                      alt={participant.name}
                      className="w-8 h-8 rounded-full border border-gray-600"
                    />
                    <div>
                      <p className="text-white text-sm font-medium">{participant.name}</p>
                      <p className="text-gray-400 text-xs">{participant.skill_level}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex space-x-3">
              {selectedDuel.status === 'open' && selectedDuel.current_participants < selectedDuel.max_participants ? (
                <AnimatedButton
                  onClick={() => handleJoinDuel(selectedDuel.id)}
                  disabled={joinDuelMutation.isPending}
                  className="flex-1"
                >
                  {joinDuelMutation.isPending ? 'Joining...' : 'Join Duel'}
                </AnimatedButton>
              ) : (
                <AnimatedButton
                  variant="secondary"
                  className="flex-1"
                >
                  {selectedDuel.status === 'full' ? 'Duel Full' : 'View Only'}
                </AnimatedButton>
              )}
              
              <AnimatedButton
                variant="secondary"
                onClick={() => {
                  // Share functionality
                  navigator.share?.({
                    title: `Friendly Duel: ${selectedDuel.game_type}`,
                    text: `Join this ${selectedDuel.game_type} duel at ${selectedDuel.venue.name}!`,
                    url: window.location.href
                  });
                }}
              >
                <Share className="w-4 h-4" />
              </AnimatedButton>
            </div>
          </div>
        </GlassCard>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Friendly Duels</h1>
            <p className="text-gray-400">Find and join casual pool challenges near you</p>
          </div>
          
          <AnimatedButton
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create Duel</span>
          </AnimatedButton>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'nearby', label: 'Nearby', icon: MapPin },
            { id: 'create', label: 'Create', icon: Plus },
            { id: 'my_duels', label: 'My Duels', icon: Users },
            { id: 'history', label: 'History', icon: Clock }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-black font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Filters */}
        {activeTab === 'nearby' && (
          <div className="mb-6">
            <GlassCard className="p-4">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-1">Game Type</label>
                  <select
                    value={filters.game_type}
                    onChange={(e) => setFilters({...filters, game_type: e.target.value})}
                    className="w-full p-2 bg-gray-800/50 border border-gray-600 rounded text-white text-sm"
                  >
                    <option value="">All Games</option>
                    <option value="8-ball">8-Ball</option>
                    <option value="9-ball">9-Ball</option>
                    <option value="10-ball">10-Ball</option>
                    <option value="straight-pool">Straight Pool</option>
                  </select>
                </div>
                
                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-1">Difficulty</label>
                  <select
                    value={filters.difficulty}
                    onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
                    className="w-full p-2 bg-gray-800/50 border border-gray-600 rounded text-white text-sm"
                  >
                    <option value="">All Levels</option>
                    <option value="casual">Casual</option>
                    <option value="competitive">Competitive</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-1">Distance (km)</label>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={filters.distance}
                    onChange={(e) => setFilters({...filters, distance: parseInt(e.target.value)})}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-400">{filters.distance}km</span>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Content */}
        <div className="space-y-4">
          {activeTab === 'nearby' && (
            <>
              {loadingDuels ? (
                <div className="flex justify-center py-12">
                  <PremiumLoadingSpinner />
                </div>
              ) : nearbyDuels?.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <MapPin className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Duels Nearby</h3>
                  <p className="text-gray-400 mb-4">Be the first to create a friendly duel in your area!</p>
                  <AnimatedButton onClick={() => setShowCreateModal(true)}>
                    Create First Duel
                  </AnimatedButton>
                </GlassCard>
              ) : (
                nearbyDuels?.map(renderDuelCard)
              )}
            </>
          )}

          {activeTab === 'my_duels' && (
            <>
              {myDuels?.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <Users className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Active Duels</h3>
                  <p className="text-gray-400">You haven't joined any duels yet.</p>
                </GlassCard>
              ) : (
                myDuels?.map(renderDuelCard)
              )}
            </>
          )}

          {activeTab === 'history' && (
            <>
              {duelHistory?.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <Clock className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Duel History</h3>
                  <p className="text-gray-400">Your completed duels will appear here.</p>
                </GlassCard>
              ) : (
                duelHistory?.map(renderDuelCard)
              )}
            </>
          )}
        </div>

        {/* Modals */}
        {showCreateModal && renderCreateDuelModal()}
        {selectedDuel && renderDuelDetailModal()}
      </div>
    </div>
  );
};

export default FriendlyDuels;
