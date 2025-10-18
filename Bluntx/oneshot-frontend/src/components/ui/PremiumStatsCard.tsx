import React from 'react';
import { motion } from 'framer-motion';
import { PremiumCard } from './PremiumCard';

interface PremiumStatsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
  };
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  color?: 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

const colorClasses = {
  primary: {
    bg: 'bg-oneshot-primary/10',
    border: 'border-oneshot-primary/20',
    text: 'text-oneshot-primary',
    icon: 'text-oneshot-primary'
  },
  accent: {
    bg: 'bg-oneshot-accent/10',
    border: 'border-oneshot-accent/20',
    text: 'text-oneshot-accent',
    icon: 'text-oneshot-accent'
  },
  success: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    text: 'text-green-400',
    icon: 'text-green-400'
  },
  warning: {
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20',
    text: 'text-yellow-400',
    icon: 'text-yellow-400'
  },
  danger: {
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    text: 'text-red-400',
    icon: 'text-red-400'
  },
  info: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    text: 'text-blue-400',
    icon: 'text-blue-400'
  }
};

const getChangeIcon = (type: string) => {
  switch (type) {
    case 'increase':
      return '↗';
    case 'decrease':
      return '↘';
    default:
      return '→';
  }
};

const getChangeColor = (type: string) => {
  switch (type) {
    case 'increase':
      return 'text-green-400';
    case 'decrease':
      return 'text-red-400';
    default:
      return 'text-oneshot-text-muted';
  }
};

export const PremiumStatsCard: React.FC<PremiumStatsCardProps> = ({
  title,
  value,
  change,
  icon,
  trend = 'stable',
  color = 'primary',
  className = ''
}) => {
  const colors = colorClasses[color];

  return (
    <PremiumCard
      variant="glass"
      size="md"
      className={`${colors.bg} ${colors.border} ${className}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-oneshot-text-muted mb-1">
            {title}
          </h3>
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-bold ${colors.text}`}>
              {value}
            </span>
            {change && (
              <span className={`text-sm font-medium ${getChangeColor(change.type)}`}>
                {getChangeIcon(change.type)} {Math.abs(change.value)}%
              </span>
            )}
          </div>
        </div>
        
        {icon && (
          <div className={`${colors.icon} opacity-80`}>
            {icon}
          </div>
        )}
      </div>
      
      {/* Trend indicator */}
      {trend !== 'stable' && (
        <div className="mt-3 pt-3 border-t border-oneshot-border-light">
          <div className="flex items-center gap-2">
            <div className={`
              w-2 h-2 rounded-full
              ${trend === 'up' ? 'bg-green-400' : 'bg-red-400'}
            `} />
            <span className="text-xs text-oneshot-text-muted">
              {trend === 'up' ? 'Trending up' : 'Trending down'}
            </span>
          </div>
        </div>
      )}
    </PremiumCard>
  );
};

export default PremiumStatsCard;
