import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, XCircle, Info, WarningCircle, BellRinging } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
  variant?: 'nigerian' | 'standard';
}

interface NotificationContextType {
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  notifications: Notification[];
  removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((notification: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications((prev) => [...prev, { ...notification, id }]);

    if (notification.duration !== 0) {
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, notification.duration || 5000);
    }
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ addNotification, notifications, removeNotification }}>
      {children}
      <NotificationContainer />
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

const NotificationContainer: React.FC = () => {
  const { notifications, removeNotification } = useNotifications();

  return (
    <div className="fixed bottom-4 right-4 z-[9999] space-y-3 max-w-sm">
      <AnimatePresence>
        {notifications.map((notification) => (
          <PremiumToast key={notification.id} {...notification} onClose={() => removeNotification(notification.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
};

interface PremiumToastProps extends Notification {
  onClose: () => void;
}

export const PremiumToast: React.FC<PremiumToastProps> = ({ id, type, message, variant = 'nigerian', onClose }) => {
  const getIcon = () => {
    switch (type) {
      case 'success': return <CheckCircle size={24} weight="fill" className="text-oneshot-primary" />;
      case 'error': return <XCircle size={24} weight="fill" className="text-oneshot-danger" />;
      case 'info': return <Info size={24} weight="fill" className="text-blue-400" />;
      case 'warning': return <WarningCircle size={24} weight="fill" className="text-yellow-400" />;
    }
  };

  const getClasses = () => {
    const base = "bg-oneshot-glass backdrop-blur-md border shadow-lg";
    switch (type) {
      case 'success': return `${base} border-oneshot-primary/30 bg-oneshot-primary/10`;
      case 'error': return `${base} border-oneshot-danger/30 bg-oneshot-danger/10`;
      case 'info': return `${base} border-blue-400/30 bg-blue-400/10`;
      case 'warning': return `${base} border-yellow-400/30 bg-yellow-400/10`;
    }
  };

  const getNigerianMessage = () => {
    if (variant !== 'nigerian') return message;
    
    switch (type) {
      case 'success':
        if (message.includes('win')) return "You don win! Congrats, my guy! 🎉";
        if (message.includes('achievement')) return "New achievement unlocked! You too much! 🏆";
        return "Success, sharp sharp! ✅";
      case 'error':
        if (message.includes('network')) return "Network wahala! Check your connection, abeg. 📶";
        if (message.includes('server')) return "Server dey misbehave. Try again later. 🔧";
        return "Something do us. Try again. 😅";
      case 'info':
        return `Info: ${message} ℹ️`;
      case 'warning':
        return `Warning: ${message} ⚠️`;
      default:
        return message;
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.3 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
      className={`flex items-center gap-3 p-4 rounded-lg text-oneshot-text max-w-xs ${getClasses()}`}
    >
      {getIcon()}
      <p className="flex-1 text-sm font-body">{getNigerianMessage()}</p>
      <motion.button
        onClick={onClose}
        className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <XCircle size={16} />
      </motion.button>
    </motion.div>
  );
};

// Helper functions for easy use
export const showNigerianSuccess = (addNotification: NotificationContextType['addNotification'], type: 'win' | 'achievement' | 'generic', message?: string) => {
  const msg = message || (type === 'win' ? "You don win! Congrats, my guy!" : type === 'achievement' ? "New achievement unlocked! You too much!" : "Success, sharp sharp!");
  addNotification({ type: 'success', message: msg, variant: 'nigerian' });
};

export const showNigerianError = (addNotification: NotificationContextType['addNotification'], type: 'network' | 'server' | 'generic', message?: string) => {
  const msg = message || (type === 'network' ? "Network wahala! Check your connection, abeg." : type === 'server' ? "Server dey misbehave. Try again later." : "Something do us. Try again.");
  addNotification({ type: 'error', message: msg, variant: 'nigerian' });
};

export const showNigerianInfo = (addNotification: NotificationContextType['addNotification'], message: string) => {
  addNotification({ type: 'info', message, variant: 'nigerian' });
};

export const showNigerianWarning = (addNotification: NotificationContextType['addNotification'], message: string) => {
  addNotification({ type: 'warning', message, variant: 'nigerian' });
};

// Demo component to showcase notifications
export const NotificationDemo: React.FC = () => {
  const { addNotification } = useNotifications();

  const triggerSuccess = () => showNigerianSuccess(addNotification, 'win');
  const triggerError = () => showNigerianError(addNotification, 'network');
  const triggerInfo = () => showNigerianInfo(addNotification, "New feature don drop! Check am out.");
  const triggerWarning = () => showNigerianWarning(addNotification, "Your data go expire soon. Update am quick quick.");

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <BellRinging size={24} className="text-oneshot-primary" />
        <h3 className="text-lg font-bold font-display">Nigerian Notifications Demo</h3>
      </div>
      <p className="text-oneshot-text-muted mb-4 font-body">
        Test the premium notification system with Nigerian-themed messages.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <AnimatedButton variant="primary" onClick={triggerSuccess}>
          Success Toast
        </AnimatedButton>
        <AnimatedButton variant="danger" onClick={triggerError}>
          Error Toast
        </AnimatedButton>
        <AnimatedButton variant="secondary" onClick={triggerInfo}>
          Info Toast
        </AnimatedButton>
        <AnimatedButton variant="secondary" onClick={triggerWarning}>
          Warning Toast
        </AnimatedButton>
      </div>
    </GlassCard>
  );
};

