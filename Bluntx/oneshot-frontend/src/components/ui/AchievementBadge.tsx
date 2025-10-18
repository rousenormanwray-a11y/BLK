import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Crown, Medal, Fire, Lightning, Shield, Target, Rocket, Diamond, Sparkle, CheckCircle } from 'phosphor-react';
;

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'nigerian' | 'premium' | 'glow';
  showProgress?: boolean;
  showDescription?: boolean;
  animated?: boolean;
  className?: string;
  onClick?: () => void;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'wins' | 'streaks' | 'social' | 'special' | 'milestone';
  progress?: number;
  maxProgress?: number;
  unlockedAt?: Date;
  nigerianTheme?: boolean;
}

const rarityConfig = {
  common: {
    color: 'oneshot-text-muted',
    bgColor: 'oneshot-surface',
    borderColor: 'oneshot-border',
    glowColor: 'rgba(255, 255, 255, 0.1)',
    iconColor: 'text-oneshot-text-muted'
  },
  rare: {
    color: 'oneshot-primary',
    bgColor: 'oneshot-primary/10',
    borderColor: 'oneshot-primary/30',
    glowColor: 'rgba(0, 255, 102, 0.2)',
    iconColor: 'text-oneshot-primary'
  },
  epic: {
    color: 'oneshot-accent',
    bgColor: 'oneshot-accent/10',
    borderColor: 'oneshot-accent/30',
    glowColor: 'rgba(255, 184, 107, 0.2)',
    iconColor: 'text-oneshot-accent'
  },
  legendary: {
    color: 'oneshot-danger',
    bgColor: 'oneshot-danger/10',
    borderColor: 'oneshot-danger/30',
    glowColor: 'rgba(255, 59, 59, 0.3)',
    iconColor: 'text-oneshot-danger'
  }
};

const sizeConfig = {
  sm: {
    container: 'w-16 h-16',
    icon: 20,
    text: 'text-xs',
    padding: 'p-2'
  },
  md: {
    container: 'w-20 h-20',
    icon: 24,
    text: 'text-sm',
    padding: 'p-3'
  },
  lg: {
    container: 'w-24 h-24',
    icon: 28,
    text: 'text-base',
    padding: 'p-4'
  },
  xl: {
    container: 'w-32 h-32',
    icon: 36,
    text: 'text-lg',
    padding: 'p-6'
  }
};

const getAchievementIcon = (iconName: string, size: number, colorClass: string) => {
  const iconProps = { size, className: colorClass, weight: 'fill' as const };
  
  switch (iconName) {
    case 'trophy': return <Trophy {...iconProps} />;
    case 'star': return <Star {...iconProps} />;
    case 'crown': return <Crown {...iconProps} />;
    case 'medal': return <Medal {...iconProps} />;
    case 'fire': return <Fire {...iconProps} />;
    case 'lightning': return <Lightning {...iconProps} />;
    case 'shield': return <Shield {...iconProps} />;
    case 'target': return <Target {...iconProps} />;
    case 'rocket': return <Rocket {...iconProps} />;
    case 'gem': return <Diamond {...iconProps} />;
    case 'sparkle': return <Sparkle {...iconProps} />;
    default: return <Trophy {...iconProps} />;
  }
};

const getNigerianPattern = () => (
  <div className="absolute inset-0 opacity-20">
    <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute inset-0">
      <defs>
        <pattern id="ankara" patternUnits="userSpaceOnUse" width="20" height="20">
          <rect width="20" height="20" fill="#00FF66" />
          <circle cx="10" cy="10" r="3" fill="#FFFFFF" />
          <circle cx="5" cy="5" r="1" fill="#FFB86B" />
          <circle cx="15" cy="15" r="1" fill="#FFB86B" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ankara)" />
    </svg>
  </div>
);

const getNigerianFlagColors = () => (
  <div className="absolute inset-0 opacity-30">
    <div className="w-full h-1/3 bg-green-600"></div>
    <div className="w-full h-1/3 bg-white"></div>
    <div className="w-full h-1/3 bg-green-600"></div>
  </div>
);

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  achievement,
  size = 'md',
  variant = 'default',
  showProgress = false,
  showDescription = false,
  animated = true,
  className = '',
  onClick
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(!!achievement.unlockedAt);
  const [showSparkles, setShowSparkles] = useState(false);

  const config = rarityConfig[achievement.rarity];
  const sizeProps = sizeConfig[size];
  const progress = achievement.progress || 0;
  const maxProgress = achievement.maxProgress || 100;
  const progressPercentage = (progress / maxProgress) * 100;

  useEffect(() => {
    if (isUnlocked && animated) {
      setShowSparkles(true);
      const timer = setTimeout(() => setShowSparkles(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isUnlocked, animated]);

  const getVariantClasses = () => {
    const baseClasses = `
      relative overflow-hidden rounded-xl border-2 transition-all duration-300
      ${config.bgColor} ${config.borderColor}
      ${onClick ? 'cursor-pointer' : ''}
      ${sizeProps.container} ${sizeProps.padding}
    `;

    switch (variant) {
      case 'nigerian':
        return `${baseClasses} ${achievement.nigerianTheme ? 'bg-gradient-to-br from-green-600/20 to-white/10' : ''}`;
      case 'premium':
        return `${baseClasses} shadow-lg hover:shadow-xl`;
      case 'glow':
        return `${baseClasses} shadow-lg hover:shadow-2xl`;
      default:
        return baseClasses;
    }
  };

  const getGlowEffect = () => {
    if (variant === 'glow' || isHovered) {
      return {
        boxShadow: `0 0 20px ${config.glowColor}, 0 0 40px ${config.glowColor}`,
      };
    }
    return {};
  };

  const renderSparkles = () => (
    <AnimatePresence>
      {showSparkles && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-oneshot-primary rounded-full"
              initial={{ 
                opacity: 0, 
                scale: 0,
                x: '50%',
                y: '50%'
              }}
              animate={{ 
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
                x: `${50 + (Math.cos(i * 45 * Math.PI / 180) * 30)}%`,
                y: `${50 + (Math.sin(i * 45 * Math.PI / 180) * 30)}%`
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ 
                duration: 1.5,
                delay: i * 0.1,
                ease: "easeOut"
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );

  const renderProgressBar = () => {
    if (!showProgress || !achievement.maxProgress) return null;

    return (
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-oneshot-surface/50">
        <motion.div
          className={`h-full ${config.color.replace('text-', 'bg-')}`}
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    );
  };

  const renderNigerianElements = () => {
    if (variant !== 'nigerian' && !achievement.nigerianTheme) return null;

    return (
      <>
        {getNigerianPattern()}
        {achievement.nigerianTheme && getNigerianFlagColors()}
      </>
    );
  };

  return (
    <motion.div
      className={`${getVariantClasses()} ${className}`}
      style={getGlowEffect()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      whileHover={animated ? { scale: 1.05, rotate: 2 } : {}}
      whileTap={animated ? { scale: 0.95 } : {}}
      initial={animated ? { opacity: 0, scale: 0.8 } : {}}
      animate={animated ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Background Elements */}
      {renderNigerianElements()}
      
      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full">
        {/* Icon */}
        <motion.div
          className="mb-1"
          animate={isHovered && animated ? { 
            rotate: [0, -10, 10, -10, 0],
            scale: [1, 1.1, 1]
          } : {}}
          transition={{ duration: 0.5 }}
        >
          {getAchievementIcon(achievement.icon, sizeProps.icon, config.iconColor)}
        </motion.div>

        {/* Title */}
        <div className={`text-center ${sizeProps.text} font-semibold ${config.color}`}>
          {achievement.title}
        </div>

        {/* Unlocked Indicator */}
        {isUnlocked && (
          <motion.div
            className="absolute -top-1 -right-1"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 500 }}
          >
            <CheckCircle size={16} className="text-oneshot-primary" weight="fill" />
          </motion.div>
        )}

        {/* Rarity Indicator */}
        <div className={`absolute -top-1 -left-1 w-3 h-3 rounded-full ${config.color.replace('text-', 'bg-')}`} />
      </div>

      {/* Progress Bar */}
      {renderProgressBar()}

      {/* Sparkles Animation */}
      {renderSparkles()}

      {/* Description Tooltip */}
      {showDescription && isHovered && (
        <motion.div
          className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 p-3 bg-oneshot-card border border-oneshot-border rounded-lg shadow-lg z-20 min-w-48"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          <div className="text-sm text-oneshot-text font-medium mb-1">
            {achievement.title}
          </div>
          <div className="text-xs text-oneshot-text-muted">
            {achievement.description}
          </div>
          {showProgress && achievement.maxProgress && (
            <div className="mt-2 text-xs text-oneshot-text-muted">
              Progress: {progress}/{maxProgress}
            </div>
          )}
          <div className={`mt-1 text-xs font-medium ${config.color}`}>
            {achievement.rarity.toUpperCase()}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

// Predefined Nigerian-themed achievements
export const nigerianAchievements: Achievement[] = [
  {
    id: 'lagos-champion',
    title: 'Lagos Champion',
    description: 'Win 10 matches in Lagos venues',
    icon: 'trophy',
    rarity: 'rare',
    category: 'wins',
    nigerianTheme: true,
    progress: 7,
    maxProgress: 10
  },
  {
    id: 'ankara-master',
    title: 'Ankara Master',
    description: 'Achieve 5-win streak with Nigerian flag colors',
    icon: 'crown',
    rarity: 'epic',
    category: 'streaks',
    nigerianTheme: true,
    progress: 3,
    maxProgress: 5
  },
  {
    id: 'naija-legend',
    title: 'Naija Legend',
    description: 'Reach legendary status in Nigerian pool community',
    icon: 'gem',
    rarity: 'legendary',
    category: 'milestone',
    nigerianTheme: true,
    unlockedAt: new Date()
  },
  {
    id: 'green-white-green',
    title: 'Green White Green',
    description: 'Win matches representing Nigerian flag colors',
    icon: 'shield',
    rarity: 'rare',
    category: 'special',
    nigerianTheme: true,
    progress: 15,
    maxProgress: 20
  }
];

export default AchievementBadge;
