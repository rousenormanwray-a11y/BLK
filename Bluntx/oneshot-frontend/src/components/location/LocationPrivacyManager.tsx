import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, ChartBar, Clock, Download, Eye, EyeSlash, MapPin, Gear, Shield, Target, Trash, Trophy, Buildings, Users, Globe, Question, Bell, Gift } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface LocationPrivacyGear {
  show_location: boolean;
  show_precise_location: boolean;
  show_to_friends_only: boolean;
  show_to_crews_only: boolean;
  show_to_public: boolean;
  location_history_enabled: boolean;
  location_history_retention_days: number;
  share_with_venues: boolean;
  share_with_tournaments: boolean;
  share_with_challenges: boolean;
  geofencing_enabled: boolean;
  geofencing_radius_km: number;
  location_notifications: {
    nearby_players: boolean;
    nearby_venues: boolean;
    nearby_events: boolean;
    location_based_offers: boolean;
  };
}

interface LocationHistoryEntry {
  id: string;
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
  country: string;
  venue_name?: string;
  venue_id?: string;
  activity_type: 'checkin' | 'booking' | 'challenge' | 'tournament' | 'visit' | 'passive';
  timestamp: string;
  duration_minutes?: number;
  is_shared: boolean;
  shared_with: string[];
}

interface LocationStats {
  total_locations: number;
  unique_venues: number;
  total_time_spent: number;
  most_visited_venue: {
    name: string;
    visits: number;
    total_time: number;
  };
  location_accuracy: number;
  privacy_score: number;
}

const LocationPrivacyManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'settings' | 'history' | 'stats' | 'geofencing'>('settings');
  const [showAdvancedGear, setShowAdvancedGear] = useState(false);
  const queryClient = useQueryClient();

  // Fetch location privacy settings
  const { data: privacyGear, isLoading: settingsLoading, refetch: refetchGear } = useQuery({
    queryKey: ['location-privacy-settings'],
    queryFn: () => apiService.get('/location/privacy-settings'),
    select: (data: any) => data.data?.settings
  });

  // Fetch location history
  const { data: locationHistory, isLoading: historyLoading, refetch: refetchHistory } = useQuery({
    queryKey: ['location-history'],
    queryFn: () => apiService.get('/location/history'),
    select: (data: any) => data.data?.history || []
  });

  // Fetch location statistics
  const { data: locationStats, isLoading: statsLoading } = useQuery({
    queryKey: ['location-stats'],
    queryFn: () => apiService.get('/location/stats'),
    select: (data: any) => data.data?.stats
  });

  // Update privacy settings
  const updatePrivacyGearMutation = useMutation({
    mutationFn: (settings: Partial<LocationPrivacyGear>) => apiService.post('/location/privacy-settings', settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['location-privacy-settings'] });
      queryClient.invalidateQueries({ queryKey: ['location-stats'] });
    }
  });

  // Toggle location privacy
  const toggleLocationPrivacyMutation = useMutation({
    mutationFn: () => apiService.post('/location/toggle-privacy'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['location-privacy-settings'] });
      queryClient.invalidateQueries({ queryKey: ['location-stats'] });
    }
  });

  // Delete location history entry
  const deleteLocationEntryMutation = useMutation({
    mutationFn: (entryId: string) => apiService.delete(`/location/history/${entryId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['location-history'] });
      queryClient.invalidateQueries({ queryKey: ['location-stats'] });
    }
  });

  // Clear all location history
  const clearLocationHistoryMutation = useMutation({
    mutationFn: () => apiService.delete('/location/history/clear'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['location-history'] });
      queryClient.invalidateQueries({ queryKey: ['location-stats'] });
    }
  });

  // Export location data
  const exportLocationDataMutation = useMutation({
    mutationFn: () => apiService.get('/location/export'),
    onSuccess: (data) => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `location-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'checkin': return <MapPin className="w-4 h-4 text-blue-400" />;
      case 'booking': return <Calendar className="w-4 h-4 text-green-400" />;
      case 'challenge': return <Target className="w-4 h-4 text-purple-400" />;
      case 'tournament': return <Trophy className="w-4 h-4 text-yellow-400" />;
      case 'visit': return <Eye className="w-4 h-4 text-orange-400" />;
      case 'passive': return <Clock className="w-4 h-4 text-gray-400" />;
      default: return <MapPin className="w-4 h-4 text-gray-400" />;
    }
  };

  const getPrivacyLevel = (settings: LocationPrivacyGear) => {
    if (!settings.show_location) return { level: 'Private', color: 'text-red-400', icon: Lock };
    if (settings.show_to_friends_only) return { level: 'Friends Only', color: 'text-yellow-400', icon: Users };
    if (settings.show_to_crews_only) return { level: 'Crews Only', color: 'text-blue-400', icon: Users };
    if (settings.show_to_public) return { level: 'Public', color: 'text-green-400', icon: Globe };
    return { level: 'Custom', color: 'text-purple-400', icon: Gear };
  };

  const renderPrivacySetting = (
    key: keyof LocationPrivacyGear,
    label: string,
    description: string,
    icon: React.ComponentType<any>
  ) => (
    <div key={key} className="flex items-center justify-between p-4 bg-oneshot-card rounded-lg">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
          {React.createElement(icon, { className: "w-5 h-5 text-white" })}
        </div>
        <div>
          <h4 className="font-semibold text-white">{label}</h4>
          <p className="text-sm text-oneshot-text-muted">{description}</p>
        </div>
      </div>
      
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={privacyGear?.[key] as boolean || false}
          onChange={(e) => updatePrivacyGearMutation.mutate({ [key]: e.target.checked })}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-oneshot-card peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-oneshot-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
      </label>
    </div>
  );

  const renderLocationHistoryEntry = (entry: LocationHistoryEntry) => (
    <GlassCard key={entry.id} className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {getActivityIcon(entry.activity_type)}
          <div>
            <h4 className="font-semibold text-white">
              {entry.venue_name || entry.address}
            </h4>
            <p className="text-sm text-oneshot-text-muted">
              {entry.city}, {entry.state}
            </p>
            <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
              <span>{formatDate(entry.timestamp)}</span>
              <span>{formatTime(entry.timestamp)}</span>
              {entry.duration_minutes && (
                <span>Duration: {formatDuration(entry.duration_minutes)}</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {entry.is_shared && (
            <PremiumBadge variant="success" className="text-xs">
              Shared
            </PremiumBadge>
          )}
          
          <AnimatedButton
            variant="danger"
            onClick={() => deleteLocationEntryMutation.mutate(entry.id)}
            className="px-2 py-1 text-xs"
            disabled={deleteLocationEntryMutation.isPending}
          >
            <Trash className="w-3 h-3" />
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  );

  if (settingsLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  const privacyLevel = privacyGear ? getPrivacyLevel(privacyGear) : { level: 'Unknown', color: 'text-gray-400', icon: Question };

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Location Privacy</h1>
              <p className="text-oneshot-text-muted">Control how your location data is shared and used</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className={`text-2xl font-bold ${privacyLevel.color}`}>{privacyLevel.level}</div>
                <div className="text-sm text-oneshot-text-muted">Privacy Level</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{locationStats?.privacy_score || 0}%</div>
                <div className="text-sm text-oneshot-text-muted">Privacy Score</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Privacy Toggle */}
        <GlassCard className="p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                {React.createElement(privacyLevel.icon as any, { className: "w-6 h-6 text-white" })}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Location Sharing</h3>
                <p className="text-oneshot-text-muted">
                  {privacyGear?.show_location ? 'Your location is currently visible' : 'Your location is currently hidden'}
                </p>
              </div>
            </div>
            
            <AnimatedButton
              variant={privacyGear?.show_location ? 'danger' : 'primary'}
              onClick={() => toggleLocationPrivacyMutation.mutate()}
              disabled={toggleLocationPrivacyMutation.isPending}
            >
              {privacyGear?.show_location ? (
                <>
                  <EyeSlash className="w-4 h-4 mr-2" />
                  Hide Location
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 mr-2" />
                  Show Location
                </>
              )}
            </AnimatedButton>
          </div>
        </GlassCard>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'settings', label: 'Privacy Gear', icon: Shield },
            { key: 'history', label: 'Location History', icon: Clock },
            { key: 'stats', label: 'Statistics', icon: ChartBar },
            { key: 'geofencing', label: 'Geofencing', icon: MapPin }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Basic Privacy Gear */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Basic Privacy Gear</h3>
                <div className="space-y-3">
                  {renderPrivacySetting(
                    'show_location',
                    'Show Location',
                    'Allow other users to see your current location',
                    MapPin
                  )}
                  
                  {renderPrivacySetting(
                    'show_precise_location',
                    'Precise Location',
                    'Show exact coordinates instead of general area',
                    Target
                  )}
                  
                  {renderPrivacySetting(
                    'show_to_friends_only',
                    'Friends Only',
                    'Only show location to your friends',
                    Users
                  )}
                  
                  {renderPrivacySetting(
                    'show_to_crews_only',
                    'Crews Only',
                    'Only show location to your crew members',
                    Users
                  )}
                  
                  {renderPrivacySetting(
                    'show_to_public',
                    'Public',
                    'Show location to all users',
                    Globe
                  )}
                </div>
              </div>

              {/* Advanced Gear */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Advanced Gear</h3>
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowAdvancedGear(!showAdvancedGear)}
                    className="px-3 py-1 text-sm"
                  >
                    <Gear className="w-4 h-4 mr-1" />
                    {showAdvancedGear ? 'Hide' : 'Show'} Advanced
                  </AnimatedButton>
                </div>
                
                {showAdvancedGear && (
                  <div className="space-y-3">
                    {renderPrivacySetting(
                      'location_history_enabled',
                      'Location History',
                      'Keep a record of your location history',
                      Clock
                    )}
                    
                    {renderPrivacySetting(
                      'share_with_venues',
                      'Share with Venues',
                      'Allow venues to see when you\'re nearby',
                      Buildings
                    )}
                    
                    {renderPrivacySetting(
                      'share_with_tournaments',
                      'Share with Tournaments',
                      'Share location for tournament participation',
                      Trophy
                    )}
                    
                    {renderPrivacySetting(
                      'share_with_challenges',
                      'Share with Challenges',
                      'Share location for challenge participation',
                      Target
                    )}
                    
                    {renderPrivacySetting(
                      'geofencing_enabled',
                      'Geofencing',
                      'Enable location-based notifications',
                      Bell
                    )}
                  </div>
                )}
              </div>

              {/* Notification Gear */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Location Notifications</h3>
                <div className="space-y-3">
                  {renderPrivacySetting(
                    'location_notifications.nearby_players' as any,
                    'Nearby Players',
                    'Get notified when friends are nearby',
                    Users
                  )}
                  
                  {renderPrivacySetting(
                    'location_notifications.nearby_venues' as any,
                    'Nearby Venues',
                    'Get notified about nearby pool venues',
                    Buildings
                  )}
                  
                  {renderPrivacySetting(
                    'location_notifications.nearby_events' as any,
                    'Nearby Events',
                    'Get notified about nearby tournaments and events',
                    Calendar
                  )}
                  
                  {renderPrivacySetting(
                    'location_notifications.location_based_offers' as any,
                    'Location Offers',
                    'Get location-based deals and offers',
                    Gift
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Location History</h3>
                <div className="flex items-center space-x-2">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => exportLocationDataMutation.mutate()}
                    className="px-3 py-1 text-sm"
                    disabled={exportLocationDataMutation.isPending}
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Export
                  </AnimatedButton>
                  
                  <AnimatedButton
                    variant="danger"
                    onClick={() => clearLocationHistoryMutation.mutate()}
                    className="px-3 py-1 text-sm"
                    disabled={clearLocationHistoryMutation.isPending}
                  >
                    <Trash className="w-4 h-4 mr-1" />
                    Clear All
                  </AnimatedButton>
                </div>
              </div>
              
              {historyLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : locationHistory && locationHistory.length > 0 ? (
                <div className="space-y-3">
                  {locationHistory.map(renderLocationHistoryEntry)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Clock className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Location History</h4>
                  <p className="text-oneshot-text-muted">Your location history will appear here once you start using location features.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Location Statistics</h3>
              {statsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : locationStats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{locationStats.total_locations}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Locations</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Buildings className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{locationStats.unique_venues}</div>
                    <div className="text-sm text-oneshot-text-muted">Unique Venues</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{formatDuration(locationStats.total_time_spent)}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Time</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{locationStats.location_accuracy}%</div>
                    <div className="text-sm text-oneshot-text-muted">Accuracy</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{locationStats.privacy_score}%</div>
                    <div className="text-sm text-oneshot-text-muted">Privacy Score</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{locationStats.most_visited_venue.visits}</div>
                    <div className="text-sm text-oneshot-text-muted">Most Visited</div>
                  </GlassCard>
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Statistics Available</h4>
                  <p className="text-oneshot-text-muted">Location statistics will appear here once you start using location features.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'geofencing' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Geofencing Gear</h3>
              <GlassCard className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-white">Geofencing Radius</h4>
                      <p className="text-sm text-oneshot-text-muted">
                        Set the radius for location-based notifications (in kilometers)
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="0.5"
                        max="10"
                        step="0.5"
                        value={privacyGear?.geofencing_radius_km || 2}
                        onChange={(e) => updatePrivacyGearMutation.mutate({ geofencing_radius_km: parseFloat(e.target.value) })}
                        className="w-32"
                      />
                      <span className="text-white font-semibold w-12">
                        {privacyGear?.geofencing_radius_km || 2} km
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-white">Location History Retention</h4>
                      <p className="text-sm text-oneshot-text-muted">
                        How long to keep your location history (in days)
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <select
                        value={privacyGear?.location_history_retention_days || 30}
                        onChange={(e) => updatePrivacyGearMutation.mutate({ location_history_retention_days: parseInt(e.target.value) })}
                        className="px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-white"
                      >
                        <option value={7}>7 days</option>
                        <option value={30}>30 days</option>
                        <option value={90}>90 days</option>
                        <option value={365}>1 year</option>
                        <option value={-1}>Forever</option>
                      </select>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationPrivacyManager;

