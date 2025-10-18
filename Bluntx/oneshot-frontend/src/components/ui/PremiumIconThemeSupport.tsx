// @ts-nocheck
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Flag, Palette, Crown, Monitor, CaretDown, CheckCircle, ArrowClockwise, Upload, Download } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

interface ThemeConfig {
  name: string;
  variant: 'light' | 'dark' | 'auto';
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    danger: string;
    success: string;
    warning: string;
    info: string;
    text: string;
    textMuted: string;
    bg: string;
    card: string;
    glass: string;
    border: string;
    borderLight: string;
    shadow: string;
    shadowHover: string;
  };
  iconColors: {
    primary: string;
    secondary: string;
    accent: string;
    danger: string;
    success: string;
    warning: string;
    info: string;
    muted: string;
    disabled: string;
  };
  patterns?: {
    background?: string;
    overlay?: string;
    texture?: string;
  };
}

interface ThemeContextType {
  currentTheme: ThemeConfig;
  availableThemes: ThemeConfig[];
  setTheme: (themeName: string) => void;
  toggleTheme: () => void;
  isAutoMode: boolean;
  systemTheme: 'light' | 'dark';
  getIconColor: (variant: string) => string;
  getThemeClasses: (component: string) => string;
  exportTheme: (themeName: string) => string;
  importTheme: (themeData: string) => boolean;
}

const defaultThemes: ThemeConfig[] = [
  {
    name: 'Dark Premium',
    variant: 'dark',
    colors: {
      primary: '#00FF66',
      secondary: '#FFB86B',
      accent: '#FFD700',
      danger: '#FF3B3B',
      success: '#28a745',
      warning: '#ffc107',
      info: '#17a2b8',
      text: '#FFFFFF',
      textMuted: '#B3B3B3',
      bg: '#0A0A0B',
      card: '#121214',
      glass: 'rgba(18, 18, 20, 0.8)',
      border: 'rgba(255, 255, 255, 0.1)',
      borderLight: 'rgba(255, 255, 255, 0.05)',
      shadow: 'rgba(0, 0, 0, 0.3)',
      shadowHover: 'rgba(0, 255, 102, 0.15)'
    },
    iconColors: {
      primary: '#00FF66',
      secondary: '#FFB86B',
      accent: '#FFD700',
      danger: '#FF3B3B',
      success: '#28a745',
      warning: '#ffc107',
      info: '#17a2b8',
      muted: '#6B7280',
      disabled: '#4B5563'
    }
  },
  {
    name: 'Light Premium',
    variant: 'light',
    colors: {
      primary: '#00C853',
      secondary: '#FF8A65',
      accent: '#FFB300',
      danger: '#D32F2F',
      success: '#388E3C',
      warning: '#F57C00',
      info: '#1976D2',
      text: '#1A1A1A',
      textMuted: '#6B7280',
      bg: '#FFFFFF',
      card: '#F8F9FA',
      glass: 'rgba(248, 249, 250, 0.8)',
      border: 'rgba(0, 0, 0, 0.1)',
      borderLight: 'rgba(0, 0, 0, 0.05)',
      shadow: 'rgba(0, 0, 0, 0.1)',
      shadowHover: 'rgba(0, 200, 83, 0.15)'
    },
    iconColors: {
      primary: '#00C853',
      secondary: '#FF8A65',
      accent: '#FFB300',
      danger: '#D32F2F',
      success: '#388E3C',
      warning: '#F57C00',
      info: '#1976D2',
      muted: '#9CA3AF',
      disabled: '#D1D5DB'
    }
  },
  {
    name: 'Nigerian Pride',
    variant: 'dark',
    colors: {
      primary: '#008753',
      secondary: '#FFFFFF',
      accent: '#FFB86B',
      danger: '#FF3B3B',
      success: '#28a745',
      warning: '#ffc107',
      info: '#17a2b8',
      text: '#FFFFFF',
      textMuted: '#B3B3B3',
      bg: '#0A0A0B',
      card: '#121214',
      glass: 'rgba(18, 18, 20, 0.8)',
      border: 'rgba(0, 135, 83, 0.3)',
      borderLight: 'rgba(0, 135, 83, 0.1)',
      shadow: 'rgba(0, 0, 0, 0.3)',
      shadowHover: 'rgba(0, 135, 83, 0.15)'
    },
    iconColors: {
      primary: '#008753',
      secondary: '#FFFFFF',
      accent: '#FFB86B',
      danger: '#FF3B3B',
      success: '#28a745',
      warning: '#ffc107',
      info: '#17a2b8',
      muted: '#6B7280',
      disabled: '#4B5563'
    },
    patterns: {
      background: 'nigerian-flag',
      overlay: 'ankara-pattern'
    }
  },
  {
    name: 'Ankara Vibes',
    variant: 'dark',
    colors: {
      primary: '#FF6F00',
      secondary: '#00C853',
      accent: '#FFD700',
      danger: '#D32F2F',
      success: '#388E3C',
      warning: '#F57C00',
      info: '#1976D2',
      text: '#FFFFFF',
      textMuted: '#B3B3B3',
      bg: '#121212',
      card: '#1E1E1E',
      glass: 'rgba(30, 30, 30, 0.8)',
      border: 'rgba(255, 111, 0, 0.3)',
      borderLight: 'rgba(255, 111, 0, 0.1)',
      shadow: 'rgba(0, 0, 0, 0.3)',
      shadowHover: 'rgba(255, 111, 0, 0.15)'
    },
    iconColors: {
      primary: '#FF6F00',
      secondary: '#00C853',
      accent: '#FFD700',
      danger: '#D32F2F',
      success: '#388E3C',
      warning: '#F57C00',
      info: '#1976D2',
      muted: '#6B7280',
      disabled: '#4B5563'
    },
    patterns: {
      background: 'ankara-pattern',
      overlay: 'geometric-pattern'
    }
  },
  {
    name: 'Royal Gold',
    variant: 'dark',
    colors: {
      primary: '#FFD700',
      secondary: '#8B4513',
      accent: '#FFA500',
      danger: '#B71C1C',
      success: '#66BB6A',
      warning: '#FFEB3B',
      info: '#29B6F6',
      text: '#FFFDE7',
      textMuted: '#C0C0C0',
      bg: '#212121',
      card: '#303030',
      glass: 'rgba(48, 48, 48, 0.8)',
      border: 'rgba(255, 215, 0, 0.3)',
      borderLight: 'rgba(255, 215, 0, 0.1)',
      shadow: 'rgba(0, 0, 0, 0.3)',
      shadowHover: 'rgba(255, 215, 0, 0.15)'
    },
    iconColors: {
      primary: '#FFD700',
      secondary: '#8B4513',
      accent: '#FFA500',
      danger: '#B71C1C',
      success: '#66BB6A',
      warning: '#FFEB3B',
      info: '#29B6F6',
      muted: '#9CA3AF',
      disabled: '#6B7280'
    }
  }
];

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(defaultThemes[0]);
  const [availableThemes] = useState<ThemeConfig[]>(defaultThemes);
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('dark');
  const [isAutoMode, setIsAutoMode] = useState(false);

  // Detect system theme
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const updateSystemTheme = () => {
      setSystemTheme(mediaQuery.matches ? 'light' : 'dark');
    };

    updateSystemTheme();
    mediaQuery.addEventListener('change', updateSystemTheme);

    return () => mediaQuery.removeEventListener('change', updateSystemTheme);
  }, []);

  // Load saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('oneshot-theme');
    if (savedTheme) {
      const theme = availableThemes.find(t => t.name === savedTheme);
      if (theme) {
        setCurrentTheme(theme);
      }
    }
  }, [availableThemes]);

  // Apply theme to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    const theme = currentTheme;

    // Apply color variables
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--oneshot-${key}`, value);
    });

    // Apply icon color variables
    Object.entries(theme.iconColors).forEach(([key, value]) => {
      root.style.setProperty(`--oneshot-icon-${key}`, value);
    });

    // Apply theme class to body
    document.body.className = `oneshot-theme-${theme.variant}`;
  }, [currentTheme]);

  const setTheme = useCallback((themeName: string) => {
    const theme = availableThemes.find(t => t.name === themeName);
    if (theme) {
      setCurrentTheme(theme);
      localStorage.setItem('oneshot-theme', themeName);
      setIsAutoMode(false);
    }
  }, [availableThemes]);

  const toggleTheme = useCallback(() => {
    if (isAutoMode) {
      setIsAutoMode(false);
      setTheme(currentTheme.variant === 'dark' ? 'Light Premium' : 'Dark Premium');
    } else {
      setTheme(currentTheme.variant === 'dark' ? 'Light Premium' : 'Dark Premium');
    }
  }, [currentTheme, isAutoMode, setTheme]);

  const getIconColor = useCallback((variant: string) => {
    return currentTheme.iconColors[variant as keyof typeof currentTheme.iconColors] || currentTheme.iconColors.primary;
  }, [currentTheme]);

  const getThemeClasses = useCallback((component: string) => {
    const baseClasses = {
      card: `bg-oneshot-card border border-oneshot-border text-oneshot-text`,
      glass: `bg-oneshot-glass backdrop-blur-sm border border-oneshot-border-light text-oneshot-text`,
      button: `bg-oneshot-primary text-black hover:bg-oneshot-accent hover:text-white`,
      input: `bg-oneshot-card border border-oneshot-border text-oneshot-text focus:border-oneshot-primary`,
      text: `text-oneshot-text`,
      textMuted: `text-oneshot-text-muted`,
      primary: `text-oneshot-primary`,
      secondary: `text-oneshot-secondary`,
      accent: `text-oneshot-accent`,
      danger: `text-oneshot-danger`,
      success: `text-oneshot-success`,
      warning: `text-oneshot-warning`,
      info: `text-oneshot-info`
    };

    return baseClasses[component as keyof typeof baseClasses] || '';
  }, []);

  const exportTheme = useCallback((themeName: string) => {
    const theme = availableThemes.find(t => t.name === themeName);
    if (theme) {
      return JSON.stringify(theme, null, 2);
    }
    return '';
  }, [availableThemes]);

  const importTheme = useCallback((themeData: string) => {
    try {
      const theme = JSON.parse(themeData) as ThemeConfig;
      if (theme.name && theme.colors && theme.iconColors) {
        // Validate theme structure
        const requiredColors = ['primary', 'secondary', 'accent', 'danger', 'success', 'warning', 'info', 'text', 'textMuted', 'bg', 'card', 'glass', 'border', 'borderLight', 'shadow', 'shadowHover'];
        const requiredIconColors = ['primary', 'secondary', 'accent', 'danger', 'success', 'warning', 'info', 'muted', 'disabled'];
        
        const hasRequiredColors = requiredColors.every(color => theme.colors[color as keyof typeof theme.colors]);
        const hasRequiredIconColors = requiredIconColors.every(color => theme.iconColors[color as keyof typeof theme.iconColors]);
        
        if (hasRequiredColors && hasRequiredIconColors) {
          // Add to available themes
          availableThemes.push(theme);
          setCurrentTheme(theme);
          localStorage.setItem('oneshot-theme', theme.name);
          return true;
        }
      }
    } catch (error) {
      console.error('Failed to import theme:', error);
    }
    return false;
  }, [availableThemes]);

  return (
    <ThemeContext.Provider value={{
      currentTheme,
      availableThemes,
      setTheme,
      toggleTheme,
      isAutoMode,
      systemTheme,
      getIconColor,
      getThemeClasses,
      exportTheme,
      importTheme
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Theme Switcher Component
export const PremiumThemeSwitcher: React.FC<{ className?: string }> = ({ className }) => {
  const { currentTheme, availableThemes, setTheme, toggleTheme, isAutoMode, systemTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const getThemeIcon = (theme: ThemeConfig) => {
    switch (theme.name) {
      case 'Dark Premium': return <Moon size={20} className="text-blue-400" />;
      case 'Light Premium': return <Sun size={20} className="text-yellow-400" />;
      case 'Nigerian Pride': return <Flag size={20} className="text-green-400" />;
      case 'Ankara Vibes': return <Palette size={20} className="text-orange-400" />;
      case 'Royal Gold': return <Crown size={20} className="text-yellow-400" />;
      default: return <Monitor size={20} className="text-gray-400" />;
    }
  };

  return (
    <div className={`relative ${className}`}>
      <AnimatedButton
          variant="secondary"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
      >
        {getThemeIcon(currentTheme)}
        <span>{currentTheme.name}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <CaretDown size={16} />
        </motion.div>
      </AnimatedButton>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full right-0 mt-2 w-64 bg-oneshot-card border border-oneshot-border-light rounded-lg shadow-lg z-50 p-4 space-y-2"
          >
            <h4 className="font-bold text-oneshot-text mb-2">Choose Your Theme</h4>
            
            {/* Auto Mode Toggle */}
            <div className="flex items-center justify-between p-2 rounded-md hover:bg-oneshot-bg/50 transition-colors">
              <span className="flex items-center gap-2 text-oneshot-text">
                <Monitor size={18} />
                Auto (System)
              </span>
              <button
                onClick={() => {
                  setIsAutoMode(!isAutoMode);
                  if (!isAutoMode) {
                    setTheme(systemTheme === 'dark' ? 'Dark Premium' : 'Light Premium');
                  }
                }}
                className={`w-12 h-6 rounded-full transition-colors ${
                  isAutoMode ? 'bg-oneshot-primary' : 'bg-gray-400'
                }`}
              >
                <motion.div
                  animate={{ x: isAutoMode ? 24 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-6 h-6 bg-white rounded-full shadow-md"
                />
              </button>
            </div>

            {/* Theme Options */}
            {availableThemes.map((theme) => (
              <motion.div
                key={theme.name}
                className={`flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors ${
                  currentTheme.name === theme.name ? 'bg-oneshot-primary/20 text-oneshot-primary' : 'hover:bg-oneshot-bg/50'
                }`}
                onClick={() => {
                  setTheme(theme.name);
                  setIsOpen(false);
                }}
                whileHover={{ x: 5 }}
              >
                <span className="flex items-center gap-2">
                  {getThemeIcon(theme)}
                  {theme.name}
                </span>
                {currentTheme.name === theme.name && (
                  <CheckCircle size={18} weight="fill" className="text-oneshot-primary" />
                )}
              </motion.div>
            ))}

            {/* Quick Toggle */}
            <div className="border-t border-oneshot-border-light pt-2 mt-2">
              <AnimatedButton
                variant="secondary"
                onClick={() => {
                  toggleTheme();
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2"
              >
                <ArrowClockwise size={16} />
                Quick Toggle
              </AnimatedButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Theme Preview Component
export const ThemePreview: React.FC<{ theme: ThemeConfig }> = ({ theme }) => {
  const { setTheme, currentTheme } = useTheme();

  return (
    <motion.div
      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
        currentTheme.name === theme.name 
          ? 'border-oneshot-primary bg-oneshot-primary/10' 
          : 'border-oneshot-border-light hover:border-oneshot-primary/50'
      }`}
      onClick={() => setTheme(theme.name)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="space-y-3">
        {/* Theme Header */}
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-oneshot-text">{theme.name}</h4>
          <span className={`px-2 py-1 rounded-full text-xs ${
            theme.variant === 'dark' ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-700'
          }`}>
            {theme.variant}
          </span>
        </div>

        {/* Color Palette Preview */}
        <div className="grid grid-cols-4 gap-2">
          <div 
            className="w-8 h-8 rounded-full border border-oneshot-border-light"
            style={{ backgroundColor: theme.colors.primary }}
            title="Primary"
          />
          <div 
            className="w-8 h-8 rounded-full border border-oneshot-border-light"
            style={{ backgroundColor: theme.colors.secondary }}
            title="Secondary"
          />
          <div 
            className="w-8 h-8 rounded-full border border-oneshot-border-light"
            style={{ backgroundColor: theme.colors.accent }}
            title="Accent"
          />
          <div 
            className="w-8 h-8 rounded-full border border-oneshot-border-light"
            style={{ backgroundColor: theme.colors.danger }}
            title="Danger"
          />
        </div>

        {/* Component Preview */}
        <div className="space-y-2">
          <div 
            className="p-2 rounded text-sm"
            style={{ 
              backgroundColor: theme.colors.card,
              color: theme.colors.text,
              border: `1px solid ${theme.colors.border}`
            }}
          >
            Sample Card
          </div>
          <div 
            className="p-2 rounded text-sm"
            style={{ 
              backgroundColor: theme.colors.primary,
              color: theme.variant === 'dark' ? '#000' : '#fff'
            }}
          >
            Primary Button
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Theme Dashboard Component
export const ThemeDashboard: React.FC = () => {
  const { currentTheme, availableThemes, exportTheme, importTheme } = useTheme();
  const [showImport, setShowImport] = useState(false);
  const [importData, setImportData] = useState('');

  const handleExport = (themeName: string) => {
    const themeData = exportTheme(themeName);
    const blob = new Blob([themeData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${themeName.toLowerCase().replace(/\s+/g, '-')}-theme.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (importTheme(importData)) {
      setImportData('');
      setShowImport(false);
      alert('Theme imported successfully!');
    } else {
      alert('Failed to import theme. Please check the format.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold font-display flex items-center gap-2">
          <Palette size={28} className="text-oneshot-primary" />
          Theme Management
        </h2>
        <div className="flex gap-2">
          <AnimatedButton
            variant="secondary"
            onClick={() => setShowImport(!showImport)}
            className="flex items-center gap-2"
          >
            <Upload size={16} />
            Import Theme
          </AnimatedButton>
        </div>
      </div>

      {/* Current Theme Info */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-bold mb-4 font-display">Current Theme</h3>
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xl font-bold text-oneshot-text">{currentTheme.name}</h4>
            <p className="text-oneshot-text-muted capitalize">{currentTheme.variant} theme</p>
          </div>
          <div className="flex gap-2">
            <AnimatedButton
              variant="secondary"
              onClick={() => handleExport(currentTheme.name)}
              className="flex items-center gap-2"
            >
              <Download size={16} />
              Export
            </AnimatedButton>
          </div>
        </div>
      </GlassCard>

      {/* Theme Previews */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-bold mb-4 font-display">Available Themes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableThemes.map((theme) => (
            <ThemePreview key={theme.name} theme={theme} />
          ))}
        </div>
      </GlassCard>

      {/* Import Modal */}
      <AnimatePresence>
        {showImport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowImport(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-md w-full bg-oneshot-card border border-oneshot-border-light rounded-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold mb-4 font-display">Import Theme</h3>
              <textarea
                value={importData}
                onChange={(e) => setImportData(e.target.value)}
                placeholder="Paste theme JSON data here..."
                rows={8}
                className="w-full p-3 bg-oneshot-bg border border-oneshot-border-light rounded text-oneshot-text font-mono text-sm"
              />
              <div className="flex gap-2 mt-4">
                <AnimatedButton
                  variant="primary"
                  onClick={handleImport}
                  className="flex items-center gap-2"
                >
                  <Upload size={16} />
                  Import
                </AnimatedButton>
                <AnimatedButton
                  variant="secondary"
                  onClick={() => setShowImport(false)}
                >
                  Cancel
                </AnimatedButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThemeDashboard;
