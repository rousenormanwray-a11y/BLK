import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'phosphor-react';

interface ThemeSwitcherProps {
  className?: string;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ className = '' }) => {
  const [isDark, setIsDark] = useState(true);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('oneshot-theme');
    if (savedTheme) {
      setIsDark(savedTheme === 'default' || savedTheme === 'nigerian' || savedTheme === 'ankara' || savedTheme === 'royal' || savedTheme === 'premium');
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDark(prefersDark);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    
    // Save to localStorage
    localStorage.setItem('oneshot-theme', newTheme ? 'default' : 'light');
    
    // Apply theme immediately
    const root = document.documentElement;
    
    if (newTheme) {
      // Dark theme colors
      root.style.setProperty('--oneshot-primary', '#00FF66');
      root.style.setProperty('--oneshot-secondary', '#FFB86B');
      root.style.setProperty('--oneshot-accent', '#FFD700');
      root.style.setProperty('--oneshot-bg', '#0A0A0B');
      root.style.setProperty('--oneshot-card', '#1A1A1B');
      root.style.setProperty('--oneshot-text', '#FFFFFF');
      root.style.setProperty('--oneshot-text-muted', '#A0A0A0');
      root.style.setProperty('--oneshot-border', '#2A2A2B');
      document.body.className = 'oneshot-theme-dark';
    } else {
      // Light theme colors
      root.style.setProperty('--oneshot-primary', '#00CC52');
      root.style.setProperty('--oneshot-secondary', '#E67E22');
      root.style.setProperty('--oneshot-accent', '#F39C12');
      root.style.setProperty('--oneshot-bg', '#FFFFFF');
      root.style.setProperty('--oneshot-card', '#F8F9FA');
      root.style.setProperty('--oneshot-text', '#1A1A1B');
      root.style.setProperty('--oneshot-text-muted', '#6B7280');
      root.style.setProperty('--oneshot-border', '#E5E7EB');
      document.body.className = 'oneshot-theme-light';
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className={`relative p-2 rounded-lg hover:bg-oneshot-primary/10 transition-all duration-300 group ${className}`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div className="relative w-5 h-5">
        <Sun 
          className={`absolute inset-0 w-5 h-5 transition-all duration-300 ${
            isDark 
              ? 'text-oneshot-text-muted rotate-0 scale-100' 
              : 'text-yellow-500 rotate-180 scale-0'
          }`} 
          weight="regular"
        />
        <Moon 
          className={`absolute inset-0 w-5 h-5 transition-all duration-300 ${
            isDark 
              ? 'text-oneshot-primary rotate-0 scale-100' 
              : 'text-oneshot-text-muted rotate-180 scale-0'
          }`} 
          weight="regular"
        />
      </div>
    </button>
  );
};

export default ThemeSwitcher;
