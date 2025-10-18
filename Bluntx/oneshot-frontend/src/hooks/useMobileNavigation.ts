import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

interface MobileNavigationConfig {
  iconSize: number;
  labelSize: string;
  padding: string;
  maxItems: number;
  showLabels: boolean;
  enableHaptic: boolean;
  enableAnimations: boolean;
}

interface DeviceCapabilities {
  hasHaptic: boolean;
  hasTouch: boolean;
  isLowEnd: boolean;
  prefersReducedMotion: boolean;
}

export const useMobileNavigation = () => {
  const location = useLocation();
  const [config, setConfig] = useState<MobileNavigationConfig>({
    iconSize: 20,
    labelSize: 'text-xs',
    padding: 'py-2 px-3',
    maxItems: 5,
    showLabels: true,
    enableHaptic: true,
    enableAnimations: true
  });

  const [deviceCapabilities, setDeviceCapabilities] = useState<DeviceCapabilities>({
    hasHaptic: false,
    hasTouch: false,
    isLowEnd: false,
    prefersReducedMotion: false
  });

  // Detect device capabilities
  useEffect(() => {
    const detectCapabilities = () => {
      const hasHaptic = 'vibrate' in navigator;
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isLowEnd = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      setDeviceCapabilities({
        hasHaptic,
        hasTouch,
        isLowEnd,
        prefersReducedMotion
      });
    };

    detectCapabilities();
  }, []);

  // Update configuration based on screen size and device capabilities
  useEffect(() => {
    const updateConfig = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isLandscape = width > height;
      
      let newConfig: MobileNavigationConfig = {
        iconSize: 20,
        labelSize: 'text-xs',
        padding: 'py-2 px-3',
        maxItems: 5,
        showLabels: true,
        enableHaptic: deviceCapabilities.hasHaptic,
        enableAnimations: !deviceCapabilities.prefersReducedMotion && !deviceCapabilities.isLowEnd
      };

      // Adjust for very small screens
      if (width < 375) {
        newConfig = {
          ...newConfig,
          iconSize: 18,
          labelSize: 'text-xs',
          padding: 'py-2 px-2',
          maxItems: 4,
          showLabels: !isLandscape // Hide labels in landscape on small screens
        };
      }
      // Adjust for medium screens
      else if (width < 414) {
        newConfig = {
          ...newConfig,
          iconSize: 20,
          labelSize: 'text-xs',
          padding: 'py-2 px-3',
          maxItems: 5,
          showLabels: true
        };
      }
      // Adjust for large screens
      else if (width >= 414) {
        newConfig = {
          ...newConfig,
          iconSize: 22,
          labelSize: 'text-sm',
          padding: 'py-3 px-4',
          maxItems: 5,
          showLabels: true
        };
      }

      // Adjust for landscape orientation
      if (isLandscape && height < 500) {
        newConfig = {
          ...newConfig,
          showLabels: false,
          padding: 'py-1 px-2',
          iconSize: Math.max(16, newConfig.iconSize - 2)
        };
      }

      setConfig(newConfig);
    };

    updateConfig();
    window.addEventListener('resize', updateConfig);
    window.addEventListener('orientationchange', updateConfig);

    return () => {
      window.removeEventListener('resize', updateConfig);
      window.removeEventListener('orientationchange', updateConfig);
    };
  }, [deviceCapabilities]);

  // Haptic feedback function
  const triggerHaptic = useCallback((type: 'light' | 'medium' | 'heavy' = 'light') => {
    if (config.enableHaptic && deviceCapabilities.hasHaptic) {
      const patterns = {
        light: [10],
        medium: [20],
        heavy: [30]
      };
      navigator.vibrate(patterns[type]);
    }
  }, [config.enableHaptic, deviceCapabilities.hasHaptic]);

  // Get optimal animation duration based on device capabilities
  const getAnimationDuration = useCallback((baseDuration: number = 0.3) => {
    if (deviceCapabilities.prefersReducedMotion) return 0;
    if (deviceCapabilities.isLowEnd) return baseDuration * 0.5;
    return baseDuration;
  }, [deviceCapabilities]);

  // Check if current path is active
  const isActivePath = useCallback((path: string) => {
    return location.pathname === path;
  }, [location.pathname]);

  // Get safe area insets for devices with notches/home indicators
  const getSafeAreaInsets = useCallback(() => {
    const style = getComputedStyle(document.documentElement);
    return {
      top: parseInt(style.getPropertyValue('--safe-area-inset-top') || '0'),
      right: parseInt(style.getPropertyValue('--safe-area-inset-right') || '0'),
      bottom: parseInt(style.getPropertyValue('--safe-area-inset-bottom') || '0'),
      left: parseInt(style.getPropertyValue('--safe-area-inset-left') || '0')
    };
  }, []);

  return {
    config,
    deviceCapabilities,
    triggerHaptic,
    getAnimationDuration,
    isActivePath,
    getSafeAreaInsets
  };
};
