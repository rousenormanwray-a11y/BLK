import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Medal, Trophy, Lock } from 'phosphor-react';

export const PremiumLeaderboard: React.FC<{
  title: string;
  players: {
    id: string;
    name: string;
    avatar?: string;
    score: number;
    rank: number;
    badge?: string;
    level?: number;
    isCurrentUser?: boolean;
  }[];
  variant?: 'default' | 'ankara' | 'flag' | 'tournament';
  showBadges?: boolean;
  showLevels?: boolean;
  className?: string;
}> = ({ 
  title, 
  players, 
  variant = 'default',
  showBadges = true,
  showLevels = true,
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20',
          header: 'bg-gradient-to-r from-green-600/20 to-gold-400/10'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20',
          header: 'bg-gradient-to-r from-green-600/20 via-white/10 to-green-600/20'
        };
      case 'tournament':
        return {
          bg: 'bg-gradient-to-br from-yellow-600/10 to-orange-400/5',
          border: 'border-yellow-500/20',
          header: 'bg-gradient-to-r from-yellow-600/20 to-orange-400/10'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20',
          header: 'bg-oneshot-surface/50'
        };
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown size={24} className="text-yellow-400" weight="fill" />;
      case 2:
        return <Medal size={24} className="text-gray-400" weight="fill" />;
      case 3:
        return <Medal size={24} className="text-orange-400" weight="fill" />;
      default:
        return <span className="text-oneshot-text-muted font-bold text-lg">#{rank}</span>;
    }
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return { text: 'Champion', color: 'bg-yellow-400/20 text-yellow-400' };
      case 2:
        return { text: 'Runner-up', color: 'bg-gray-400/20 text-gray-400' };
      case 3:
        return { text: 'Third Place', color: 'bg-orange-400/20 text-orange-400' };
      default:
        return { text: `Rank ${rank}`, color: 'bg-oneshot-primary/20 text-oneshot-primary' };
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl backdrop-blur-sm overflow-hidden
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className={`${styles.header} p-4 border-b border-oneshot-border/20`}>
        <h3 className="text-lg font-semibold text-oneshot-text flex items-center space-x-2">
          <Trophy size={20} className="text-oneshot-primary" />
          <span>{title}</span>
        </h3>
      </div>
      
      <div className="p-4 space-y-3">
        {players.map((player, index) => {
          const rankBadge = getRankBadge(player.rank);
          
          return (
            <motion.div
              key={player.id}
              className={`
                flex items-center space-x-4 p-3 rounded-lg transition-all duration-200
                ${player.isCurrentUser 
                  ? 'bg-oneshot-primary/10 border border-oneshot-primary/30' 
                  : 'bg-oneshot-surface/20 hover:bg-oneshot-surface/30'
                }
              `}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-center w-8">
                {getRankIcon(player.rank)}
              </div>
              
              <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                {player.avatar ? (
                  <img src={player.avatar} alt={player.name} className="w-10 h-10 rounded-full" />
                ) : (
                  <span className="text-oneshot-primary font-bold">
                    {player.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h4 className="text-oneshot-text font-semibold">{player.name}</h4>
                  {player.isCurrentUser && (
                    <span className="text-xs bg-oneshot-primary text-black px-2 py-1 rounded-full font-medium">
                      You
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  {showLevels && player.level && (
                    <span className="text-xs bg-oneshot-surface/50 text-oneshot-text-muted px-2 py-1 rounded">
                      Level {player.level}
                    </span>
                  )}
                  {showBadges && player.badge && (
                    <span className="text-xs bg-oneshot-accent/20 text-oneshot-accent px-2 py-1 rounded">
                      {player.badge}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-oneshot-primary font-bold text-lg">{player.score}</p>
                <p className="text-oneshot-text-muted text-sm">points</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

// Premium Badge Component
export const PremiumBadge: React.FC<{
  badge: {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    unlocked: boolean;
    progress?: number;
    unlockedDate?: string;
  };
  variant?: 'default' | 'ankara' | 'flag' | 'nigerian';
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  className?: string;
}> = ({ 
  badge, 
  variant = 'default',
  size = 'md',
  showProgress = true,
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20'
        };
      case 'nigerian':
        return {
          bg: 'bg-gradient-to-br from-green-600/20 via-white/10 to-green-600/20',
          border: 'border-green-500/30'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const getRarityStyles = () => {
    switch (badge.rarity) {
      case 'common':
        return {
          glow: 'shadow-green-400/20',
          border: 'border-green-400/30',
          text: 'text-green-400'
        };
      case 'rare':
        return {
          glow: 'shadow-blue-400/20',
          border: 'border-blue-400/30',
          text: 'text-blue-400'
        };
      case 'epic':
        return {
          glow: 'shadow-purple-400/20',
          border: 'border-purple-400/30',
          text: 'text-purple-400'
        };
      case 'legendary':
        return {
          glow: 'shadow-yellow-400/20',
          border: 'border-yellow-400/30',
          text: 'text-yellow-400'
        };
      default:
        return {
          glow: 'shadow-oneshot-primary/20',
          border: 'border-oneshot-primary/30',
          text: 'text-oneshot-primary'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          container: 'p-3',
          icon: 'w-8 h-8',
          title: 'text-sm',
          description: 'text-xs'
        };
      case 'lg':
        return {
          container: 'p-6',
          icon: 'w-16 h-16',
          title: 'text-lg',
          description: 'text-base'
        };
      default:
        return {
          container: 'p-4',
          icon: 'w-12 h-12',
          title: 'text-base',
          description: 'text-sm'
        };
    }
  };

  const styles = getVariantStyles();
  const rarityStyles = getRarityStyles();
  const sizeStyles = getSizeStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border} ${rarityStyles.border}
        border rounded-xl backdrop-blur-sm ${rarityStyles.glow}
        ${sizeStyles.container} text-center
        ${badge.unlocked ? 'opacity-100' : 'opacity-50'}
        ${className}
      `}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: badge.unlocked ? 1 : 0.5, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.05, y: -5 }}
    >
      <div className={`${sizeStyles.icon} mx-auto mb-3 flex items-center justify-center`}>
        {badge.unlocked ? (
          <motion.div
            animate={{ 
              rotate: [0, 5, -5, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            {badge.icon}
          </motion.div>
        ) : (
          <Lock size={size === 'sm' ? 24 : size === 'lg' ? 48 : 32} className="text-oneshot-text-muted" />
        )}
      </div>
      
      <h4 className={`${sizeStyles.title} font-semibold text-oneshot-text mb-2`}>
        {badge.name}
      </h4>
      
      <p className={`${sizeStyles.description} text-oneshot-text-muted mb-3`}>
        {badge.description}
      </p>
      
      {showProgress && badge.progress !== undefined && !badge.unlocked && (
        <div className="space-y-2">
          <div className="w-full bg-oneshot-surface/30 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-oneshot-primary to-green-400 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${badge.progress}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
          <p className="text-xs text-oneshot-text-muted">
            {badge.progress}% complete
          </p>
        </div>
      )}
      
      {badge.unlocked && badge.unlockedDate && (
        <p className="text-xs text-oneshot-text-muted">
          Unlocked {badge.unlockedDate}
        </p>
      )}
    </motion.div>
  );
};

// Premium Progress Bar Component
export const PremiumProgressBar: React.FC<{
  label: string;
  current: number;
  max: number;
  variant?: 'default' | 'ankara' | 'flag' | 'nigerian';
  size?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
  showIcon?: boolean;
  icon?: React.ReactNode;
  className?: string;
}> = ({ 
  label, 
  current, 
  max,
  variant = 'default',
  size = 'md',
  showPercentage = true,
  showIcon = false,
  icon,
  className = '' 
}) => {
  const percentage = Math.min((current / max) * 100, 100);

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/20 to-gold-400/10',
          fill: 'bg-gradient-to-r from-green-600 to-gold-400'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/20 via-white/20 to-green-600/20',
          fill: 'bg-gradient-to-r from-green-600 via-white to-green-600'
        };
      case 'nigerian':
        return {
          bg: 'bg-gradient-to-br from-green-600/20 via-white/10 to-green-600/20',
          fill: 'bg-gradient-to-r from-oneshot-primary to-green-400'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          fill: 'bg-gradient-to-r from-oneshot-primary to-green-400'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'h-2';
      case 'lg':
        return 'h-4';
      default:
        return 'h-3';
    }
  };

  const styles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {showIcon && icon && (
            <div className="text-oneshot-primary">
              {icon}
            </div>
          )}
          <span className="text-oneshot-text font-medium">{label}</span>
        </div>
        {showPercentage && (
          <span className="text-oneshot-text-muted text-sm">
            {Math.round(percentage)}%
          </span>
        )}
      </div>
      
      <div className={`${styles.bg} ${sizeStyles} rounded-full overflow-hidden`}>
        <motion.div
          className={`${styles.fill} ${sizeStyles} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
      
      <div className="flex justify-between text-sm text-oneshot-text-muted">
        <span>{current}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

// Premium Achievement Component
export const PremiumAchievement: React.FC<{
  achievement: {
    id: string;
    title: string;
    description: string;
    icon: React.ReactNode;
    points: number;
    unlocked: boolean;
    unlockedDate?: string;
    category: string;
  };
  variant?: 'default' | 'ankara' | 'flag' | 'nigerian';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ 
  achievement, 
  variant = 'default',
  size = 'md',
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20'
        };
      case 'nigerian':
        return {
          bg: 'bg-gradient-to-br from-green-600/20 via-white/10 to-green-600/20',
          border: 'border-green-500/30'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          container: 'p-3',
          icon: 'w-8 h-8',
          title: 'text-sm',
          description: 'text-xs'
        };
      case 'lg':
        return {
          container: 'p-6',
          icon: 'w-16 h-16',
          title: 'text-lg',
          description: 'text-base'
        };
      default:
        return {
          container: 'p-4',
          icon: 'w-12 h-12',
          title: 'text-base',
          description: 'text-sm'
        };
    }
  };

  const styles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl backdrop-blur-sm
        ${sizeStyles.container}
        ${achievement.unlocked ? 'opacity-100' : 'opacity-50'}
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: achievement.unlocked ? 1 : 0.5, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02, y: -2 }}
    >
      <div className="flex items-start space-x-3">
        <div className={`${sizeStyles.icon} flex items-center justify-center`}>
          {achievement.unlocked ? (
            <motion.div
              animate={{ 
                rotate: [0, 5, -5, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              {achievement.icon}
            </motion.div>
          ) : (
            <Lock size={size === 'sm' ? 24 : size === 'lg' ? 48 : 32} className="text-oneshot-text-muted" />
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className={`${sizeStyles.title} font-semibold text-oneshot-text`}>
              {achievement.title}
            </h4>
            <span className="text-oneshot-primary font-bold text-sm">
              +{achievement.points}
            </span>
          </div>
          
          <p className={`${sizeStyles.description} text-oneshot-text-muted mb-2`}>
            {achievement.description}
          </p>
          
          <div className="flex items-center justify-between">
            <span className="text-xs bg-oneshot-surface/50 text-oneshot-text-muted px-2 py-1 rounded">
              {achievement.category}
            </span>
            {achievement.unlocked && achievement.unlockedDate && (
              <span className="text-xs text-oneshot-text-muted">
                {achievement.unlockedDate}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Premium Level Component
export const PremiumLevel: React.FC<{
  level: number;
  experience: number;
  maxExperience: number;
  variant?: 'default' | 'ankara' | 'flag' | 'nigerian';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}> = ({ 
  level, 
  experience, 
  maxExperience,
  variant = 'default',
  size = 'md',
  showIcon = true,
  className = '' 
}) => {
  const percentage = (experience / maxExperience) * 100;

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20',
          fill: 'bg-gradient-to-r from-green-600 to-gold-400'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20',
          fill: 'bg-gradient-to-r from-green-600 via-white to-green-600'
        };
      case 'nigerian':
        return {
          bg: 'bg-gradient-to-br from-green-600/20 via-white/10 to-green-600/20',
          border: 'border-green-500/30',
          fill: 'bg-gradient-to-r from-oneshot-primary to-green-400'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20',
          fill: 'bg-gradient-to-r from-oneshot-primary to-green-400'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          container: 'p-3',
          level: 'text-lg',
          progress: 'h-2'
        };
      case 'lg':
        return {
          container: 'p-6',
          level: 'text-3xl',
          progress: 'h-4'
        };
      default:
        return {
          container: 'p-4',
          level: 'text-2xl',
          progress: 'h-3'
        };
    }
  };

  const styles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl backdrop-blur-sm
        ${sizeStyles.container}
        ${className}
      `}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center space-x-3 mb-3">
        {showIcon && (
          <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
            <Crown size={24} className="text-oneshot-primary" weight="fill" />
          </div>
        )}
        <div>
          <h3 className={`${sizeStyles.level} font-bold text-oneshot-text`}>
            Level {level}
          </h3>
          <p className="text-oneshot-text-muted text-sm">
            {experience} / {maxExperience} XP
          </p>
        </div>
      </div>
      
      <div className={`${styles.bg} ${sizeStyles.progress} rounded-full overflow-hidden`}>
        <motion.div
          className={`${styles.fill} ${sizeStyles.progress} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
};

// Export all gamification components
export default {
  PremiumBadge,
  PremiumProgressBar,
  PremiumAchievement,
  PremiumLevel
};
