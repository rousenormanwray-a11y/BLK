import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, ChatCircle, CheckCircle, Clock, Crown, Funnel, GameController, Heart, MapPin, Trophy, Users, XCircle, Sparkle } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface Player {
  id: string;
  name: string;
  avatar: string;
  age: number;
  skill_level: string;
  tier: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  distance: number;
  is_online: boolean;
  last_seen: string;
  preferences: {
    game_types: string[];
    stake_range: {
      min: number;
      max: number;
    };
    time_preferences: string[];
    difficulty_preference: 'casual' | 'competitive' | 'expert';
  };
  stats: {
    games_played: number;
    win_rate: number;
    average_game_duration: number;
    favorite_game_type: string;
    recent_achievements: string[];
  };
  availability: {
    is_available: boolean;
    next_available: string;
    preferred_venues: string[];
  };
  compatibility_score: number;
  mutual_friends: number;
  shared_interests: string[];
  crew?: {
    id: string;
    name: string;
    color: string;
  };
  badges: string[];
  is_verified: boolean;
  bio: string;
  languages: string[];
}

interface MatchFunnels {
  skill_level: string[];
  distance: number;
  game_types: string[];
  stake_range: {
    min: number;
    max: number;
  };
  availability: 'online' | 'available' | 'all';
  age_range: {
    min: number;
    max: number;
  };
  verified_only: boolean;
  has_crew: boolean;
}

interface MatchRequest {
  target_player_id: string;
  message: string;
  game_type: string;
  stake_amount: number;
  venue_id?: string;
  table_id?: string;
  proposed_time: string;
}

const PlayerMatching: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'discover' | 'matches' | 'requests' | 'history'>('discover');
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [showFunnels, setShowFunnels] = useState(false);
  const [showMatchRequest, setShowMatchRequest] = useState(false);
  const [filters, setFunnels] = useState<MatchFunnels>({
    skill_level: [],
    distance: 25,
    game_types: [],
    stake_range: { min: 0, max: 1000 },
    availability: 'all',
    age_range: { min: 18, max: 65 },
    verified_only: false,
    has_crew: false
  });
  const [matchRequest, setMatchRequest] = useState<MatchRequest>({
    target_player_id: '',
    message: '',
    game_type: '',
    stake_amount: 0,
    proposed_time: ''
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

  // Fetch potential matches
  const { data: potentialMatches, isLoading: loadingMatches } = useQuery({
    queryKey: ['player-matches', filters, userLocation],
    queryFn: async () => {
      if (!userLocation) return [];
      
      const response = await apiService.get('/players/matches', {
        params: {
          latitude: userLocation.lat,
          longitude: userLocation.lng,
          ...filters
        }
      });
      return response.data || [];
    },
    enabled: !!userLocation
  });

  // Fetch match requests
  const { data: matchRequests } = useQuery({
    queryKey: ['match-requests'],
    queryFn: async () => {
      const response = await apiService.get('/players/match-requests');
      return response.data || [];
    }
  });

  // Fetch match history
  const { data: matchHistory } = useQuery({
    queryKey: ['match-history'],
    queryFn: async () => {
      const response = await apiService.get('/players/match-history');
      return response.data || [];
    }
  });

  // Send match request mutation
  const sendMatchRequestMutation = useMutation({
    mutationFn: (request: MatchRequest) => apiService.post('/players/match-request', request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-requests'] });
      setShowMatchRequest(false);
      setSelectedPlayer(null);
    }
  });

  // Accept match request mutation
  const acceptMatchRequestMutation = useMutation({
    mutationFn: (requestId: string) => apiService.post(`/players/match-requests/${requestId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-requests'] });
    }
  });

  // Decline match request mutation
  const declineMatchRequestMutation = useMutation({
    mutationFn: (requestId: string) => apiService.post(`/players/match-requests/${requestId}/decline`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-requests'] });
    }
  });

  const handleSendMatchRequest = () => {
    if (selectedPlayer) {
      const request: MatchRequest = {
        ...matchRequest,
        target_player_id: selectedPlayer.id
      };
      sendMatchRequestMutation.mutate(request);
    }
  };

  const formatDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 90) return 'text-green-400';
    if (score >= 70) return 'text-yellow-400';
    if (score >= 50) return 'text-orange-400';
    return 'text-red-400';
  };

  const getSkillLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return 'bg-green-500/20 text-green-400';
      case 'intermediate': return 'bg-yellow-500/20 text-yellow-400';
      case 'advanced': return 'bg-orange-500/20 text-orange-400';
      case 'expert': return 'bg-red-500/20 text-red-400';
      case 'professional': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'bronze': return <Trophy className="w-4 h-4 text-orange-400" />;
      case 'silver': return <Trophy className="w-4 h-4 text-gray-300" />;
      case 'gold': return <Trophy className="w-4 h-4 text-yellow-400" />;
      case 'platinum': return <Crown className="w-4 h-4 text-purple-400" />;
      case 'diamond': return <Crown className="w-4 h-4 text-blue-400" />;
      default: return <Trophy className="w-4 h-4 text-gray-400" />;
    }
  };

  const renderPlayerCard = (player: Player) => (
    <GlassCard key={player.id} className="p-4 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedPlayer(player)}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <img 
              src={player.avatar} 
              alt={player.name}
              className="w-12 h-12 rounded-full border-2 border-oneshot-primary"
            />
            {player.is_online && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800" />
            )}
            {player.is_verified && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-white">{player.name}</h3>
            <div className="flex items-center space-x-2">
              <PremiumBadge className={getSkillLevelColor(player.skill_level)}>
                {player.skill_level}
              </PremiumBadge>
              <div className="flex items-center space-x-1">
                {getTierIcon(player.tier)}
                <span className="text-xs text-gray-400">{player.tier}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className={`text-lg font-bold ${getCompatibilityColor(player.compatibility_score)}`}>
            {player.compatibility_score}%
          </div>
          <p className="text-xs text-gray-400">Match</p>
        </div>
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300 text-sm">{formatDistance(player.distance)} away</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <GameController className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300 text-sm">{player.stats.favorite_game_type}</span>
        </div>

        <div className="flex items-center space-x-2">
          <Trophy className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300 text-sm">{player.stats.win_rate}% win rate</span>
        </div>

        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300 text-sm">
            {player.availability.is_available ? 'Available now' : `Available ${player.availability.next_available}`}
          </span>
        </div>
      </div>

      {player.crew && (
        <div className="mb-3">
          <PremiumBadge className="bg-blue-500/20 text-blue-400 text-xs">
            {player.crew.name} Crew
          </PremiumBadge>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {player.badges.slice(0, 3).map((badge, index) => (
            <div key={index} className="w-6 h-6 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center">
              <span className="text-xs text-black font-bold">{badge[0]}</span>
            </div>
          ))}
          {player.badges.length > 3 && (
            <div className="w-6 h-6 rounded-full border-2 border-gray-600 bg-gray-700 flex items-center justify-center">
              <span className="text-xs text-white">+{player.badges.length - 3}</span>
            </div>
          )}
        </div>
        
        <AnimatedButton
          onClick={() => {
            setSelectedPlayer(player);
            setShowMatchRequest(true);
          }}
          className="text-sm"
        >
          Match
        </AnimatedButton>
      </div>
    </GlassCard>
  );

  const renderPlayerDetail = () => {
    if (!selectedPlayer) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Player Profile</h2>
              <button
                onClick={() => setSelectedPlayer(null)}
                className="text-gray-400 hover:text-white"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="flex items-start space-x-6 mb-6">
              <div className="relative">
                <img 
                  src={selectedPlayer.avatar} 
                  alt={selectedPlayer.name}
                  className="w-24 h-24 rounded-full border-4 border-oneshot-primary"
                />
                {selectedPlayer.is_online && (
                  <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-500 rounded-full border-4 border-gray-800" />
                )}
                {selectedPlayer.is_verified && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-white mb-2">{selectedPlayer.name}</h3>
                <div className="flex items-center space-x-3 mb-2">
                  <PremiumBadge className={getSkillLevelColor(selectedPlayer.skill_level)}>
                    {selectedPlayer.skill_level}
                  </PremiumBadge>
                  <div className="flex items-center space-x-1">
                    {getTierIcon(selectedPlayer.tier)}
                    <span className="text-gray-400">{selectedPlayer.tier}</span>
                  </div>
                  <div className={`text-lg font-bold ${getCompatibilityColor(selectedPlayer.compatibility_score)}`}>
                    {selectedPlayer.compatibility_score}% Match
                  </div>
                </div>
                
                {selectedPlayer.crew && (
                  <PremiumBadge className="bg-blue-500/20 text-blue-400 mb-2">
                    {selectedPlayer.crew.name} Crew
                  </PremiumBadge>
                )}
                
                <p className="text-gray-300 text-sm">{selectedPlayer.bio}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-semibold text-white mb-3">Statistics</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Games Played</span>
                    <span className="text-white">{selectedPlayer.stats.games_played}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Win Rate</span>
                    <span className="text-white">{selectedPlayer.stats.win_rate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Avg Game Duration</span>
                    <span className="text-white">{selectedPlayer.stats.average_game_duration}m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Favorite Game</span>
                    <span className="text-white">{selectedPlayer.stats.favorite_game_type}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-3">Preferences</h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-gray-400 text-sm">Game Types</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedPlayer.preferences.game_types.map((type, index) => (
                        <PremiumBadge key={index} className="bg-blue-500/20 text-blue-400 text-xs">
                          {type}
                        </PremiumBadge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm">Stake Range</span>
                    <p className="text-white text-sm">
                      ${selectedPlayer.preferences.stake_range.min} - ${selectedPlayer.preferences.stake_range.max}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm">Difficulty</span>
                    <PremiumBadge className={getSkillLevelColor(selectedPlayer.preferences.difficulty_preference)}>
                      {selectedPlayer.preferences.difficulty_preference}
                    </PremiumBadge>
                  </div>
                </div>
              </div>
            </div>

            {selectedPlayer.shared_interests.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-white mb-3">Shared Interests</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedPlayer.shared_interests.map((interest, index) => (
                    <PremiumBadge key={index} className="bg-green-500/20 text-green-400">
                      {interest}
                    </PremiumBadge>
                  ))}
                </div>
              </div>
            )}

            {selectedPlayer.badges.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-white mb-3">Badges & Achievements</h4>
                <div className="grid grid-cols-4 gap-3">
                  {selectedPlayer.badges.map((badge, index) => (
                    <div key={index} className="text-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center mx-auto mb-2">
                        <span className="text-lg text-black font-bold">{badge[0]}</span>
                      </div>
                      <p className="text-xs text-gray-400">{badge}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={() => setShowMatchRequest(true)}
                className="flex-1"
              >
                <Heart className="w-5 h-5 mr-2" />
                Send Match Request
              </AnimatedButton>
              
              <AnimatedButton
                variant="secondary"
                onClick={() => {
                  // Chat functionality
                }}
                className="flex-1"
              >
                <ChatCircle className="w-5 h-5 mr-2" />
                Message
              </AnimatedButton>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  };

  const renderMatchRequestModal = () => {
    if (!selectedPlayer || !showMatchRequest) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <GlassCard className="w-full max-w-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Send Match Request</h2>
            <button
              onClick={() => setShowMatchRequest(false)}
              className="text-gray-400 hover:text-white"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Game Type</label>
              <select
                value={matchRequest.game_type}
                onChange={(e) => setMatchRequest({...matchRequest, game_type: e.target.value})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              >
                <option value="">Select game type</option>
                <option value="8-ball">8-Ball</option>
                <option value="9-ball">9-Ball</option>
                <option value="10-ball">10-Ball</option>
                <option value="straight-pool">Straight Pool</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Stake Amount ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={matchRequest.stake_amount}
                onChange={(e) => setMatchRequest({...matchRequest, stake_amount: parseFloat(e.target.value)})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Proposed Time</label>
              <input
                type="datetime-local"
                value={matchRequest.proposed_time}
                onChange={(e) => setMatchRequest({...matchRequest, proposed_time: e.target.value})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Message (optional)</label>
              <textarea
                value={matchRequest.message}
                onChange={(e) => setMatchRequest({...matchRequest, message: e.target.value})}
                rows={3}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                placeholder="Add a personal message..."
              />
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <AnimatedButton
              variant="secondary"
              onClick={() => setShowMatchRequest(false)}
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton
              onClick={handleSendMatchRequest}
              disabled={sendMatchRequestMutation.isPending || !matchRequest.game_type || !matchRequest.proposed_time}
              className="flex-1"
            >
              {sendMatchRequestMutation.isPending ? 'Sending...' : 'Send Request'}
            </AnimatedButton>
          </div>
        </GlassCard>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Player Matching</h1>
            <p className="text-gray-400">Find your perfect pool partner</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowFunnels(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Funnel className="w-5 h-5" />
              <span>Funnels</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'discover', label: 'Discover', icon: Sparkle },
            { id: 'matches', label: 'Matches', icon: Heart },
            { id: 'requests', label: 'Requests', icon: Bell },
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

        {/* Content */}
        <div className="space-y-4">
          {activeTab === 'discover' && (
            <>
              {loadingMatches ? (
                <div className="flex justify-center py-12">
                  <PremiumLoadingSpinner />
                </div>
              ) : potentialMatches?.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <Users className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Matches Found</h3>
                  <p className="text-gray-400 mb-4">Try adjusting your filters to find more players.</p>
                  <AnimatedButton onClick={() => setShowFunnels(true)}>
                    Adjust Funnels
                  </AnimatedButton>
                </GlassCard>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {potentialMatches?.map(renderPlayerCard)}
                </div>
              )}
            </>
          )}

          {activeTab === 'matches' && (
            <GlassCard className="p-8 text-center">
              <Heart className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Active Matches</h3>
              <p className="text-gray-400">Your successful matches will appear here.</p>
            </GlassCard>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              {matchRequests?.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <Bell className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Pending Requests</h3>
                  <p className="text-gray-400">Match requests from other players will appear here.</p>
                </GlassCard>
              ) : (
                matchRequests?.map((request: any) => (
                  <GlassCard key={request.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={request.sender.avatar} 
                          alt={request.sender.name}
                          className="w-12 h-12 rounded-full border-2 border-gray-600"
                        />
                        <div>
                          <h3 className="font-semibold text-white">{request.sender.name}</h3>
                          <p className="text-sm text-gray-400">{request.game_type} • ${request.stake_amount}</p>
                          <p className="text-xs text-gray-500">{request.message}</p>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <AnimatedButton
                          onClick={() => acceptMatchRequestMutation.mutate(request.id)}
                          disabled={acceptMatchRequestMutation.isPending}
                          size="sm"
                        >
                          Accept
                        </AnimatedButton>
                        <AnimatedButton
                          onClick={() => declineMatchRequestMutation.mutate(request.id)}
                          disabled={declineMatchRequestMutation.isPending}
                          variant="secondary"
                          size="sm"
                        >
                          Decline
                        </AnimatedButton>
                      </div>
                    </div>
                  </GlassCard>
                ))
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <GlassCard className="p-8 text-center">
              <Clock className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Match History</h3>
              <p className="text-gray-400">Your completed matches will appear here.</p>
            </GlassCard>
          )}
        </div>

        {/* Modals */}
        {selectedPlayer && renderPlayerDetail()}
        {renderMatchRequestModal()}
      </div>
    </div>
  );
};

export default PlayerMatching;
