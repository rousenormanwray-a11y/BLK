import React from 'react';
import { Trophy } from 'phosphor-react';

interface PremiumTrophyIconProps {
  size?: number;
  className?: string;
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
  variant?: 'classic' | 'nigerian' | 'obelisk' | 'premium';
}

export const PremiumTrophyIcon: React.FC<PremiumTrophyIconProps> = ({ 
  size = 24, 
  className = '',
  weight = 'fill',
  variant = 'premium'
}) => {
  // For classic variant, use the original Phosphor icon
  if (variant === 'classic') {
    return (
      <Trophy 
        size={size} 
        weight={weight}
        className={`text-oneshot-primary drop-shadow-sm ${className}`} 
      />
    );
  }

  // For custom variants, render SVG
  const baseSize = size;
  const centerX = baseSize / 2;
  const centerY = baseSize / 2;

  const renderNigerianTrophy = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Base */}
      <rect 
        x={centerX - baseSize * 0.15} 
        y={centerY + baseSize * 0.2} 
        width={baseSize * 0.3} 
        height={baseSize * 0.1} 
        fill="url(#nigerianBaseGradient)" 
        stroke="url(#nigerianBaseBorder)" 
        strokeWidth="0.5"
        rx="2"
      />
      
      {/* Stem */}
      <rect 
        x={centerX - baseSize * 0.05} 
        y={centerY - baseSize * 0.1} 
        width={baseSize * 0.1} 
        height={baseSize * 0.3} 
        fill="url(#nigerianStemGradient)" 
        stroke="url(#nigerianStemBorder)" 
        strokeWidth="0.5"
        rx="1"
      />
      
      {/* Trophy cup */}
      <path 
        d={`M ${centerX - baseSize * 0.2} ${centerY - baseSize * 0.1} 
             Q ${centerX} ${centerY - baseSize * 0.25} ${centerX + baseSize * 0.2} ${centerY - baseSize * 0.1}
             L ${centerX + baseSize * 0.15} ${centerY + baseSize * 0.05}
             Q ${centerX} ${centerY + baseSize * 0.1} ${centerX - baseSize * 0.15} ${centerY + baseSize * 0.05}
             Z`}
        fill="url(#nigerianCupGradient)" 
        stroke="url(#nigerianCupBorder)" 
        strokeWidth="0.5"
      />
      
      {/* Nigerian flag pattern on cup */}
      <rect x={centerX - baseSize * 0.15} y={centerY - baseSize * 0.08} width={baseSize * 0.1} height={baseSize * 0.03} fill="#00FF66" />
      <rect x={centerX - baseSize * 0.05} y={centerY - baseSize * 0.08} width={baseSize * 0.1} height={baseSize * 0.03} fill="white" />
      <rect x={centerX + baseSize * 0.05} y={centerY - baseSize * 0.08} width={baseSize * 0.1} height={baseSize * 0.03} fill="#00FF66" />
      
      {/* Glow effect */}
      <circle 
        cx={centerX} 
        cy={centerY - baseSize * 0.15} 
        r={baseSize * 0.25} 
        fill="none" 
        stroke="url(#nigerianGlow)" 
        strokeWidth="1"
        opacity="0.3"
      />
      
      <defs>
        <linearGradient id="nigerianBaseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="nigerianBaseBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="nigerianStemGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="nigerianStemBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="nigerianCupGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="nigerianCupBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <radialGradient id="nigerianGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
    </svg>
  );

  const renderObeliskTrophy = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Obelisk base */}
      <rect 
        x={centerX - baseSize * 0.2} 
        y={centerY + baseSize * 0.15} 
        width={baseSize * 0.4} 
        height={baseSize * 0.15} 
        fill="url(#obeliskBaseGradient)" 
        stroke="url(#obeliskBaseBorder)" 
        strokeWidth="0.5"
        rx="2"
      />
      
      {/* Obelisk shaft */}
      <rect 
        x={centerX - baseSize * 0.08} 
        y={centerY - baseSize * 0.2} 
        width={baseSize * 0.16} 
        height={baseSize * 0.35} 
        fill="url(#obeliskShaftGradient)" 
        stroke="url(#obeliskShaftBorder)" 
        strokeWidth="0.5"
        rx="1"
      />
      
      {/* Obelisk pyramid top */}
      <path 
        d={`M ${centerX - baseSize * 0.08} ${centerY - baseSize * 0.2} 
             L ${centerX} ${centerY - baseSize * 0.35} 
             L ${centerX + baseSize * 0.08} ${centerY - baseSize * 0.2} Z`}
        fill="url(#obeliskPyramidGradient)" 
        stroke="url(#obeliskPyramidBorder)" 
        strokeWidth="0.5"
      />
      
      {/* Nigerian flag pattern on shaft */}
      <rect x={centerX - baseSize * 0.06} y={centerY - baseSize * 0.05} width={baseSize * 0.04} height={baseSize * 0.02} fill="#00FF66" />
      <rect x={centerX - baseSize * 0.02} y={centerY - baseSize * 0.05} width={baseSize * 0.04} height={baseSize * 0.02} fill="white" />
      <rect x={centerX + baseSize * 0.02} y={centerY - baseSize * 0.05} width={baseSize * 0.04} height={baseSize * 0.02} fill="#00FF66" />
      
      {/* Hieroglyphic-style decorations */}
      <circle cx={centerX - baseSize * 0.04} cy={centerY - baseSize * 0.15} r={baseSize * 0.01} fill="#FFD700" />
      <circle cx={centerX + baseSize * 0.04} cy={centerY - baseSize * 0.15} r={baseSize * 0.01} fill="#FFD700" />
      <rect x={centerX - baseSize * 0.01} y={centerY - baseSize * 0.12} width={baseSize * 0.02} height={baseSize * 0.02} fill="#FFD700" />
      
      {/* Glow effect */}
      <circle 
        cx={centerX} 
        cy={centerY - baseSize * 0.1} 
        r={baseSize * 0.3} 
        fill="none" 
        stroke="url(#obeliskGlow)" 
        strokeWidth="1"
        opacity="0.4"
      />
      
      <defs>
        <linearGradient id="obeliskBaseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="100%" stopColor="#374151" />
        </linearGradient>
        <linearGradient id="obeliskBaseBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="obeliskShaftGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#374151" />
          <stop offset="100%" stopColor="#1F2937" />
        </linearGradient>
        <linearGradient id="obeliskShaftBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="obeliskPyramidGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="obeliskPyramidBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <radialGradient id="obeliskGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
    </svg>
  );

  const renderPremiumTrophy = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Premium base */}
      <rect 
        x={centerX - baseSize * 0.18} 
        y={centerY + baseSize * 0.2} 
        width={baseSize * 0.36} 
        height={baseSize * 0.12} 
        fill="url(#premiumBaseGradient)" 
        stroke="url(#premiumBaseBorder)" 
        strokeWidth="0.5"
        rx="3"
      />
      
      {/* Premium stem */}
      <rect 
        x={centerX - baseSize * 0.06} 
        y={centerY - baseSize * 0.1} 
        width={baseSize * 0.12} 
        height={baseSize * 0.3} 
        fill="url(#premiumStemGradient)" 
        stroke="url(#premiumStemBorder)" 
        strokeWidth="0.5"
        rx="2"
      />
      
      {/* Premium trophy cup */}
      <path 
        d={`M ${centerX - baseSize * 0.22} ${centerY - baseSize * 0.1} 
             Q ${centerX} ${centerY - baseSize * 0.3} ${centerX + baseSize * 0.22} ${centerY - baseSize * 0.1}
             L ${centerX + baseSize * 0.18} ${centerY + baseSize * 0.05}
             Q ${centerX} ${centerY + baseSize * 0.1} ${centerX - baseSize * 0.18} ${centerY + baseSize * 0.05}
             Z`}
        fill="url(#premiumCupGradient)" 
        stroke="url(#premiumCupBorder)" 
        strokeWidth="0.5"
      />
      
      {/* Premium crown on top */}
      <g transform={`translate(${centerX}, ${centerY - baseSize * 0.3})`}>
        <path 
          d={`M -${baseSize * 0.1} ${baseSize * 0.05} L 0 -${baseSize * 0.08} L ${baseSize * 0.1} ${baseSize * 0.05} Z`}
          fill="url(#premiumCrownGradient)" 
          stroke="url(#premiumCrownBorder)" 
          strokeWidth="0.5"
        />
        <circle cx={0} cy={-baseSize * 0.04} r={baseSize * 0.015} fill="#FFD700" />
      </g>
      
      {/* Premium glow effect */}
      <circle 
        cx={centerX} 
        cy={centerY - baseSize * 0.15} 
        r={baseSize * 0.35} 
        fill="none" 
        stroke="url(#premiumGlow)" 
        strokeWidth="1"
        opacity="0.5"
      />
      
      <defs>
        <linearGradient id="premiumBaseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="premiumBaseBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="premiumStemGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="premiumStemBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="premiumCupGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="premiumCupBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="premiumCrownGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="premiumCrownBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <radialGradient id="premiumGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
    </svg>
  );

  // Handle classic variant separately
  if ((variant as string) === 'classic') {
    return (
      <Trophy 
        size={size} 
        weight={weight}
        className={`text-oneshot-primary drop-shadow-sm ${className}`} 
      />
    );
  }

  // Handle custom variants
  if (variant === 'nigerian') {
    return renderNigerianTrophy();
  }
  
  if (variant === 'obelisk') {
    return renderObeliskTrophy();
  }
  
  if (variant === 'premium') {
    return renderPremiumTrophy();
  }

  // Default fallback
  return renderPremiumTrophy();
};

export default PremiumTrophyIcon;
