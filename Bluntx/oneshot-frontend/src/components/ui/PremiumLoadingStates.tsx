// @ts-nocheck
import React from 'react';
import { motion } from 'framer-motion';
import { NigerianCulturalSpinner } from './NigerianCulturalElements';

// Nigerian-themed skeleton components
export const NigerianSkeletonCard: React.FC<{
  className?: string;
  variant?: 'default' | 'ankara' | 'flag';
}> = ({ className = '', variant = 'default' }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return 'bg-gradient-to-br from-green-600/10 to-gold-400/5';
      case 'flag':
        return 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10';
      default:
        return 'bg-oneshot-surface/50';
    }
  };

  return (
    <motion.div
      className={`
        ${getVariantStyles()}
        rounded-xl p-6 space-y-4
        ${className}
      `}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header skeleton */}
      <div className="flex items-center space-x-3">
        <motion.div
          className="w-12 h-12 bg-oneshot-surface/30 rounded-full"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        <div className="space-y-2 flex-1">
          <motion.div
            className="h-4 bg-oneshot-surface/30 rounded w-3/4"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
          />
          <motion.div
            className="h-3 bg-oneshot-surface/30 rounded w-1/2"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
          />
        </div>
      </div>

      {/* Content skeleton */}
      <div className="space-y-3">
        <motion.div
          className="h-3 bg-oneshot-surface/30 rounded w-full"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
        />
        <motion.div
          className="h-3 bg-oneshot-surface/30 rounded w-5/6"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
        />
        <motion.div
          className="h-3 bg-oneshot-surface/30 rounded w-4/6"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 1.0 }}
        />
      </div>

      {/* Action buttons skeleton */}
      <div className="flex space-x-3 pt-4">
        <motion.div
          className="h-8 bg-oneshot-surface/30 rounded w-20"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 1.2 }}
        />
        <motion.div
          className="h-8 bg-oneshot-surface/30 rounded w-16"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 1.4 }}
        />
      </div>
    </motion.div>
  );
};

// Nigerian-themed list skeleton
export const NigerianSkeletonList: React.FC<{
  count?: number;
  className?: string;
  variant?: 'default' | 'ankara' | 'flag';
}> = ({ count = 3, className = '', variant = 'default' }) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          className="flex items-center space-x-4 p-4 bg-oneshot-surface/30 rounded-lg"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <motion.div
            className="w-10 h-10 bg-oneshot-surface/50 rounded-full"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 }}
          />
          <div className="flex-1 space-y-2">
            <motion.div
              className="h-4 bg-oneshot-surface/50 rounded w-3/4"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.1 }}
            />
            <motion.div
              className="h-3 bg-oneshot-surface/50 rounded w-1/2"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.2 }}
            />
          </div>
          <motion.div
            className="w-16 h-6 bg-oneshot-surface/50 rounded"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.3 }}
          />
        </motion.div>
      ))}
    </div>
  );
};

// Nigerian-themed table skeleton
export const NigerianSkeletonTable: React.FC<{
  rows?: number;
  columns?: number;
  className?: string;
}> = ({ rows = 5, columns = 4, className = '' }) => {
  return (
    <div className={`bg-oneshot-surface/30 rounded-xl overflow-hidden ${className}`}>
      {/* Header skeleton */}
      <div className="flex space-x-4 p-4 bg-oneshot-surface/50">
        {Array.from({ length: columns }).map((_, index) => (
          <motion.div
            key={index}
            className="h-4 bg-oneshot-surface/70 rounded flex-1"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.1 }}
          />
        ))}
      </div>

      {/* Rows skeleton */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <motion.div
          key={rowIndex}
          className="flex space-x-4 p-4 border-t border-oneshot-border/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: rowIndex * 0.1 }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <motion.div
              key={colIndex}
              className="h-3 bg-oneshot-surface/50 rounded flex-1"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity, 
                delay: (rowIndex * columns + colIndex) * 0.1 
              }}
            />
          ))}
        </motion.div>
      ))}
    </div>
  );
};

// Nigerian-themed loading overlay
export const NigerianLoadingOverlay: React.FC<{
  isVisible: boolean;
  message?: string;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  isVisible, 
  message = "Loading...", 
  variant = 'default',
  className = '' 
}) => {
  if (!isVisible) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return 'bg-gradient-to-br from-green-600/20 to-gold-400/10';
      case 'flag':
        return 'bg-gradient-to-r from-green-600/20 via-white/10 to-green-600/20';
      default:
        return 'bg-oneshot-bg/95';
    }
  };

  return (
    <motion.div
      className={`
        fixed inset-0 z-50 flex items-center justify-center
        ${getVariantStyles()}
        backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="text-center">
        <NigerianCulturalSpinner size="lg" variant="flag" className="mx-auto mb-4" />
        <motion.p
          className="text-oneshot-text font-medium"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          {message}
        </motion.p>
      </div>
    </motion.div>
  );
};

// Nigerian-themed progress bar
export const NigerianProgressBar: React.FC<{
  progress: number;
  maxProgress?: number;
  variant?: 'default' | 'ankara' | 'flag';
  showPercentage?: boolean;
  className?: string;
}> = ({ 
  progress, 
  maxProgress = 100, 
  variant = 'default',
  showPercentage = true,
  className = '' 
}) => {
  const percentage = Math.min((progress / maxProgress) * 100, 100);

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-r from-green-600/20 to-gold-400/20',
          fill: 'bg-gradient-to-r from-green-600 to-gold-400'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/20 via-white/20 to-green-600/20',
          fill: 'bg-gradient-to-r from-green-600 via-white to-green-600'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          fill: 'bg-gradient-to-r from-oneshot-primary to-green-400'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`space-y-2 ${className}`}>
      <div className={`h-3 rounded-full overflow-hidden ${styles.bg}`}>
        <motion.div
          className={`h-full ${styles.fill} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
      {showPercentage && (
        <div className="flex justify-between text-sm text-oneshot-text-muted">
          <span>Progress</span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}
    </div>
  );
};

// Nigerian-themed loading dots
export const NigerianLoadingDots: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ size = 'md', variant = 'default', className = '' }) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'w-2 h-2';
      case 'lg': return 'w-4 h-4';
      default: return 'w-3 h-3';
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return 'bg-gradient-to-r from-green-600 to-gold-400';
      case 'flag':
        return 'bg-gradient-to-r from-green-600 via-white to-green-600';
      default:
        return 'bg-oneshot-primary';
    }
  };

  return (
    <div className={`flex space-x-2 ${className}`}>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className={`${getSizeClasses()} ${getVariantStyles()} rounded-full`}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: index * 0.2
          }}
        />
      ))}
    </div>
  );
};

// Nigerian-themed loading spinner with text
export const NigerianLoadingSpinner: React.FC<{
  message?: string;
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ 
  message = "Loading...", 
  variant = 'primary',
  size = 'md',
  className = '' 
}) => {
  return (
    <div className={`flex flex-col items-center space-y-3 ${className}`}>
      <NigerianCulturalSpinner size={size} variant={variant as any} />
      {message && (
        <motion.p
          className="text-oneshot-text-muted text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          {message}
        </motion.p>
      )}
    </div>
  );
};

// Nigerian-themed skeleton for challenge cards
export const NigerianChallengeSkeleton: React.FC<{
  count?: number;
  className?: string;
}> = ({ count = 3, className = '' }) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          className="bg-oneshot-surface/30 rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <motion.div
                className="w-12 h-12 bg-oneshot-surface/50 rounded-full"
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 }}
              />
              <div className="space-y-2">
                <motion.div
                  className="h-4 bg-oneshot-surface/50 rounded w-32"
                  animate={{ opacity: [0.3, 0.7, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.1 }}
                />
                <motion.div
                  className="h-3 bg-oneshot-surface/50 rounded w-24"
                  animate={{ opacity: [0.3, 0.7, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.2 }}
                />
              </div>
            </div>
            <motion.div
              className="w-16 h-6 bg-oneshot-surface/50 rounded-full"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.3 }}
            />
          </div>

          {/* Content */}
          <div className="space-y-3">
            <motion.div
              className="h-3 bg-oneshot-surface/50 rounded w-full"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.4 }}
            />
            <motion.div
              className="h-3 bg-oneshot-surface/50 rounded w-4/5"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.5 }}
            />
          </div>

          {/* Actions */}
          <div className="flex space-x-3 mt-6">
            <motion.div
              className="h-8 bg-oneshot-surface/50 rounded w-24"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.6 }}
            />
            <motion.div
              className="h-8 bg-oneshot-surface/50 rounded w-20"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 + 0.7 }}
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// Export all loading components
export default {
  NigerianSkeletonCard,
  NigerianSkeletonList,
  NigerianSkeletonTable,
  NigerianLoadingOverlay,
  NigerianProgressBar,
  NigerianLoadingDots,
  NigerianLoadingSpinner,
  NigerianChallengeSkeleton
};

