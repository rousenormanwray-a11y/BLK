import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { websocketService } from '../../services/websocketService';
import { useFeedback } from '../../contexts/FeedbackContext';
import { useGeolocation } from '../../hooks/useGeolocation';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumTypography,
  Heading1,
  BodyText,
  NigerianLoadingAnimation,
  FloatingActionButton
} from '../ui';
import { motion } from 'framer-motion';
import { Clock, Compass, Globe, Lightning, MapPin, Star, Target, Trophy, Users, NavigationArrow, ArrowClockwise, WifiHigh, WifiSlash } from 'phosphor-react';

interface NearbyPlayer {
  id: string;
  nickname: string;
  avatar: string;
  distance: number; // in kilometers
  last_seen: string;
  status: 'online' | 'offline' | 'in_game' | 'available';
  level: number;
  tier: string;
  win_rate: number;
  total_challenges: number;
  preferred_game_type: string;
  preferred_stake_range: {
    min: number;
    max: number;
  };
  location: {
    lat: number;
    lng: number;
    address: string;
    venue_id?: string;
    venue_name?: string;
  };
  crew?: {
    id: string;
    name: string;
    color: string;
  };
  is_friend: boolean;
  is_blocked: boolean;
  mutual_friends: number;
  common_interests: string[];
}

interface NearbyVenue {
  id: string;
  name: string;
  address: string;
  distance: number;
  rating: number;
  total_players: number;
  active_players: number;
  available_tables: number;
  total_tables: number;
  amenities: string[];
  opening_hours: string;
  phone: string;
  location: {
    lat: number;
    lng: number;
  };
  current_players: NearbyPlayer[];
  popular_game_types: string[];
  average_stake: number;
}

interface LocationGear {
  radius: number; // in kilometers
  show_offline_players: boolean;
  show_venues_only: boolean;
  preferred_game_types: string[];
  min_level: number;
  max_distance: number;
}

const NearbyPlayers: React.FC = () => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [activeTab, setActiveTab] = useState<'players' | 'venues' | 'map'>('players');
  const [selectedPlayer, setSelectedPlayer] = useState<NearbyPlayer | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<NearbyVenue | null>(null);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [showVenueModal, setShowVenueModal] = useState(false);
  const [showGearModal, setShowGearModal] = useState(false);
  const [locationGear, setLocationGear] = useState<LocationGear>({
    radius: 5,
    show_offline_players: false,
    show_venues_only: false,
    preferred_game_types: [],
    min_level: 1,
    max_distance: 10,
  });
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Use enhanced geolocation hook
  const {
    latitude,
    longitude,
    accuracy,
    error: locationError,
    loading: locationLoading,
    permission,
    refreshLocation,
    hasLocation,
    calculateDistance,
  } = useGeolocation({
    watchPosition: true,
    updateInterval: 30000, // Update every 30 seconds
  });

  // Update user location when geolocation data changes
  useEffect(() => {
    if (hasLocation && latitude && longitude) {
      setUserLocation({
        lat: latitude,
        lng: longitude,
      });
      
      // Send location update via WebSocket
      if (websocketService.isConnected()) {
        apiService.updateLocation({
          latitude,
          longitude,
          accuracy: accuracy || undefined
        }).catch(error => {
          console.error('Failed to update location:', error);
        });
      }
    }
  }, [latitude, longitude, hasLocation, accuracy]);

  // Handle location errors
  useEffect(() => {
    if (locationError) {
      showError(`Location error: ${locationError}`);
    }
  }, [locationError, showError]);

  // Fetch nearby players
  const { data: nearbyPlayers, isLoading: playersLoading, refetch: refetchPlayers } = useQuery({
    queryKey: ['nearby-players', userLocation, locationGear],
    queryFn: () => apiService.getNearbyPlayers({
      lat: userLocation?.lat,
      lng: userLocation?.lng,
      radius: locationGear.radius,
    }),
    enabled: !!userLocation,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch nearby venues
  const { data: nearbyVenues, isLoading: venuesLoading, refetch: refetchVenues } = useQuery({
    queryKey: ['nearby-venues', userLocation, locationGear],
    queryFn: () => apiService.getNearbyVenues({
      lat: userLocation?.lat,
      lng: userLocation?.lng,
      radius: locationGear.radius,
    }),
    enabled: !!userLocation,
    refetchInterval: 60000, // Refresh every minute
  });

  // WebSocket integration for real-time updates
  useEffect(() => {
    // Connect to WebSocket
    websocketService.connect();

    // Listen for location updates from other players
    const unsubscribeLocation = websocketService.subscribe('location.updated', (data: any) => {
      console.log('📍 Real-time location update received:', data);
      // Refresh nearby players when someone's location updates
      refetchPlayers();
    });

    // Listen for player status updates
    const unsubscribePlayerStatus = websocketService.subscribe('player.status.updated', (data: any) => {
      console.log('👤 Player status update received:', data);
      // Refresh nearby players when someone's status changes
      refetchPlayers();
    });

    // Cleanup on unmount
    return () => {
      unsubscribeLocation();
      unsubscribePlayerStatus();
    };
  }, [refetchPlayers]);

  // Send friend request mutation
  const sendFriendRequestMutation = useMutation({
    mutationFn: (playerId: string) => apiService.sendFriendRequest(playerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nearby-players'] });
      showSuccess('Friend request sent successfully');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to send friend request');
    },
  });

  // Block player mutation
  const blockPlayerMutation = useMutation({
    mutationFn: (playerId: string) => apiService.blockUser(playerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nearby-players'] });
      showSuccess('Player blocked successfully');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to block player');
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-500 bg-green-500/10';
      case 'in_game': return 'text-blue-500 bg-blue-500/10';
      case 'available': return 'text-yellow-500 bg-yellow-500/10';
      case 'offline': return 'text-gray-500 bg-gray-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <Lightning className="w-4 h-4" />;
      case 'in_game': return <Trophy className="w-4 h-4" />;
      case 'available': return <Target className="w-4 h-4" />;
      case 'offline': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'rookie': return 'text-amber-500 bg-amber-500/10';
      case 'amateur': return 'text-gray-500 bg-gray-500/10';
      case 'professional': return 'text-yellow-500 bg-yellow-500/10';
      case 'expert': return 'text-blue-500 bg-blue-500/10';
      case 'master': return 'text-purple-500 bg-purple-500/10';
      case 'legend': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const formatDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const formatLastSeen = (lastSeen: string) => {
    const now = new Date();
    const seen = new Date(lastSeen);
    const diffInMinutes = Math.floor((now.getTime() - seen.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const renderNearbyPlayers = () => {
    if (playersLoading) {
      return (
        <div className="flex justify-center py-12">
          <NigerianLoadingAnimation />
        </div>
      );
    }

    // Ensure nearbyPlayers is always an array
    const playersArray = Array.isArray(nearbyPlayers) 
      ? nearbyPlayers 
      : (nearbyPlayers as any)?.data || (nearbyPlayers as any)?.players || [];

    if (!playersArray || playersArray.length === 0) {
      return (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">No Players Nearby</h3>
          <p className="text-oneshot-text-muted">
            No players found within {locationGear.radius}km radius. Try increasing your search radius.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {playersArray.map((player: any) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard 
              className="p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => {
                setSelectedPlayer(player);
                setShowPlayerModal(true);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-xl font-bold">
                      {player.nickname.charAt(0).toUpperCase()}
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center ${getStatusColor(player.status)}`}>
                      {getStatusIcon(player.status)}
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-oneshot-text">{player.nickname}</h3>
                      <PremiumBadge className={getTierColor(player.tier)}>
                        {player.tier}
                      </PremiumBadge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-oneshot-text-muted mb-2">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{formatDistance(player.distance)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Trophy className="w-4 h-4" />
                        <span>Level {player.level}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Target className="w-4 h-4" />
                        <span>{player.win_rate}% win rate</span>
                      </div>
                    </div>
                    
                    {player.crew && (
                      <div className="flex items-center gap-1 text-sm">
                        <Users className="w-4 h-4 text-blue-500" />
                        <span className="text-blue-500">{player.crew.name}</span>
                      </div>
                    )}
                    
                    <div className="text-xs text-oneshot-text-muted mt-1">
                      Last seen: {formatLastSeen(player.last_seen)}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm text-oneshot-text-muted mb-2">
                    {player.preferred_game_type}
                  </div>
                  <div className="text-sm text-oneshot-text-muted">
                    ₦{player.preferred_stake_range.min.toLocaleString()} - ₦{player.preferred_stake_range.max.toLocaleString()}
                  </div>
                  {player.mutual_friends > 0 && (
                    <div className="text-xs text-blue-500 mt-1">
                      {player.mutual_friends} mutual friends
                    </div>
                  )}
                </div>
              </div>
            </PremiumCard>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderNearbyVenues = () => {
    if (venuesLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    // Ensure nearbyVenues is always an array
    const venuesArray = Array.isArray(nearbyVenues) 
      ? nearbyVenues 
      : (nearbyVenues as any)?.data || (nearbyVenues as any)?.venues || [];

    if (!venuesArray || venuesArray.length === 0) {
      return (
        <div className="text-center py-12">
          <MapPin className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">No Venues Nearby</h3>
          <p className="text-oneshot-text-muted">
            No venues found within {locationGear.radius}km radius. Try increasing your search radius.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {venuesArray.map((venue: any) => (
          <motion.div
            key={venue.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard 
              className="p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => {
                setSelectedVenue(venue);
                setShowVenueModal(true);
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-oneshot-text">{venue.name}</h3>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm text-oneshot-text-muted">{venue.rating}</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-oneshot-text-muted mb-3">{venue.address}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div className="text-center">
                      <div className="text-lg font-bold text-oneshot-text">{venue.active_players}</div>
                      <div className="text-xs text-oneshot-text-muted">Active Players</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-oneshot-text">{venue.available_tables}</div>
                      <div className="text-xs text-oneshot-text-muted">Available Tables</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-oneshot-text">{formatDistance(venue.distance)}</div>
                      <div className="text-xs text-oneshot-text-muted">Distance</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-oneshot-text">₦{venue.average_stake.toLocaleString()}</div>
                      <div className="text-xs text-oneshot-text-muted">Avg Stake</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-oneshot-text-muted">
                    <span>Popular: {venue.popular_game_types.join(', ')}</span>
                  </div>
                </div>
              </div>
            </PremiumCard>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderMap = () => (
    <div className="text-center py-12">
      <MapPin className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-oneshot-text mb-2">Interactive Map</h3>
      <p className="text-oneshot-text-muted">
        Interactive map view will be available soon
      </p>
    </div>
  );

  if (!userLocation) {
    return (
      <div className="text-center py-12">
        <Compass className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-oneshot-text mb-2">Location Access Required</h3>
        <p className="text-oneshot-text-muted mb-4">
          Please enable location services to discover nearby players and venues.
        </p>
        <AnimatedButton onClick={() => window.location.reload()}>
          Retry Location Access
        </AnimatedButton>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Heading1 className="mb-2">Nearby Players</Heading1>
            <BodyText color="muted">
              Discover players and venues near you
            </BodyText>
            
            {/* Location Status */}
            <div className="flex items-center gap-2 mt-2">
              {locationLoading ? (
                <div className="flex items-center gap-2 text-oneshot-text-muted">
                  <ArrowClockwise className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Getting location...</span>
                </div>
              ) : hasLocation ? (
                <div className="flex items-center gap-2 text-green-500">
                  <WifiHigh className="w-4 h-4" />
                  <span className="text-sm">
                    Location: {latitude?.toFixed(4)}, {longitude?.toFixed(4)}
                    {accuracy && ` (±${Math.round(accuracy)}m)`}
                  </span>
                </div>
              ) : locationError ? (
                <div className="flex items-center gap-2 text-red-500">
                  <WifiSlash className="w-4 h-4" />
                  <span className="text-sm">Location unavailable</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-yellow-500">
                  <NavigationArrow className="w-4 h-4" />
                  <span className="text-sm">Location permission needed</span>
                </div>
              )}
              
              {hasLocation && (
                <AnimatedButton
                  onClick={refreshLocation}
                  variant="secondary"
                  size="sm"
                  className="ml-2"
                >
                  <ArrowClockwise className="w-3 h-3" />
                </AnimatedButton>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <AnimatedButton
              onClick={() => setShowGearModal(true)}
              variant="secondary"
              className="flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              Gear
            </AnimatedButton>
            <AnimatedButton
              onClick={() => {
                refetchPlayers();
                refetchVenues();
              }}
              className="flex items-center gap-2"
            >
              <Globe className="w-4 h-4" />
              Refresh
            </AnimatedButton>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit">
          {[
            { key: 'players', label: 'Players', icon: Users },
            { key: 'venues', label: 'Venues', icon: MapPin },
            { key: 'map', label: 'Map', icon: Compass },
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
        {activeTab === 'players' && renderNearbyPlayers()}
        {activeTab === 'venues' && renderNearbyVenues()}
        {activeTab === 'map' && renderMap()}

        {/* Player Detail Modal */}
        {showPlayerModal && selectedPlayer && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-md">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-3">
                    {selectedPlayer.nickname.charAt(0).toUpperCase()}
                  </div>
                  <h3 className="text-2xl font-bold text-oneshot-text mb-2">{selectedPlayer.nickname}</h3>
                  <div className="flex items-center justify-center gap-2">
                    <PremiumBadge className={getTierColor(selectedPlayer.tier)}>
                      {selectedPlayer.tier}
                    </PremiumBadge>
                    <PremiumBadge className={getStatusColor(selectedPlayer.status)}>
                      {getStatusIcon(selectedPlayer.status)}
                      <span className="ml-1">{selectedPlayer.status}</span>
                    </PremiumBadge>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-oneshot-card rounded-lg">
                      <div className="text-2xl font-bold text-oneshot-text">{selectedPlayer.level}</div>
                      <div className="text-sm text-oneshot-text-muted">Level</div>
                    </div>
                    <div className="text-center p-3 bg-oneshot-card rounded-lg">
                      <div className="text-2xl font-bold text-oneshot-text">{selectedPlayer.win_rate}%</div>
                      <div className="text-sm text-oneshot-text-muted">Win Rate</div>
                    </div>
                    <div className="text-center p-3 bg-oneshot-card rounded-lg">
                      <div className="text-2xl font-bold text-oneshot-text">{selectedPlayer.total_challenges}</div>
                      <div className="text-sm text-oneshot-text-muted">Challenges</div>
                    </div>
                    <div className="text-center p-3 bg-oneshot-card rounded-lg">
                      <div className="text-2xl font-bold text-oneshot-text">{formatDistance(selectedPlayer.distance)}</div>
                      <div className="text-sm text-oneshot-text-muted">Distance</div>
                    </div>
                  </div>

                  <div className="p-4 bg-oneshot-card rounded-lg">
                    <h4 className="font-medium text-oneshot-text mb-2">Preferences</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-oneshot-text-muted">Game Type:</span>
                        <span className="text-oneshot-text">{selectedPlayer.preferred_game_type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-oneshot-text-muted">Stake Range:</span>
                        <span className="text-oneshot-text">
                          ₦{selectedPlayer.preferred_stake_range.min.toLocaleString()} - ₦{selectedPlayer.preferred_stake_range.max.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-oneshot-text-muted">Location:</span>
                        <span className="text-oneshot-text">{selectedPlayer.location.address}</span>
                      </div>
                    </div>
                  </div>

                  {selectedPlayer.crew && (
                    <div className="p-4 bg-oneshot-card rounded-lg">
                      <h4 className="font-medium text-oneshot-text mb-2">Crew</h4>
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-500" />
                        <span className="text-oneshot-text">{selectedPlayer.crew.name}</span>
                      </div>
                    </div>
                  )}

                  {selectedPlayer.common_interests.length > 0 && (
                    <div className="p-4 bg-oneshot-card rounded-lg">
                      <h4 className="font-medium text-oneshot-text mb-2">Common Interests</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedPlayer.common_interests.map((interest, index) => (
                          <PremiumBadge key={index} className="bg-blue-500/10 text-blue-500">
                            {interest}
                          </PremiumBadge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <AnimatedButton
                    onClick={() => setShowPlayerModal(false)}
                    variant="secondary"
                    className="flex-1"
                  >
                    Close
                  </AnimatedButton>
                  {!selectedPlayer.is_friend && !selectedPlayer.is_blocked && (
                    <AnimatedButton
                      onClick={() => {
                        sendFriendRequestMutation.mutate(selectedPlayer.id);
                        setShowPlayerModal(false);
                      }}
                      disabled={sendFriendRequestMutation.isPending}
                      className="flex-1"
                    >
                      {sendFriendRequestMutation.isPending ? 'Sending...' : 'Add Friend'}
                    </AnimatedButton>
                  )}
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}

        {/* Venue Detail Modal */}
        {showVenueModal && selectedVenue && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-oneshot-text mb-2">{selectedVenue.name}</h3>
                  <p className="text-oneshot-text-muted mb-4">{selectedVenue.address}</p>
                  <div className="flex items-center justify-center gap-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 text-yellow-500" />
                      <span className="font-medium text-oneshot-text">{selectedVenue.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-5 h-5 text-blue-500" />
                      <span className="text-oneshot-text-muted">{formatDistance(selectedVenue.distance)}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-4">
                    <div className="p-4 bg-oneshot-card rounded-lg">
                      <h4 className="font-medium text-oneshot-text mb-3">Venue Stats</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-oneshot-text-muted">Total Players:</span>
                          <span className="text-oneshot-text">{selectedVenue.total_players}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-oneshot-text-muted">Active Players:</span>
                          <span className="text-oneshot-text">{selectedVenue.active_players}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-oneshot-text-muted">Available Tables:</span>
                          <span className="text-oneshot-text">{selectedVenue.available_tables}/{selectedVenue.total_tables}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-oneshot-text-muted">Average Stake:</span>
                          <span className="text-oneshot-text">₦{selectedVenue.average_stake.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-oneshot-card rounded-lg">
                      <h4 className="font-medium text-oneshot-text mb-3">Popular Game Types</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedVenue.popular_game_types.map((gameType, index) => (
                          <PremiumBadge key={index} className="bg-green-500/10 text-green-500">
                            {gameType}
                          </PremiumBadge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-oneshot-card rounded-lg">
                      <h4 className="font-medium text-oneshot-text mb-3">Current Players</h4>
                      <div className="space-y-2">
                        {selectedVenue.current_players.slice(0, 5).map((player) => (
                          <div key={player.id} className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                              {player.nickname.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1">
                              <div className="text-sm font-medium text-oneshot-text">{player.nickname}</div>
                              <div className="text-xs text-oneshot-text-muted">{player.tier}</div>
                            </div>
                            <PremiumBadge className={getStatusColor(player.status)}>
                              {player.status}
                            </PremiumBadge>
                          </div>
                        ))}
                        {selectedVenue.current_players.length > 5 && (
                          <div className="text-sm text-oneshot-text-muted text-center">
                            +{selectedVenue.current_players.length - 5} more players
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-4 bg-oneshot-card rounded-lg">
                      <h4 className="font-medium text-oneshot-text mb-3">Amenities</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedVenue.amenities.map((amenity, index) => (
                          <PremiumBadge key={index} className="bg-purple-500/10 text-purple-500">
                            {amenity}
                          </PremiumBadge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <AnimatedButton
                    onClick={() => setShowVenueModal(false)}
                    variant="secondary"
                    className="flex-1"
                  >
                    Close
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => {
                      // Navigate to venue or open in maps
                      window.open(`https://maps.google.com/?q=${selectedVenue.location.lat},${selectedVenue.location.lng}`, '_blank');
                    }}
                    className="flex-1"
                  >
                    <Compass className="w-4 h-4 mr-2" />
                    Get Directions
                  </AnimatedButton>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}

        {/* Gear Modal */}
        {showGearModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-md">
                <h3 className="text-xl font-bold text-oneshot-text mb-6">Location Gear</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">
                      Search Radius (km)
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="50"
                      value={locationGear.radius}
                      onChange={(e) => setLocationGear({
                        ...locationGear,
                        radius: parseInt(e.target.value)
                      })}
                      className="w-full"
                    />
                    <div className="text-sm text-oneshot-text-muted text-center">
                      {locationGear.radius} km
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-oneshot-text">Show offline players</span>
                    <input
                      type="checkbox"
                      checked={locationGear.show_offline_players}
                      onChange={(e) => setLocationGear({
                        ...locationGear,
                        show_offline_players: e.target.checked
                      })}
                      className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-oneshot-text">Show venues only</span>
                    <input
                      type="checkbox"
                      checked={locationGear.show_venues_only}
                      onChange={(e) => setLocationGear({
                        ...locationGear,
                        show_venues_only: e.target.checked
                      })}
                      className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">
                      Minimum Level
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={locationGear.min_level}
                      onChange={(e) => setLocationGear({
                        ...locationGear,
                        min_level: parseInt(e.target.value)
                      })}
                      className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <AnimatedButton
                    onClick={() => setShowGearModal(false)}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => {
                      setShowGearModal(false);
                      refetchPlayers();
                      refetchVenues();
                    }}
                    className="flex-1"
                  >
                    Apply Gear
                  </AnimatedButton>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <FloatingActionButton
        position="bottom-right"
        onClick={() => {
          refetchPlayers();
          refetchVenues();
        }}
        className="mr-4"
      >
        <ArrowClockwise className="w-6 h-6" />
      </FloatingActionButton>
    </div>
  );
};

export default NearbyPlayers;
