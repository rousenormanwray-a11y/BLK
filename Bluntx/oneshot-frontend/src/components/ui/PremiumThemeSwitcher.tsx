import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Flag, Palette, Crown, Sparkle, Check } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';
import { NigerianFlagStripes, AnkaraPattern } from './NigerianCulturalElements';

interface ThemeOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  pattern?: 'ankara' | 'flag' | 'none';
  cultural?: boolean;
}

const themeOptions: ThemeOption[] = [
  {
    id: 'default',
    name: 'Default Dark',
    description: 'Clean and modern dark design',
    icon: <Sun size={20} className="text-yellow-400" />,
    colors: {
      primary: '#00FF66',
      secondary: '#FFB86B',
      accent: '#FFD700',
      background: '#0A0A0B'
    },
    pattern: 'none',
    cultural: false
  },
  {
    id: 'light',
    name: 'Light Mode',
    description: 'Clean and modern light design',
    icon: <Sun size={20} className="text-yellow-500" />,
    colors: {
      primary: '#00CC52',
      secondary: '#E67E22',
      accent: '#F39C12',
      background: '#FFFFFF'
    },
    pattern: 'none',
    cultural: false
  },
  {
    id: 'nigerian',
    name: 'Nigerian Pride',
    description: 'Green, white, and green with cultural patterns',
    icon: <Flag size={20} className="text-green-500" />,
    colors: {
      primary: '#00FF66',
      secondary: '#FFFFFF',
      accent: '#FFB86B',
      background: '#0A0A0B'
    },
    pattern: 'flag',
    cultural: true
  },
  {
    id: 'ankara',
    name: 'Ankara Vibes',
    description: 'Traditional Nigerian fabric patterns',
    icon: <Palette size={20} className="text-purple-500" />,
    colors: {
      primary: '#FF6B6B',
      secondary: '#4ECDC4',
      accent: '#45B7D1',
      background: '#0A0A0B'
    },
    pattern: 'ankara',
    cultural: true
  },
  {
    id: 'royal',
    name: 'Royal Gold',
    description: 'Luxurious gold and purple theme',
    icon: <Crown size={20} className="text-yellow-500" />,
    colors: {
      primary: '#FFD700',
      secondary: '#8B4513',
      accent: '#FF6B6B',
      background: '#0A0A0B'
    },
    pattern: 'none',
    cultural: false
  },
  {
    id: 'premium',
    name: 'Premium Dark',
    description: 'Sophisticated dark theme with premium accents',
    icon: <Sparkle size={20} className="text-blue-400" />,
    colors: {
      primary: '#00FF66',
      secondary: '#FFB86B',
      accent: '#FFD700',
      background: '#0A0A0B'
    },
    pattern: 'none',
    cultural: false
  }
];

interface PremiumThemeSwitcherProps {
  currentTheme?: string;
  onThemeChange?: (themeId: string) => void;
  className?: string;
  showPreview?: boolean;
}

export const PremiumThemeSwitcher: React.FC<PremiumThemeSwitcherProps> = ({
  currentTheme = 'default',
  onThemeChange,
  className = '',
  showPreview = true
}) => {
  const [selectedTheme, setSelectedTheme] = useState(currentTheme);
  const [isOpen, setIsOpen] = useState(false);

  const handleThemeSelect = (themeId: string) => {
    setSelectedTheme(themeId);
    onThemeChange?.(themeId);
    setIsOpen(false);
  };

  const currentThemeData = themeOptions.find(theme => theme.id === selectedTheme) || themeOptions[0];

  return (
    <div className={`relative ${className}`}>
      {/* Theme Preview Card */}
      {showPreview && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <GlassCard className="p-4 relative overflow-hidden">
            {currentThemeData.pattern === 'ankara' && (
              <AnkaraPattern />
            )}
            {currentThemeData.pattern === 'flag' && (
              <NigerianFlagStripes />
            )}
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                {currentThemeData.icon}
                <div>
                  <h3 className="font-display font-bold text-oneshot-text">
                    {currentThemeData.name}
                  </h3>
                  <p className="text-sm text-oneshot-text-muted font-body">
                    {currentThemeData.description}
                  </p>
                </div>
                {currentThemeData.cultural && (
                  <div className="ml-auto">
                    <span className="px-2 py-1 bg-oneshot-primary/20 text-oneshot-primary text-xs rounded-full font-medium">
                      Cultural
                    </span>
                  </div>
                )}
              </div>
              
              {/* Color Preview */}
              <div className="flex gap-2">
                <div 
                  className="w-6 h-6 rounded-full border-2 border-oneshot-border-light"
                  style={{ backgroundColor: currentThemeData.colors.primary }}
                  title="Primary"
                />
                <div 
                  className="w-6 h-6 rounded-full border-2 border-oneshot-border-light"
                  style={{ backgroundColor: currentThemeData.colors.secondary }}
                  title="Secondary"
                />
                <div 
                  className="w-6 h-6 rounded-full border-2 border-oneshot-border-light"
                  style={{ backgroundColor: currentThemeData.colors.accent }}
                  title="Accent"
                />
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Theme Selector */}
      <div className="relative">
        <AnimatedButton
          variant="secondary"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full justify-between"
        >
          <div className="flex items-center gap-2">
            {currentThemeData.icon}
            <span>Change Theme</span>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <Sun size={16} />
          </motion.div>
        </AnimatedButton>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-0 w-full mt-2 bg-oneshot-card border border-oneshot-border-light rounded-lg shadow-lg z-10 max-h-80 overflow-y-auto"
            >
              {themeOptions.map((theme) => (
                <motion.div
                  key={theme.id}
                  className={`p-3 hover:bg-oneshot-primary/10 cursor-pointer transition-colors border-b border-oneshot-border-light last:border-b-0 ${
                    selectedTheme === theme.id ? 'bg-oneshot-primary/5' : ''
                  }`}
                  onClick={() => handleThemeSelect(theme.id)}
                  whileHover={{ x: 5 }}
                >
                  <div className="flex items-center gap-3">
                    {theme.icon}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-oneshot-text">
                          {theme.name}
                        </span>
                        {theme.cultural && (
                          <span className="px-1.5 py-0.5 bg-oneshot-primary/20 text-oneshot-primary text-xs rounded font-medium">
                            Cultural
                          </span>
                        )}
                        {selectedTheme === theme.id && (
                          <Check size={16} className="text-oneshot-primary ml-auto" />
                        )}
                      </div>
                      <p className="text-sm text-oneshot-text-muted font-body">
                        {theme.description}
                      </p>
                    </div>
                  </div>
                  
                  {/* Mini color preview */}
                  <div className="flex gap-1 mt-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: theme.colors.primary }}
                    />
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: theme.colors.secondary }}
                    />
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: theme.colors.accent }}
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Theme context for global theme management
interface ThemeContextType {
  currentTheme: string;
  setTheme: (themeId: string) => void;
  themeData: ThemeOption;
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState(() => {
    // Load saved theme from localStorage or default to 'default'
    return localStorage.getItem('oneshot-theme') || 'default';
  });
  
  const themeData = themeOptions.find(theme => theme.id === currentTheme) || themeOptions[0];

  // Initialize theme on mount
  React.useEffect(() => {
    setTheme(currentTheme);
  }, []);

  const setTheme = (themeId: string) => {
    setCurrentTheme(themeId);
    const theme = themeOptions.find(t => t.id === themeId);
    if (theme) {
      // Add smooth transition for theme changes
      document.documentElement.style.transition = 'all 0.3s ease-in-out';
      
      // Update CSS custom properties
      document.documentElement.style.setProperty('--oneshot-primary', theme.colors.primary);
      document.documentElement.style.setProperty('--oneshot-secondary', theme.colors.secondary);
      document.documentElement.style.setProperty('--oneshot-accent', theme.colors.accent);
      document.documentElement.style.setProperty('--oneshot-bg', theme.colors.background);
      
      // Update theme-specific colors
      if (themeId === 'light') {
        document.documentElement.style.setProperty('--oneshot-text', '#1A1A1A');
        document.documentElement.style.setProperty('--oneshot-text-muted', '#666666');
        document.documentElement.style.setProperty('--oneshot-card', '#F8F9FA');
        document.documentElement.style.setProperty('--oneshot-border', 'rgba(0, 0, 0, 0.1)');
        document.documentElement.style.setProperty('--oneshot-glass', 'rgba(248, 249, 250, 0.8)');
      } else {
        document.documentElement.style.setProperty('--oneshot-text', '#FFFFFF');
        document.documentElement.style.setProperty('--oneshot-text-muted', '#B3B3B3');
        document.documentElement.style.setProperty('--oneshot-card', '#121214');
        document.documentElement.style.setProperty('--oneshot-border', 'rgba(255, 255, 255, 0.1)');
        document.documentElement.style.setProperty('--oneshot-glass', 'rgba(18, 18, 20, 0.8)');
      }
      
      // Store theme preference
      localStorage.setItem('oneshot-theme', themeId);
      
      // Remove transition after animation completes
      setTimeout(() => {
        document.documentElement.style.transition = '';
      }, 300);
    }
  };

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme, themeData }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

