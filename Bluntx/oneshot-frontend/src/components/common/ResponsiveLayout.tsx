import React, { ReactNode } from 'react';
import { useResponsive } from '../../contexts/ResponsiveContext';

interface ResponsiveLayoutProps {
  children: ReactNode;
  className?: string;
  mobileClassName?: string;
  tabletClassName?: string;
  desktopClassName?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  padding?: 'sm' | 'md' | 'lg';
  spacing?: 'sm' | 'md' | 'lg';
}

export const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = ({
  children,
  className = '',
  mobileClassName = '',
  tabletClassName = '',
  desktopClassName = '',
  maxWidth,
  padding,
  spacing,
}) => {
  const { isMobile, isTablet, isDesktop } = useResponsive();

  const getResponsiveClassName = () => {
    let responsiveClass = className;
    
    // Add max width classes
    if (maxWidth) {
      if (maxWidth === 'full') {
        responsiveClass += ' w-full';
      } else {
        responsiveClass += ` max-w-${maxWidth}`;
      }
    }
    
    // Add padding classes
    if (padding) {
      if (padding === 'sm') {
        responsiveClass += ' p-4';
      } else if (padding === 'md') {
        responsiveClass += ' p-6';
      } else if (padding === 'lg') {
        responsiveClass += ' p-8';
      }
    }
    
    // Add spacing classes
    if (spacing) {
      if (spacing === 'sm') {
        responsiveClass += ' space-y-4';
      } else if (spacing === 'md') {
        responsiveClass += ' space-y-6';
      } else if (spacing === 'lg') {
        responsiveClass += ' space-y-8';
      }
    }
    
    if (isMobile) {
      responsiveClass += ` ${mobileClassName}`;
    } else if (isTablet) {
      responsiveClass += ` ${tabletClassName}`;
    } else if (isDesktop) {
      responsiveClass += ` ${desktopClassName}`;
    }
    
    return responsiveClass.trim();
  };

  return (
    <div className={getResponsiveClassName()}>
      {children}
    </div>
  );
};

interface ResponsiveTextProps {
  children: ReactNode;
  mobileText?: ReactNode;
  tabletText?: ReactNode;
  desktopText?: ReactNode;
  className?: string;
  size?: { mobile?: string; tablet?: string; desktop?: string } | string;
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
}

export const ResponsiveText: React.FC<ResponsiveTextProps> = ({
  children,
  mobileText,
  tabletText,
  desktopText,
  className = '',
  size,
  weight,
}) => {
  const { isMobile, isTablet, isDesktop } = useResponsive();

  const getResponsiveText = () => {
    if (isMobile && mobileText !== undefined) {
      return mobileText;
    } else if (isTablet && tabletText !== undefined) {
      return tabletText;
    } else if (isDesktop && desktopText !== undefined) {
      return desktopText;
    }
    return children;
  };

  const getResponsiveClassName = () => {
    let responsiveClass = className;
    
    // Add size classes
    if (size) {
      if (typeof size === 'string') {
        responsiveClass += ` text-${size}`;
      } else {
        if (isMobile && size.mobile) {
          responsiveClass += ` text-${size.mobile}`;
        } else if (isTablet && size.tablet) {
          responsiveClass += ` text-${size.tablet}`;
        } else if (isDesktop && size.desktop) {
          responsiveClass += ` text-${size.desktop}`;
        }
      }
    }
    
    // Add weight classes
    if (weight) {
      if (weight === 'normal') {
        responsiveClass += ' font-normal';
      } else if (weight === 'medium') {
        responsiveClass += ' font-medium';
      } else if (weight === 'semibold') {
        responsiveClass += ' font-semibold';
      } else if (weight === 'bold') {
        responsiveClass += ' font-bold';
      }
    }
    
    return responsiveClass.trim();
  };

  return (
    <span className={getResponsiveClassName()}>
      {getResponsiveText()}
    </span>
  );
};

interface ResponsiveGridProps {
  children: ReactNode;
  cols?: { mobile?: number; tablet?: number; desktop?: number } | number;
  gap?: 'sm' | 'md' | 'lg' | string;
  className?: string;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 'md',
  className = '',
}) => {
  const { isMobile, isTablet, isDesktop } = useResponsive();

  const getGridCols = () => {
    if (typeof cols === 'number') {
      return `grid-cols-${cols}`;
    }
    
    if (isMobile) {
      return `grid-cols-${cols.mobile || 1}`;
    } else if (isTablet) {
      return `grid-cols-${cols.tablet || 2}`;
    } else if (isDesktop) {
      return `grid-cols-${cols.desktop || 3}`;
    }
    
    return 'grid-cols-1';
  };

  const getGapClass = () => {
    if (gap === 'sm') return 'gap-2';
    if (gap === 'md') return 'gap-4';
    if (gap === 'lg') return 'gap-6';
    return gap;
  };

  return (
    <div className={`grid ${getGridCols()} ${getGapClass()} ${className}`}>
      {children}
    </div>
  );
};

export default ResponsiveLayout;