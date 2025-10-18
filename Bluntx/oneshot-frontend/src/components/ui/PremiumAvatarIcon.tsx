import React from 'react';

interface PremiumAvatarIconProps {
  size?: number;
  className?: string;
  variant?: 'ankara' | 'gradient' | 'crown';
}

export const PremiumAvatarIcon: React.FC<PremiumAvatarIconProps> = ({ 
  size = 24, 
  className = '',
  variant = 'ankara'
}) => {
  const baseSize = size;
  const centerX = baseSize / 2;
  const centerY = baseSize / 2;
  const radius = baseSize * 0.4;

  const renderAnkaraPattern = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Base circle */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius} 
        fill="url(#ankaraGradient)" 
        stroke="url(#ankaraBorder)" 
        strokeWidth="1"
      />
      
      {/* Ankara pattern elements */}
      <g fill="url(#ankaraAccent)">
        {/* Geometric patterns inspired by Ankara fabric */}
        <circle cx={centerX - radius * 0.3} cy={centerY - radius * 0.3} r={radius * 0.15} />
        <circle cx={centerX + radius * 0.3} cy={centerY - radius * 0.3} r={radius * 0.15} />
        <circle cx={centerX} cy={centerY + radius * 0.3} r={radius * 0.15} />
        
        {/* Diamond pattern */}
        <polygon 
          points={`${centerX},${centerY - radius * 0.1} ${centerX + radius * 0.1},${centerY} ${centerX},${centerY + radius * 0.1} ${centerX - radius * 0.1},${centerY}`}
        />
      </g>
      
      {/* Gradients */}
      <defs>
        <linearGradient id="ankaraGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="50%" stopColor="#FFB86B" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id="ankaraBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="ankaraAccent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F3F4F6" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderGradientAvatar = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius} 
        fill="url(#gradientFill)" 
        stroke="url(#gradientBorder)" 
        strokeWidth="2"
      />
      
      {/* Inner glow effect */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius * 0.7} 
        fill="none" 
        stroke="url(#innerGlow)" 
        strokeWidth="1"
        opacity="0.6"
      />
      
      <defs>
        <radialGradient id="gradientFill" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="50%" stopColor="#FFB86B" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </radialGradient>
        <linearGradient id="gradientBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="innerGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#00FF66" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderCrownAvatar = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Base circle */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius} 
        fill="url(#crownGradient)" 
        stroke="url(#crownBorder)" 
        strokeWidth="2"
      />
      
      {/* Crown on top */}
      <g transform={`translate(${centerX}, ${centerY - radius * 0.2})`}>
        <path 
          d={`M -${radius * 0.3} ${radius * 0.1} L 0 -${radius * 0.2} L ${radius * 0.3} ${radius * 0.1} Z`}
          fill="url(#crownFill)"
          stroke="url(#crownStroke)"
          strokeWidth="1"
        />
        {/* Crown jewels */}
        <circle cx={-radius * 0.15} cy={-radius * 0.05} r={radius * 0.05} fill="#FFD700" />
        <circle cx={0} cy={-radius * 0.1} r={radius * 0.06} fill="#FF6B6B" />
        <circle cx={radius * 0.15} cy={-radius * 0.05} r={radius * 0.05} fill="#4ECDC4" />
      </g>
      
      <defs>
        <radialGradient id="crownGradient" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="50%" stopColor="#FFB86B" />
          <stop offset="100%" stopColor="#00FF66" />
        </radialGradient>
        <linearGradient id="crownBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FF6B6B" />
        </linearGradient>
        <linearGradient id="crownFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="crownStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFD700" />
        </linearGradient>
      </defs>
    </svg>
  );

  switch (variant) {
    case 'ankara':
      return renderAnkaraPattern();
    case 'gradient':
      return renderGradientAvatar();
    case 'crown':
      return renderCrownAvatar();
    default:
      return renderAnkaraPattern();
  }
};

export default PremiumAvatarIcon;
