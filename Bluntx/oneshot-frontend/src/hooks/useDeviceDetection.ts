import { useState, useEffect } from 'react';

export interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  isSmallMobile: boolean;
  isLargeTablet: boolean;
  isLargeDesktop: boolean;
  isUltraWide: boolean;
  viewportSize: {
    width: number;
    height: number;
  };
  breakpoint: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
}

export const useDeviceDetection = (): DeviceInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isTouch: false,
    isSmallMobile: false,
    isLargeTablet: false,
    isLargeDesktop: false,
    isUltraWide: false,
    viewportSize: {
      width: 0,
      height: 0,
    },
    breakpoint: 'sm',
  });

  useEffect(() => {
    const updateDeviceInfo = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      // Enhanced device type detection with more breakpoints
      const isSmallMobile = width < 480;
      const isMobile = width < 768;
      const isTablet = width >= 768 && width < 1280; // Match Tailwind xl breakpoint
      const isLargeTablet = width >= 1024 && width < 1280;
      const isDesktop = width >= 1280;
      const isLargeDesktop = width >= 1440;
      const isUltraWide = width >= 1920;
      
      // Touch detection
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      // Breakpoint detection
      let breakpoint: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' = 'sm';
      if (width < 480) breakpoint = 'xs';
      else if (width < 640) breakpoint = 'sm';
      else if (width < 768) breakpoint = 'md';
      else if (width < 1024) breakpoint = 'lg';
      else if (width < 1280) breakpoint = 'xl';
      else if (width < 1536) breakpoint = '2xl';
      else breakpoint = '3xl';
      
      setDeviceInfo({
        isMobile,
        isTablet,
        isDesktop,
        isTouch,
        isSmallMobile,
        isLargeTablet,
        isLargeDesktop,
        isUltraWide,
        viewportSize: { width, height },
        breakpoint,
      });
    };

    // Initial detection
    updateDeviceInfo();

    // Listen for resize events
    window.addEventListener('resize', updateDeviceInfo);
    
    // Listen for orientation changes on mobile
    window.addEventListener('orientationchange', updateDeviceInfo);

    return () => {
      window.removeEventListener('resize', updateDeviceInfo);
      window.removeEventListener('orientationchange', updateDeviceInfo);
    };
  }, []);

  return deviceInfo;
};

export default useDeviceDetection;