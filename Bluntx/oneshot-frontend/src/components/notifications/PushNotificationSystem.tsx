import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  Gear, 
  Check, 
  Eye, 
  MessageSquare,
  Trophy,
  Target,
  User,
  Clock,
  Search,
  Plus,
  Trash2,
  Award,
  Gift
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'challenge' | 'win' | 'message' | 'social' | 'system' | 'promotion' | 'reminder' | 'achievement';
  title: string;
  message: string;
  data: Record<string, any>;
  is_read: boolean;
  is_sent: boolean;
  scheduled_at?: string;
  sent_at?: string;
  created_at: string;
  user_id: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  channels: ('push' | 'email' | 'sms' | 'in_app')[];
  image_url?: string;
  action_url?: string;
  expires_at?: string;
}

interface NotificationGear {
  id: string;
  user_id: string;
  challenge_notifications: boolean;
  win_notifications: boolean;
  message_notifications: boolean;
  social_notifications: boolean;
  system_notifications: boolean;
  promotion_notifications: boolean;
  reminder_notifications: boolean;
  achievement_notifications: boolean;
  push_enabled: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
  in_app_enabled: boolean;
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
  timezone: string;
  language: string;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  badge_enabled: boolean;
}

interface PushNotificationSystemProps {
  className?: string;
}

const PushNotificationSystem: React.FC<PushNotificationSystemProps> = ({ className = '' }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setGear] = useState<NotificationGear | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'sent' | 'scheduled'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showGearModal, setShowGearModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Fetch real data from APIs
  const { data: notificationsData, isLoading: notificationsLoading, refetch: refetchNotifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiService.getNotifications(),
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  const { data: settingsData, isLoading: settingsLoading, refetch: refetchGear } = useQuery({
    queryKey: ['notificationGear'],
    queryFn: () => apiService.get('/notifications/settings'),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update state when data is fetched
  useEffect(() => {
    if (notificationsData?.success && notificationsData?.data) {
      setNotifications(notificationsData.data);
    }
  }, [notificationsData]);

  useEffect(() => {
    if (settingsData?.success && settingsData?.data) {
      setGear(settingsData.data);
    }
  }, [settingsData]);

  useEffect(() => {
    if (!notificationsLoading && !settingsLoading) {
      setIsLoading(false);
    }
  }, [notificationsLoading, settingsLoading]);

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'unread' && !notification.is_read) ||
                      (activeTab === 'sent' && notification.is_sent) ||
                      (activeTab === 'scheduled' && notification.scheduled_at && !notification.is_sent);
    
    const matchesType = filterType === 'all' || notification.type === filterType;

    return matchesSearch && matchesTab && matchesType;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'challenge': return <Target className="w-4 h-4 text-blue-600" />;
      case 'win': return <Trophy className="w-4 h-4 text-yellow-600" />;
      case 'message': return <MessageSquare className="w-4 h-4 text-green-600" />;
      case 'social': return <User className="w-4 h-4 text-purple-600" />;
      case 'system': return <Gear className="w-4 h-4 text-gray-600" />;
      case 'promotion': return <Gift className="w-4 h-4 text-pink-600" />;
      case 'reminder': return <Clock className="w-4 h-4 text-orange-600" />;
      case 'achievement': return <Award className="w-4 h-4 text-indigo-600" />;
      default: return <Bell className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'urgent': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const response = await apiService.markNotificationAsRead(notificationId);
      if (response?.success) {
        setNotifications(prev => 
          prev.map(notification => 
            notification.id === notificationId 
              ? { ...notification, is_read: true }
              : notification
          )
        );
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await apiService.markAllNotificationsAsRead();
      if (response?.success) {
        setNotifications(prev => 
          prev.map(notification => ({ ...notification, is_read: true }))
        );
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      const response = await apiService.deleteNotification(notificationId);
      if (response?.success) {
        setNotifications(prev => 
          prev.filter(notification => notification.id !== notificationId)
        );
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${className}`}>
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          <p className="text-gray-600">Loading notification system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Bell className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Push Notifications</h1>
                <p className="text-sm text-gray-500">Manage notifications and settings</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowGearModal(true)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <Gear className="w-4 h-4 mr-2" />
                Gear
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Notifications List */}
          <div className="lg:col-span-3">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search notifications..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="all">All Types</option>
                    <option value="challenge">Challenge</option>
                    <option value="win">Win</option>
                    <option value="message">Message</option>
                    <option value="social">Social</option>
                    <option value="system">System</option>
                    <option value="promotion">Promotion</option>
                    <option value="reminder">Reminder</option>
                    <option value="achievement">Achievement</option>
                  </select>
                </div>
                <div className="flex items-end space-x-2">
                  <button
                    onClick={markAllAsRead}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Mark All Read
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm border mb-6">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8 px-6">
                  {[
                    { key: 'all', label: 'All', count: notifications.length },
                    { key: 'unread', label: 'Unread', count: notifications.filter(n => !n.is_read).length },
                    { key: 'sent', label: 'Sent', count: notifications.filter(n => n.is_sent).length },
                    { key: 'scheduled', label: 'Scheduled', count: notifications.filter(n => n.scheduled_at && !n.is_sent).length }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab.key
                          ? 'border-green-500 text-green-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab.label}
                      <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                        activeTab === tab.key
                          ? 'bg-green-100 text-green-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Notifications List */}
            <div className="space-y-4">
              {filteredNotifications.map((notification) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow ${
                    !notification.is_read ? 'border-l-4 border-l-green-500' : ''
                  }`}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(notification.type)}
                            <span className="text-sm text-gray-500 capitalize">
                              {notification.type}
                            </span>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(notification.priority)}`}>
                            {notification.priority}
                          </span>
                          {!notification.is_read && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              New
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">{notification.title}</h3>
                        <p className="text-gray-600 text-sm mb-3">{notification.message}</p>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>
                                {notification.sent_at 
                                  ? `Sent ${formatDate(notification.sent_at)}`
                                  : notification.scheduled_at 
                                    ? `Scheduled ${formatDate(notification.scheduled_at)}`
                                    : `Created ${formatDate(notification.created_at)}`
                                }
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Bell className="w-4 h-4" />
                              <span>{notification.channels.join(', ')}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {!notification.is_read && (
                              <button
                                onClick={() => markAsRead(notification.id)}
                                className="text-green-600 hover:text-green-800"
                                title="Mark as read"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => deleteNotification(notification.id)}
                              className="text-red-600 hover:text-red-800"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Gear Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-6 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Quick Gear</h2>
              </div>
              <div className="p-6 space-y-4">
                {settings && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Push Notifications</span>
                      <button
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.push_enabled ? 'bg-green-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.push_enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Email Notifications</span>
                      <button
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.email_enabled ? 'bg-green-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.email_enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Sound</span>
                      <button
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.sound_enabled ? 'bg-green-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.sound_enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Vibration</span>
                      <button
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.vibration_enabled ? 'bg-green-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.vibration_enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PushNotificationSystem;
