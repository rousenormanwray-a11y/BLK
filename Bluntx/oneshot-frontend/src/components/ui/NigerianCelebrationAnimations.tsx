import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

// Nigerian-themed confetti colors
const nigerianConfettiColors = [
  '#00FF66', // Green
  '#FFFFFF', // White
  '#FFB86B', // Gold
  '#008751', // Dark Green
  '#FF3B3B'  // Red
];

// Nigerian Flag Confetti Animation
export const nigerianFlagConfetti = () => {
  const duration = 3000;
  const animationEnd = Date.now() + duration;

  const randomInRange = (min: number, max: number) => {
    return Math.random() * (max - min) + min;
  };

  const interval: NodeJS.Timeout = setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);

    // Green confetti (left side)
    confetti({
      particleCount: Math.floor(particleCount * 0.4),
      startVelocity: 30,
      spread: 70,
      origin: { x: randomInRange(0.1, 0.3), y: 0.6 },
      colors: ['#00FF66', '#008751']
    });

    // White confetti (center)
    confetti({
      particleCount: Math.floor(particleCount * 0.2),
      startVelocity: 30,
      spread: 70,
      origin: { x: randomInRange(0.4, 0.6), y: 0.6 },
      colors: ['#FFFFFF']
    });

    // Green confetti (right side)
    confetti({
      particleCount: Math.floor(particleCount * 0.4),
      startVelocity: 30,
      spread: 70,
      origin: { x: randomInRange(0.7, 0.9), y: 0.6 },
      colors: ['#00FF66', '#008751']
    });
  }, 250);
};

// Nigerian Achievement Celebration
export const nigerianAchievementCelebration = () => {
  // Burst confetti
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: nigerianConfettiColors
  });

  // Burst from left
  confetti({
    particleCount: 50,
    angle: 60,
    spread: 55,
    origin: { x: 0 },
    colors: nigerianConfettiColors
  });

  // Burst from right
  confetti({
    particleCount: 50,
    angle: 120,
    spread: 55,
    origin: { x: 1 },
    colors: nigerianConfettiColors
  });
};

// Nigerian Win Celebration
export const nigerianWinCelebration = () => {
  // Main burst
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
    colors: nigerianConfettiColors
  });

  // Secondary bursts
  setTimeout(() => {
    confetti({
      particleCount: 100,
      spread: 60,
      origin: { y: 0.4 },
      colors: nigerianConfettiColors
    });
  }, 250);

  setTimeout(() => {
    confetti({
      particleCount: 100,
      spread: 60,
      origin: { y: 0.8 },
      colors: nigerianConfettiColors
    });
  }, 500);
};

// Nigerian Tournament Win Celebration
export const nigerianTournamentWinCelebration = () => {
  // Epic burst
  confetti({
    particleCount: 200,
    spread: 80,
    origin: { y: 0.6 },
    colors: nigerianConfettiColors
  });

  // Multiple directional bursts
  const angles = [45, 90, 135, 180, 225, 270, 315];
  angles.forEach((angle, index) => {
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: angle,
        spread: 45,
        origin: { x: 0.5, y: 0.5 },
        colors: nigerianConfettiColors
      });
    }, index * 100);
  });
};

// Nigerian Level Up Celebration
export const nigerianLevelUpCelebration = () => {
  // Rising confetti
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.8 },
    colors: nigerianConfettiColors
  });

  // Falling stars effect
  setTimeout(() => {
    confetti({
      particleCount: 30,
      spread: 30,
      origin: { y: 0.2 },
      colors: ['#FFB86B', '#FFFFFF'],
      shapes: ['star']
    });
  }, 500);
};

// Nigerian Cultural Fireworks Component
export const NigerianFireworks: React.FC<{
  trigger: boolean;
  onComplete?: () => void;
  variant?: 'win' | 'achievement' | 'tournament' | 'levelup';
}> = ({ trigger, onComplete, variant = 'win' }) => {
  useEffect(() => {
    if (trigger) {
      switch (variant) {
        case 'win':
          nigerianWinCelebration();
          break;
        case 'achievement':
          nigerianAchievementCelebration();
          break;
        case 'tournament':
          nigerianTournamentWinCelebration();
          break;
        case 'levelup':
          nigerianLevelUpCelebration();
          break;
        default:
          nigerianWinCelebration();
      }

      if (onComplete) {
        setTimeout(onComplete, 3000);
      }
    }
  }, [trigger, variant, onComplete]);

  return null;
};

// Nigerian Cultural Success Message Component
export const NigerianSuccessMessage: React.FC<{
  message: string;
  subMessage?: string;
  variant?: 'win' | 'achievement' | 'levelup';
  isVisible: boolean;
  onClose?: () => void;
}> = ({ message, subMessage, variant = 'win', isVisible, onClose }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'win':
        return {
          bg: 'bg-gradient-to-br from-green-600/20 to-green-400/10',
          border: 'border-green-600/30',
          icon: '🏆',
          text: 'text-green-400'
        };
      case 'achievement':
        return {
          bg: 'bg-gradient-to-br from-gold-400/20 to-yellow-400/10',
          border: 'border-gold-400/30',
          icon: '⭐',
          text: 'text-gold-400'
        };
      case 'levelup':
        return {
          bg: 'bg-gradient-to-br from-oneshot-primary/20 to-green-400/10',
          border: 'border-oneshot-primary/30',
          icon: '🚀',
          text: 'text-oneshot-primary'
        };
      default:
        return {
          bg: 'bg-gradient-to-br from-oneshot-primary/20 to-green-400/10',
          border: 'border-oneshot-primary/30',
          icon: '🎉',
          text: 'text-oneshot-primary'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed top-4 right-4 z-50 max-w-sm"
          initial={{ opacity: 0, x: 300, scale: 0.8 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 300, scale: 0.8 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
        >
          <div className={`
            ${styles.bg} ${styles.border}
            backdrop-blur-sm border rounded-xl p-4 shadow-lg
          `}>
            <div className="flex items-start space-x-3">
              <motion.div
                className="text-2xl"
                animate={{ 
                  rotate: [0, -10, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 0.5 }}
              >
                {styles.icon}
              </motion.div>
              <div className="flex-1">
                <h3 className={`font-bold text-lg ${styles.text}`}>
                  {message}
                </h3>
                {subMessage && (
                  <p className="text-oneshot-text-muted text-sm mt-1">
                    {subMessage}
                  </p>
                )}
              </div>
              {onClose && (
                <button
                  onClick={onClose}
                  className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Nigerian Cultural Progress Celebration
export const NigerianProgressCelebration: React.FC<{
  progress: number;
  maxProgress: number;
  milestone?: number;
  onMilestoneReached?: () => void;
}> = ({ progress, maxProgress, milestone = 10, onMilestoneReached }) => {
  const [lastMilestone, setLastMilestone] = useState(0);

  useEffect(() => {
    const currentMilestone = Math.floor(progress / milestone) * milestone;
    
    if (currentMilestone > lastMilestone && currentMilestone > 0) {
      setLastMilestone(currentMilestone);
      
      // Small celebration for milestone
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.6 },
        colors: nigerianConfettiColors
      });

      if (onMilestoneReached) {
        onMilestoneReached();
      }
    }
  }, [progress, milestone, lastMilestone, onMilestoneReached]);

  return null;
};

// Nigerian Cultural Dance Animation Component
export const NigerianDanceAnimation: React.FC<{
  isActive: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ isActive, children, className = '' }) => {
  return (
    <motion.div
      className={className}
      animate={isActive ? {
        rotate: [0, -5, 5, -5, 0],
        scale: [1, 1.05, 1],
        y: [0, -5, 0]
      } : {}}
      transition={{
        duration: 0.6,
        repeat: isActive ? Infinity : 0,
        repeatType: "reverse"
      }}
    >
      {children}
    </motion.div>
  );
};

// Export all celebration functions and components
export default {
  nigerianFlagConfetti,
  nigerianAchievementCelebration,
  nigerianWinCelebration,
  nigerianTournamentWinCelebration,
  nigerianLevelUpCelebration,
  NigerianFireworks,
  NigerianSuccessMessage,
  NigerianProgressCelebration,
  NigerianDanceAnimation
};
