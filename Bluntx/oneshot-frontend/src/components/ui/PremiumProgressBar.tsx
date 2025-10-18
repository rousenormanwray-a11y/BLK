import React from 'react';
import { motion } from 'framer-motion';

interface PremiumProgressBarProps {
  progress: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'accent' | 'success' | 'warning' | 'danger';
  showPercentage?: boolean;
  label?: string;
  animated?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-4'
};

const variantClasses = {
  primary: 'bg-oneshot-primary',
  accent: 'bg-oneshot-accent',
  success: 'bg-oneshot-success',
  warning: 'bg-oneshot-warning',
  danger: 'bg-oneshot-danger'
};

const textSizeClasses = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base'
};

export const PremiumProgressBar: React.FC<PremiumProgressBarProps> = ({
  progress,
  size = 'md',
  variant = 'primary',
  showPercentage = false,
  label,
  animated = true,
  className = ''
}) => {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={`space-y-2 ${className}`}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center">
          {label && (
            <span className={`${textSizeClasses[size]} text-oneshot-text font-medium`}>
              {label}
            </span>
          )}
          {showPercentage && (
            <span className={`${textSizeClasses[size]} text-oneshot-text-muted font-mono`}>
              {Math.round(clampedProgress)}%
            </span>
          )}
        </div>
      )}
      
      <div className={`
        ${sizeClasses[size]}
        bg-oneshot-bg/30 rounded-full overflow-hidden
        border border-oneshot-border-light
      `}>
        <motion.div
          className={`
            ${sizeClasses[size]}
            ${variantClasses[variant]}
            rounded-full relative overflow-hidden
          `}
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={{ 
            duration: animated ? 1.5 : 0,
            ease: "easeOut"
          }}
        >
          {/* Animated shimmer effect */}
          {animated && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ['-100%', '100%'] }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default PremiumProgressBar;
