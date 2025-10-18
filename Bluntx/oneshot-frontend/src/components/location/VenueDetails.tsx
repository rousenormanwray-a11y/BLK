// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Camera, Car, ChatCircle, CheckCircle, Clock, Coffee, Compass, CreditCard, ForkKnife, GameController, Globe, Heart, MapPin, MusicNote, Phone, Plus, Share, Shield, Star, Trophy, Users, WifiHigh, XCircle, Eye } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  website: string;
  description: string;
  images: string[];
  rating: number;
  review_count: number;
  price_range: string;
  hours: {
    [key: string]: {
      open: string;
      close: string;
      is_closed: boolean;
    };
  };
  amenities: string[];
  tables: Array<{
    id: string;
    name: string;
    type: string;
    price_per_hour: number;
    is_available: boolean;
    features: string[];
    image?: string;
  }>;
  location: {
    latitude: number;
    longitude: number;
  };
  distance: number;
  is_favorite: boolean;
  check_in_count: number;
  last_checked_in?: string;
  special_offers: Array<{
    id: string;
    title: string;
    description: string;
    discount: string;
    valid_until: string;
    conditions: string[];
  }>;
  events: Array<{
    id: string;
    title: string;
    description: string;
    date: string;
    time: string;
    type: 'tournament' | 'lesson' | 'social' | 'special';
    price?: number;
    max_participants?: number;
    current_participants: number;
  }>;
  reviews: Array<{
    id: string;
    user: {
      name: string;
      avatar: string;
      level: string;
    };
    rating: number;
    comment: string;
    date: string;
    helpful: number;
    images?: string[];
  }>;
  nearby_players: Array<{
    id: string;
    name: string;
    avatar: string;
    skill_level: string;
    distance: number;
    is_online: boolean;
    last_seen: string;
  }>;
}

interface CheckInData {
  venue_id: string;
  table_id?: string;
  notes?: string;
  photos?: string[];
}

const VenueDetails: React.FC<{ venueId: string }> = ({ venueId }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tables' | 'events' | 'reviews' | 'players'>('overview');
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showTableBooking, setShowTableBooking] = useState(false);
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [checkInNotes, setCheckInNotes] = useState('');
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

  // Fetch venue details
  const { data: venue, isLoading } = useQuery({
    queryKey: ['venue', venueId],
    queryFn: async () => {
      const response = await apiService.get(`/venues/${venueId}`);
      return response.data;
    }
  });

  // Check-in mutation
  const checkInMutation = useMutation({
    mutationFn: (checkInData: CheckInData) => apiService.post('/venues/check-in', checkInData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue', venueId] });
      setShowCheckIn(false);
      setUploadedPhotos([]);
      setCheckInNotes('');
    }
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: () => apiService.post(`/venues/${venueId}/favorite`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue', venueId] });
    }
  });

  // Share venue mutation
  const shareVenueMutation = useMutation({
    mutationFn: () => apiService.post(`/venues/${venueId}/share`),
    onSuccess: () => {
      // Handle share success
    }
  });

  const handleCheckIn = () => {
    const checkInData: CheckInData = {
      venue_id: venueId,
      table_id: selectedTable?.id,
      notes: checkInNotes,
      photos: uploadedPhotos
    };
    checkInMutation.mutate(checkInData);
  };

  const handleToggleFavorite = () => {
    toggleFavoriteMutation.mutate();
  };

  const handleShare = () => {
    shareVenueMutation.mutate();
    
    if (navigator.share) {
      navigator.share({
        title: venue?.name,
        text: `Check out ${venue?.name} - ${venue?.description}`,
        url: window.location.href
      });
    }
  };

  const handleGetDirections = () => {
    if (venue && userLocation) {
      const url = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${venue.location.latitude},${venue.location.longitude}`;
      window.open(url, '_blank');
    }
  };

  const formatDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi': return <WifiHigh className="w-4 h-4" />;
      case 'parking': return <Car className="w-4 h-4" />;
      case 'food': return <ForkKnife className="w-4 h-4" />;
      case 'drinks': return <Coffee className="w-4 h-4" />;
      case 'music': return <MusicNote className="w-4 h-4" />;
      case 'credit cards': return <CreditCard className="w-4 h-4" />;
      case 'security': return <Shield className="w-4 h-4" />;
      default: return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'tournament': return 'bg-red-500/20 text-red-400';
      case 'lesson': return 'bg-blue-500/20 text-blue-400';
      case 'social': return 'bg-green-500/20 text-green-400';
      case 'special': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <GlassCard className="p-8 text-center">
          <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Venue Not Found</h2>
          <p className="text-gray-400">The venue you're looking for doesn't exist.</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Hero Section */}
      <div className="relative h-64 md:h-80">
        <div className="absolute inset-0">
          <img 
            src={venue.images[0] || '/api/placeholder/800/400'} 
            alt={venue.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{venue.name}</h1>
              <div className="flex items-center space-x-4 text-gray-300">
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span>{venue.rating.toFixed(1)}</span>
                  <span>({venue.review_count})</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{formatDistance(venue.distance)} away</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{venue.check_in_count} check-ins</span>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <AnimatedButton
                onClick={handleToggleFavorite}
                variant={venue.is_favorite ? "primary" : "secondary"}
                className="p-3"
              >
                <Heart className={`w-5 h-5 ${venue.is_favorite ? 'fill-current' : ''}`} />
              </AnimatedButton>
              
              <AnimatedButton
                onClick={handleShare}
                variant="secondary"
                className="p-3"
              >
                <Share className="w-5 h-5" />
              </AnimatedButton>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-4 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <AnimatedButton
            onClick={() => setShowCheckIn(true)}
            className="flex items-center justify-center space-x-2 py-3"
          >
            <CheckCircle className="w-5 h-5" />
            <span>Check In</span>
          </AnimatedButton>
          
          <AnimatedButton
            onClick={() => setActiveTab('tables')}
            variant="secondary"
            className="flex items-center justify-center space-x-2 py-3"
          >
            <GameController className="w-5 h-5" />
            <span>Book Table</span>
          </AnimatedButton>
          
          <AnimatedButton
            onClick={handleGetDirections}
            variant="secondary"
            className="flex items-center justify-center space-x-2 py-3"
          >
            <Compass className="w-5 h-5" />
            <span>Directions</span>
          </AnimatedButton>
          
          <AnimatedButton
            onClick={() => setActiveTab('events')}
            variant="secondary"
            className="flex items-center justify-center space-x-2 py-3"
          >
            <Calendar className="w-5 h-5" />
            <span>Events</span>
          </AnimatedButton>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 mb-6">
        <div className="flex space-x-1 bg-gray-800/30 p-1 rounded-lg overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'tables', label: 'Tables', icon: GameController },
            { id: 'events', label: 'Events', icon: Calendar },
            { id: 'reviews', label: 'Reviews', icon: Star },
            { id: 'players', label: 'Players', icon: Users }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 py-2 px-4 rounded-md transition-colors whitespace-nowrap ${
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
      </div>

      {/* Content */}
      <div className="px-4 pb-20">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Basic Info */}
            <GlassCard className="p-6">
              <h2 className="text-xl font-bold text-white mb-4">About</h2>
              <p className="text-gray-300 mb-4">{venue.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-300">{venue.address}</span>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-300">{venue.phone}</span>
                  </div>
                  
                  {venue.website && (
                    <div className="flex items-center space-x-3">
                      <Globe className="w-5 h-5 text-gray-400" />
                      <a href={venue.website} className="text-oneshot-primary hover:underline">
                        Visit Website
                      </a>
                    </div>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-gray-300">Open Today</p>
                      <p className="text-sm text-gray-400">
                        {venue.hours[new Date().toLocaleDateString('en-US', { weekday: 'lowercase' } as any)]?.is_closed 
                          ? 'Closed' 
                          : `${formatTime(venue.hours[new Date().toLocaleDateString('en-US', { weekday: 'lowercase' } as any)]?.open || '')} - ${formatTime(venue.hours[new Date().toLocaleDateString('en-US', { weekday: 'lowercase' } as any)]?.close || '')}`
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Trophy className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-300">{venue.price_range}</span>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Amenities */}
            <GlassCard className="p-6">
              <h2 className="text-xl font-bold text-white mb-4">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {venue.amenities.map((amenity: any, index: number) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-gray-800/30 rounded-lg">
                    {getAmenityIcon(amenity)}
                    <span className="text-gray-300 text-sm">{amenity}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Special Offers */}
            {venue.special_offers.length > 0 && (
              <GlassCard className="p-6">
                <h2 className="text-xl font-bold text-white mb-4">Special Offers</h2>
                <div className="space-y-4">
                  {venue.special_offers.map((offer: any) => (
                    <div key={offer.id} className="p-4 bg-gradient-to-r from-oneshot-primary/20 to-purple-500/20 rounded-lg border border-oneshot-primary/30">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-white">{offer.title}</h3>
                        <PremiumBadge className="bg-green-500/20 text-green-400">
                          {offer.discount}
                        </PremiumBadge>
                      </div>
                      <p className="text-gray-300 text-sm mb-2">{offer.description}</p>
                      <p className="text-xs text-gray-400">Valid until {new Date(offer.valid_until).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* Nearby Players */}
            {venue.nearby_players.length > 0 && (
              <GlassCard className="p-6">
                <h2 className="text-xl font-bold text-white mb-4">Players Here Now</h2>
                <div className="space-y-3">
                  {venue.nearby_players.slice(0, 5).map((player: any) => (
                    <div key={player.id} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <img 
                            src={player.avatar} 
                            alt={player.name}
                            className="w-10 h-10 rounded-full border-2 border-gray-600"
                          />
                          {player.is_online && (
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-white">{player.name}</h4>
                          <p className="text-sm text-gray-400">{player.skill_level}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-400">{formatDistance(player.distance)}</p>
                        <p className="text-xs text-gray-500">
                          {player.is_online ? 'Online' : `Last seen ${player.last_seen}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}
          </div>
        )}

        {activeTab === 'tables' && (
          <div className="space-y-4">
            {venue.tables.map((table: any) => (
              <GlassCard key={table.id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-white">{table.name}</h3>
                    <p className="text-sm text-gray-400">{table.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">${table.price_per_hour}/hr</p>
                    <PremiumBadge className={table.is_available ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                      {table.is_available ? 'Available' : 'Occupied'}
                    </PremiumBadge>
                  </div>
                </div>
                
                {table.image && (
                  <img 
                    src={table.image} 
                    alt={table.name}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                  />
                )}
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {table.features.map((feature: any, index: number) => (
                    <PremiumBadge key={index} className="bg-blue-500/20 text-blue-400 text-xs">
                      {feature}
                    </PremiumBadge>
                  ))}
                </div>
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedTable(table);
                    setShowTableBooking(true);
                  }}
                  disabled={!table.is_available}
                  className="w-full"
                >
                  {table.is_available ? 'Book Table' : 'Unavailable'}
                </AnimatedButton>
              </GlassCard>
            ))}
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-4">
            {venue.events.length === 0 ? (
              <GlassCard className="p-8 text-center">
                <Calendar className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Events Scheduled</h3>
                <p className="text-gray-400">Check back later for upcoming events.</p>
              </GlassCard>
            ) : (
              venue.events.map((event: any) => (
                <GlassCard key={event.id} className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-white">{event.title}</h3>
                      <p className="text-sm text-gray-400">{event.description}</p>
                    </div>
                    <PremiumBadge className={getEventTypeColor(event.type)}>
                      {event.type}
                    </PremiumBadge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-300">
                        {new Date(event.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-300">{event.time}</span>
                    </div>
                  </div>
                  
                  {event.max_participants && (
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-300">
                          {event.current_participants}/{event.max_participants} participants
                        </span>
                      </div>
                      {event.price && (
                        <span className="text-white font-semibold">${event.price}</span>
                      )}
                    </div>
                  )}
                  
                  <AnimatedButton
                    disabled={event.current_participants >= (event.max_participants || Infinity)}
                    className="w-full"
                  >
                    {event.current_participants >= (event.max_participants || Infinity) 
                      ? 'Event Full' 
                      : 'Join Event'
                    }
                  </AnimatedButton>
                </GlassCard>
              ))
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {venue.reviews.length === 0 ? (
              <GlassCard className="p-8 text-center">
                <Star className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Reviews Yet</h3>
                <p className="text-gray-400">Be the first to review this venue!</p>
              </GlassCard>
            ) : (
              venue.reviews.map((review: any) => (
                <GlassCard key={review.id} className="p-4">
                  <div className="flex items-start space-x-3 mb-3">
                    <img 
                      src={review.user.avatar} 
                      alt={review.user.name}
                      className="w-10 h-10 rounded-full border-2 border-gray-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-white">{review.user.name}</h4>
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-600'}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-400">{review.user.level}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(review.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-gray-300 mb-3">{review.comment}</p>
                  
                  {review.images && review.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {review.images.map((image: any, index: number) => (
                        <img 
                          key={index}
                          src={image} 
                          alt={`Review ${index + 1}`}
                          className="w-full h-20 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <button className="flex items-center space-x-1 text-gray-400 hover:text-white">
                        <Heart className="w-4 h-4" />
                        <span className="text-sm">{review.helpful}</span>
                      </button>
                    </div>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        )}

        {activeTab === 'players' && (
          <div className="space-y-4">
            {venue.nearby_players.length === 0 ? (
              <GlassCard className="p-8 text-center">
                <Users className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Players Nearby</h3>
                <p className="text-gray-400">Check back later or invite friends to join you!</p>
              </GlassCard>
            ) : (
              venue.nearby_players.map((player: any) => (
                <GlassCard key={player.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <img 
                          src={player.avatar} 
                          alt={player.name}
                          className="w-12 h-12 rounded-full border-2 border-gray-600"
                        />
                        {player.is_online && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{player.name}</h4>
                        <p className="text-sm text-gray-400">{player.skill_level}</p>
                        <p className="text-xs text-gray-500">
                          {player.is_online ? 'Online now' : `Last seen ${player.last_seen}`}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-sm text-gray-400">{formatDistance(player.distance)}</p>
                      <div className="flex space-x-2 mt-2">
                        <AnimatedButton size="sm" variant="secondary">
                          <ChatCircle className="w-4 h-4" />
                        </AnimatedButton>
                        <AnimatedButton size="sm">
                          Challenge
                        </AnimatedButton>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        )}
      </div>

      {/* Check-in Modal */}
      {showCheckIn && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <GlassCard className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Check In</h2>
              <button
                onClick={() => setShowCheckIn(false)}
                className="text-gray-400 hover:text-white"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Notes (optional)</label>
                <textarea
                  value={checkInNotes}
                  onChange={(e) => setCheckInNotes(e.target.value)}
                  rows={3}
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  placeholder="Share your experience..."
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Photos (optional)</label>
                <div className="grid grid-cols-3 gap-2">
                  {uploadedPhotos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img src={photo} alt={`Upload ${index + 1}`} className="w-full h-20 object-cover rounded-lg" />
                      <button
                        onClick={() => setUploadedPhotos(prev => prev.filter((_, i) => i !== index))}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                      >
                        <XCircle className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                  {uploadedPhotos.length < 3 && (
                    <button
                      onClick={() => setShowPhotoUpload(true)}
                      className="w-full h-20 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center text-gray-400 hover:border-oneshot-primary hover:text-oneshot-primary"
                    >
                      <Plus className="w-6 h-6" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <AnimatedButton
                variant="secondary"
                onClick={() => setShowCheckIn(false)}
                className="flex-1"
              >
                Cancel
              </AnimatedButton>
              <AnimatedButton
                onClick={handleCheckIn}
                disabled={checkInMutation.isPending}
                className="flex-1"
              >
                {checkInMutation.isPending ? 'Checking In...' : 'Check In'}
              </AnimatedButton>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Photo Upload Modal */}
      {showPhotoUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <GlassCard className="w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-white mb-4">Add Photo</h3>
            <div className="space-y-4">
              <div className="bg-gray-800/50 p-8 rounded-lg text-center">
                <Camera className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">Camera preview would appear here</p>
              </div>
              
              <div className="flex space-x-3">
                <AnimatedButton
                  variant="secondary"
                  onClick={() => setShowPhotoUpload(false)}
                  className="flex-1"
                >
                  Cancel
                </AnimatedButton>
                <AnimatedButton
                  onClick={() => {
                    // Real photo capture using camera API
                    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                      navigator.mediaDevices.getUserMedia({ video: true })
                        .then(stream => {
                          const video = document.createElement('video');
                          video.srcObject = stream;
                          video.play();
                          
                          // Create canvas to capture photo
                          const canvas = document.createElement('canvas');
                          const context = canvas.getContext('2d');
                          
                          video.addEventListener('loadedmetadata', () => {
                            canvas.width = video.videoWidth;
                            canvas.height = video.videoHeight;
                            context?.drawImage(video, 0, 0);
                            
                            const photoData = canvas.toDataURL('image/jpeg');
                            setUploadedPhotos(prev => [...prev, photoData]);
                            setShowPhotoUpload(false);
                            
                            // Stop the stream
                            stream.getTracks().forEach(track => track.stop());
                          });
                        })
                        .catch(error => {
                          console.error('Camera access denied:', error);
                          // Fallback to file input
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.accept = 'image/*';
                          input.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setUploadedPhotos(prev => [...prev, e.target?.result as string]);
                                setShowPhotoUpload(false);
                              };
                              reader.readAsDataURL(file);
                            }
                          };
                          input.click();
                        });
                    } else {
                      // Fallback to file input
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            setUploadedPhotos(prev => [...prev, e.target?.result as string]);
                            setShowPhotoUpload(false);
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      input.click();
                    }
                  }}
                  className="flex-1"
                >
                  Capture
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default VenueDetails;
