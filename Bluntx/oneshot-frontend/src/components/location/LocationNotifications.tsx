import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Calendar, Clock, Gear, Gift, Heart, MapPin, Plus, Target, Trophy, Users } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface LocationNotification {
  id: string;
  type: 'venue_nearby' | 'player_nearby' | 'event_starting' | 'special_offer' | 'friend_checkin' | 'tournament_reminder' | 'duel_invite' | 'achievement_unlocked';
  title: string;
  message: string;
  data: {
    venue_id?: string;
    player_id?: string;
    event_id?: string;
    offer_id?: string;
    tournament_id?: string;
    duel_id?: string;
    achievement_id?: string;
    distance?: number;
    time_remaining?: number;
    discount?: string;
  };
  priority: 'low' | 'medium' | 'high' | 'urgent';
  is_read: boolean;
  created_at: string;
  expires_at?: string;
  action_required: boolean;
  actions?: Array<{
    id: string;
    label: string;
    type: 'accept' | 'decline' | 'view' | 'join' | 'claim';
    endpoint: string;
  }>;
}

interface NotificationGear {
  venue_nearby: boolean;
  player_nearby: boolean;
  event_starting: boolean;
  special_offer: boolean;
  friend_checkin: boolean;
  tournament_reminder: boolean;
  duel_invite: boolean;
  achievement_unlocked: boolean;
  max_distance: number;
  quiet_hours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  push_notifications: boolean;
  email_notifications: boolean;
  sms_notifications: boolean;
}

interface Geofence {
  id: string;
  name: string;
  type: 'venue' | 'area' | 'custom';
  center: {
    latitude: number;
    longitude: number;
  };
  radius: number;
  is_active: boolean;
  notifications: string[];
  created_at: string;
}

const LocationNotifications: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'notifications' | 'settings' | 'geofences'>('notifications');
  const [showGear, setShowGear] = useState(false);
  const [showGeofenceModal, setShowGeofenceModal] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<LocationNotification | null>(null);
  const [notificationGear, setNotificationGear] = useState<NotificationGear>({
    venue_nearby: true,
    player_nearby: true,
    event_starting: true,
    special_offer: true,
    friend_checkin: true,
    tournament_reminder: true,
    duel_invite: true,
    achievement_unlocked: true,
    max_distance: 10,
    quiet_hours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    },
    push_notifications: true,
    email_notifications: false,
    sms_notifications: false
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

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Fetch notifications
  const { data: notifications, isLoading: loadingNotifications } = useQuery({
    queryKey: ['location-notifications'],
    queryFn: async () => {
      const response = await apiService.get('/notifications/location');
      return response.data || [];
    }
  });

  // Fetch notification settings
  const { data: settings } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: async () => {
      const response = await apiService.get('/notifications/settings');
      return response.data;
    }
  });

  // Fetch geofences
  const { data: geofences } = useQuery({
    queryKey: ['geofences'],
    queryFn: async () => {
      const response = await apiService.get('/geofences');
      return response.data || [];
    }
  });

  // Mark notification as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: string) => apiService.post(`/notifications/${notificationId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['location-notifications'] });
    }
  });

  // Handle notification action mutation
  const handleActionMutation = useMutation({
    mutationFn: ({ notificationId, actionId }: { notificationId: string, actionId: string }) => 
      apiService.post(`/notifications/${notificationId}/actions/${actionId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['location-notifications'] });
    }
  });

  // Update settings mutation
  const updateGearMutation = useMutation({
    mutationFn: (newGear: NotificationGear) => apiService.put('/notifications/settings', newGear),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-settings'] });
    }
  });

  // Create geofence mutation
  const createGeofenceMutation = useMutation({
    mutationFn: (geofence: Omit<Geofence, 'id' | 'created_at'>) => apiService.post('/geofences', geofence),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['geofences'] });
      setShowGeofenceModal(false);
    }
  });

  const handleNotificationAction = (notificationId: string, actionId: string) => {
    handleActionMutation.mutate({ notificationId, actionId });
  };

  const handleMarkAsRead = (notificationId: string) => {
    markAsReadMutation.mutate(notificationId);
  };

  const handleUpdateGear = () => {
    updateGearMutation.mutate(notificationGear);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'venue_nearby': return <MapPin className="w-5 h-5 text-blue-400" />;
      case 'player_nearby': return <Users className="w-5 h-5 text-green-400" />;
      case 'event_starting': return <Calendar className="w-5 h-5 text-purple-400" />;
      case 'special_offer': return <Gift className="w-5 h-5 text-yellow-400" />;
      case 'friend_checkin': return <Heart className="w-5 h-5 text-red-400" />;
      case 'tournament_reminder': return <Trophy className="w-5 h-5 text-orange-400" />;
      case 'duel_invite': return <Target className="w-5 h-5 text-oneshot-primary" />;
      case 'achievement_unlocked': return <Trophy className="w-5 h-5 text-purple-400" />;
      default: return <Bell className="w-5 h-5 text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-red-500 bg-red-500/10';
      case 'high': return 'border-orange-500 bg-orange-500/10';
      case 'medium': return 'border-yellow-500 bg-yellow-500/10';
      case 'low': return 'border-gray-500 bg-gray-500/10';
      default: return 'border-gray-500 bg-gray-500/10';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const renderNotificationCard = (notification: LocationNotification) => (
    <GlassCard 
      key={notification.id} 
      className={`p-4 border-l-4 ${getPriorityColor(notification.priority)} ${!notification.is_read ? 'bg-oneshot-primary/5' : ''}`}
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-1">
          {getNotificationIcon(notification.type)}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-white mb-1">{notification.title}</h3>
              <p className="text-gray-300 text-sm mb-2">{notification.message}</p>
              
              {notification.data.distance && (
                <div className="flex items-center space-x-1 mb-2">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-400">
                    {notification.data.distance < 1 
                      ? `${Math.round(notification.data.distance * 1000)}m away`
                      : `${notification.data.distance.toFixed(1)}km away`
                    }
                  </span>
                </div>
              )}
              
              {notification.data.time_remaining && (
                <div className="flex items-center space-x-1 mb-2">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-400">
                    {notification.data.time_remaining < 60 
                      ? `${notification.data.time_remaining}m remaining`
                      : `${Math.floor(notification.data.time_remaining / 60)}h remaining`
                    }
                  </span>
                </div>
              )}
              
              {notification.data.discount && (
                <PremiumBadge className="bg-green-500/20 text-green-400 text-xs mb-2">
                  {notification.data.discount} OFF
                </PremiumBadge>
              )}
            </div>
            
            <div className="flex flex-col items-end space-y-2">
              <span className="text-xs text-gray-500">{formatTimeAgo(notification.created_at)}</span>
              {!notification.is_read && (
                <div className="w-2 h-2 bg-oneshot-primary rounded-full" />
              )}
            </div>
          </div>
          
          {notification.actions && notification.actions.length > 0 && (
            <div className="flex space-x-2 mt-3">
              {notification.actions.map((action) => (
                <AnimatedButton
                  key={action.id}
                  onClick={() => handleNotificationAction(notification.id, action.id)}
                  size="sm"
                  variant={action.type === 'accept' ? 'primary' : 'secondary'}
                  disabled={handleActionMutation.isPending}
                >
                  {action.label}
                </AnimatedButton>
              ))}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );

  const renderGear = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h2 className="text-xl font-bold text-white mb-4">Notification Types</h2>
        <div className="space-y-4">
          {[
            { key: 'venue_nearby', label: 'Venues Nearby', description: 'Get notified when you\'re near pool halls' },
            { key: 'player_nearby', label: 'Players Nearby', description: 'Find other players in your area' },
            { key: 'event_starting', label: 'Events Starting', description: 'Tournaments and events beginning soon' },
            { key: 'special_offer', label: 'Special Offers', description: 'Deals and promotions at nearby venues' },
            { key: 'friend_checkin', label: 'Friend Check-ins', description: 'When friends check into venues' },
            { key: 'tournament_reminder', label: 'Tournament Reminders', description: 'Upcoming tournament notifications' },
            { key: 'duel_invite', label: 'Duel Invites', description: 'Friendly duel invitations' },
            { key: 'achievement_unlocked', label: 'Achievements', description: 'New achievements and milestones' }
          ].map((setting) => (
            <div key={setting.key} className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">{setting.label}</h3>
                <p className="text-sm text-gray-400">{setting.description}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationGear[setting.key as keyof NotificationGear] as boolean}
                  onChange={(e) => setNotificationGear({
                    ...notificationGear,
                    [setting.key]: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-oneshot-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
              </label>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="text-xl font-bold text-white mb-4">Distance Gear</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Maximum Distance: {notificationGear.max_distance}km
            </label>
            <input
              type="range"
              min="1"
              max="50"
              value={notificationGear.max_distance}
              onChange={(e) => setNotificationGear({
                ...notificationGear,
                max_distance: parseInt(e.target.value)
              })}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="text-xl font-bold text-white mb-4">Quiet Hours</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-white">Enable Quiet Hours</h3>
              <p className="text-sm text-gray-400">Pause notifications during specific times</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notificationGear.quiet_hours.enabled}
                onChange={(e) => setNotificationGear({
                  ...notificationGear,
                  quiet_hours: {
                    ...notificationGear.quiet_hours,
                    enabled: e.target.checked
                  }
                })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-oneshot-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
            </label>
          </div>
          
          {notificationGear.quiet_hours.enabled && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Start Time</label>
                <input
                  type="time"
                  value={notificationGear.quiet_hours.start}
                  onChange={(e) => setNotificationGear({
                    ...notificationGear,
                    quiet_hours: {
                      ...notificationGear.quiet_hours,
                      start: e.target.value
                    }
                  })}
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">End Time</label>
                <input
                  type="time"
                  value={notificationGear.quiet_hours.end}
                  onChange={(e) => setNotificationGear({
                    ...notificationGear,
                    quiet_hours: {
                      ...notificationGear.quiet_hours,
                      end: e.target.value
                    }
                  })}
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                />
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="text-xl font-bold text-white mb-4">Delivery Methods</h2>
        <div className="space-y-4">
          {[
            { key: 'push_notifications', label: 'Push Notifications', description: 'In-app and browser notifications' },
            { key: 'email_notifications', label: 'Email Notifications', description: 'Receive updates via email' },
            { key: 'sms_notifications', label: 'SMS Notifications', description: 'Text message alerts' }
          ].map((method) => (
            <div key={method.key} className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">{method.label}</h3>
                <p className="text-sm text-gray-400">{method.description}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationGear[method.key as keyof NotificationGear] as boolean}
                  onChange={(e) => setNotificationGear({
                    ...notificationGear,
                    [method.key]: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-oneshot-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
              </label>
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="flex justify-end">
        <AnimatedButton
          onClick={handleUpdateGear}
          disabled={updateGearMutation.isPending}
        >
          {updateGearMutation.isPending ? 'Saving...' : 'Save Gear'}
        </AnimatedButton>
      </div>
    </div>
  );

  const renderGeofences = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Geofences</h2>
        <AnimatedButton
          onClick={() => setShowGeofenceModal(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Geofence</span>
        </AnimatedButton>
      </div>

      {geofences?.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <Target className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Geofences Set</h3>
          <p className="text-gray-400 mb-4">Create custom location-based notification zones.</p>
          <AnimatedButton onClick={() => setShowGeofenceModal(true)}>
            Create First Geofence
          </AnimatedButton>
        </GlassCard>
      ) : (
        geofences?.map((geofence: Geofence) => (
          <GlassCard key={geofence.id} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-white">{geofence.name}</h3>
                <p className="text-sm text-gray-400">
                  {geofence.type} • {geofence.radius}m radius
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {geofence.notifications.map((notification, index) => (
                    <PremiumBadge key={index} className="bg-blue-500/20 text-blue-400 text-xs">
                      {notification}
                    </PremiumBadge>
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <PremiumBadge className={geofence.is_active ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                  {geofence.is_active ? 'Active' : 'Inactive'}
                </PremiumBadge>
                <AnimatedButton size="sm" variant="secondary">
                  Edit
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Location Notifications</h1>
            <p className="text-gray-400">Stay connected with location-based alerts</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowGear(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Gear className="w-5 h-5" />
              <span>Gear</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'settings', label: 'Gear', icon: Gear },
            { id: 'geofences', label: 'Geofences', icon: Target }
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
          {activeTab === 'notifications' && (
            <>
              {loadingNotifications ? (
                <div className="flex justify-center py-12">
                  <PremiumLoadingSpinner />
                </div>
              ) : notifications?.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <Bell className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Notifications</h3>
                  <p className="text-gray-400">Location-based notifications will appear here.</p>
                </GlassCard>
              ) : (
                <div className="space-y-4">
                  {notifications?.map(renderNotificationCard)}
                </div>
              )}
            </>
          )}

          {activeTab === 'settings' && renderGear()}
          {activeTab === 'geofences' && renderGeofences()}
        </div>
      </div>
    </div>
  );
};

export default LocationNotifications;
