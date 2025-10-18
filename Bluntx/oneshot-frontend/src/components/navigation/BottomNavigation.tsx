import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  House, Target, Calendar, User, Users, Flask, ShoppingBag, QrCode, 
  GameController, Trophy, Crown, Star, MapPin, Shield, Clock, Bell, 
  Wallet, Question, List, ChatCircle, Flag, SignOut, ChartBar,
  ChartLine, ChartPie, Palette, Monitor, Code, Wrench
} from 'phosphor-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '../../contexts/NavigationContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { PremiumTrophyIcon } from '../ui';
import '../../styles/mobile-navigation.css';

interface NavItem {
  icon: React.ComponentType<any> | React.ReactElement;
  label: string;
  path: string;
  badge?: string;
}

const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { getMainItems, getConsoleItems, getAdvancedItems, getDemoItems, navigateToItem } = useNavigation();
  const { isMobile, isTablet, viewportSize } = useResponsive();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Main navigation items (always visible) - first 4 items
  const mainNavItems = getMainItems().slice(0, 4);

  // Additional navigation items (in hamburger menu) - remaining main items + advanced + demo
  const additionalNavItems = [
    ...getMainItems().slice(4), // Remaining main items
    ...getAdvancedItems(),
    ...getDemoItems()
  ];

  const consoleItems = getConsoleItems();

  // Responsive configuration
  const getResponsiveConfig = () => {
    const width = viewportSize.width;
    if (width < 375) {
      return {
        iconSize: 18,
        labelSize: 'text-xs',
        padding: 'py-2 px-2',
        maxItems: 4,
        showLabels: true
      };
    } else if (width < 414) {
      return {
        iconSize: 20,
        labelSize: 'text-xs',
        padding: 'py-2 px-3',
        maxItems: 4,
        showLabels: true
      };
    } else {
      return {
        iconSize: 22,
        labelSize: 'text-sm',
        padding: 'py-3 px-4',
        maxItems: 4,
        showLabels: true
      };
    }
  };

  const config = getResponsiveConfig();

  // Haptic feedback function
  const triggerHaptic = (type: 'light' | 'medium' | 'heavy' = 'light') => {
    if ('vibrate' in navigator) {
      const patterns = {
        light: [10],
        medium: [20],
        heavy: [30]
      };
      navigator.vibrate(patterns[type]);
    }
  };

  const handleNavigation = (item: any) => {
    triggerHaptic('light');
    navigateToItem(item);
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Main Bottom Navigation */}
      <motion.nav 
        className="fixed bottom-0 left-0 right-0 mobile-nav-glass z-50 md:hidden mobile-nav-container"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className={`flex justify-around max-w-md mx-auto ${config.padding}`}>
          {mainNavItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <motion.button
                key={item.path}
                onClick={() => handleNavigation(item)}
                className={`mobile-nav-button flex flex-col items-center transition-all duration-300 group ${
                  isActive 
                    ? 'text-oneshot-primary mobile-nav-active' 
                    : 'text-oneshot-text-muted hover:text-oneshot-primary'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                aria-label={item.label}
              >
                <motion.div 
                  className={`mobile-nav-icon p-2 rounded-lg transition-all duration-300 ${
                    isActive 
                      ? 'bg-oneshot-primary/20 shadow-lg shadow-oneshot-primary/20' 
                      : 'group-hover:bg-oneshot-primary/10'
                  }`}
                  animate={isActive ? { 
                    boxShadow: [
                      '0 0 0px rgba(0, 255, 102, 0.2)',
                      '0 0 10px rgba(0, 255, 102, 0.3)',
                      '0 0 0px rgba(0, 255, 102, 0.2)'
                    ]
                  } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {React.isValidElement(item.icon) ? item.icon : React.createElement(item.icon as React.ComponentType<any>, { size: config.iconSize, weight: isActive ? "fill" : "regular" })}
                </motion.div>
                {config.showLabels && (
                  <motion.span 
                    className={`mobile-nav-label ${config.labelSize} font-medium mt-1`}
                    animate={isActive ? { scale: 1.1 } : { scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
          
          {/* Console Quick Access Button */}
          {consoleItems.length > 0 && (
            <motion.button
              onClick={() => {
                const firstConsole = consoleItems[0];
                if (firstConsole) {
                  handleNavigation(firstConsole);
                }
              }}
              className={`mobile-nav-button flex flex-col items-center transition-all duration-300 group text-oneshot-accent hover:text-oneshot-primary`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (mainNavItems.length + 1) }}
              aria-label="Console Access"
            >
              <motion.div 
                className="mobile-nav-icon p-2 rounded-lg transition-all duration-300 group-hover:bg-oneshot-primary/10 relative"
                animate={{ 
                  boxShadow: [
                    '0 0 0px rgba(255, 184, 107, 0.2)',
                    '0 0 8px rgba(255, 184, 107, 0.3)',
                    '0 0 0px rgba(255, 184, 107, 0.2)'
                  ]
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <svg className={`w-${config.iconSize/4} h-${config.iconSize/4}`} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                {consoleItems[0]?.badge && (
                  <motion.div 
                    className="absolute -top-1 -right-1 w-3 h-3 bg-oneshot-accent text-oneshot-bg text-xs rounded-full flex items-center justify-center"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    {consoleItems[0].badge}
                  </motion.div>
                )}
              </motion.div>
              {config.showLabels && (
                <span className={`mobile-nav-label ${config.labelSize} font-medium mt-1`}>Console</span>
              )}
            </motion.button>
          )}

          {/* More Menu Button */}
          <motion.button
            onClick={() => {
              triggerHaptic('medium');
              setIsMenuOpen(!isMenuOpen);
            }}
            className={`mobile-nav-button flex flex-col items-center transition-all duration-300 group ${
              isMenuOpen 
                ? 'text-oneshot-primary mobile-nav-active' 
                : 'text-oneshot-text-muted hover:text-oneshot-primary'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * (mainNavItems.length + 2) }}
          >
            <motion.div 
              className={`mobile-nav-icon p-2 rounded-lg transition-all duration-300 ${
                isMenuOpen 
                  ? 'bg-oneshot-primary/20 shadow-lg shadow-oneshot-primary/20' 
                  : 'group-hover:bg-oneshot-primary/10'
              }`}
              animate={isMenuOpen ? { rotate: [0, 180, 360] } : {}}
              transition={{ duration: 0.5 }}
            >
              <svg className={`w-${config.iconSize/4} h-${config.iconSize/4}`} fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
              </svg>
            </motion.div>
            {config.showLabels && (
              <span className={`mobile-nav-label ${config.labelSize} font-medium mt-1`}>More</span>
            )}
          </motion.button>
        </div>
      </motion.nav>

      {/* Hamburger Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" 
            onClick={() => setIsMenuOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div 
              className="absolute bottom-20 left-0 right-0 mobile-nav-glass border-t border-oneshot-primary/20 p-4 mx-4 rounded-t-lg shadow-glass"
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid grid-cols-2 gap-3">
                {/* Additional Navigation Items */}
                {additionalNavItems.map((item, index) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <motion.button
                      key={item.path}
                      onClick={() => handleNavigation(item)}
                      className={`mobile-nav-button flex items-center space-x-3 p-3 rounded-lg transition-all duration-300 ${
                        isActive 
                          ? 'text-oneshot-primary bg-oneshot-primary/10 border border-oneshot-primary/20' 
                          : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5 border border-transparent'
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      aria-label={item.label}
                    >
                      {React.isValidElement(item.icon) ? item.icon : React.createElement(item.icon as React.ComponentType<any>, { size: config.iconSize, weight: "regular" })}
                      <span className={`font-body ${config.labelSize}`}>{item.label}</span>
                    </motion.button>
                  );
                })}
              
                {/* Console Items */}
                {consoleItems.map((item, index) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <motion.button
                      key={item.path}
                      onClick={() => handleNavigation(item)}
                      className={`mobile-nav-button flex items-center space-x-3 p-3 rounded-lg transition-all duration-300 border ${
                        isActive 
                          ? 'text-oneshot-primary bg-oneshot-primary/10 border-oneshot-primary/30' 
                          : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5 border-transparent'
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: (additionalNavItems.length + index) * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      aria-label={item.label}
                    >
                      <div className="relative">
                        {React.isValidElement(item.icon) ? item.icon : React.createElement(item.icon as React.ComponentType<any>, { size: config.iconSize, weight: "regular" })}
                        {item.badge && (
                          <motion.div 
                            className="absolute -top-1 -right-1 w-3 h-3 bg-oneshot-accent text-oneshot-bg text-xs rounded-full flex items-center justify-center"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          >
                            {item.badge}
                          </motion.div>
                        )}
                      </div>
                      <span className={`font-body ${config.labelSize}`}>{item.label}</span>
                    </motion.button>
                  );
                })}
                
                {/* Logout Button */}
                <motion.button
                  onClick={() => {
                    triggerHaptic('heavy');
                    logout();
                    setIsMenuOpen(false);
                  }}
                  className="mobile-nav-button flex items-center space-x-3 p-3 rounded-lg transition-all duration-300 text-red-400 hover:bg-red-500/10 border border-red-500/20"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (additionalNavItems.length + getConsoleItems().length) * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <SignOut size={config.iconSize} weight="regular" />
                  <span className={`font-body ${config.labelSize}`}>Logout</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default BottomNavigation;