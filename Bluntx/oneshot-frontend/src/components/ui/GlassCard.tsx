import React from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  style?: React.CSSProperties;
  variant?: 'default' | 'premium' | 'nigerian' | 'minimal';
  depth?: 'shallow' | 'medium' | 'deep';
  animated?: boolean;
}

const variantClasses = {
  default: 'bg-oneshot-glass backdrop-blur-sm border border-oneshot-border-light',
  premium: 'bg-gradient-to-br from-oneshot-glass to-oneshot-card-light backdrop-blur-md border border-oneshot-border',
  nigerian: 'bg-gradient-to-br from-green-500/10 via-white/5 to-green-500/10 backdrop-blur-lg border border-green-500/20',
  minimal: 'bg-oneshot-card/50 backdrop-blur-xs border border-oneshot-border-light/50'
};

const depthClasses = {
  shallow: 'shadow-glass',
  medium: 'shadow-glass-hover',
  deep: 'shadow-2xl'
};

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '',
  onClick,
  hoverable = true,
  style,
  variant = 'default',
  depth = 'medium',
  animated = true
}) => {
  const baseClasses = `
    ${variantClasses[variant]}
    ${depthClasses[depth]}
    rounded-xl p-5
    ${hoverable ? 'hover:shadow-glass-hover transition-all duration-300 transform hover:-translate-y-1 hover:scale-[1.02]' : ''}
    ${onClick ? 'cursor-pointer' : ''}
    ${className}
  `;

  if (animated && hoverable) {
    return (
      <motion.div
        className={baseClasses}
        onClick={onClick}
        style={style}
        whileHover={{ 
          y: -4, 
          scale: 1.02,
          boxShadow: '0 20px 40px rgba(0, 255, 102, 0.15)'
        }}
        whileTap={{ scale: 0.98 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={baseClasses}
      onClick={onClick}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
