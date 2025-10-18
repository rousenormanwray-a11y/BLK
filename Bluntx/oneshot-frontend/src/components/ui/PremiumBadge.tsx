import React from 'react';
import { motion } from 'framer-motion';

interface PremiumBadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'pill' | 'square';
  animated?: boolean;
  className?: string;
}

const variantClasses = {
  primary: 'bg-oneshot-primary/20 text-oneshot-primary border-oneshot-primary/30',
  accent: 'bg-oneshot-accent/20 text-oneshot-accent border-oneshot-accent/30',
  success: 'bg-green-500/20 text-green-400 border-green-500/30',
  warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  danger: 'bg-red-500/20 text-red-400 border-red-500/30',
  info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  neutral: 'bg-oneshot-text-muted/20 text-oneshot-text-muted border-oneshot-text-muted/30'
};

const sizeClasses = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
  lg: 'px-4 py-2 text-base'
};

const shapeClasses = {
  rounded: 'rounded-lg',
  pill: 'rounded-full',
  square: 'rounded'
};

export const PremiumBadge: React.FC<PremiumBadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  shape = 'pill',
  animated = false,
  className = ''
}) => {
  const baseClasses = `
    ${variantClasses[variant]}
    ${sizeClasses[size]}
    ${shapeClasses[shape]}
    border font-medium inline-flex items-center justify-center
    backdrop-blur-sm
    ${className}
  `;

  if (animated) {
    return (
      <motion.span
        className={baseClasses}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.span>
    );
  }

  return (
    <span className={baseClasses}>
      {children}
    </span>
  );
};

export default PremiumBadge;
