import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  House, Target, Calendar, User, Users, Flask, ShoppingBag, QrCode, 
  GameController, Trophy, Crown, Star, MapPin, Shield, Clock, Bell, 
  Wallet, Question, List, ChatCircle, Flag, SignOut, ChartBar,
  ChartLine, ChartPie, Palette, Monitor, Code, Wrench, Plus,
  MagnifyingGlass, Heart, Bookmark, Gear, DotsThree
} from 'phosphor-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '../../contexts/NavigationContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { useTranslation } from '../../contexts/TranslationContext';
import { PremiumTrophyIcon } from '../ui';

interface NavItem {
  icon: React.ComponentType<any> | React.ReactElement;
  label: string;
  path: string;
  badge?: string | number;
  isActive?: boolean;
  isDisabled?: boolean;
}

interface EnhancedBottomNavigationProps {
  className?: string;
  showLabels?: boolean;
  maxItems?: number;
  enableHapticFeedback?: boolean;
}

const EnhancedBottomNavigation: React.FC<EnhancedBottomNavigationProps> = ({
  className = '',
  showLabels = true,
  maxItems = 5,
  enableHapticFeedback = true
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { getConsoleItems } = useNavigation();
  const { isMobile, isTablet, viewportSize } = useResponsive();
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // Haptic feedback function
  const triggerHaptic = (type: 'light' | 'medium' | 'heavy' = 'light') => {
    if (enableHapticFeedback && 'vibrate' in navigator) {
      const patterns = {
        light: [10],
        medium: [20],
        heavy: [30]
      };
      navigator.vibrate(patterns[type]);
    }
  };

  // Main navigation items
  const mainNavItems: NavItem[] = [
    {
      icon: House,
      label: t('navigation.home') || 'Home',
      path: '/hype-feed',
      badge: undefined
    },
    {
      icon: Target,
      label: t('navigation.challenges') || 'Challenges',
      path: '/challenges',
      badge: undefined
    },
    {
      icon: Trophy,
      label: t('navigation.tournaments') || 'Tournaments',
      path: '/tournaments',
      badge: undefined
    },
    {
      icon: Users,
      label: t('navigation.crews') || 'Crews',
      path: '/crews',
      badge: undefined
    },
    {
      icon: User,
      label: t('navigation.profile') || 'Profile',
      path: '/profile',
      badge: undefined
    }
  ];

  // Secondary navigation items (shown when expanded)
  const secondaryNavItems: NavItem[] = [
    {
      icon: Wallet,
      label: t('navigation.wallet') || 'Wallet',
      path: '/wallet',
      badge: undefined
    },
    {
      icon: MapPin,
      label: t('navigation.venues') || 'Venues',
      path: '/venues',
      badge: undefined
    },
    {
      icon: ChatCircle,
      label: t('navigation.chat') || 'Chat',
      path: '/chat',
      badge: undefined
    },
    {
      icon: Bell,
      label: t('navigation.notifications') || 'Notifications',
      path: '/notifications',
      badge: undefined
    },
    {
      icon: Gear,
      label: t('navigation.settings') || 'Gear',
      path: '/settings',
      badge: undefined
    }
  ];

  // Get console items for current user
  const consoleItems = getConsoleItems();

  // Combine all navigation items
  const allNavItems = [...mainNavItems, ...secondaryNavItems];

  // Handle navigation
  const handleNavigation = (item: NavItem) => {
    if (item.isDisabled) return;
    
    triggerHaptic('light');
    navigate(item.path);
    setIsExpanded(false);
  };

  // Handle expand/collapse
  const handleExpand = () => {
    triggerHaptic('medium');
    setIsExpanded(!isExpanded);
  };

  // Update active index based on current path
  useEffect(() => {
    const currentIndex = allNavItems.findIndex(item => item.path === location.pathname);
    if (currentIndex !== -1) {
      setActiveIndex(currentIndex);
    }
  }, [location.pathname]);

  // Responsive configuration
  const getResponsiveConfig = () => {
    const width = viewportSize.width;
    if (width < 375) {
      return {
        iconSize: 18,
        labelSize: 'text-xs',
        padding: 'py-2 px-2',
        maxItems: 4
      };
    } else if (width < 414) {
      return {
        iconSize: 20,
        labelSize: 'text-xs',
        padding: 'py-2 px-3',
        maxItems: 5
      };
    } else {
      return {
        iconSize: 22,
        labelSize: 'text-sm',
        padding: 'py-3 px-4',
        maxItems: 5
      };
    }
  };

  const config = getResponsiveConfig();
  const displayItems = isExpanded ? allNavItems : mainNavItems.slice(0, config.maxItems);

  // Animation variants
  const containerVariants = {
    hidden: { y: 100, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1
    },
    exit: { 
      y: 100, 
      opacity: 0
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { duration: 0.2 }
    }
  };

  const expandVariants = {
    hidden: { 
      height: 0, 
      opacity: 0
    },
    visible: { 
      height: 'auto', 
      opacity: 1
    }
  };

  if (!isMobile && !isTablet) {
    return null; // Only show on mobile and tablet
  }

  return (
    <>
      {/* Main Bottom Navigation */}
      <motion.nav 
        className={`fixed bottom-0 left-0 right-0 bg-oneshot-glass/95 backdrop-blur-md border-t border-oneshot-border-light/30 z-50 ${className}`}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        transition={{ duration: 0.3, ease: "easeOut", staggerChildren: 0.05 }}
      >
        <div className="max-w-md mx-auto">
          {/* Primary Navigation Items */}
          <div className="flex justify-around items-center">
            {displayItems.map((item, index) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon as React.ComponentType<any>;
              
              return (
                <motion.button
                  key={item.path}
                  onClick={() => handleNavigation(item)}
                  className={`flex flex-col items-center ${config.padding} transition-all duration-300 group relative ${
                    item.isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  variants={itemVariants}
                  whileHover={{ scale: item.isDisabled ? 1 : 1.05 }}
                  whileTap={{ scale: item.isDisabled ? 1 : 0.95 }}
                  disabled={item.isDisabled}
                  aria-label={item.label}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-oneshot-primary rounded-full"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.2 }}
                    />
                  )}

                  {/* Icon container */}
                  <motion.div 
                    className={`relative p-2 rounded-xl transition-all duration-300 ${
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
                    <Icon 
                      size={config.iconSize} 
                      weight={isActive ? "fill" : "regular"}
                      className={`transition-colors duration-300 ${
                        isActive 
                          ? 'text-oneshot-primary' 
                          : 'text-oneshot-text-muted group-hover:text-oneshot-primary'
                      }`}
                    />
                    
                    {/* Badge */}
                    {item.badge && (
                      <motion.div
                        className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center px-1"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.2, delay: 0.1 }}
                      >
                        {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Label */}
                  {showLabels && (
                    <motion.span 
                      className={`${config.labelSize} font-medium mt-1 transition-all duration-300 ${
                        isActive 
                          ? 'text-oneshot-primary scale-105' 
                          : 'text-oneshot-text-muted group-hover:text-oneshot-primary'
                      }`}
                      animate={isActive ? { scale: 1.05 } : { scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </motion.button>
              );
            })}

            {/* Expand/Collapse Button */}
            {allNavItems.length > config.maxItems && (
              <motion.button
                onClick={handleExpand}
                className={`flex flex-col items-center ${config.padding} transition-all duration-300 group`}
                variants={itemVariants}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label={isExpanded ? "Collapse menu" : "Expand menu"}
              >
                <motion.div 
                  className="p-2 rounded-xl transition-all duration-300 group-hover:bg-oneshot-primary/10"
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <DotsThree 
                    size={config.iconSize} 
                    className="text-oneshot-text-muted group-hover:text-oneshot-primary transition-colors duration-300"
                  />
                </motion.div>
                {showLabels && (
                  <span className={`${config.labelSize} font-medium mt-1 text-oneshot-text-muted group-hover:text-oneshot-primary transition-colors duration-300`}>
                    {t('navigation.more')}
                  </span>
                )}
              </motion.button>
            )}
          </div>

          {/* Expanded Secondary Items */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                className="border-t border-oneshot-border-light/20 bg-oneshot-card/50"
                variants={expandVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                transition={{ duration: 0.3, ease: "easeOut", staggerChildren: 0.05 }}
              >
                <div className="flex justify-around items-center py-2">
                  {secondaryNavItems.map((item, index) => {
                    const isActive = location.pathname === item.path;
                    const Icon = item.icon as React.ComponentType<any>;
                    
                    return (
                      <motion.button
                        key={item.path}
                        onClick={() => handleNavigation(item)}
                        className={`flex flex-col items-center py-2 px-2 transition-all duration-300 group ${
                          item.isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                        variants={itemVariants}
                        whileHover={{ scale: item.isDisabled ? 1 : 1.05 }}
                        whileTap={{ scale: item.isDisabled ? 1 : 0.95 }}
                        disabled={item.isDisabled}
                        aria-label={item.label}
                      >
                        <motion.div 
                          className={`relative p-1.5 rounded-lg transition-all duration-300 ${
                            isActive 
                              ? 'bg-oneshot-primary/20' 
                              : 'group-hover:bg-oneshot-primary/10'
                          }`}
                        >
                          <Icon 
                            size={16} 
                            weight={isActive ? "fill" : "regular"}
                            className={`transition-colors duration-300 ${
                              isActive 
                                ? 'text-oneshot-primary' 
                                : 'text-oneshot-text-muted group-hover:text-oneshot-primary'
                            }`}
                          />
                          
                          {item.badge && (
                            <motion.div
                              className="absolute -top-1 -right-1 min-w-[14px] h-[14px] bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ duration: 0.2, delay: 0.1 }}
                            >
                              {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
                            </motion.div>
                          )}
                        </motion.div>
                        
                        <span className="text-xs font-medium mt-1 text-oneshot-text-muted group-hover:text-oneshot-primary transition-colors duration-300">
                          {item.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Safe area for devices with home indicator */}
        <div className="h-safe-area-inset-bottom bg-transparent" />
      </motion.nav>

      {/* Console Quick Access (if available) */}
      {consoleItems.length > 0 && (
        <motion.div
          className="fixed bottom-20 right-4 z-40"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.3 }}
        >
          <motion.button
            onClick={() => {
              const firstConsole = consoleItems[0];
              if (firstConsole) {
                handleNavigation(firstConsole);
              }
            }}
            className="w-14 h-14 bg-oneshot-primary rounded-full shadow-lg shadow-oneshot-primary/30 flex items-center justify-center"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Console Access"
          >
            <PremiumTrophyIcon className="w-6 h-6 text-white" />
          </motion.button>
        </motion.div>
      )}
    </>
  );
};

export default EnhancedBottomNavigation;
