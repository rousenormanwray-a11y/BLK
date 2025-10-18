import React from 'react';

interface PremiumVenueIconProps {
  size?: number;
  className?: string;
  variant?: 'pool-hall' | 'lounge' | 'premium';
}

export const PremiumVenueIcon: React.FC<PremiumVenueIconProps> = ({ 
  size = 24, 
  className = '',
  variant = 'pool-hall'
}) => {
  const baseSize = size;
  const centerX = baseSize / 2;
  const centerY = baseSize / 2;

  const renderPoolHall = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Building structure */}
      <rect 
        x={baseSize * 0.1} 
        y={baseSize * 0.3} 
        width={baseSize * 0.8} 
        height={baseSize * 0.6} 
        fill="url(#buildingGradient)" 
        stroke="url(#buildingBorder)" 
        strokeWidth="1"
        rx="2"
      />
      
      {/* Pool table */}
      <rect 
        x={baseSize * 0.25} 
        y={baseSize * 0.4} 
        width={baseSize * 0.5} 
        height={baseSize * 0.25} 
        fill="url(#tableGradient)" 
        stroke="url(#tableBorder)" 
        strokeWidth="1"
        rx="1"
      />
      
      {/* Pool balls */}
      <circle cx={baseSize * 0.35} cy={baseSize * 0.5} r={baseSize * 0.03} fill="#FFFFFF" />
      <circle cx={baseSize * 0.45} cy={baseSize * 0.5} r={baseSize * 0.03} fill="#000000" />
      <circle cx={baseSize * 0.55} cy={baseSize * 0.5} r={baseSize * 0.03} fill="#FF0000" />
      <circle cx={baseSize * 0.65} cy={baseSize * 0.5} r={baseSize * 0.03} fill="#0000FF" />
      
      {/* Cue stick */}
      <line 
        x1={baseSize * 0.2} 
        y1={baseSize * 0.52} 
        x2={baseSize * 0.3} 
        y2={baseSize * 0.48} 
        stroke="url(#cueGradient)" 
        strokeWidth="2"
        strokeLinecap="round"
      />
      
      {/* Windows */}
      <rect x={baseSize * 0.15} y={baseSize * 0.35} width={baseSize * 0.08} height={baseSize * 0.15} fill="url(#windowGradient)" />
      <rect x={baseSize * 0.77} y={baseSize * 0.35} width={baseSize * 0.08} height={baseSize * 0.15} fill="url(#windowGradient)" />
      
      {/* Nigerian flag colors accent */}
      <rect x={baseSize * 0.1} y={baseSize * 0.25} width={baseSize * 0.8} height={baseSize * 0.05} fill="url(#flagGradient)" />
      
      <defs>
        <linearGradient id="buildingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="100%" stopColor="#374151" />
        </linearGradient>
        <linearGradient id="buildingBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="tableGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="tableBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="cueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="windowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="flagGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="33%" stopColor="#FFFFFF" />
          <stop offset="66%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#00FF66" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderLounge = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Lounge building */}
      <rect 
        x={baseSize * 0.1} 
        y={baseSize * 0.2} 
        width={baseSize * 0.8} 
        height={baseSize * 0.7} 
        fill="url(#loungeGradient)" 
        stroke="url(#loungeBorder)" 
        strokeWidth="1"
        rx="3"
      />
      
      {/* Elegant entrance */}
      <rect 
        x={baseSize * 0.35} 
        y={baseSize * 0.4} 
        width={baseSize * 0.3} 
        height={baseSize * 0.4} 
        fill="url(#entranceGradient)" 
        stroke="url(#entranceBorder)" 
        strokeWidth="1"
        rx="2"
      />
      
      {/* Premium lighting */}
      <circle cx={baseSize * 0.25} cy={baseSize * 0.3} r={baseSize * 0.02} fill="#FFD700" />
      <circle cx={baseSize * 0.5} cy={baseSize * 0.25} r={baseSize * 0.03} fill="#FFD700" />
      <circle cx={baseSize * 0.75} cy={baseSize * 0.3} r={baseSize * 0.02} fill="#FFD700" />
      
      {/* Luxury accent */}
      <rect x={baseSize * 0.1} y={baseSize * 0.15} width={baseSize * 0.8} height={baseSize * 0.05} fill="url(#luxuryGradient)" />
      
      <defs>
        <linearGradient id="loungeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <linearGradient id="loungeBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="entranceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="entranceBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="luxuryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="50%" stopColor="#FFB86B" />
          <stop offset="100%" stopColor="#FFD700" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderPremium = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Premium building with glass facade */}
      <rect 
        x={baseSize * 0.1} 
        y={baseSize * 0.1} 
        width={baseSize * 0.8} 
        height={baseSize * 0.8} 
        fill="url(#premiumGradient)" 
        stroke="url(#premiumBorder)" 
        strokeWidth="2"
        rx="4"
      />
      
      {/* Glass panels */}
      <rect x={baseSize * 0.2} y={baseSize * 0.2} width={baseSize * 0.15} height={baseSize * 0.6} fill="url(#glassGradient)" opacity="0.7" />
      <rect x={baseSize * 0.4} y={baseSize * 0.2} width={baseSize * 0.15} height={baseSize * 0.6} fill="url(#glassGradient)" opacity="0.7" />
      <rect x={baseSize * 0.65} y={baseSize * 0.2} width={baseSize * 0.15} height={baseSize * 0.6} fill="url(#glassGradient)" opacity="0.7" />
      
      {/* Premium crown */}
      <g transform={`translate(${centerX}, ${baseSize * 0.15})`}>
        <path 
          d={`M -${baseSize * 0.15} ${baseSize * 0.05} L 0 -${baseSize * 0.1} L ${baseSize * 0.15} ${baseSize * 0.05} Z`}
          fill="url(#crownFill)"
          stroke="url(#crownStroke)"
          strokeWidth="1"
        />
        <circle cx={0} cy={-baseSize * 0.05} r={baseSize * 0.02} fill="#FFD700" />
      </g>
      
      {/* Nigerian flag accent */}
      <rect x={baseSize * 0.1} y={baseSize * 0.05} width={baseSize * 0.8} height={baseSize * 0.05} fill="url(#flagAccent)" />
      
      <defs>
        <linearGradient id="premiumGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="premiumBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="50%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="glassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="crownFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="crownStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFD700" />
        </linearGradient>
        <linearGradient id="flagAccent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="33%" stopColor="#FFFFFF" />
          <stop offset="66%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#00FF66" />
        </linearGradient>
      </defs>
    </svg>
  );

  switch (variant) {
    case 'pool-hall':
      return renderPoolHall();
    case 'lounge':
      return renderLounge();
    case 'premium':
      return renderPremium();
    default:
      return renderPoolHall();
  }
};

export default PremiumVenueIcon;
