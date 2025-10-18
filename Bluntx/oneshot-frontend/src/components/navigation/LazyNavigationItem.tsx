import React, { Suspense, lazy, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { NavigationItem } from '../../contexts/NavigationContext';

interface LazyNavigationItemProps {
  item: NavigationItem;
  isActive: boolean;
  onClick: (item: NavigationItem) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  showBadge?: boolean;
}

// Lazy load icon components
const LazyIcon = lazy(() => 
  Promise.resolve({
    default: ({ icon, ...props }: { icon: React.ComponentType<any>; [key: string]: any }) => {
      const IconComponent = icon;
      return <IconComponent {...props} />;
    }
  })
);

// Loading skeleton for icons
const IconSkeleton: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <div 
    className="bg-oneshot-text-muted/20 rounded animate-pulse"
    style={{ width: size, height: size }}
  />
);

// Loading skeleton for text
const TextSkeleton: React.FC<{ width?: number }> = ({ width = 60 }) => (
  <div 
    className="bg-oneshot-text-muted/20 rounded animate-pulse h-4"
    style={{ width }}
  />
);

const LazyNavigationItem: React.FC<LazyNavigationItemProps> = ({
  item,
  isActive,
  onClick,
  className = '',
  size = 'md',
  showLabel = true,
  showBadge = true
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Preload icon on hover
  useEffect(() => {
    if (isHovered && !isLoaded) {
      const timer = setTimeout(() => {
        setIsLoaded(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isHovered, isLoaded]);

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return {
          icon: 'w-4 h-4',
          text: 'text-xs',
          padding: 'p-2',
          gap: 'gap-2'
        };
      case 'lg':
        return {
          icon: 'w-6 h-6',
          text: 'text-base',
          padding: 'p-4',
          gap: 'gap-4'
        };
      default: // md
        return {
          icon: 'w-5 h-5',
          text: 'text-sm',
          padding: 'p-3',
          gap: 'gap-3'
        };
    }
  };

  const sizeClasses = getSizeClasses();

  return (
    <motion.button
      onClick={() => onClick(item)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`flex items-center ${sizeClasses.gap} ${sizeClasses.padding} rounded-lg transition-all duration-300 group relative ${className} ${
        isActive 
          ? 'text-oneshot-primary bg-oneshot-primary/10 shadow-glow' 
          : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
      }`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      aria-label={item.label}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(item);
        }
      }}
    >
      {/* Icon Container */}
      <div className="relative flex-shrink-0">
        <Suspense fallback={<IconSkeleton size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} />}>
          <LazyIcon 
            icon={item.icon} 
            className={`${sizeClasses.icon} transition-all duration-300`}
            weight={isActive ? "fill" : "regular"}
          />
        </Suspense>
        
        {/* Badge */}
        {showBadge && item.badge && (typeof item.badge === 'number' ? item.badge > 0 : true) && (
          <motion.div 
            className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
          </motion.div>
        )}
      </div>

      {/* Label */}
      {showLabel && (
        <div className="flex-1 min-w-0">
          <Suspense fallback={<TextSkeleton width={80} />}>
            <motion.span 
              className={`font-body font-medium ${sizeClasses.text} transition-all duration-300 ${
                isActive ? 'scale-105' : 'scale-100'
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {item.label}
            </motion.span>
          </Suspense>
        </div>
      )}

      {/* Active Indicator */}
      {isActive && (
        <motion.div
          className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-oneshot-primary rounded-r-full"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* Hover Effect */}
      <motion.div
        className="absolute inset-0 bg-oneshot-primary/5 rounded-lg opacity-0"
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      />
    </motion.button>
  );
};

export default LazyNavigationItem;
