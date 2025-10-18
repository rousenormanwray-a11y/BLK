import React, { ReactNode } from 'react';
import { useResponsive } from '../../contexts/ResponsiveContext';

interface ResponsiveWrapperProps {
  children: ReactNode;
  className?: string;
  mobile?: {
    className?: string;
    hide?: boolean;
  };
  tablet?: {
    className?: string;
    hide?: boolean;
  };
  desktop?: {
    className?: string;
    hide?: boolean;
  };
  xs?: {
    className?: string;
    hide?: boolean;
  };
  sm?: {
    className?: string;
    hide?: boolean;
  };
  md?: {
    className?: string;
    hide?: boolean;
  };
  lg?: {
    className?: string;
    hide?: boolean;
  };
  xl?: {
    className?: string;
    hide?: boolean;
  };
  '2xl'?: {
    className?: string;
    hide?: boolean;
  };
}

export const ResponsiveWrapper: React.FC<ResponsiveWrapperProps> = ({
  children,
  className = '',
  mobile,
  tablet,
  desktop,
  xs,
  sm,
  md,
  lg,
  xl,
  '2xl': xxl,
  ...props
}) => {
  const { isMobile, isTablet, isDesktop, viewportSize } = useResponsive();

  // Check if should hide based on current viewport
  const shouldHide = () => {
    // Check viewport size first - simplified approach
    if (viewportSize.width < 640 && xs?.hide) return true;
    if (viewportSize.width < 768 && sm?.hide) return true;
    if (viewportSize.width < 1024 && md?.hide) return true;
    if (viewportSize.width < 1280 && lg?.hide) return true;
    if (viewportSize.width < 1536 && xl?.hide) return true;
    if (viewportSize.width >= 1536 && xxl?.hide) return true;

    // Check device type
    if (isMobile && mobile?.hide) return true;
    if (isTablet && tablet?.hide) return true;
    if (isDesktop && desktop?.hide) return true;

    return false;
  };

  // Get responsive className
  const getResponsiveClassName = () => {
    let responsiveClass = '';

    // Check viewport size first - simplified approach
    if (viewportSize.width < 640 && xs?.className) {
      responsiveClass += ` ${xs.className}`;
    }
    if (viewportSize.width < 768 && sm?.className) {
      responsiveClass += ` ${sm.className}`;
    }
    if (viewportSize.width < 1024 && md?.className) {
      responsiveClass += ` ${md.className}`;
    }
    if (viewportSize.width < 1280 && lg?.className) {
      responsiveClass += ` ${lg.className}`;
    }
    if (viewportSize.width < 1536 && xl?.className) {
      responsiveClass += ` ${xl.className}`;
    }
    if (viewportSize.width >= 1536 && xxl?.className) {
      responsiveClass += ` ${xxl.className}`;
    }

    // Check device type
    if (isMobile && mobile?.className) {
      responsiveClass += ` ${mobile.className}`;
    }
    if (isTablet && tablet?.className) {
      responsiveClass += ` ${tablet.className}`;
    }
    if (isDesktop && desktop?.className) {
      responsiveClass += ` ${desktop.className}`;
    }

    return responsiveClass;
  };

  if (shouldHide()) {
    return null;
  }

  return (
    <div className={`${className}${getResponsiveClassName()}`} {...props}>
      {children}
    </div>
  );
};

// Specialized responsive components
export const MobileOnly: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <ResponsiveWrapper 
    mobile={{ className }} 
    tablet={{ hide: true }} 
    desktop={{ hide: true }}
  >
    {children}
  </ResponsiveWrapper>
);

export const TabletOnly: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <ResponsiveWrapper 
    mobile={{ hide: true }} 
    tablet={{ className }} 
    desktop={{ hide: true }}
  >
    {children}
  </ResponsiveWrapper>
);

export const DesktopOnly: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <ResponsiveWrapper 
    mobile={{ hide: true }} 
    tablet={{ hide: true }} 
    desktop={{ className }}
  >
    {children}
  </ResponsiveWrapper>
);

export const MobileAndTablet: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <ResponsiveWrapper 
    mobile={{ className }} 
    tablet={{ className }} 
    desktop={{ hide: true }}
  >
    {children}
  </ResponsiveWrapper>
);

export const TabletAndDesktop: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <ResponsiveWrapper 
    mobile={{ hide: true }} 
    tablet={{ className }} 
    desktop={{ className }}
  >
    {children}
  </ResponsiveWrapper>
);
