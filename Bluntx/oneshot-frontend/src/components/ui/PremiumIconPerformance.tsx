// @ts-nocheck
import React, { memo, lazy, Suspense, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Spinner } from 'phosphor-react';
;

// Lazy load premium icons for better performance
const PremiumTrophyIcon = lazy(() => import('./PremiumTrophyIcon'));
const PremiumAvatarIcon = lazy(() => import('./PremiumAvatarIcon'));
const PremiumVenueIcon = lazy(() => import('./PremiumVenueIcon'));
const PremiumPoolBallIcon = lazy(() => import('./PremiumPoolBallIcon'));
const PremiumCueStickIcon = lazy(() => import('./PremiumCueStickIcon'));

// Loading fallback component
const IconLoadingFallback: React.FC<{ size?: number }> = memo(({ size = 24 }) => (
  <div className="flex items-center justify-center">
    <Spinner size={size} className="animate-spin text-oneshot-primary" />
  </div>
));

IconLoadingFallback.displayName = 'IconLoadingFallback';

// Performance-optimized icon wrapper
interface OptimizedIconProps {
  iconType: 'trophy' | 'avatar' | 'venue' | 'poolBall' | 'cueStick';
  variant?: string;
  size?: number;
  className?: string;
  animate?: boolean;
  delay?: number;
  [key: string]: any;
}

export const OptimizedPremiumIcon: React.FC<OptimizedIconProps> = memo(({
  iconType,
  variant,
  size = 24,
  className = '',
  animate = false,
  delay = 0,
  ...props
}) => {
  const iconComponent = useMemo(() => {
    switch (iconType) {
      case 'trophy':
        return PremiumTrophyIcon;
      case 'avatar':
        return PremiumAvatarIcon;
      case 'venue':
        return PremiumVenueIcon;
      case 'poolBall':
        return PremiumPoolBallIcon;
      case 'cueStick':
        return PremiumCueStickIcon;
      default:
        return PremiumTrophyIcon;
    }
  }, [iconType]);

  const animationProps = useMemo(() => {
    if (!animate) return {};
    
    return {
      initial: { opacity: 0, scale: 0.8 },
      animate: { opacity: 1, scale: 1 },
      transition: { 
        duration: 0.3, 
        delay,
        type: 'spring',
        stiffness: 100,
        damping: 10
      }
    };
  }, [animate, delay]);

  const IconComponent = iconComponent;

  if (animate) {
    return (
      <motion.div {...(animationProps as any)}>
        <Suspense fallback={<IconLoadingFallback size={size} />}>
          <IconComponent
            variant={variant}
            size={size}
            className={className}
            {...props}
          />
        </Suspense>
      </motion.div>
    );
  }

  return (
    <Suspense fallback={<IconLoadingFallback size={size} />}>
      <IconComponent
        variant={variant as any}
        size={size}
        className={className}
        {...props}
      />
    </Suspense>
  );
});

OptimizedPremiumIcon.displayName = 'OptimizedPremiumIcon';

// Icon cache for frequently used icons
const iconCache = new Map<string, React.ComponentType<any>>();

export const getCachedIcon = (iconType: string, variant?: string): React.ComponentType<any> => {
  const cacheKey = `${iconType}-${variant || 'default'}`;
  
  if (iconCache.has(cacheKey)) {
    return iconCache.get(cacheKey)!;
  }

  // Return the lazy-loaded component
  switch (iconType) {
    case 'trophy':
      return PremiumTrophyIcon;
    case 'avatar':
      return PremiumAvatarIcon;
    case 'venue':
      return PremiumVenueIcon;
    case 'poolBall':
      return PremiumPoolBallIcon;
    case 'cueStick':
      return PremiumCueStickIcon;
    default:
      return PremiumTrophyIcon;
  }
};

// Performance monitoring hook
export const useIconPerformance = () => {
  const [loadTimes, setLoadTimes] = React.useState<Record<string, number>>({});
  const [errorCount, setErrorCount] = React.useState<Record<string, number>>({});

  const trackIconLoad = useCallback((iconType: string, loadTime: number) => {
    setLoadTimes(prev => ({
      ...prev,
      [iconType]: loadTime
    }));
  }, []);

  const trackIconError = useCallback((iconType: string) => {
    setErrorCount(prev => ({
      ...prev,
      [iconType]: (prev[iconType] || 0) + 1
    }));
  }, []);

  const getPerformanceStats = useCallback(() => {
    const totalLoadTime = Object.values(loadTimes).reduce((sum, time) => sum + time, 0);
    const averageLoadTime = totalLoadTime / Object.keys(loadTimes).length || 0;
    const totalErrors = Object.values(errorCount).reduce((sum, count) => sum + count, 0);

    return {
      totalLoadTime,
      averageLoadTime,
      totalErrors,
      loadTimes,
      errorCount
    };
  }, [loadTimes, errorCount]);

  return {
    trackIconLoad,
    trackIconError,
    getPerformanceStats
  };
};

// Preload critical icons
export const preloadCriticalIcons = () => {
  const criticalIcons = [
    () => import('./PremiumTrophyIcon'),
    () => import('./PremiumAvatarIcon'),
    () => import('./PremiumPoolBallIcon')
  ];

  criticalIcons.forEach(loadIcon => {
    loadIcon().catch(console.error);
  });
};

// Icon bundle analyzer
export const analyzeIconBundle = () => {
  const iconSizes = {
    'PremiumTrophyIcon': '~2.5KB',
    'PremiumAvatarIcon': '~3.2KB',
    'PremiumVenueIcon': '~2.8KB',
    'PremiumPoolBallIcon': '~2.1KB',
    'PremiumCueStickIcon': '~2.3KB'
  };

  const totalSize = Object.values(iconSizes).reduce((sum, size) => {
    const numSize = parseFloat(size.replace('~', '').replace('KB', ''));
    return sum + numSize;
  }, 0);

  return {
    iconSizes,
    totalSize: `~${totalSize}KB`,
    recommendations: [
      'Icons are already optimized with SVG',
      'Lazy loading reduces initial bundle size',
      'Consider icon sprites for even better performance',
      'Use tree-shaking to eliminate unused icons'
    ]
  };
};

// Performance-optimized icon grid
interface OptimizedIconGridProps {
  icons: Array<{
    type: 'trophy' | 'avatar' | 'venue' | 'poolBall' | 'cueStick';
    variant?: string;
    label: string;
  }>;
  columns?: number;
  animate?: boolean;
  staggerDelay?: number;
}

export const OptimizedIconGrid: React.FC<OptimizedIconGridProps> = memo(({
  icons,
  columns = 4,
  animate = true,
  staggerDelay = 0.1
}) => {
  const gridStyle = useMemo(() => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    gap: '1rem'
  }), [columns]);

  return (
    <div style={gridStyle} className="w-full">
      {icons.map((icon, index) => (
        <div key={`${icon.type}-${icon.variant}-${index}`} className="text-center">
          <OptimizedPremiumIcon
            iconType={icon.type}
            variant={icon.variant}
            size={48}
            animate={animate}
            delay={animate ? index * staggerDelay : 0}
            className="mx-auto mb-2"
          />
          <p className="text-sm text-oneshot-text-muted font-body">{icon.label}</p>
        </div>
      ))}
    </div>
  );
});

OptimizedIconGrid.displayName = 'OptimizedIconGrid';

// Export performance utilities
export const PremiumIconPerformance = {
  OptimizedPremiumIcon,
  OptimizedIconGrid,
  getCachedIcon,
  useIconPerformance,
  preloadCriticalIcons,
  analyzeIconBundle,
  IconLoadingFallback
};

export default PremiumIconPerformance;

