import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

export interface NavigationTheme {
  // Colors
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  success: string;
  warning: string;
  
  // Spacing
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  
  // Border radius
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  
  // Shadows
  shadows: {
    sm: string;
    md: string;
    lg: string;
    glow: string;
  };
  
  // Animations
  animations: {
    duration: {
      fast: string;
      normal: string;
      slow: string;
    };
    easing: {
      ease: string;
      easeIn: string;
      easeOut: string;
      easeInOut: string;
    };
  };
  
  // Typography
  typography: {
    fontFamily: {
      body: string;
      headline: string;
    };
    fontSize: {
      xs: string;
      sm: string;
      base: string;
      lg: string;
      xl: string;
      '2xl': string;
    };
    fontWeight: {
      normal: string;
      medium: string;
      semibold: string;
      bold: string;
    };
  };
}

interface NavigationThemeContextType {
  theme: NavigationTheme;
  setCustomTheme: (customTheme: Partial<NavigationTheme>) => void;
  resetTheme: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const NavigationThemeContext = createContext<NavigationThemeContextType | undefined>(undefined);

// Default light theme
const defaultLightTheme: NavigationTheme = {
  primary: '#00ff66',
  secondary: '#1a1a1a',
  accent: '#ffb86b',
  background: '#0a0a0a',
  surface: '#1a1a1a',
  text: '#ffffff',
  textMuted: '#a0a0a0',
  border: '#333333',
  danger: '#ff4757',
  success: '#2ed573',
  warning: '#ffa502',
  
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  
  borderRadius: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
  },
  
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.1)',
    md: '0 4px 6px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.1)',
    glow: '0 0 20px rgba(0, 255, 102, 0.3)',
  },
  
  animations: {
    duration: {
      fast: '150ms',
      normal: '300ms',
      slow: '500ms',
    },
    easing: {
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
    },
  },
  
  typography: {
    fontFamily: {
      body: 'Inter, system-ui, sans-serif',
      headline: 'Inter, system-ui, sans-serif',
    },
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
  },
};

// Dark theme variant
const defaultDarkTheme: NavigationTheme = {
  ...defaultLightTheme,
  primary: '#00ff66',
  secondary: '#2a2a2a',
  accent: '#ffb86b',
  background: '#0a0a0a',
  surface: '#1a1a1a',
  text: '#ffffff',
  textMuted: '#888888',
  border: '#444444',
};

interface NavigationThemeProviderProps {
  children: ReactNode;
}

export const NavigationThemeProvider: React.FC<NavigationThemeProviderProps> = ({ children }) => {
  const { theme: globalTheme } = useTheme() as any;
  const [customTheme, setCustomThemeState] = useState<Partial<NavigationTheme>>({});
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Determine current theme based on global theme and custom overrides
  const currentTheme: NavigationTheme = {
    ...(isDarkMode ? defaultDarkTheme : defaultLightTheme),
    ...customTheme,
  };

  // Apply theme to CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    
    // Apply color variables
    root.style.setProperty('--nav-primary', currentTheme.primary);
    root.style.setProperty('--nav-secondary', currentTheme.secondary);
    root.style.setProperty('--nav-accent', currentTheme.accent);
    root.style.setProperty('--nav-background', currentTheme.background);
    root.style.setProperty('--nav-surface', currentTheme.surface);
    root.style.setProperty('--nav-text', currentTheme.text);
    root.style.setProperty('--nav-text-muted', currentTheme.textMuted);
    root.style.setProperty('--nav-border', currentTheme.border);
    root.style.setProperty('--nav-danger', currentTheme.danger);
    root.style.setProperty('--nav-success', currentTheme.success);
    root.style.setProperty('--nav-warning', currentTheme.warning);
    
    // Apply spacing variables
    Object.entries(currentTheme.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--nav-spacing-${key}`, value);
    });
    
    // Apply border radius variables
    Object.entries(currentTheme.borderRadius).forEach(([key, value]) => {
      root.style.setProperty(`--nav-radius-${key}`, value);
    });
    
    // Apply shadow variables
    Object.entries(currentTheme.shadows).forEach(([key, value]) => {
      root.style.setProperty(`--nav-shadow-${key}`, value);
    });
    
    // Apply animation variables
    Object.entries(currentTheme.animations.duration).forEach(([key, value]) => {
      root.style.setProperty(`--nav-duration-${key}`, value);
    });
    
    Object.entries(currentTheme.animations.easing).forEach(([key, value]) => {
      root.style.setProperty(`--nav-easing-${key}`, value);
    });
    
    // Apply typography variables
    Object.entries(currentTheme.typography.fontFamily).forEach(([key, value]) => {
      root.style.setProperty(`--nav-font-${key}`, value);
    });
    
    Object.entries(currentTheme.typography.fontSize).forEach(([key, value]) => {
      root.style.setProperty(`--nav-text-${key}`, value);
    });
    
    Object.entries(currentTheme.typography.fontWeight).forEach(([key, value]) => {
      root.style.setProperty(`--nav-weight-${key}`, value);
    });
  }, [currentTheme]);

  // Sync with global theme
  useEffect(() => {
    if (globalTheme) {
      setIsDarkMode(globalTheme === 'dark');
    }
  }, [globalTheme]);

  const setCustomTheme = (newCustomTheme: Partial<NavigationTheme>) => {
    setCustomThemeState(prev => ({ ...prev, ...newCustomTheme }));
  };

  const resetTheme = () => {
    setCustomThemeState({});
  };

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  const contextValue: NavigationThemeContextType = {
    theme: currentTheme,
    setCustomTheme,
    resetTheme,
    isDarkMode,
    toggleDarkMode,
  };

  return (
    <NavigationThemeContext.Provider value={contextValue}>
      {children}
    </NavigationThemeContext.Provider>
  );
};

export const useNavigationTheme = (): NavigationThemeContextType => {
  const context = useContext(NavigationThemeContext);
  if (context === undefined) {
    throw new Error('useNavigationTheme must be used within a NavigationThemeProvider');
  }
  return context;
};

// Theme-aware navigation component wrapper
interface ThemedNavigationProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'glass' | 'solid' | 'minimal';
}

export const ThemedNavigation: React.FC<ThemedNavigationProps> = ({ 
  children, 
  className = '',
  variant = 'default'
}) => {
  const { theme } = useNavigationTheme();
  
  const getVariantClasses = () => {
    switch (variant) {
      case 'glass':
        return 'bg-oneshot-glass/95 backdrop-blur-md border border-oneshot-primary/20';
      case 'solid':
        return 'bg-oneshot-card border border-oneshot-primary/20';
      case 'minimal':
        return 'bg-transparent';
      default:
        return 'bg-oneshot-card/95 backdrop-blur-sm border border-oneshot-primary/20';
    }
  };

  return (
    <div 
      className={`${getVariantClasses()} ${className}`}
      style={{
        '--nav-primary': theme.primary,
        '--nav-secondary': theme.secondary,
        '--nav-accent': theme.accent,
        '--nav-background': theme.background,
        '--nav-surface': theme.surface,
        '--nav-text': theme.text,
        '--nav-text-muted': theme.textMuted,
        '--nav-border': theme.border,
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
};

export default NavigationThemeProvider;
