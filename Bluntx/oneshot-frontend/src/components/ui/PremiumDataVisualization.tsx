import React from 'react';
import { motion } from 'framer-motion';
import { TrendUp, TrendDown, Activity, Crown, Medal } from 'phosphor-react';
;

// Premium Stats Card Component
export const PremiumStatsCard: React.FC<{
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
  };
  icon?: React.ReactNode;
  variant?: 'default' | 'ankara' | 'flag' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ 
  title, 
  value, 
  change,
  icon,
  variant = 'default',
  size = 'md',
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/20 to-gold-400/10',
          border: 'border-green-500/30',
          icon: 'text-green-400',
          value: 'text-oneshot-text',
          title: 'text-oneshot-text-muted'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/20 via-white/10 to-green-600/20',
          border: 'border-green-500/30',
          icon: 'text-green-400',
          value: 'text-oneshot-text',
          title: 'text-oneshot-text-muted'
        };
      case 'gradient':
        return {
          bg: 'bg-gradient-to-br from-oneshot-primary/20 to-green-400/10',
          border: 'border-oneshot-primary/30',
          icon: 'text-oneshot-primary',
          value: 'text-oneshot-text',
          title: 'text-oneshot-text-muted'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/50',
          border: 'border-oneshot-border/30',
          icon: 'text-oneshot-primary',
          value: 'text-oneshot-text',
          title: 'text-oneshot-text-muted'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          padding: 'p-4',
          iconSize: 'w-8 h-8',
          valueSize: 'text-xl',
          titleSize: 'text-sm'
        };
      case 'lg':
        return {
          padding: 'p-8',
          iconSize: 'w-16 h-16',
          valueSize: 'text-4xl',
          titleSize: 'text-lg'
        };
      default:
        return {
          padding: 'p-6',
          iconSize: 'w-12 h-12',
          valueSize: 'text-2xl',
          titleSize: 'text-base'
        };
    }
  };

  const styles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  const getChangeIcon = () => {
    if (!change) return null;
    switch (change.type) {
      case 'increase':
        return <TrendUp size={16} className="text-green-400" weight="fill" />;
      case 'decrease':
        return <TrendDown size={16} className="text-red-400" weight="fill" />;
      default:
        return <Activity size={16} className="text-oneshot-text-muted" weight="fill" />;
    }
  };

  const getChangeColor = () => {
    if (!change) return '';
    switch (change.type) {
      case 'increase':
        return 'text-green-400';
      case 'decrease':
        return 'text-red-400';
      default:
        return 'text-oneshot-text-muted';
    }
  };

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl ${sizeStyles.padding} backdrop-blur-sm
        hover:shadow-lg transition-all duration-300
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className={`${styles.title} ${sizeStyles.titleSize} font-medium mb-2`}>
            {title}
          </p>
          <p className={`${styles.value} ${sizeStyles.valueSize} font-bold`}>
            {value}
          </p>
          {change && (
            <div className={`flex items-center space-x-1 mt-2 ${getChangeColor()}`}>
              {getChangeIcon()}
              <span className="text-sm font-medium">
                {change.value > 0 ? '+' : ''}{change.value}%
              </span>
            </div>
          )}
        </div>
        {icon && (
          <motion.div
            className={`${styles.icon} ${sizeStyles.iconSize} flex items-center justify-center`}
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            {icon}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// Premium Progress Bar Component
export const PremiumProgressBar: React.FC<{
  label: string;
  value: number;
  max?: number;
  variant?: 'default' | 'ankara' | 'flag' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
  className?: string;
}> = ({ 
  label, 
  value, 
  max = 100,
  variant = 'default',
  size = 'md',
  showPercentage = true,
  className = '' 
}) => {
  const percentage = Math.min((value / max) * 100, 100);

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
      case 'gradient':
        return {
          bg: 'bg-oneshot-surface/30',
          fill: 'bg-gradient-to-r from-oneshot-primary to-green-400'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          fill: 'bg-oneshot-primary'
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
      <div className="flex justify-between items-center">
        <span className="text-oneshot-text font-medium">{label}</span>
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
    </div>
  );
};

// Premium Chart Component (Simple Bar Chart)
export const PremiumChartBar: React.FC<{
  data: { label: string; value: number; color?: string }[];
  title?: string;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  data, 
  title,
  variant = 'default',
  className = '' 
}) => {
  const maxValue = Math.max(...data.map(d => d.value));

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
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl p-6 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {title && (
        <h3 className="text-lg font-semibold text-oneshot-text mb-6">
          {title}
        </h3>
      )}
      <div className="space-y-4">
        {data.map((item, index) => {
          const height = (item.value / maxValue) * 100;
          const color = item.color || 'bg-oneshot-primary';
          
          return (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-oneshot-text font-medium">{item.label}</span>
                <span className="text-oneshot-text-muted text-sm">{item.value}</span>
              </div>
              <div className="h-3 bg-oneshot-surface/30 rounded-full overflow-hidden">
                <motion.div
                  className={`${color} h-full rounded-full`}
                  initial={{ width: 0 }}
                  animate={{ width: `${height}%` }}
                  transition={{ duration: 1, delay: index * 0.1, ease: "easeOut" }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

// Premium Pie Chart Component (Simple)
export const PremiumPieChart: React.FC<{
  data: { label: string; value: number; color: string }[];
  title?: string;
  variant?: 'default' | 'ankara' | 'flag';
  size?: number;
  className?: string;
}> = ({ 
  data, 
  title,
  variant = 'default',
  size = 200,
  className = '' 
}) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;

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
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const styles = getVariantStyles();

  const createPath = (value: number, color: string) => {
    const percentage = (value / total) * 100;
    const angle = (percentage / 100) * 360;
    const radius = size / 2 - 10;
    const centerX = size / 2;
    const centerY = size / 2;

    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle += angle;

    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;

    const x1 = centerX + radius * Math.cos(startAngleRad);
    const y1 = centerY + radius * Math.sin(startAngleRad);
    const x2 = centerX + radius * Math.cos(endAngleRad);
    const y2 = centerY + radius * Math.sin(endAngleRad);

    const largeArcFlag = angle > 180 ? 1 : 0;

    return {
      path: `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`,
      color
    };
  };

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl p-6 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {title && (
        <h3 className="text-lg font-semibold text-oneshot-text mb-6">
          {title}
        </h3>
      )}
      <div className="flex items-center space-x-6">
        <div className="relative">
          <svg width={size} height={size} className="transform -rotate-90">
            {data.map((item, index) => {
              const pathData = createPath(item.value, item.color);
              return (
                <motion.path
                  key={index}
                  d={pathData.path}
                  fill={pathData.color}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: index * 0.1 }}
                />
              );
            })}
          </svg>
        </div>
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <div>
                <p className="text-oneshot-text font-medium">{item.label}</p>
                <p className="text-oneshot-text-muted text-sm">
                  {item.value} ({Math.round((item.value / total) * 100)}%)
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export const PremiumLeaderboard: React.FC<{
  data: { 
    rank: number; 
    name: string; 
    score: number; 
    avatar?: string;
    badge?: string;
  }[];
  title?: string;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  data, 
  title,
  variant = 'default',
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
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown size={20} className="text-yellow-400" weight="fill" />;
      case 2:
        return <Medal size={20} className="text-gray-400" weight="fill" />;
      case 3:
        return <Medal size={20} className="text-orange-400" weight="fill" />;
      default:
        return <span className="text-oneshot-text-muted font-bold">#{rank}</span>;
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl p-6 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {title && (
        <h3 className="text-lg font-semibold text-oneshot-text mb-6">
          {title}
        </h3>
      )}
      <div className="space-y-3">
        {data.map((item, index) => (
          <motion.div
            key={index}
            className="flex items-center space-x-4 p-3 bg-oneshot-surface/20 rounded-lg hover:bg-oneshot-surface/30 transition-colors"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <div className="flex items-center justify-center w-8">
              {getRankIcon(item.rank)}
            </div>
            <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
              {item.avatar ? (
                <img src={item.avatar} alt={item.name} className="w-8 h-8 rounded-full" />
              ) : (
                <span className="text-oneshot-primary font-bold">
                  {item.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1">
              <p className="text-oneshot-text font-medium">{item.name}</p>
              {item.badge && (
                <p className="text-oneshot-text-muted text-sm">{item.badge}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-oneshot-primary font-bold">{item.score}</p>
              <p className="text-oneshot-text-muted text-sm">points</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// Export all data visualization components
export default {
  PremiumStatsCard,
  PremiumProgressBar,
  PremiumChartBar,
  PremiumPieChart,
};


