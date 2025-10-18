import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiSlash, CloudSlash, XCircle, ShieldWarning, Warning, WarningCircle } from 'phosphor-react';
;

// Nigerian-themed error messages
const nigerianErrorMessages = {
  network: {
    title: "Network Wahala!",
    message: "No network connection. Check your data or WiFi, abeg.",
    suggestion: "Try again when you get better network"
  },
  server: {
    title: "Server Don Japa!",
    message: "Our servers are having issues. We go fix am soon.",
    suggestion: "Try again in a few minutes"
  },
  notFound: {
    title: "E No Dey Here!",
    message: "The thing you dey find no dey here. Check the link well well.",
    suggestion: "Go back to the previous page"
  },
  unauthorized: {
    title: "You No Get Access!",
    message: "You need to login first before you fit access this page.",
    suggestion: "Login with your phone number"
  },
  validation: {
    title: "Something No Correct!",
    message: "Check the information you enter, some things no add up.",
    suggestion: "Review and try again"
  },
  generic: {
    title: "Something Don Happen!",
    message: "We encounter one small problem. No worry, we go sort am out.",
    suggestion: "Try again or contact support"
  }
};

// Nigerian Error Icon Component
export const NigerianErrorIcon: React.FC<{
  type: 'network' | 'server' | 'notFound' | 'unauthorized' | 'validation' | 'generic';
  size?: number;
  className?: string;
}> = ({ type, size = 48, className = '' }) => {
  const getIcon = () => {
    switch (type) {
      case 'network':
        return <WifiSlash size={size} className="text-red-400" weight="fill" />;
      case 'server':
        return <CloudSlash size={size} className="text-orange-400" weight="fill" />;
      case 'notFound':
        return <XCircle size={size} className="text-blue-400" weight="fill" />;
      case 'unauthorized':
        return <ShieldWarning size={size} className="text-yellow-400" weight="fill" />;
      case 'validation':
        return <Warning size={size} className="text-purple-400" weight="fill" />;
      default:
        return <WarningCircle size={size} className="text-red-400" weight="fill" />;
    }
  };

  return (
    <motion.div
      className={`flex items-center justify-center ${className}`}
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", damping: 15, stiffness: 200 }}
    >
      {getIcon()}
    </motion.div>
  );
};

// Nigerian Error Card Component
export const NigerianErrorCard: React.FC<{
  type: 'network' | 'server' | 'notFound' | 'unauthorized' | 'validation' | 'generic';
  customTitle?: string;
  customMessage?: string;
  customSuggestion?: string;
  onRetry?: () => void;
  onGoBack?: () => void;
  className?: string;
}> = ({
  type,
  customTitle,
  customMessage,
  customSuggestion,
  onRetry,
  onGoBack,
  className = ''
}) => {
  const errorInfo = nigerianErrorMessages[type];
  const title = customTitle || errorInfo.title;
  const message = customMessage || errorInfo.message;
  const suggestion = customSuggestion || errorInfo.suggestion;

  return (
    <motion.div
      className={`
        bg-gradient-to-br from-red-900/20 via-oneshot-bg to-red-900/20
        border border-red-500/30 rounded-xl p-8 text-center
        backdrop-blur-sm shadow-lg
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Error Icon */}
      <NigerianErrorIcon type={type} size={64} className="mx-auto mb-6" />

      {/* Error Title */}
      <motion.h2
        className="text-2xl font-bold text-red-400 mb-4 font-display"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        {title}
      </motion.h2>

      {/* Error Message */}
      <motion.p
        className="text-oneshot-text-muted mb-6 font-body leading-relaxed"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        {message}
      </motion.p>

      {/* Suggestion */}
      <motion.div
        className="bg-oneshot-surface/50 rounded-lg p-4 mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <p className="text-oneshot-text text-sm font-medium">
          💡 {suggestion}
        </p>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        className="flex flex-col sm:flex-row gap-3 justify-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
      >
        {onRetry && (
          <motion.button
            onClick={onRetry}
            className="px-6 py-3 bg-gradient-to-r from-oneshot-primary to-green-400 text-black font-semibold rounded-lg hover:from-green-400 hover:to-oneshot-primary transition-all duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Try Again
          </motion.button>
        )}
        {onGoBack && (
          <motion.button
            onClick={onGoBack}
            className="px-6 py-3 bg-oneshot-surface/50 text-oneshot-text font-semibold rounded-lg hover:bg-oneshot-surface/70 transition-all duration-300 border border-oneshot-border"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Go Back
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );
};

// Nigerian Error Toast Component
export const NigerianErrorToast: React.FC<{
  message: string;
  type?: 'error' | 'warning' | 'info';
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
  className?: string;
}> = ({
  message,
  type = 'error',
  isVisible,
  onClose,
  duration = 5000,
  className = ''
}) => {
  React.useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const getTypeStyles = () => {
    switch (type) {
      case 'warning':
        return {
          bg: 'bg-gradient-to-r from-yellow-600/20 to-orange-400/10',
          border: 'border-yellow-500/30',
          icon: '⚠️',
          text: 'text-yellow-400'
        };
      case 'info':
        return {
          bg: 'bg-gradient-to-r from-blue-600/20 to-cyan-400/10',
          border: 'border-blue-500/30',
          icon: 'ℹ️',
          text: 'text-blue-400'
        };
      default:
        return {
          bg: 'bg-gradient-to-r from-red-600/20 to-red-400/10',
          border: 'border-red-500/30',
          icon: '❌',
          text: 'text-red-400'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={`
            fixed top-4 right-4 z-50 max-w-sm
            ${styles.bg} ${styles.border}
            backdrop-blur-sm border rounded-xl p-4 shadow-lg
            ${className}
          `}
          initial={{ opacity: 0, x: 300, scale: 0.8 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 300, scale: 0.8 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
        >
          <div className="flex items-start space-x-3">
            <motion.div
              className="text-xl"
              animate={{ 
                rotate: [0, -10, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 0.5 }}
            >
              {styles.icon}
            </motion.div>
            <div className="flex-1">
              <p className={`font-medium ${styles.text}`}>
                {message}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
            >
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Nigerian Error Boundary Component
export const NigerianErrorBoundary: React.FC<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}> = ({ children, fallback, onError }) => {
  const [hasError, setHasError] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      setHasError(true);
      setError(new Error(event.message));
      if (onError) {
        onError(new Error(event.message), {} as React.ErrorInfo);
      }
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, [onError]);

  if (hasError) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <NigerianErrorCard
          type="generic"
          customTitle="App Don Crash!"
          customMessage="Something went wrong with the app. We go fix am soon."
          customSuggestion="Refresh the page or try again later"
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  return <>{children}</>;
};

// Nigerian Network Error Component
export const NigerianNetworkError: React.FC<{
  onRetry?: () => void;
  className?: string;
}> = ({ onRetry, className = '' }) => {
  return (
    <NigerianErrorCard
      type="network"
      onRetry={onRetry}
      className={className}
    />
  );
};

// Nigerian Server Error Component
export const NigerianServerError: React.FC<{
  onRetry?: () => void;
  className?: string;
}> = ({ onRetry, className = '' }) => {
  return (
    <NigerianErrorCard
      type="server"
      onRetry={onRetry}
      className={className}
    />
  );
};

// Nigerian Not Found Error Component
export const NigerianNotFoundError: React.FC<{
  onGoBack?: () => void;
  className?: string;
}> = ({ onGoBack, className = '' }) => {
  return (
    <NigerianErrorCard
      type="notFound"
      onGoBack={onGoBack}
      className={className}
    />
  );
};

// Nigerian Unauthorized Error Component
export const NigerianUnauthorizedError: React.FC<{
  onLogin?: () => void;
  className?: string;
}> = ({ onLogin, className = '' }) => {
  return (
    <NigerianErrorCard
      type="unauthorized"
      onRetry={onLogin}
      className={className}
    />
  );
};

// Nigerian Validation Error Component
export const NigerianValidationError: React.FC<{
  errors: string[];
  onRetry?: () => void;
  className?: string;
}> = ({ errors, onRetry, className = '' }) => {
  return (
    <NigerianErrorCard
      type="validation"
      customMessage={`${errors.length} error${errors.length > 1 ? 's' : ''} found:`}
      customSuggestion="Check the highlighted fields and try again"
      onRetry={onRetry}
      className={className}
    />
  );
};

// Export all error components
export default {
  NigerianErrorIcon,
  NigerianErrorCard,
  NigerianErrorToast,
  NigerianErrorBoundary,
  NigerianNetworkError,
  NigerianServerError,
  NigerianNotFoundError,
  NigerianUnauthorizedError,
  NigerianValidationError,
  nigerianErrorMessages
};

