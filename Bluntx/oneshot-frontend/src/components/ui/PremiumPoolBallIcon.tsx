import React from 'react';

interface PremiumPoolBallIconProps {
  size?: number;
  className?: string;
  variant?: '8-ball' | 'cue-ball' | 'striped' | 'solid' | 'nigerian';
  number?: number;
}

export const PremiumPoolBallIcon: React.FC<PremiumPoolBallIconProps> = ({ 
  size = 24, 
  className = '',
  variant = '8-ball',
  number = 8
}) => {
  const baseSize = size;
  const centerX = baseSize / 2;
  const centerY = baseSize / 2;
  const radius = baseSize * 0.4;

  const render8Ball = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Main ball */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius} 
        fill="url(#ball8Gradient)" 
        stroke="url(#ball8Border)" 
        strokeWidth="1"
      />
      
      {/* Highlight */}
      <ellipse 
        cx={centerX - radius * 0.2} 
        cy={centerY - radius * 0.2} 
        rx={radius * 0.3} 
        ry={radius * 0.2} 
        fill="url(#highlightGradient)" 
        opacity="0.6"
      />
      
      {/* Number 8 */}
      <text 
        x={centerX} 
        y={centerY + radius * 0.1} 
        textAnchor="middle" 
        fontSize={radius * 0.6} 
        fontWeight="bold" 
        fill="white"
        fontFamily="Arial, sans-serif"
      >
        8
      </text>
      
      <defs>
        <radialGradient id="ball8Gradient" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>
        <linearGradient id="ball8Border" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#374151" />
          <stop offset="100%" stopColor="#1F2937" />
        </linearGradient>
        <radialGradient id="highlightGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
    </svg>
  );

  const renderCueBall = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Main ball */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius} 
        fill="url(#cueBallGradient)" 
        stroke="url(#cueBallBorder)" 
        strokeWidth="1"
      />
      
      {/* Highlight */}
      <ellipse 
        cx={centerX - radius * 0.2} 
        cy={centerY - radius * 0.2} 
        rx={radius * 0.3} 
        ry={radius * 0.2} 
        fill="url(#highlightGradient)" 
        opacity="0.8"
      />
      
      <defs>
        <radialGradient id="cueBallGradient" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F9FAFB" />
          <stop offset="100%" stopColor="#E5E7EB" />
        </radialGradient>
        <linearGradient id="cueBallBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D1D5DB" />
          <stop offset="100%" stopColor="#9CA3AF" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderStriped = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Main ball */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius} 
        fill="url(#stripedGradient)" 
        stroke="url(#stripedBorder)" 
        strokeWidth="1"
      />
      
      {/* Stripes */}
      <rect 
        x={centerX - radius} 
        y={centerY - radius * 0.1} 
        width={radius * 2} 
        height={radius * 0.2} 
        fill="white" 
        opacity="0.9"
      />
      <rect 
        x={centerX - radius} 
        y={centerY + radius * 0.1} 
        width={radius * 2} 
        height={radius * 0.2} 
        fill="white" 
        opacity="0.9"
      />
      
      {/* Highlight */}
      <ellipse 
        cx={centerX - radius * 0.2} 
        cy={centerY - radius * 0.2} 
        rx={radius * 0.3} 
        ry={radius * 0.2} 
        fill="url(#highlightGradient)" 
        opacity="0.6"
      />
      
      {/* Number */}
      <text 
        x={centerX} 
        y={centerY + radius * 0.1} 
        textAnchor="middle" 
        fontSize={radius * 0.5} 
        fontWeight="bold" 
        fill="white"
        fontFamily="Arial, sans-serif"
      >
        {number}
      </text>
      
      <defs>
        <radialGradient id="stripedGradient" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </radialGradient>
        <linearGradient id="stripedBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderSolid = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Main ball */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius} 
        fill="url(#solidGradient)" 
        stroke="url(#solidBorder)" 
        strokeWidth="1"
      />
      
      {/* Highlight */}
      <ellipse 
        cx={centerX - radius * 0.2} 
        cy={centerY - radius * 0.2} 
        rx={radius * 0.3} 
        ry={radius * 0.2} 
        fill="url(#highlightGradient)" 
        opacity="0.6"
      />
      
      {/* Number */}
      <text 
        x={centerX} 
        y={centerY + radius * 0.1} 
        textAnchor="middle" 
        fontSize={radius * 0.5} 
        fontWeight="bold" 
        fill="white"
        fontFamily="Arial, sans-serif"
      >
        {number}
      </text>
      
      <defs>
        <radialGradient id="solidGradient" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </radialGradient>
        <linearGradient id="solidBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderNigerian = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Main ball with Nigerian flag colors */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius} 
        fill="url(#nigerianGradient)" 
        stroke="url(#nigerianBorder)" 
        strokeWidth="2"
      />
      
      {/* Nigerian flag pattern */}
      <rect 
        x={centerX - radius * 0.8} 
        y={centerY - radius * 0.1} 
        width={radius * 0.4} 
        height={radius * 0.2} 
        fill="#00FF66" 
      />
      <rect 
        x={centerX - radius * 0.4} 
        y={centerY - radius * 0.1} 
        width={radius * 0.4} 
        height={radius * 0.2} 
        fill="white" 
      />
      <rect 
        x={centerX} 
        y={centerY - radius * 0.1} 
        width={radius * 0.4} 
        height={radius * 0.2} 
        fill="#00FF66" 
      />
      
      {/* Highlight */}
      <ellipse 
        cx={centerX - radius * 0.2} 
        cy={centerY - radius * 0.2} 
        rx={radius * 0.3} 
        ry={radius * 0.2} 
        fill="url(#highlightGradient)" 
        opacity="0.7"
      />
      
      {/* Premium accent */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={radius * 0.1} 
        fill="url(#premiumAccent)" 
        opacity="0.8"
      />
      
      <defs>
        <radialGradient id="nigerianGradient" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>
        <linearGradient id="nigerianBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="50%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <radialGradient id="premiumAccent" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </radialGradient>
      </defs>
    </svg>
  );

  switch (variant) {
    case '8-ball':
      return render8Ball();
    case 'cue-ball':
      return renderCueBall();
    case 'striped':
      return renderStriped();
    case 'solid':
      return renderSolid();
    case 'nigerian':
      return renderNigerian();
    default:
      return render8Ball();
  }
};

export default PremiumPoolBallIcon;
