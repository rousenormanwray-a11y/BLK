# ⚡ OneShot UI Performance Optimization Guide

## Bundle Size Optimization

### **Tree Shaking Configuration**

```tsx
// src/utils/iconOptimization.ts
// Optimize Phosphor React imports
export { 
  Trophy, 
  Users, 
  MapPin, 
  Star,
  Heart,
  ShoppingCart,
  Eye,
  Sun,
  Sparkle
} from 'phosphor-react';

// Create icon registry for better tree shaking
export const iconRegistry = {
  trophy: Trophy,
  users: Users,
  mapPin: MapPin,
  star: Star,
  heart: Heart,
  shoppingCart: ShoppingCart,
  eye: Eye,
  sun: Sun,
  sparkle: Sparkle
} as const;
```

### **Component Lazy Loading**

```tsx
// src/components/LazyComponents.tsx
import { lazy, Suspense } from 'react';
import { PremiumLoadingSpinner } from './ui';

// Lazy load heavy components
const UIEnhancementsDemo = lazy(() => 
  import('./ui/UIEnhancementsDemo').then(module => ({
    default: module.UIEnhancementsDemo
  }))
);

const PremiumShop = lazy(() => 
  import('./ui/PremiumShop').then(module => ({
    default: module.PremiumShop
  }))
);

const PremiumOnboarding = lazy(() => 
  import('./ui/PremiumOnboarding').then(module => ({
    default: module.PremiumOnboarding
  }))
);

// Lazy wrapper components
export const LazyUIEnhancementsDemo = () => (
  <Suspense fallback={<PremiumLoadingSpinner size="lg" />}>
    <UIEnhancementsDemo />
  </Suspense>
);

export const LazyPremiumShop = () => (
  <Suspense fallback={<PremiumLoadingSpinner size="lg" />}>
    <PremiumShop />
  </Suspense>
);

export const LazyPremiumOnboarding = () => (
  <Suspense fallback={<PremiumLoadingSpinner size="lg" />}>
    <PremiumOnboarding />
  </Suspense>
);
```

### **Animation Performance**

```tsx
// src/utils/animationOptimization.ts
import { motion } from 'framer-motion';

// Optimized animation variants
export const optimizedAnimations = {
  // Use transform instead of layout properties
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 }
  },
  
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3 }
  },
  
  // Hardware accelerated animations
  scale: {
    whileHover: { scale: 1.05 },
    whileTap: { scale: 0.95 },
    transition: { duration: 0.1 }
  }
};

// Performance-optimized motion component
export const OptimizedMotion = motion.div;
```

## Memory Management

### **Animation Cleanup**

```tsx
// src/hooks/useAnimationCleanup.ts
import { useEffect, useRef } from 'react';

export const useAnimationCleanup = () => {
  const animationRefs = useRef<Set<() => void>>(new Set());
  
  const addCleanup = (cleanup: () => void) => {
    animationRefs.current.add(cleanup);
  };
  
  useEffect(() => {
    return () => {
      // Cleanup all animations on unmount
      animationRefs.current.forEach(cleanup => cleanup());
      animationRefs.current.clear();
    };
  }, []);
  
  return { addCleanup };
};
```

### **Theme Optimization**

```tsx
// src/hooks/useOptimizedTheme.ts
import { useCallback, useMemo } from 'react';
import { useTheme } from '../components/ui';

export const useOptimizedTheme = () => {
  const { currentTheme, setTheme, themeData } = useTheme();
  
  // Memoize theme colors to prevent unnecessary re-renders
  const themeColors = useMemo(() => ({
    primary: themeData.colors.primary,
    secondary: themeData.colors.secondary,
    accent: themeData.colors.accent,
    background: themeData.colors.background
  }), [themeData]);
  
  // Debounced theme change
  const debouncedSetTheme = useCallback(
    debounce((themeId: string) => {
      setTheme(themeId);
    }, 100),
    [setTheme]
  );
  
  return {
    currentTheme,
    setTheme: debouncedSetTheme,
    themeColors
  };
};

// Debounce utility
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
```

## Rendering Optimization

### **Component Memoization**

```tsx
// src/components/OptimizedComponents.tsx
import React, { memo, useMemo } from 'react';
import { PremiumTypography, PremiumCard } from './ui';

// Memoized typography component
export const OptimizedTypography = memo<{
  variant: string;
  children: React.ReactNode;
  className?: string;
}>(({ variant, children, className }) => {
  const memoizedClassName = useMemo(() => 
    `optimized-typography ${className || ''}`.trim(),
    [className]
  );
  
  return (
    <PremiumTypography 
      variant={variant as any} 
      className={memoizedClassName}
    >
      {children}
    </PremiumTypography>
  );
});

// Memoized card component
export const OptimizedCard = memo<{
  children: React.ReactNode;
  variant?: string;
  className?: string;
}>(({ children, variant = 'default', className }) => {
  const memoizedProps = useMemo(() => ({
    variant: variant as any,
    className: `optimized-card ${className || ''}`.trim()
  }), [variant, className]);
  
  return (
    <PremiumCard {...memoizedProps}>
      {children}
    </PremiumCard>
  );
});
```

### **Virtual Scrolling for Large Lists**

```tsx
// src/components/VirtualizedList.tsx
import React, { useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import { PremiumCard } from './ui';

interface VirtualizedListProps {
  items: any[];
  height: number;
  itemHeight: number;
  renderItem: (props: { index: number; style: React.CSSProperties }) => React.ReactNode;
}

export const VirtualizedList: React.FC<VirtualizedListProps> = ({
  items,
  height,
  itemHeight,
  renderItem
}) => {
  const memoizedItems = useMemo(() => items, [items]);
  
  return (
    <List
      height={height}
      itemCount={memoizedItems.length}
      itemSize={itemHeight}
      itemData={memoizedItems}
    >
      {renderItem}
    </List>
  );
};

// Usage example
const PlayerList = ({ players }) => {
  const renderPlayer = ({ index, style }) => (
    <div style={style}>
      <PremiumCard className="m-2">
        <PlayerCard player={players[index]} />
      </PremiumCard>
    </div>
  );
  
  return (
    <VirtualizedList
      items={players}
      height={600}
      itemHeight={120}
      renderItem={renderPlayer}
    />
  );
};
```

## Image Optimization

### **Lazy Image Loading**

```tsx
// src/components/LazyImage.tsx
import React, { useState, useRef, useEffect } from 'react';
import { SkeletonLoader } from './ui';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  placeholder?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  className = '',
  placeholder
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    
    if (imgRef.current) {
      observer.observe(imgRef.current);
    }
    
    return () => observer.disconnect();
  }, []);
  
  return (
    <div ref={imgRef} className={`relative ${className}`}>
      {!isLoaded && (
        <SkeletonLoader 
          width="100%" 
          height="100%" 
          className="absolute inset-0"
        />
      )}
      {isInView && (
        <img
          src={src}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          className={`transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          loading="lazy"
        />
      )}
    </div>
  );
};
```

## Accessibility Performance

### **Optimized Screen Reader Support**

```tsx
// src/hooks/useOptimizedAnnouncements.ts
import { useCallback, useRef } from 'react';
import { useAccessibility } from '../components/ui';

export const useOptimizedAnnouncements = () => {
  const { announceMessage } = useAccessibility();
  const announcementQueue = useRef<string[]>([]);
  const isProcessing = useRef(false);
  
  const queueAnnouncement = useCallback((message: string) => {
    announcementQueue.current.push(message);
    processQueue();
  }, []);
  
  const processQueue = useCallback(() => {
    if (isProcessing.current || announcementQueue.current.length === 0) {
      return;
    }
    
    isProcessing.current = true;
    const message = announcementQueue.current.shift();
    
    if (message) {
      announceMessage(message);
      setTimeout(() => {
        isProcessing.current = false;
        processQueue();
      }, 1000);
    }
  }, [announceMessage]);
  
  return { queueAnnouncement };
};
```

## Bundle Analysis

### **Webpack Bundle Analyzer Setup**

```json
// package.json
{
  "scripts": {
    "analyze": "npm run build && npx webpack-bundle-analyzer build/static/js/*.js",
    "build:analyze": "GENERATE_SOURCEMAP=true npm run build && npm run analyze"
  }
}
```

### **Bundle Size Monitoring**

```tsx
// src/utils/bundleMonitoring.ts
export const bundleMetrics = {
  // Track component usage
  trackComponentUsage: (componentName: string) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`Component used: ${componentName}`);
    }
  },
  
  // Monitor animation performance
  trackAnimationPerformance: (animationName: string, duration: number) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`Animation: ${animationName}, Duration: ${duration}ms`);
    }
  }
};
```

## Performance Monitoring

### **Performance Metrics**

```tsx
// src/hooks/usePerformanceMonitoring.ts
import { useEffect } from 'react';

export const usePerformanceMonitoring = () => {
  useEffect(() => {
    // Monitor Core Web Vitals
    if ('web-vital' in window) {
      import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        getCLS(console.log);
        getFID(console.log);
        getFCP(console.log);
        getLCP(console.log);
        getTTFB(console.log);
      });
    }
    
    // Monitor animation performance
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'measure') {
          console.log(`Performance: ${entry.name} - ${entry.duration}ms`);
        }
      });
    });
    
    observer.observe({ entryTypes: ['measure'] });
    
    return () => observer.disconnect();
  }, []);
};
```

## Production Optimizations

### **Environment-Specific Configurations**

```tsx
// src/config/performance.ts
export const performanceConfig = {
  development: {
    enableAnimations: true,
    enableDebugLogs: true,
    animationDuration: 0.3,
    enablePerformanceMonitoring: true
  },
  production: {
    enableAnimations: true,
    enableDebugLogs: false,
    animationDuration: 0.2,
    enablePerformanceMonitoring: false
  }
};

export const getPerformanceConfig = () => {
  return performanceConfig[process.env.NODE_ENV as keyof typeof performanceConfig] || 
         performanceConfig.production;
};
```

### **Service Worker for Caching**

```tsx
// public/sw.js
const CACHE_NAME = 'oneshot-ui-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  // Add other assets
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
```

## Performance Checklist

### **Pre-Production Checklist**
- [ ] Bundle size under 500KB gzipped
- [ ] First Contentful Paint under 1.5s
- [ ] Largest Contentful Paint under 2.5s
- [ ] Cumulative Layout Shift under 0.1
- [ ] First Input Delay under 100ms
- [ ] All animations run at 60fps
- [ ] No memory leaks in long sessions
- [ ] Accessibility features don't impact performance

### **Monitoring Setup**
- [ ] Web Vitals monitoring configured
- [ ] Bundle analyzer reports generated
- [ ] Performance budgets set
- [ ] Error tracking implemented
- [ ] User experience metrics collected

---

**Your OneShot app is now optimized for peak performance! 🚀**

