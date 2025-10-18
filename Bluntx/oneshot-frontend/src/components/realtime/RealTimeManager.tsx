import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, ChartBar, ChatCircle, CheckCircle, UserCircle, WifiHigh, Clock, WifiSlash, XCircle, Question, Target, Calendar, Trophy, User, Gear, Shield, Warning } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface WebSocketConnection {
  id: string;
  status: 'connected' | 'disconnected' | 'connecting' | 'error';
  url: string;
  last_connected: string;
  reconnect_attempts: number;
  messages_sent: number;
  messages_received: number;
}

interface Notification {
  id: string;
  type: 'challenge' | 'booking' | 'tournament' | 'friend' | 'system';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  metadata?: {
    [key: string]: any;
  };
}

interface ChatMessage {
  id: string;
  user_id: string;
  chat_id: string;
  message: string;
  message_type: 'text' | 'image' | 'file' | 'system';
  created_at: string;
  user: {
    id: string;
    nickname: string;
    avatar?: string;
  };
}

interface RealTimeStats {
  active_connections: number;
  total_messages: number;
  notifications_sent: number;
  average_response_time: number;
  uptime: number;
  error_rate: number;
}

const RealTimeManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'connections' | 'notifications' | 'chat' | 'stats'>('connections');
  const [wsConnections, setWsConnections] = useState<WebSocketConnection[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();

  // Fetch real-time statistics
  const { data: realTimeStats, isLoading: statsLoading } = useQuery({
    queryKey: ['realtime-stats'],
    queryFn: () => apiService.get('/admin/realtime/stats'),
    select: (response) => response.data?.stats,
    refetchInterval: 5000 // Refresh every 5 seconds
  });

  // Fetch notifications
  const { data: userNotifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['user-notifications'],
    queryFn: () => apiService.get('/notifications'),
    select: (response) => response.data?.notifications || []
  });

  // Fetch chat messages
  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['chat-messages'],
    queryFn: () => apiService.get('/chat/messages'),
    select: (response) => response.data?.messages || []
  });

  // Mark notification as read
  const markNotificationReadMutation = useMutation({
    mutationFn: (notificationId: string) => apiService.put(`/notifications/${notificationId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
    }
  });

  // Send chat message
  const sendMessageMutation = useMutation({
    mutationFn: (messageData: { chat_id: string; message: string; message_type?: string }) => 
      apiService.post('/chat/messages', messageData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-messages'] });
    }
  });

  // Initialize WebSocket connection
  useEffect(() => {
    const initializeWebSocket = () => {
      try {
        setConnectionStatus('connecting');
        const ws = new WebSocket('ws://localhost:6001');
        
        ws.onopen = () => {
          console.log('WebSocket connected');
          setIsConnected(true);
          setConnectionStatus('connected');
        };

        ws.onmessage = (event) => {
          const data = JSON.parse(event.data);
          handleWebSocketMessage(data);
        };

        ws.onclose = () => {
          console.log('WebSocket disconnected');
          setIsConnected(false);
          setConnectionStatus('disconnected');
          // Attempt to reconnect after 3 seconds
          setTimeout(initializeWebSocket, 3000);
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          setConnectionStatus('disconnected');
        };

        wsRef.current = ws;
      } catch (error) {
        console.error('Failed to initialize WebSocket:', error);
        setConnectionStatus('disconnected');
      }
    };

    initializeWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case 'notification':
        setNotifications(prev => [data.notification, ...prev]);
        break;
      case 'chat_message':
        setChatMessages(prev => [...prev, data.message]);
        break;
      case 'connection_update':
        setWsConnections(prev => 
          prev.map(conn => 
            conn.id === data.connection_id 
              ? { ...conn, status: data.status, last_connected: new Date().toISOString() }
              : conn
          )
        );
        break;
      default:
        console.log('Unknown message type:', data.type);
    }
  };

  const sendWebSocketMessage = (type: string, payload: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, ...payload }));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-400';
      case 'connecting': return 'text-yellow-400';
      case 'disconnected': return 'text-red-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return WifiHigh;
      case 'connecting': return Clock;
      case 'disconnected': return WifiSlash;
      case 'error': return XCircle;
      default: return Question;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'challenge': return Target;
      case 'booking': return Calendar;
      case 'tournament': return Trophy;
      case 'friend': return User;
      case 'system': return Gear;
      default: return Bell;
    }
  };

  const renderStatsCard = (title: string, value: string | number, icon: React.ComponentType<any>, color: string = 'text-white') => (
    <GlassCard className="p-6 text-center">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
        {React.createElement(icon, { className: "w-6 h-6 text-white" })}
      </div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-oneshot-text-muted">{title}</div>
    </GlassCard>
  );

  const renderConnectionCard = (connection: WebSocketConnection) => {
    const StatusIcon = getStatusIcon(connection.status);
    const statusColor = getStatusColor(connection.status);
    
    return (
      <GlassCard key={connection.id} className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-6 h-6 ${statusColor}`} />
            <div>
              <h4 className="font-semibold text-white">Connection #{connection.id.slice(-8)}</h4>
              <p className="text-sm text-oneshot-text-muted">{connection.url}</p>
              <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                <span>Last connected: {formatDate(connection.last_connected)}</span>
                <span>Reconnects: {connection.reconnect_attempts}</span>
                <span>Messages: {connection.messages_sent}/{connection.messages_received}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={connection.status === 'connected' ? 'success' : connection.status === 'connecting' ? 'warning' : 'danger'}
              className="text-xs"
            >
              {connection.status}
            </PremiumBadge>
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderNotificationCard = (notification: Notification) => {
    const NotificationIcon = getNotificationIcon(notification.type);
    
    return (
      <GlassCard key={notification.id} className={`p-4 ${!notification.is_read ? 'border-l-4 border-l-oneshot-primary' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <NotificationIcon className="w-6 h-6 text-oneshot-primary" />
            <div>
              <h4 className="font-semibold text-white">{notification.title}</h4>
              <p className="text-sm text-oneshot-text-muted">{notification.message}</p>
              <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                <span>{formatDate(notification.created_at)}</span>
                <span>{formatTime(notification.created_at)}</span>
                <span className="capitalize">{notification.type}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {!notification.is_read && (
              <PremiumBadge variant="primary" className="text-xs">
                New
              </PremiumBadge>
            )}
            
            {!notification.is_read && (
              <AnimatedButton
                variant="primary"
                onClick={() => markNotificationReadMutation.mutate(notification.id)}
                className="px-2 py-1 text-xs"
                disabled={markNotificationReadMutation.isPending}
              >
                <CheckCircle className="w-3 h-3" />
              </AnimatedButton>
            )}
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderChatMessage = (message: ChatMessage) => (
    <GlassCard key={message.id} className="p-4">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
          {message.user.avatar ? (
            <img 
              src={message.user.avatar} 
              alt={message.user.nickname}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <UserCircle className="w-6 h-6 text-white" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <h4 className="font-semibold text-white">{message.user.nickname}</h4>
            <span className="text-xs text-oneshot-text-muted">
              {formatTime(message.created_at)}
            </span>
          </div>
          <p className="text-sm text-oneshot-text-muted mt-1">{message.message}</p>
        </div>
      </div>
    </GlassCard>
  );

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Real-time Features Manager</h1>
              <p className="text-oneshot-text-muted">Monitor WebSocket connections, notifications, and chat</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className={`text-2xl font-bold ${getStatusColor(connectionStatus)}`}>
                  {connectionStatus}
                </div>
                <div className="text-sm text-oneshot-text-muted">WebSocket Status</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{notifications.length}</div>
                <div className="text-sm text-oneshot-text-muted">Active Notifications</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'connections', label: 'Connections', icon: WifiHigh },
            { key: 'notifications', label: 'Notifications', icon: Bell },
            { key: 'chat', label: 'Chat', icon: ChatCircle },
            { key: 'stats', label: 'Statistics', icon: ChartBar }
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
          {activeTab === 'connections' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">WebSocket Connections</h3>
              <div className="space-y-4">
                {wsConnections.length > 0 ? (
                  wsConnections.map(renderConnectionCard)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <WifiHigh className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Active Connections</h4>
                    <p className="text-oneshot-text-muted">WebSocket connections will appear here when established.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Real-time Notifications</h3>
              <div className="space-y-4">
                {notifications.length > 0 ? (
                  notifications.map(renderNotificationCard)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <Bell className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Notifications</h4>
                    <p className="text-oneshot-text-muted">Real-time notifications will appear here.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Real-time Chat</h3>
              <div className="space-y-4">
                {chatMessages.length > 0 ? (
                  chatMessages.map(renderChatMessage)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <ChatCircle className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Chat Messages</h4>
                    <p className="text-oneshot-text-muted">Real-time chat messages will appear here.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Real-time Statistics</h3>
              {realTimeStats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {renderStatsCard('Active Connections', realTimeStats.active_connections, WifiHigh, 'text-green-400')}
                  {renderStatsCard('Total Messages', realTimeStats.total_messages, ChatCircle, 'text-blue-400')}
                  {renderStatsCard('Notifications Sent', realTimeStats.notifications_sent, Bell, 'text-purple-400')}
                  {renderStatsCard('Avg Response Time', `${realTimeStats.average_response_time}ms`, Clock, 'text-orange-400')}
                  {renderStatsCard('Uptime', `${realTimeStats.uptime}%`, Shield, 'text-green-400')}
                  {renderStatsCard('Error Rate', `${realTimeStats.error_rate}%`, Warning, 'text-red-400')}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Statistics Available</h4>
                  <p className="text-oneshot-text-muted">Real-time statistics will appear here once the system is active.</p>
                </GlassCard>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RealTimeManager;
