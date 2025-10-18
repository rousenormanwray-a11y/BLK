import React, { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Trophy, Star, Crown, Medal, Target, Fire, Diamond, Lightning, Sparkle, Flag } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

interface ConfettiConfig {
  particleCount?: number;
  spread?: number;
  origin?: { x: number; y: number };
  colors?: string[];
  shapes?: ('star' | 'circle')[];
  scalar?: number;
  gravity?: number;
  drift?: number;
  ticks?: number;
  decay?: number;
  startVelocity?: number;
  angle?: number;
  disableForReducedMotion?: boolean;
}

interface CelebrationEvent {
  id: string;
  type: 'win' | 'achievement' | 'levelup' | 'tournament' | 'milestone' | 'streak' | 'perfect' | 'comeback';
  title: string;
  message: string;
  icon: React.ReactNode;
  confettiConfig: ConfettiConfig;
  duration: number;
  sound?: string;
  vibration?: number[];
}

interface ConfettiContextType {
  triggerCelebration: (type: CelebrationEvent['type'], customConfig?: Partial<ConfettiConfig>) => void;
  triggerCustomCelebration: (config: ConfettiConfig) => void;
  triggerNigerianCelebration: (type: 'win' | 'achievement' | 'levelup' | 'tournament') => void;
  triggerFireworks: (intensity: 'low' | 'medium' | 'high') => void;
  triggerShower: (duration?: number) => void;
  triggerCannon: (count?: number) => void;
  isCelebrating: boolean;
  currentCelebration: CelebrationEvent | null;
}

const celebrationEvents: Record<CelebrationEvent['type'], CelebrationEvent> = {
  win: {
    id: 'win',
    type: 'win',
    title: 'Victory!',
    message: 'You don win! Congrats, my guy!',
    icon: <Trophy size={48} className="text-oneshot-primary" />,
    confettiConfig: {
      particleCount: 150,
      spread: 70,
      origin: { x: 0.5, y: 0.6 },
      colors: ['#00FF66', '#FFB86B', '#FFFFFF'],
      shapes: ['star', 'circle'],
      scalar: 1.2,
      gravity: 0.8,
      drift: 0.1,
      ticks: 200,
      decay: 0.94,
      startVelocity: 30,
      angle: 90
    },
    duration: 3000,
    sound: 'victory',
    vibration: [200, 100, 200]
  },
  achievement: {
    id: 'achievement',
    type: 'achievement',
    title: 'Achievement Unlocked!',
    message: 'New achievement unlocked! You too much!',
    icon: <Star size={48} className="text-oneshot-accent" />,
    confettiConfig: {
      particleCount: 100,
      spread: 60,
      origin: { x: 0.5, y: 0.7 },
      colors: ['#FFD700', '#FFB86B', '#00FF66'],
      shapes: ['star'],
      scalar: 1.5,
      gravity: 0.6,
      drift: 0.05,
      ticks: 300,
      decay: 0.96,
      startVelocity: 25,
      angle: 90
    },
    duration: 4000,
    sound: 'achievement',
    vibration: [300, 100, 300]
  },
  levelup: {
    id: 'levelup',
    type: 'levelup',
    title: 'Level Up!',
    message: 'You level up! Keep grinding, champion!',
    icon: <Crown size={48} className="text-oneshot-gold" />,
    confettiConfig: {
      particleCount: 200,
      spread: 80,
      origin: { x: 0.5, y: 0.5 },
      colors: ['#FFD700', '#FFA500', '#FF6B35'],
      shapes: ['star', 'circle'],
      scalar: 1.3,
      gravity: 0.7,
      drift: 0.08,
      ticks: 250,
      decay: 0.95,
      startVelocity: 35,
      angle: 90
    },
    duration: 3500,
    sound: 'levelup',
    vibration: [250, 100, 250, 100, 250]
  },
  tournament: {
    id: 'tournament',
    type: 'tournament',
    title: 'Tournament Victory!',
    message: 'Tournament champion! You dey show them!',
    icon: <Medal size={48} className="text-oneshot-primary" />,
    confettiConfig: {
      particleCount: 300,
      spread: 90,
      origin: { x: 0.5, y: 0.4 },
      colors: ['#00FF66', '#FFD700', '#FFB86B', '#FFFFFF'],
      shapes: ['star', 'circle'],
      scalar: 1.4,
      gravity: 0.6,
      drift: 0.1,
      ticks: 400,
      decay: 0.93,
      startVelocity: 40,
      angle: 90
    },
    duration: 5000,
    sound: 'tournament',
    vibration: [400, 200, 400, 200, 400]
  },
  milestone: {
    id: 'milestone',
    type: 'milestone',
    title: 'Milestone Reached!',
    message: 'Big milestone achieved! You dey make us proud!',
    icon: <Target size={48} className="text-oneshot-accent" />,
    confettiConfig: {
      particleCount: 120,
      spread: 65,
      origin: { x: 0.5, y: 0.6 },
      colors: ['#00FF66', '#FFB86B', '#FFD700'],
      shapes: ['star'],
      scalar: 1.1,
      gravity: 0.8,
      drift: 0.06,
      ticks: 200,
      decay: 0.94,
      startVelocity: 28,
      angle: 90
    },
    duration: 3000,
    sound: 'milestone',
    vibration: [200, 100, 200]
  },
  streak: {
    id: 'streak',
    type: 'streak',
    title: 'Streak Continues!',
    message: 'Winning streak! You dey on fire!',
    icon: <Fire size={48} className="text-oneshot-danger" />,
    confettiConfig: {
      particleCount: 80,
      spread: 50,
      origin: { x: 0.5, y: 0.7 },
      colors: ['#FF3B3B', '#FF6B35', '#FFB86B'],
      shapes: ['circle'],
      scalar: 1.0,
      gravity: 0.9,
      drift: 0.04,
      ticks: 150,
      decay: 0.96,
      startVelocity: 22,
      angle: 90
    },
    duration: 2500,
    sound: 'streak',
    vibration: [150, 50, 150]
  },
  perfect: {
    id: 'perfect',
    type: 'perfect',
    title: 'Perfect Game!',
    message: 'Perfect game! You dey too much!',
    icon: <Diamond size={48} className="text-oneshot-primary" />,
    confettiConfig: {
      particleCount: 250,
      spread: 85,
      origin: { x: 0.5, y: 0.5 },
      colors: ['#00FF66', '#FFD700', '#FFFFFF', '#FFB86B'],
      shapes: ['star', 'circle'],
      scalar: 1.6,
      gravity: 0.5,
      drift: 0.12,
      ticks: 350,
      decay: 0.92,
      startVelocity: 45,
      angle: 90
    },
    duration: 4500,
    sound: 'perfect',
    vibration: [300, 150, 300, 150, 300]
  },
  comeback: {
    id: 'comeback',
    type: 'comeback',
    title: 'Epic Comeback!',
    message: 'Epic comeback! You never give up!',
    icon: <Lightning size={48} className="text-oneshot-accent" />,
    confettiConfig: {
      particleCount: 180,
      spread: 75,
      origin: { x: 0.5, y: 0.6 },
      colors: ['#FFD700', '#FF6B35', '#00FF66'],
      shapes: ['star'],
      scalar: 1.3,
      gravity: 0.7,
      drift: 0.09,
      ticks: 280,
      decay: 0.94,
      startVelocity: 32,
      angle: 90
    },
    duration: 3800,
    sound: 'comeback',
    vibration: [250, 100, 250, 100, 250]
  }
};

const ConfettiContext = React.createContext<ConfettiContextType | undefined>(undefined);

export const ConfettiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isCelebrating, setIsCelebrating] = React.useState(false);
  const [currentCelebration, setCurrentCelebration] = React.useState<CelebrationEvent | null>(null);
  const celebrationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const triggerCelebration = useCallback((type: CelebrationEvent['type'], customConfig?: Partial<ConfettiConfig>) => {
    const event = celebrationEvents[type];
    if (!event) return;

    // Clear any existing celebration
    if (celebrationTimeoutRef.current) {
      clearTimeout(celebrationTimeoutRef.current);
    }

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion && event.confettiConfig.disableForReducedMotion) {
      return;
    }

    // Merge custom config
    const config = { ...event.confettiConfig, ...customConfig };

    // Trigger confetti
    confetti(config);

    // Set celebration state
    setIsCelebrating(true);
    setCurrentCelebration(event);

    // Play sound if available
    if (event.sound) {
      // In a real app, you would play the sound here
      console.log(`Playing sound: ${event.sound}`);
    }

    // Trigger vibration if available
    if (event.vibration && 'vibrate' in navigator) {
      navigator.vibrate(event.vibration);
    }

    // Clear celebration after duration
    celebrationTimeoutRef.current = setTimeout(() => {
      setIsCelebrating(false);
      setCurrentCelebration(null);
    }, event.duration);
  }, []);

  const triggerCustomCelebration = useCallback((config: ConfettiConfig) => {
    // Clear any existing celebration
    if (celebrationTimeoutRef.current) {
      clearTimeout(celebrationTimeoutRef.current);
    }

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion && config.disableForReducedMotion) {
      return;
    }

    // Trigger confetti
    confetti(config);

    // Set celebration state
    setIsCelebrating(true);
    setCurrentCelebration({
      id: 'custom',
      type: 'win',
      title: 'Celebration!',
      message: 'Custom celebration triggered!',
      icon: <Sparkle size={48} className="text-oneshot-primary" />,
      confettiConfig: config,
      duration: 3000
    });

    // Clear celebration after duration
    celebrationTimeoutRef.current = setTimeout(() => {
      setIsCelebrating(false);
      setCurrentCelebration(null);
    }, 3000);
  }, []);

  const triggerNigerianCelebration = useCallback((type: 'win' | 'achievement' | 'levelup' | 'tournament') => {
    const nigerianColors = ['#008753', '#FFFFFF', '#FFB86B']; // Nigerian flag colors
    const config: ConfettiConfig = {
      particleCount: 200,
      spread: 80,
      origin: { x: 0.5, y: 0.6 },
      colors: nigerianColors,
      shapes: ['star', 'circle'],
      scalar: 1.4,
      gravity: 0.7,
      drift: 0.1,
      ticks: 300,
      decay: 0.93,
      startVelocity: 35,
      angle: 90
    };

    triggerCustomCelebration(config);
  }, [triggerCustomCelebration]);

  const triggerFireworks = useCallback((intensity: 'low' | 'medium' | 'high') => {
    const intensityConfig = {
      low: { particleCount: 50, spread: 40, ticks: 100 },
      medium: { particleCount: 100, spread: 60, ticks: 200 },
      high: { particleCount: 200, spread: 80, ticks: 300 }
    };

    const config = {
      ...intensityConfig[intensity],
      origin: { x: 0.5, y: 0.6 },
      colors: ['#00FF66', '#FFB86B', '#FFD700', '#FFFFFF'],
      shapes: ['star', 'circle'] as ('star' | 'circle')[],
      scalar: 1.2,
      gravity: 0.8,
      drift: 0.1,
      decay: 0.94,
      startVelocity: 30,
      angle: 90
    };

    triggerCustomCelebration(config);
  }, [triggerCustomCelebration]);

  const triggerShower = useCallback((duration = 5000) => {
    const config: ConfettiConfig = {
      particleCount: 300,
      spread: 100,
      origin: { x: 0.5, y: 0.8 },
      colors: ['#00FF66', '#FFB86B', '#FFD700', '#FFFFFF'],
      shapes: ['star', 'circle'],
      scalar: 1.0,
      gravity: 1.0,
      drift: 0.05,
      ticks: 500,
      decay: 0.98,
      startVelocity: 20,
      angle: 90
    };

    triggerCustomCelebration(config);
  }, [triggerCustomCelebration]);

  const triggerCannon = useCallback((count = 3) => {
    const colors = ['#00FF66', '#FFB86B', '#FFD700', '#FFFFFF'];
    
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 60,
          origin: { x: 0.5, y: 0.6 },
          colors: colors,
          shapes: ['star', 'circle'],
          scalar: 1.3,
          gravity: 0.8,
          drift: 0.1,
          ticks: 200,
          decay: 0.94,
          startVelocity: 35,
          angle: 90
        });
      }, i * 500);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (celebrationTimeoutRef.current) {
        clearTimeout(celebrationTimeoutRef.current);
      }
    };
  }, []);

  return (
    <ConfettiContext.Provider value={{
      triggerCelebration,
      triggerCustomCelebration,
      triggerNigerianCelebration,
      triggerFireworks,
      triggerShower,
      triggerCannon,
      isCelebrating,
      currentCelebration
    }}>
      {children}
    </ConfettiContext.Provider>
  );
};

export const useConfetti = () => {
  const context = React.useContext(ConfettiContext);
  if (!context) {
    throw new Error('useConfetti must be used within a ConfettiProvider');
  }
  return context;
};

// Celebration Display Component
export const CelebrationDisplay: React.FC = () => {
  const { isCelebrating, currentCelebration } = useConfetti();

  return (
    <AnimatePresence>
      {isCelebrating && currentCelebration && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
        >
          <GlassCard className="p-8 text-center max-w-md mx-4">
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="mb-4"
            >
              {currentCelebration.icon}
            </motion.div>
            <motion.h2
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="text-2xl font-bold text-oneshot-text mb-2 font-display"
            >
              {currentCelebration.title}
            </motion.h2>
            <motion.p
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.3 }}
              className="text-oneshot-text-muted font-body"
            >
              {currentCelebration.message}
            </motion.p>
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Confetti Controls Component
export const ConfettiControls: React.FC = () => {
  const { 
    triggerCelebration, 
    triggerNigerianCelebration, 
    triggerFireworks, 
    triggerShower, 
    triggerCannon 
  } = useConfetti();

  return (
    <GlassCard className="p-6">
      <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
        <Sparkle size={24} className="text-oneshot-primary" />
        Confetti Controls
      </h3>
      <p className="text-oneshot-text-muted mb-6 font-body">
        Test different celebration animations and confetti effects.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <AnimatedButton
          variant="primary"
          onClick={() => triggerCelebration('win')}
          className="flex items-center gap-2"
        >
          <Trophy size={16} />
          Win
        </AnimatedButton>
        <AnimatedButton
          variant="secondary"
          onClick={() => triggerCelebration('achievement')}
          className="flex items-center gap-2"
        >
          <Star size={16} />
          Achievement
        </AnimatedButton>
        <AnimatedButton
          variant="secondary"
          onClick={() => triggerCelebration('levelup')}
          className="flex items-center gap-2"
        >
          <Crown size={16} />
          Level Up
        </AnimatedButton>
        <AnimatedButton
          variant="success"
          onClick={() => triggerCelebration('tournament')}
          className="flex items-center gap-2"
        >
          <Medal size={16} />
          Tournament
        </AnimatedButton>
        <AnimatedButton
          variant="secondary"
          onClick={() => triggerCelebration('milestone')}
          className="flex items-center gap-2"
        >
          <Target size={16} />
          Milestone
        </AnimatedButton>
        <AnimatedButton
          variant="danger"
          onClick={() => triggerCelebration('streak')}
          className="flex items-center gap-2"
        >
          <Fire size={16} />
          Streak
        </AnimatedButton>
        <AnimatedButton
          variant="secondary"
          onClick={() => triggerCelebration('perfect')}
          className="flex items-center gap-2"
        >
          <Diamond size={16} />
          Perfect
        </AnimatedButton>
        <AnimatedButton
          variant="primary"
          onClick={() => triggerCelebration('comeback')}
          className="flex items-center gap-2"
        >
          <Lightning size={16} />
          Comeback
        </AnimatedButton>
      </div>

      <div className="mt-6 pt-6 border-t border-oneshot-border-light">
        <h4 className="font-bold text-oneshot-text mb-3">Special Effects</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <AnimatedButton
            variant="secondary"
            onClick={() => triggerNigerianCelebration('win')}
            className="flex items-center gap-2"
          >
            <Flag size={16} />
            Nigerian Win
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            onClick={() => triggerFireworks('medium')}
            className="flex items-center gap-2"
          >
            <Fire size={16} />
            Fireworks
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            onClick={() => triggerShower()}
            className="flex items-center gap-2"
          >
            <Sparkle size={16} />
            Shower
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            onClick={() => triggerCannon(3)}
            className="flex items-center gap-2"
          >
            <Target size={16} />
            Cannon
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  );
};

export default ConfettiControls;
