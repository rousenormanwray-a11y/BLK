import React from 'react';

interface PremiumCueStickIconProps {
  size?: number;
  className?: string;
  variant?: 'classic' | 'premium' | 'nigerian' | 'gold';
}

export const PremiumCueStickIcon: React.FC<PremiumCueStickIconProps> = ({ 
  size = 24, 
  className = '',
  variant = 'premium'
}) => {
  const baseSize = size;
  const length = baseSize * 0.8;
  const width = baseSize * 0.1;

  const renderClassic = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Cue stick shaft */}
      <rect 
        x={baseSize * 0.1} 
        y={baseSize * 0.2} 
        width={length} 
        height={width} 
        fill="url(#shaftGradient)" 
        stroke="url(#shaftBorder)" 
        strokeWidth="0.5"
        rx="2"
      />
      
      {/* Tip */}
      <ellipse 
        cx={baseSize * 0.9} 
        cy={baseSize * 0.5} 
        rx={width * 0.5} 
        ry={width * 0.3} 
        fill="url(#tipGradient)" 
        stroke="url(#tipBorder)" 
        strokeWidth="0.5"
      />
      
      {/* Butt cap */}
      <rect 
        x={baseSize * 0.05} 
        y={baseSize * 0.15} 
        width={baseSize * 0.1} 
        height={baseSize * 0.2} 
        fill="url(#buttGradient)" 
        stroke="url(#buttBorder)" 
        strokeWidth="0.5"
        rx="1"
      />
      
      <defs>
        <linearGradient id="shaftGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="50%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id="shaftBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
        <radialGradient id="tipGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F3F4F6" />
          <stop offset="100%" stopColor="#D1D5DB" />
        </radialGradient>
        <linearGradient id="tipBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9CA3AF" />
          <stop offset="100%" stopColor="#6B7280" />
        </linearGradient>
        <linearGradient id="buttGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="100%" stopColor="#374151" />
        </linearGradient>
        <linearGradient id="buttBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#111827" />
          <stop offset="100%" stopColor="#1F2937" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderPremium = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Premium cue stick shaft */}
      <rect 
        x={baseSize * 0.1} 
        y={baseSize * 0.2} 
        width={length} 
        height={width} 
        fill="url(#premiumShaftGradient)" 
        stroke="url(#premiumShaftBorder)" 
        strokeWidth="1"
        rx="3"
      />
      
      {/* Premium tip */}
      <ellipse 
        cx={baseSize * 0.9} 
        cy={baseSize * 0.5} 
        rx={width * 0.6} 
        ry={width * 0.4} 
        fill="url(#premiumTipGradient)" 
        stroke="url(#premiumTipBorder)" 
        strokeWidth="1"
      />
      
      {/* Premium butt cap */}
      <rect 
        x={baseSize * 0.05} 
        y={baseSize * 0.1} 
        width={baseSize * 0.12} 
        height={baseSize * 0.3} 
        fill="url(#premiumButtGradient)" 
        stroke="url(#premiumButtBorder)" 
        strokeWidth="1"
        rx="2"
      />
      
      {/* Gold accents */}
      <rect 
        x={baseSize * 0.2} 
        y={baseSize * 0.15} 
        width={baseSize * 0.1} 
        height={width * 0.3} 
        fill="url(#goldAccent)" 
        rx="1"
      />
      <rect 
        x={baseSize * 0.4} 
        y={baseSize * 0.15} 
        width={baseSize * 0.1} 
        height={width * 0.3} 
        fill="url(#goldAccent)" 
        rx="1"
      />
      <rect 
        x={baseSize * 0.6} 
        y={baseSize * 0.15} 
        width={baseSize * 0.1} 
        height={width * 0.3} 
        fill="url(#goldAccent)" 
        rx="1"
      />
      
      <defs>
        <linearGradient id="premiumShaftGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="25%" stopColor="#374151" />
          <stop offset="50%" stopColor="#4B5563" />
          <stop offset="75%" stopColor="#374151" />
          <stop offset="100%" stopColor="#1F2937" />
        </linearGradient>
        <linearGradient id="premiumShaftBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <radialGradient id="premiumTipGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E5E7EB" />
        </radialGradient>
        <linearGradient id="premiumTipBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="premiumButtGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id="premiumButtBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="goldAccent" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderNigerian = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Nigerian-themed cue stick */}
      <rect 
        x={baseSize * 0.1} 
        y={baseSize * 0.2} 
        width={length} 
        height={width} 
        fill="url(#nigerianShaftGradient)" 
        stroke="url(#nigerianShaftBorder)" 
        strokeWidth="1"
        rx="3"
      />
      
      {/* Nigerian flag tip */}
      <ellipse 
        cx={baseSize * 0.9} 
        cy={baseSize * 0.5} 
        rx={width * 0.6} 
        ry={width * 0.4} 
        fill="url(#nigerianTipGradient)" 
        stroke="url(#nigerianTipBorder)" 
        strokeWidth="1"
      />
      
      {/* Nigerian butt cap */}
      <rect 
        x={baseSize * 0.05} 
        y={baseSize * 0.1} 
        width={baseSize * 0.12} 
        height={baseSize * 0.3} 
        fill="url(#nigerianButtGradient)" 
        stroke="url(#nigerianButtBorder)" 
        strokeWidth="1"
        rx="2"
      />
      
      {/* Nigerian flag pattern on shaft */}
      <rect 
        x={baseSize * 0.3} 
        y={baseSize * 0.15} 
        width={baseSize * 0.15} 
        height={width * 0.2} 
        fill="#00FF66" 
        rx="1"
      />
      <rect 
        x={baseSize * 0.45} 
        y={baseSize * 0.15} 
        width={baseSize * 0.15} 
        height={width * 0.2} 
        fill="white" 
        rx="1"
      />
      <rect 
        x={baseSize * 0.6} 
        y={baseSize * 0.15} 
        width={baseSize * 0.15} 
        height={width * 0.2} 
        fill="#00FF66" 
        rx="1"
      />
      
      <defs>
        <linearGradient id="nigerianShaftGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="50%" stopColor="#374151" />
          <stop offset="100%" stopColor="#1F2937" />
        </linearGradient>
        <linearGradient id="nigerianShaftBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <radialGradient id="nigerianTipGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#00FF66" />
        </radialGradient>
        <linearGradient id="nigerianTipBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
        <linearGradient id="nigerianButtGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id="nigerianButtBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00FF66" />
          <stop offset="100%" stopColor="#FFB86B" />
        </linearGradient>
      </defs>
    </svg>
  );

  const renderGold = () => (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* Gold cue stick */}
      <rect 
        x={baseSize * 0.1} 
        y={baseSize * 0.2} 
        width={length} 
        height={width} 
        fill="url(#goldShaftGradient)" 
        stroke="url(#goldShaftBorder)" 
        strokeWidth="1"
        rx="3"
      />
      
      {/* Gold tip */}
      <ellipse 
        cx={baseSize * 0.9} 
        cy={baseSize * 0.5} 
        rx={width * 0.6} 
        ry={width * 0.4} 
        fill="url(#goldTipGradient)" 
        stroke="url(#goldTipBorder)" 
        strokeWidth="1"
      />
      
      {/* Gold butt cap */}
      <rect 
        x={baseSize * 0.05} 
        y={baseSize * 0.1} 
        width={baseSize * 0.12} 
        height={baseSize * 0.3} 
        fill="url(#goldButtGradient)" 
        stroke="url(#goldButtBorder)" 
        strokeWidth="1"
        rx="2"
      />
      
      {/* Diamond accents */}
      <polygon 
        points={`${baseSize * 0.25},${baseSize * 0.2} ${baseSize * 0.3},${baseSize * 0.25} ${baseSize * 0.25},${baseSize * 0.3} ${baseSize * 0.2},${baseSize * 0.25}`}
        fill="url(#diamondAccent)"
      />
      <polygon 
        points={`${baseSize * 0.5},${baseSize * 0.2} ${baseSize * 0.55},${baseSize * 0.25} ${baseSize * 0.5},${baseSize * 0.3} ${baseSize * 0.45},${baseSize * 0.25}`}
        fill="url(#diamondAccent)"
      />
      <polygon 
        points={`${baseSize * 0.75},${baseSize * 0.2} ${baseSize * 0.8},${baseSize * 0.25} ${baseSize * 0.75},${baseSize * 0.3} ${baseSize * 0.7},${baseSize * 0.25}`}
        fill="url(#diamondAccent)"
      />
      
      <defs>
        <linearGradient id="goldShaftGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="25%" stopColor="#FFA500" />
          <stop offset="50%" stopColor="#FFD700" />
          <stop offset="75%" stopColor="#FFA500" />
          <stop offset="100%" stopColor="#FFD700" />
        </linearGradient>
        <linearGradient id="goldShaftBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B8860B" />
          <stop offset="100%" stopColor="#DAA520" />
        </linearGradient>
        <radialGradient id="goldTipGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFA500" />
        </radialGradient>
        <linearGradient id="goldTipBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B8860B" />
          <stop offset="100%" stopColor="#DAA520" />
        </linearGradient>
        <linearGradient id="goldButtGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B8860B" />
          <stop offset="100%" stopColor="#DAA520" />
        </linearGradient>
        <linearGradient id="goldButtBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8B7355" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
        <linearGradient id="diamondAccent" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E5E7EB" />
        </linearGradient>
      </defs>
    </svg>
  );

  switch (variant) {
    case 'classic':
      return renderClassic();
    case 'premium':
      return renderPremium();
    case 'nigerian':
      return renderNigerian();
    case 'gold':
      return renderGold();
    default:
      return renderPremium();
  }
};

export default PremiumCueStickIcon;
