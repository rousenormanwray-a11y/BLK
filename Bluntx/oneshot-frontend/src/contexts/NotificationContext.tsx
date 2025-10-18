import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';

export interface Notification {
  id: string;
  type: 'tournament' | 'match' | 'crew' | 'invitation' | 'achievement' | 'system';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  created_at: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  action_url?: string;
  action_text?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'read' | 'created_at'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  removeNotification: (notificationId: string) => void;
  clearAllNotifications: () => void;
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');

  // Calculate unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  // Add notification
  const addNotification = (notification: Omit<Notification, 'id' | 'read' | 'created_at'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      read: false,
      created_at: new Date().toISOString(),
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: newNotification.id,
      });
    }

    // Auto-remove low priority notifications after 10 seconds
    if (notification.priority === 'low') {
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, 10000);
    }
  };

  // Mark notification as read
  const markAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  // Remove notification
  const removeNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Simulate real-time notifications (in a real app, this would be WebSocket or SSE)
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate random tournament notifications
      if (Math.random() < 0.1) { // 10% chance every 5 seconds
        const tournamentEvents = [
          {
            type: 'tournament' as const,
            title: 'Tournament Update',
            message: 'New match has started in "Summer Championship"',
            priority: 'medium' as const,
            action_url: '/tournaments',
            action_text: 'View Tournament'
          },
          {
            type: 'match' as const,
            title: 'Match Result',
            message: 'Crew "Sharks" defeated "Eagles" 8-5',
            priority: 'medium' as const,
            action_url: '/matches',
            action_text: 'View Match'
          },
          {
            type: 'crew' as const,
            title: 'Crew Invitation',
            message: 'You have been invited to join "Pool Masters"',
            priority: 'high' as const,
            action_url: '/crews',
            action_text: 'View Invitation'
          },
          {
            type: 'achievement' as const,
            title: 'Achievement Unlocked',
            message: 'You earned the "Tournament Champion" badge!',
            priority: 'medium' as const,
            action_url: '/profile',
            action_text: 'View Profile'
          }
        ];

        const randomEvent = tournamentEvents[Math.floor(Math.random() * tournamentEvents.length)];
        addNotification(randomEvent);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Load notifications from API
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        setConnectionStatus('connecting');
        const response = await apiService.getNotifications();
        if (response.success && response.data) {
          setNotifications(response.data);
          setIsConnected(true);
          setConnectionStatus('connected');
        }
      } catch (error) {
        console.error('Failed to load notifications:', error);
        setConnectionStatus('error');
        setIsConnected(false);
      }
    };

    loadNotifications();
  }, []);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications,
    isConnected,
    connectionStatus,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
