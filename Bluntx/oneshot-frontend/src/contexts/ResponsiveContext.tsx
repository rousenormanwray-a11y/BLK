import React, { createContext, useContext, ReactNode } from 'react';
import { useDeviceDetection, DeviceInfo } from '../hooks/useDeviceDetection';

interface ResponsiveContextType extends DeviceInfo {
  // Additional responsive utilities can be added here
  isSmallScreen: boolean;
  isMediumScreen: boolean;
  isLargeScreen: boolean;
}

const ResponsiveContext = createContext<ResponsiveContextType | undefined>(undefined);

interface ResponsiveProviderProps {
  children: ReactNode;
}

export const ResponsiveProvider: React.FC<ResponsiveProviderProps> = ({ children }) => {
  const deviceInfo = useDeviceDetection();
  
  const contextValue: ResponsiveContextType = {
    ...deviceInfo,
    isSmallScreen: deviceInfo.isMobile,
    isMediumScreen: deviceInfo.isTablet,
    isLargeScreen: deviceInfo.isDesktop,
  };

  return (
    <ResponsiveContext.Provider value={contextValue}>
      {children}
    </ResponsiveContext.Provider>
  );
};

export const useResponsive = (): ResponsiveContextType => {
  const context = useContext(ResponsiveContext);
  if (context === undefined) {
    throw new Error('useResponsive must be used within a ResponsiveProvider');
  }
  return context;
};

export default ResponsiveContext;