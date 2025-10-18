import React from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';

// Micro-animation variants for different use cases
export const microAnimations = {
  // Hover animations
  hover: {
    scale: 1.02
  },
  hoverSubtle: {
    scale: 1.01
  },
  hoverLift: {
    y: -2
  },
  hoverGlow: {
    boxShadow: '0 0 20px rgba(0, 255, 102, 0.3)'
  },

  // Tap animations
  tap: {
    scale: 0.98
  },
  tapBounce: {
    scale: 0.95
  },

  // Loading animations
  pulse: {
    scale: [1, 1.05, 1]
  },
  breathe: {
    opacity: [0.5, 1, 0.5]
  },
  spin: {
    rotate: 360
  },
  bounce: {
    y: [0, -10, 0]
  },

  // Success animations
  success: {
    scale: [1, 1.2, 1]
  },
  checkmark: {
    pathLength: [0, 1]
  },

  // Error animations
  shake: {
    x: [0, -10, 10, -10, 10, 0]
  },
  wobble: {
    rotate: [0, -5, 5, -5, 5, 0]
  },

  // Page transitions
  pageEnter: {
    opacity: [0, 1],
    y: [20, 0]
  },
  pageExit: {
    opacity: [1, 0],
    y: [0, -20]
  },

  // Stagger animations
  stagger: {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  },
  staggerItem: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 }
  }
};

// Enhanced loading spinner with Nigerian-inspired design
export const PremiumLoadingSpinner: React.FC<{
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'accent' | 'white';
  className?: string;
}> = ({ size = 'md', color = 'primary', className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const colorClasses = {
    primary: 'text-oneshot-primary',
    accent: 'text-oneshot-accent',
    white: 'text-white'
  };

  return (
    <motion.div
      className={`${sizeClasses[size]} ${colorClasses[color]} ${className}`}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: [0, 0, 1, 1] }}
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="60 20"
          opacity="0.3"
        />
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="15 65"
          strokeDashoffset="15"
        />
      </svg>
    </motion.div>
  );
};

// Nigerian-inspired loading animation
export const NigerianLoadingAnimation: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  return (
    <motion.div
      className={`flex items-center justify-center space-x-2 ${className}`}
      variants={microAnimations.stagger}
      initial="initial"
      animate="animate"
    >
      {['🇳🇬', '🎱', '🏆', '🎯'].map((emoji, index) => (
        <motion.div
          key={index}
          className="text-2xl"
          variants={microAnimations.staggerItem}
          animate={{
            y: [0, -10, 0],
            transition: {
              duration: 0.6,
              repeat: Infinity,
              delay: index * 0.1,
              ease: [0.4, 0, 0.2, 1]
            }
          }}
        >
          {emoji}
        </motion.div>
      ))}
    </motion.div>
  );
};

// Success animation with confetti
export const SuccessAnimation: React.FC<{
  children: React.ReactNode;
  showConfetti?: boolean;
  className?: string;
}> = ({ children, showConfetti = true, className = '' }) => {
  const [showAnimation, setShowAnimation] = React.useState(false);

  React.useEffect(() => {
    setShowAnimation(true);
    const timer = setTimeout(() => setShowAnimation(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
      
      <AnimatePresence>
        {showAnimation && showConfetti && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Confetti particles */}
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-oneshot-primary rounded-full"
                initial={{
                  x: '50%',
                  y: '50%',
                  scale: 0
                }}
                animate={{
                  x: `${50 + (Math.random() - 0.5) * 200}%`,
                  y: `${50 + (Math.random() - 0.5) * 200}%`,
                  scale: [0, 1, 0],
                  rotate: 360
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.05,
                  ease: [0.4, 0, 0.2, 1]
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Error animation with shake effect
export const ErrorAnimation: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        animate={microAnimations.shake}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

// Floating action button with micro-animations
export const FloatingActionButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'accent' | 'success' | 'warning' | 'danger';
  className?: string;
}> = ({
  children,
  onClick,
  position = 'bottom-right',
  size = 'md',
  color = 'primary',
  className = ''
}) => {
  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6'
  };

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-14 h-14',
    lg: 'w-16 h-16'
  };

  const colorClasses = {
    primary: 'bg-oneshot-primary hover:bg-oneshot-primary/90',
    accent: 'bg-oneshot-accent hover:bg-oneshot-accent/90',
    success: 'bg-oneshot-success hover:bg-oneshot-success/90',
    warning: 'bg-oneshot-warning hover:bg-oneshot-warning/90',
    danger: 'bg-oneshot-danger hover:bg-oneshot-danger/90'
  };

  return (
    <motion.button
      className={`
        fixed ${positionClasses[position]} ${sizeClasses[size]}
        ${colorClasses[color]} text-white rounded-full shadow-lg
        flex items-center justify-center z-50
        ${className}
      `}
      onClick={onClick}
      whileHover={microAnimations.hover}
      whileTap={microAnimations.tap}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </motion.button>
  );
};

// Skeleton loading with shimmer effect
export const SkeletonLoader: React.FC<{
  width?: string;
  height?: string;
  className?: string;
  variant?: 'text' | 'rectangular' | 'circular';
}> = ({ width = '100%', height = '1rem', className = '', variant = 'rectangular' }) => {
  const variantClasses = {
    text: 'rounded',
    rectangular: 'rounded-lg',
    circular: 'rounded-full'
  };

  return (
    <motion.div
      className={`
        bg-oneshot-card-light ${variantClasses[variant]}
        relative overflow-hidden ${className}
      `}
      style={{ width, height }}
      animate={{
        background: [
          'linear-gradient(90deg, #121214 25%, #1A1A1C 50%, #121214 75%)',
          'linear-gradient(90deg, #121214 0%, #1A1A1C 25%, #121214 50%)',
          'linear-gradient(90deg, #121214 25%, #1A1A1C 50%, #121214 75%)'
        ]
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: [0, 0, 1, 1]
      }}
    />
  );
};

// Progress bar with smooth animation
export const AnimatedProgressBar: React.FC<{
  progress: number;
  className?: string;
  color?: 'primary' | 'accent' | 'success' | 'warning' | 'danger';
  showPercentage?: boolean;
  animated?: boolean;
}> = ({
  progress,
  className = '',
  color = 'primary',
  showPercentage = false,
  animated = true
}) => {
  const colorClasses = {
    primary: 'bg-oneshot-primary',
    accent: 'bg-oneshot-accent',
    success: 'bg-oneshot-success',
    warning: 'bg-oneshot-warning',
    danger: 'bg-oneshot-danger'
  };

  return (
    <div className={`w-full ${className}`}>
      <div className="w-full bg-oneshot-card-light rounded-full h-2 overflow-hidden">
        <motion.div
          className={`h-full ${colorClasses[color]} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          transition={{ duration: animated ? 0.8 : 0, ease: [0.4, 0, 0.2, 1] }}
        />
      </div>
      {showPercentage && (
        <motion.div
          className="text-sm text-oneshot-text-muted mt-1 text-right"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {Math.round(progress)}%
        </motion.div>
      )}
    </div>
  );
};

// Hook for managing micro-animations
export const useMicroAnimations = () => {
  const controls = useAnimation();

  const triggerSuccess = async () => {
    await controls.start(microAnimations.success);
  };

  const triggerError = async () => {
    await controls.start(microAnimations.shake);
  };

  const triggerPulse = async () => {
    await controls.start(microAnimations.pulse);
  };

  return {
    controls,
    triggerSuccess,
    triggerError,
    triggerPulse,
    animations: microAnimations
  };
};

export default {
  microAnimations,
  PremiumLoadingSpinner,
  NigerianLoadingAnimation,
  SuccessAnimation,
  ErrorAnimation,
  FloatingActionButton,
  SkeletonLoader,
  AnimatedProgressBar,
  useMicroAnimations
};
