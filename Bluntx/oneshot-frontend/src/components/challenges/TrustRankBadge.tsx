import React from 'react';
import { ShieldCheck, ShieldWarning, Shield } from 'phosphor-react';
;

interface TrustRankBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  showScore?: boolean;
  className?: string;
}

const getColorClass = (score: number) => {
  if (score >= 80) return 'text-oneshot-primary border-oneshot-primary/40 bg-oneshot-primary/10';
  if (score >= 60) return 'text-oneshot-accent border-oneshot-accent/40 bg-oneshot-accent/10';
  return 'text-oneshot-danger border-oneshot-danger/40 bg-oneshot-danger/10';
};

const getIcon = (score: number) => {
  if (score >= 80) return ShieldCheck;
  if (score >= 60) return ShieldWarning;
  return Shield;
};

const getSizeClasses = (size: 'sm' | 'md' | 'lg') => {
  switch (size) {
    case 'sm':
      return 'px-2 py-1 text-xs';
    case 'lg':
      return 'px-4 py-2 text-sm';
    default:
      return 'px-3 py-1.5 text-sm';
  }
};

const TrustRankBadge: React.FC<TrustRankBadgeProps> = ({ 
  score, 
  size = 'md',
  showIcon = true,
  showScore = true,
  className = ''
}) => {
  const IconComponent = getIcon(score);
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;
  
  return (
    <div className={`
      flex items-center gap-1 rounded-full 
      border ${getColorClass(score)}
      ${getSizeClasses(size)}
      font-medium ${className}
    `}>
      {showIcon && <IconComponent size={iconSize} weight="fill" />}
      {showScore && <span>Trust {score}</span>}
    </div>
  );
};

export default TrustRankBadge;
