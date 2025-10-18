import React from 'react';
import { motion } from 'framer-motion';

// Nigerian Flag Colors
export const nigerianColors = {
  green: '#00FF66',      // Primary green
  white: '#FFFFFF',      // White
  greenDark: '#008751',  // Darker green
  gold: '#FFB86B',       // Accent gold
  red: '#FF3B3B',        // Danger red
  black: '#0A0A0B'       // Background black
};

// Ankara Pattern Component
export const AnkaraPattern: React.FC<{
  size?: number;
  className?: string;
  opacity?: number;
}> = ({ size = 100, className = '', opacity = 0.1 }) => (
  <div 
    className={`absolute inset-0 pointer-events-none ${className}`}
    style={{ opacity }}
  >
    <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <pattern id="ankara-pattern" patternUnits="userSpaceOnUse" width="20" height="20">
          <rect width="20" height="20" fill={nigerianColors.green} />
          <circle cx="10" cy="10" r="3" fill={nigerianColors.white} />
          <circle cx="5" cy="5" r="1" fill={nigerianColors.gold} />
          <circle cx="15" cy="15" r="1" fill={nigerianColors.gold} />
          <circle cx="5" cy="15" r="1" fill={nigerianColors.gold} />
          <circle cx="15" cy="5" r="1" fill={nigerianColors.gold} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ankara-pattern)" />
    </svg>
  </div>
);

// Nigerian Flag Stripes Component
export const NigerianFlagStripes: React.FC<{
  className?: string;
  opacity?: number;
  direction?: 'horizontal' | 'vertical';
}> = ({ className = '', opacity = 0.2, direction = 'horizontal' }) => (
  <div 
    className={`absolute inset-0 pointer-events-none ${className}`}
    style={{ opacity }}
  >
    {direction === 'horizontal' ? (
      <>
        <div className="w-full h-1/3 bg-green-600"></div>
        <div className="w-full h-1/3 bg-white"></div>
        <div className="w-full h-1/3 bg-green-600"></div>
      </>
    ) : (
      <>
        <div className="h-full w-1/3 bg-green-600"></div>
        <div className="h-full w-1/3 bg-white"></div>
        <div className="h-full w-1/3 bg-green-600"></div>
      </>
    )}
  </div>
);

// Nigerian Cultural Text Component
export const NigerianText: React.FC<{
  children: React.ReactNode;
  variant?: 'pidgin' | 'formal' | 'slang';
  className?: string;
}> = ({ children, variant = 'pidgin', className = '' }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'pidgin':
        return 'font-body italic text-oneshot-text-muted';
      case 'formal':
        return 'font-display font-semibold text-oneshot-text';
      case 'slang':
        return 'font-body font-bold text-oneshot-primary';
      default:
        return 'font-body text-oneshot-text';
    }
  };

  return (
    <span className={`${getVariantStyles()} ${className}`}>
      {children}
    </span>
  );
};

// Nigerian Cultural Badge Component
export const NigerianCulturalBadge: React.FC<{
  text: string;
  variant?: 'flag' | 'ankara' | 'gold' | 'green';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}> = ({ 
  text, 
  variant = 'flag', 
  size = 'md', 
  animated = true, 
  className = '' 
}) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'px-2 py-1 text-xs';
      case 'lg': return 'px-4 py-2 text-base';
      default: return 'px-3 py-1.5 text-sm';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'flag':
        return 'bg-gradient-to-r from-green-600 via-white to-green-600 text-black';
      case 'ankara':
        return 'bg-gradient-to-br from-green-600/20 to-gold-400/20 text-green-600 border border-green-600/30';
      case 'gold':
        return 'bg-gradient-to-r from-yellow-400 to-gold-500 text-black';
      case 'green':
        return 'bg-gradient-to-r from-green-500 to-green-600 text-white';
      default:
        return 'bg-oneshot-primary text-black';
    }
  };

  const BadgeContent = () => (
    <span className={`${getSizeClasses()} ${getVariantClasses()} rounded-full font-semibold ${className}`}>
      {text}
    </span>
  );

  if (animated) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.3 }}
      >
        <BadgeContent />
      </motion.div>
    );
  }

  return <BadgeContent />;
};

// Nigerian Cultural Background Component
export const NigerianCulturalBackground: React.FC<{
  children: React.ReactNode;
  variant?: 'subtle' | 'moderate' | 'bold';
  pattern?: 'ankara' | 'flag' | 'both' | 'none';
  className?: string;
}> = ({ 
  children, 
  variant = 'subtle', 
  pattern = 'ankara', 
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'subtle':
        return 'bg-gradient-to-br from-oneshot-bg via-green-900/5 to-oneshot-bg';
      case 'moderate':
        return 'bg-gradient-to-br from-oneshot-bg via-green-800/10 to-oneshot-bg';
      case 'bold':
        return 'bg-gradient-to-br from-green-900/20 via-oneshot-bg to-green-900/20';
      default:
        return 'bg-oneshot-bg';
    }
  };

  return (
    <div className={`relative ${getVariantStyles()} ${className}`}>
      {pattern === 'ankara' && <AnkaraPattern opacity={0.05} />}
      {pattern === 'flag' && <NigerianFlagStripes opacity={0.1} />}
      {pattern === 'both' && (
        <>
          <AnkaraPattern opacity={0.03} />
          <NigerianFlagStripes opacity={0.05} />
        </>
      )}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

// Nigerian Cultural Button Component
export const NigerianCulturalButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
}> = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  className = '' 
}) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'px-3 py-1.5 text-sm';
      case 'lg': return 'px-6 py-3 text-lg';
      default: return 'px-4 py-2 text-base';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-gradient-to-r from-oneshot-primary to-green-400 text-black hover:from-green-400 hover:to-oneshot-primary';
      case 'secondary':
        return 'bg-gradient-to-r from-oneshot-accent to-yellow-400 text-black hover:from-yellow-400 hover:to-oneshot-accent';
      case 'accent':
        return 'bg-gradient-to-r from-oneshot-primary/20 to-oneshot-accent/20 text-oneshot-primary border border-oneshot-primary/30 hover:bg-gradient-to-r hover:from-oneshot-primary/30 hover:to-oneshot-accent/30';
      case 'flag':
        return 'bg-gradient-to-r from-green-600 via-white to-green-600 text-black hover:from-green-500 hover:via-gray-100 hover:to-green-500';
      default:
        return 'bg-oneshot-primary text-black';
    }
  };

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${getSizeClasses()} ${getVariantClasses()}
        rounded-lg font-semibold transition-all duration-300
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      whileHover={disabled ? {} : { scale: 1.05 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.button>
  );
};

// Nigerian Cultural Card Component
export const NigerianCulturalCard: React.FC<{
  children: React.ReactNode;
  variant?: 'glass' | 'flag' | 'ankara' | 'gradient';
  className?: string;
  onClick?: () => void;
}> = ({ 
  children, 
  variant = 'glass', 
  className = '', 
  onClick 
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'glass':
        return 'bg-oneshot-glass backdrop-blur-sm border border-oneshot-border-light';
      case 'flag':
        return 'bg-gradient-to-br from-green-600/10 via-white/5 to-green-600/10 border border-green-600/20';
      case 'ankara':
        return 'bg-gradient-to-br from-green-600/20 to-gold-400/10 border border-green-600/30';
      case 'gradient':
        return 'bg-gradient-to-br from-oneshot-primary/10 via-oneshot-accent/5 to-oneshot-primary/10 border border-oneshot-primary/20';
      default:
        return 'bg-oneshot-card border border-oneshot-border';
    }
  };

  return (
    <motion.div
      className={`
        ${getVariantClasses()}
        rounded-xl p-6 shadow-glass
        ${onClick ? 'cursor-pointer hover:shadow-glass-hover' : ''}
        transition-all duration-300
        ${className}
      `}
      onClick={onClick}
      whileHover={onClick ? { scale: 1.02, y: -2 } : {}}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
};

// Nigerian Cultural Loading Spinner
export const NigerianCulturalSpinner: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  variant?: 'flag' | 'ankara' | 'primary';
  className?: string;
}> = ({ size = 'md', variant = 'flag', className = '' }) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'w-6 h-6';
      case 'lg': return 'w-12 h-12';
      default: return 'w-8 h-8';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'flag':
        return 'border-green-600 border-t-white border-r-green-600';
      case 'ankara':
        return 'border-green-600 border-t-gold-400 border-r-green-600';
      case 'primary':
        return 'border-oneshot-primary border-t-oneshot-accent border-r-oneshot-primary';
      default:
        return 'border-oneshot-primary border-t-oneshot-accent';
    }
  };

  return (
    <motion.div
      className={`
        ${getSizeClasses()} ${getVariantClasses()}
        border-4 rounded-full animate-spin
        ${className}
      `}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    />
  );
};

// Export all components
export default {
  AnkaraPattern,
  NigerianFlagStripes,
  NigerianText,
  NigerianCulturalBadge,
  NigerianCulturalBackground,
  NigerianCulturalButton,
  NigerianCulturalCard,
  NigerianCulturalSpinner,
  nigerianColors
};
