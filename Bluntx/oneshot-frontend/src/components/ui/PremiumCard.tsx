import React from 'react';
import { motion } from 'framer-motion';

interface PremiumCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  variant?: 'glass' | 'solid' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  style?: React.CSSProperties;
}

const variantClasses = {
  glass: 'bg-oneshot-glass backdrop-blur-sm border border-oneshot-border-light',
  solid: 'bg-oneshot-card border border-oneshot-border',
  gradient: 'bg-gradient-to-br from-oneshot-card to-oneshot-card-light border border-oneshot-border-light'
};

const sizeClasses = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8'
};

export const PremiumCard: React.FC<PremiumCardProps> = ({ 
  children, 
  className = '',
  onClick,
  hoverable = true,
  variant = 'glass',
  size = 'md',
  style
}) => {
  const baseClasses = `
    ${variantClasses[variant]}
    ${sizeClasses[size]}
    rounded-xl shadow-glass
    ${hoverable ? 'hover:shadow-glass-hover transition-all duration-300 transform hover:-translate-y-1' : ''}
    ${onClick ? 'cursor-pointer' : ''}
    ${className}
  `;

  if (hoverable) {
    return (
      <motion.div
        className={baseClasses}
        onClick={onClick}
        style={style}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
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
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
};

export default PremiumCard;
