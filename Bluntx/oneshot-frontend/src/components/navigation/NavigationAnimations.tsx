import React, { ReactNode } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { useResponsive } from '../../contexts/ResponsiveContext';

// Animation variants for different navigation states
export const navigationVariants: any = {
  // Sidebar animations
  sidebar: {
    hidden: { x: -300, opacity: 0 },
    visible: { x: 0, opacity: 1 },
    exit: { x: -300, opacity: 0 }
  },
  
  // Bottom navigation animations
  bottomNav: {
    hidden: { y: 100, opacity: 0 },
    visible: { y: 0, opacity: 1 },
    exit: { y: 100, opacity: 0 }
  },
  
  // Top navigation animations
  topNav: {
    hidden: { y: -100, opacity: 0 },
    visible: { y: 0, opacity: 1 },
    exit: { y: -100, opacity: 0 }
  },
  
  // Menu item animations
  menuItem: {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  },
  
  // Dropdown animations
  dropdown: {
    hidden: { opacity: 0, y: -10, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -10, scale: 0.95 }
  },
  
  // Search results animations
  searchResults: {
    hidden: { opacity: 0, y: -10 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 }
  },
  
  // Badge animations
  badge: {
    hidden: { scale: 0, opacity: 0 },
    visible: { scale: 1, opacity: 1 },
    exit: { scale: 0, opacity: 0 }
  },
  
  // Loading animations
  loading: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 }
  }
};

// Stagger animations for lists
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1
    }
  }
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

// Hover animations
export const hoverScale = {
  scale: 1.05,
  transition: { duration: 0.2, ease: "easeOut" }
};

export const hoverGlow = {
  boxShadow: "0 0 20px rgba(0, 255, 102, 0.3)",
  transition: { duration: 0.3, ease: "easeOut" }
};

export const hoverSlide = {
  x: 5,
  transition: { duration: 0.2, ease: "easeOut" }
};

// Tap animations
export const tapScale = {
  scale: 0.95,
  transition: { duration: 0.1, ease: "easeOut" }
};

// Pulse animations
export const pulseGlow = {
  boxShadow: [
    "0 0 0px rgba(0, 255, 102, 0.2)",
    "0 0 10px rgba(0, 255, 102, 0.3)",
    "0 0 0px rgba(0, 255, 102, 0.2)"
  ],
  transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
};

export const pulseScale = {
  scale: [1, 1.1, 1],
  transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
};

// Slide animations
export const slideInFromLeft = {
  hidden: { x: -100, opacity: 0 },
  visible: { x: 0, opacity: 1 },
  exit: { x: -100, opacity: 0 }
};

export const slideInFromRight = {
  hidden: { x: 100, opacity: 0 },
  visible: { x: 0, opacity: 1 },
  exit: { x: 100, opacity: 0 }
};

export const slideInFromTop = {
  hidden: { y: -100, opacity: 0 },
  visible: { y: 0, opacity: 1 },
  exit: { y: -100, opacity: 0 }
};

export const slideInFromBottom = {
  hidden: { y: 100, opacity: 0 },
  visible: { y: 0, opacity: 1 },
  exit: { y: 100, opacity: 0 }
};

// Fade animations
export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 }
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

export const fadeInDown = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 20 }
};

// Rotation animations
export const rotateIn = {
  hidden: { rotate: -180, opacity: 0 },
  visible: { rotate: 0, opacity: 1 },
  exit: { rotate: 180, opacity: 0 }
};

export const rotateInScale = {
  hidden: { rotate: -180, scale: 0, opacity: 0 },
  visible: { rotate: 0, scale: 1, opacity: 1 },
  exit: { rotate: 180, scale: 0, opacity: 0 }
};

// Bounce animations
export const bounceIn = {
  hidden: { scale: 0, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1,
    transition: {
      type: "spring",
      damping: 10,
      stiffness: 100
    }
  },
  exit: { scale: 0, opacity: 0 }
};

// Elastic animations
export const elasticIn = {
  hidden: { scale: 0, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1,
    transition: {
      type: "spring",
      damping: 8,
      stiffness: 200
    }
  },
  exit: { scale: 0, opacity: 0 }
};

// Animated Navigation Container
interface AnimatedNavigationProps {
  children: ReactNode;
  variant?: 'sidebar' | 'bottomNav' | 'topNav' | 'dropdown' | 'searchResults';
  isVisible?: boolean;
  className?: string;
  delay?: number;
}

export const AnimatedNavigation: React.FC<AnimatedNavigationProps> = ({
  children,
  variant = 'sidebar',
  isVisible = true,
  className = '',
  delay = 0
}) => {
  const { isMobile, isTablet } = useResponsive();
  
  const getVariant = () => {
    if (isMobile && variant === 'sidebar') {
      return navigationVariants.bottomNav;
    }
    if (isTablet && variant === 'sidebar') {
      return navigationVariants.sidebar;
    }
    return navigationVariants[variant];
  };

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          className={className}
          variants={getVariant()}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{
            duration: 0.3,
            ease: "easeOut",
            delay
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Animated Navigation Item
interface AnimatedNavigationItemProps {
  children: ReactNode;
  index?: number;
  isActive?: boolean;
  className?: string;
  onClick?: () => void;
  onHover?: () => void;
  onLeave?: () => void;
}

export const AnimatedNavigationItem: React.FC<AnimatedNavigationItemProps> = ({
  children,
  index = 0,
  isActive = false,
  className = '',
  onClick,
  onHover,
  onLeave
}) => {
  return (
    <motion.div
      className={className}
      variants={staggerItem}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{
        delay: index * 0.1,
        duration: 0.3,
        ease: "easeOut"
      }}
      whileHover={hoverScale as any}
      whileTap={tapScale as any}
      onClick={onClick}
      onHoverStart={onHover}
      onHoverEnd={onLeave}
    >
      {children}
    </motion.div>
  );
};

// Animated Badge
interface AnimatedBadgeProps {
  children: ReactNode;
  isVisible?: boolean;
  className?: string;
  delay?: number;
}

export const AnimatedBadge: React.FC<AnimatedBadgeProps> = ({
  children,
  isVisible = true,
  className = '',
  delay = 0
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={className}
          variants={navigationVariants.badge}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{
            delay,
            duration: 0.3,
            ease: "easeOut"
          }}
          whileHover={pulseScale as any}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Animated Loading State
interface AnimatedLoadingProps {
  children: ReactNode;
  isLoading?: boolean;
  className?: string;
}

export const AnimatedLoading: React.FC<AnimatedLoadingProps> = ({
  children,
  isLoading = false,
  className = ''
}) => {
  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div
          key="loading"
          className={className}
          variants={navigationVariants.loading}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="flex items-center justify-center"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            {children}
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          key="content"
          className={className}
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2 }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Animated Search Results
interface AnimatedSearchResultsProps {
  children: ReactNode;
  isVisible?: boolean;
  className?: string;
}

export const AnimatedSearchResults: React.FC<AnimatedSearchResultsProps> = ({
  children,
  isVisible = true,
  className = ''
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={className}
          variants={navigationVariants.searchResults}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{
            duration: 0.2,
            ease: "easeOut"
          }}
        >
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Animated Menu Toggle
interface AnimatedMenuToggleProps {
  isOpen: boolean;
  onClick: () => void;
  className?: string;
}

export const AnimatedMenuToggle: React.FC<AnimatedMenuToggleProps> = ({
  isOpen,
  onClick,
  className = ''
}) => {
  return (
    <motion.button
      className={className}
      onClick={onClick}
      whileHover={hoverScale as any}
      whileTap={tapScale as any}
      animate={isOpen ? { rotate: 180 } : { rotate: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <motion.div
        className="w-6 h-6 flex flex-col justify-center space-y-1"
        animate={isOpen ? {
          rotate: 45,
          transition: { duration: 0.3 }
        } : {
          rotate: 0,
          transition: { duration: 0.3 }
        }}
      >
        <motion.div
          className="w-full h-0.5 bg-oneshot-primary"
          animate={isOpen ? {
            rotate: 45,
            y: 1.5,
            transition: { duration: 0.3 }
          } : {
            rotate: 0,
            y: 0,
            transition: { duration: 0.3 }
          }}
        />
        <motion.div
          className="w-full h-0.5 bg-oneshot-primary"
          animate={isOpen ? {
            opacity: 0,
            transition: { duration: 0.3 }
          } : {
            opacity: 1,
            transition: { duration: 0.3 }
          }}
        />
        <motion.div
          className="w-full h-0.5 bg-oneshot-primary"
          animate={isOpen ? {
            rotate: -45,
            y: -1.5,
            transition: { duration: 0.3 }
          } : {
            rotate: 0,
            y: 0,
            transition: { duration: 0.3 }
          }}
        />
      </motion.div>
    </motion.button>
  );
};

export default {
  AnimatedNavigation,
  AnimatedNavigationItem,
  AnimatedBadge,
  AnimatedLoading,
  AnimatedSearchResults,
  AnimatedMenuToggle,
  navigationVariants,
  staggerContainer,
  staggerItem,
  hoverScale,
  hoverGlow,
  hoverSlide,
  tapScale,
  pulseGlow,
  pulseScale,
  slideInFromLeft,
  slideInFromRight,
  slideInFromTop,
  slideInFromBottom,
  fadeIn,
  fadeInUp,
  fadeInDown,
  rotateIn,
  rotateInScale,
  bounceIn,
  elasticIn
};
