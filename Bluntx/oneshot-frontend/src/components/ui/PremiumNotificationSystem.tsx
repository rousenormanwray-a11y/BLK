import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Warning, Info, Bell } from 'phosphor-react';

// Nigerian-themed notification messages
const nigerianNotificationMessages = {
  success: {
    win: "You Don Win! 🏆",
    achievement: "Achievement Unlocked! ⭐",
    levelUp: "Level Up! 🚀",
    friendAdded: "Friend Added! 👥",
    bookingConfirmed: "Booking Confirmed! 📅",
    walletTopped: "Wallet Topped Up! 💰",
    challengeAccepted: "Challenge Accepted! 🎯",
    generic: "Success! ✅"
  },
  error: {
    network: "Network Wahala! 📶",
    server: "Server Don Japa! 🔧",
    validation: "Something No Correct! ❌",
    unauthorized: "You No Get Access! 🔒",
    notFound: "E No Dey Here! 🔍",
    generic: "Error! ❌"
  },
  warning: {
    lowBalance: "Low Balance! 💸",
    connection: "Connection Issues! 📡",
    maintenance: "Maintenance Mode! 🔧",
    generic: "Warning! ⚠️"
  },
  info: {
    update: "App Updated! 📱",
    feature: "New Feature! 🆕",
    reminder: "Reminder! ⏰",
    tip: "Pro Tip! 💡",
    generic: "Info! ℹ️"
  }
};

// Notification types
export type NotificationType = 'success' | 'error' | 'warning' | 'info';
export type NotificationVariant = 'toast' | 'banner' | 'modal' | 'inline';

// Notification interface
export interface Notification {
  id: string;
  type: NotificationType;
  variant: NotificationVariant;
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  onClose?: () => void;
  persistent?: boolean;
}

// Notification context
interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => string;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Notification provider
export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((notification: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification: Notification = {
      id,
      duration: 5000,
      ...notification
    };

    setNotifications(prev => [...prev, newNotification]);

    // Auto-remove notification after duration
    if (!notification.persistent && newNotification.duration) {
      setTimeout(() => {
        removeNotification(id);
      }, newNotification.duration);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider value={{
      notifications,
      addNotification,
      removeNotification,
      clearAllNotifications
    }}>
      {children}
      <NotificationContainer />
    </NotificationContext.Provider>
  );
};

// Hook to use notifications
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// Nigerian Toast Notification Component
export const NigerianToast: React.FC<{
  notification: Notification;
  onClose: () => void;
}> = ({ notification, onClose }) => {
  const getTypeStyles = () => {
    switch (notification.type) {
      case 'success':
        return {
          bg: 'bg-gradient-to-r from-green-600/20 to-green-400/10',
          border: 'border-green-500/30',
          icon: <CheckCircle size={20} className="text-green-400" weight="fill" />,
          text: 'text-green-400'
        };
      case 'error':
        return {
          bg: 'bg-gradient-to-r from-red-600/20 to-red-400/10',
          border: 'border-red-500/30',
          icon: <XCircle size={20} className="text-red-400" weight="fill" />,
          text: 'text-red-400'
        };
      case 'warning':
        return {
          bg: 'bg-gradient-to-r from-yellow-600/20 to-orange-400/10',
          border: 'border-yellow-500/30',
          icon: <Warning size={20} className="text-yellow-400" weight="fill" />,
          text: 'text-yellow-400'
        };
      case 'info':
        return {
          bg: 'bg-gradient-to-r from-blue-600/20 to-cyan-400/10',
          border: 'border-blue-500/30',
          icon: <Info size={20} className="text-blue-400" weight="fill" />,
          text: 'text-blue-400'
        };
      default:
        return {
          bg: 'bg-gradient-to-r from-oneshot-primary/20 to-green-400/10',
          border: 'border-oneshot-primary/30',
          icon: <Bell size={20} className="text-oneshot-primary" weight="fill" />,
          text: 'text-oneshot-primary'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        backdrop-blur-sm border rounded-xl p-4 shadow-lg max-w-sm
      `}
      initial={{ opacity: 0, x: 300, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.8 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
    >
      <div className="flex items-start space-x-3">
        <motion.div
          animate={{ 
            rotate: [0, -10, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 0.5 }}
        >
          {styles.icon}
        </motion.div>
        <div className="flex-1">
          <h4 className={`font-semibold text-sm ${styles.text}`}>
            {notification.title}
          </h4>
          <p className="text-oneshot-text-muted text-xs mt-1">
            {notification.message}
          </p>
          {notification.action && (
            <button
              onClick={notification.action.onClick}
              className="text-oneshot-primary hover:text-green-400 text-xs font-medium mt-2 transition-colors"
            >
              {notification.action.label}
            </button>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
        >
          ✕
        </button>
      </div>
    </motion.div>
  );
};

// Nigerian Banner Notification Component
export const NigerianBanner: React.FC<{
  notification: Notification;
  onClose: () => void;
}> = ({ notification, onClose }) => {
  const getTypeStyles = () => {
    switch (notification.type) {
      case 'success':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 to-green-400/5',
          border: 'border-green-500/20',
          icon: <CheckCircle size={24} className="text-green-400" weight="fill" />,
          text: 'text-green-400'
        };
      case 'error':
        return {
          bg: 'bg-gradient-to-r from-red-600/10 to-red-400/5',
          border: 'border-red-500/20',
          icon: <XCircle size={24} className="text-red-400" weight="fill" />,
          text: 'text-red-400'
        };
      case 'warning':
        return {
          bg: 'bg-gradient-to-r from-yellow-600/10 to-orange-400/5',
          border: 'border-yellow-500/20',
          icon: <Warning size={24} className="text-yellow-400" weight="fill" />,
          text: 'text-yellow-400'
        };
      case 'info':
        return {
          bg: 'bg-gradient-to-r from-blue-600/10 to-cyan-400/5',
          border: 'border-blue-500/20',
          icon: <Info size={24} className="text-blue-400" weight="fill" />,
          text: 'text-blue-400'
        };
      default:
        return {
          bg: 'bg-gradient-to-r from-oneshot-primary/10 to-green-400/5',
          border: 'border-oneshot-primary/20',
          icon: <Bell size={24} className="text-oneshot-primary" weight="fill" />,
          text: 'text-oneshot-primary'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        backdrop-blur-sm border-b p-4
      `}
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      transition={{ duration: 0.3 }}
    >
      <div className="max-w-7xl mx-auto flex items-center space-x-4">
        <motion.div
          animate={{ 
            rotate: [0, -10, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 0.5 }}
        >
          {styles.icon}
        </motion.div>
        <div className="flex-1">
          <h4 className={`font-semibold ${styles.text}`}>
            {notification.title}
          </h4>
          <p className="text-oneshot-text-muted text-sm">
            {notification.message}
          </p>
        </div>
        {notification.action && (
          <button
            onClick={notification.action.onClick}
            className="px-4 py-2 bg-oneshot-primary text-black font-semibold rounded-lg hover:bg-green-400 transition-colors"
          >
            {notification.action.label}
          </button>
        )}
        <button
          onClick={onClose}
          className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
        >
          ✕
        </button>
      </div>
    </motion.div>
  );
};

// Nigerian Inline Notification Component
export const NigerianInline: React.FC<{
  notification: Notification;
  onClose: () => void;
  className?: string;
}> = ({ notification, onClose, className = '' }) => {
  const getTypeStyles = () => {
    switch (notification.type) {
      case 'success':
        return {
          bg: 'bg-green-600/10',
          border: 'border-green-500/30',
          icon: <CheckCircle size={16} className="text-green-400" weight="fill" />,
          text: 'text-green-400'
        };
      case 'error':
        return {
          bg: 'bg-red-600/10',
          border: 'border-red-500/30',
          icon: <XCircle size={16} className="text-red-400" weight="fill" />,
          text: 'text-red-400'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-600/10',
          border: 'border-yellow-500/30',
          icon: <Warning size={16} className="text-yellow-400" weight="fill" />,
          text: 'text-yellow-400'
        };
      case 'info':
        return {
          bg: 'bg-blue-600/10',
          border: 'border-blue-500/30',
          icon: <Info size={16} className="text-blue-400" weight="fill" />,
          text: 'text-blue-400'
        };
      default:
        return {
          bg: 'bg-oneshot-primary/10',
          border: 'border-oneshot-primary/30',
          icon: <Bell size={16} className="text-oneshot-primary" weight="fill" />,
          text: 'text-oneshot-primary'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg p-3 flex items-center space-x-3
        ${className}
      `}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3 }}
    >
      {styles.icon}
      <div className="flex-1">
        <h5 className={`font-medium text-sm ${styles.text}`}>
          {notification.title}
        </h5>
        <p className="text-oneshot-text-muted text-xs">
          {notification.message}
        </p>
      </div>
      <button
        onClick={onClose}
        className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
      >
        ✕
      </button>
    </motion.div>
  );
};

// Notification Container
const NotificationContainer: React.FC = () => {
  const { notifications, removeNotification } = useNotifications();

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.map((notification) => {
          const NotificationComponent = notification.variant === 'banner' 
            ? NigerianBanner 
            : notification.variant === 'inline'
            ? NigerianInline
            : NigerianToast;

          return (
            <NotificationComponent
              key={notification.id}
              notification={notification}
              onClose={() => removeNotification(notification.id)}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
};

// Nigerian Success Notification Helper
export const showNigerianSuccess = (
  addNotification: (notification: Omit<Notification, 'id'>) => string,
  type: keyof typeof nigerianNotificationMessages.success,
  message?: string,
  action?: { label: string; onClick: () => void }
) => {
  return addNotification({
    type: 'success',
    variant: 'toast',
    title: nigerianNotificationMessages.success[type],
    message: message || 'Operation completed successfully!',
    action
  });
};

// Nigerian Error Notification Helper
export const showNigerianError = (
  addNotification: (notification: Omit<Notification, 'id'>) => string,
  type: keyof typeof nigerianNotificationMessages.error,
  message?: string,
  action?: { label: string; onClick: () => void }
) => {
  return addNotification({
    type: 'error',
    variant: 'toast',
    title: nigerianNotificationMessages.error[type],
    message: message || 'Something went wrong!',
    action
  });
};

// Nigerian Warning Notification Helper
export const showNigerianWarning = (
  addNotification: (notification: Omit<Notification, 'id'>) => string,
  type: keyof typeof nigerianNotificationMessages.warning,
  message?: string,
  action?: { label: string; onClick: () => void }
) => {
  return addNotification({
    type: 'warning',
    variant: 'toast',
    title: nigerianNotificationMessages.warning[type],
    message: message || 'Please check this!',
    action
  });
};

// Nigerian Info Notification Helper
export const showNigerianInfo = (
  addNotification: (notification: Omit<Notification, 'id'>) => string,
  type: keyof typeof nigerianNotificationMessages.info,
  message?: string,
  action?: { label: string; onClick: () => void }
) => {
  return addNotification({
    type: 'info',
    variant: 'toast',
    title: nigerianNotificationMessages.info[type],
    message: message || 'Here\'s some information!',
    action
  });
};

// Export all components and utilities
export default {
  NotificationProvider,
  useNotifications,
  NigerianToast,
  NigerianBanner,
  NigerianInline,
  showNigerianSuccess,
  showNigerianError,
  showNigerianWarning,
  showNigerianInfo,
  nigerianNotificationMessages
};


