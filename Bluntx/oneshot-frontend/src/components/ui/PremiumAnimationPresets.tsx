import React from 'react';
import { motion, Variants } from 'framer-motion';

// Premium Animation Presets
export const premiumAnimations = {
  // Basic animations
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.3 }
  },
  
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3 }
  },
  
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
    transition: { duration: 0.3 }
  },
  
  slideLeft: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
    transition: { duration: 0.3 }
  },
  
  slideRight: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: { duration: 0.3 }
  },
  
  scaleIn: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.8 },
    transition: { duration: 0.3 }
  },
  
  // Premium animations
  bounce: {
    initial: { opacity: 0, scale: 0.3 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        type: "spring",
        damping: 0.6,
        stiffness: 100
      }
    },
    exit: { opacity: 0, scale: 0.3 }
  },
  
  pulse: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        type: "spring",
        damping: 0.8,
        stiffness: 200
      }
    },
    exit: { opacity: 0, scale: 0.8 }
  },
  
  glow: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    },
    exit: { opacity: 0, scale: 0.9 }
  },
  
  rotate: {
    initial: { opacity: 0, rotate: -180 },
    animate: { 
      opacity: 1, 
      rotate: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    },
    exit: { opacity: 0, rotate: 180 }
  },
  
  flip: {
    initial: { opacity: 0, rotateY: -90 },
    animate: { 
      opacity: 1, 
      rotateY: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    },
    exit: { opacity: 0, rotateY: 90 }
  },
  
  // Nigerian-themed animations
  nigerianWave: {
    initial: { opacity: 0, y: 20, rotate: -5 },
    animate: { 
      opacity: 1, 
      y: 0, 
      rotate: 0,
      transition: {
        type: "spring",
        damping: 0.7,
        stiffness: 100
      }
    },
    exit: { opacity: 0, y: -20, rotate: 5 }
  },
  
  nigerianDance: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        type: "spring",
        damping: 0.6,
        stiffness: 120
      }
    },
    exit: { opacity: 0, scale: 0.8 }
  },
  
  nigerianCelebration: {
    initial: { opacity: 0, scale: 0.5, rotate: -180 },
    animate: { 
      opacity: 1, 
      scale: 1, 
      rotate: 0,
      transition: {
        type: "spring",
        damping: 0.5,
        stiffness: 150
      }
    },
    exit: { opacity: 0, scale: 0.5, rotate: 180 }
  }
};

// Premium Hover Effects
export const premiumHoverEffects = {
  lift: {
    whileHover: { 
      scale: 1.05, 
      y: -5,
      transition: { duration: 0.2 }
    },
    whileTap: { 
      scale: 0.95,
      transition: { duration: 0.1 }
    }
  },
  
  glow: {
    whileHover: { 
      scale: 1.02,
      boxShadow: "0 0 20px rgba(0, 255, 102, 0.3)",
      transition: { duration: 0.2 }
    },
    whileTap: { 
      scale: 0.98,
      transition: { duration: 0.1 }
    }
  },
  
  rotate: {
    whileHover: { 
      rotate: 5,
      scale: 1.05,
      transition: { duration: 0.2 }
    },
    whileTap: { 
      rotate: -5,
      scale: 0.95,
      transition: { duration: 0.1 }
    }
  },
  
  pulse: {
    whileHover: { 
      scale: [1, 1.1, 1],
      transition: { 
        duration: 0.6,
        repeat: Infinity,
        repeatType: "reverse"
      }
    },
    whileTap: { 
      scale: 0.9,
      transition: { duration: 0.1 }
    }
  },
  
  bounce: {
    whileHover: { 
      y: [0, -10, 0],
      transition: { 
        duration: 0.6,
        repeat: Infinity,
        repeatType: "reverse"
      }
    },
    whileTap: { 
      y: 0,
      scale: 0.95,
      transition: { duration: 0.1 }
    }
  },
  
  nigerianWave: {
    whileHover: { 
      rotate: [0, 5, -5, 0],
      scale: 1.05,
      transition: { 
        duration: 0.8,
        repeat: Infinity,
        repeatType: "reverse"
      }
    },
    whileTap: { 
      rotate: 0,
      scale: 0.95,
      transition: { duration: 0.1 }
    }
  },
  
  nigerianDance: {
    whileHover: { 
      rotate: [0, 10, -10, 0],
      scale: [1, 1.1, 1],
      transition: { 
        duration: 1,
        repeat: Infinity,
        repeatType: "reverse"
      }
    },
    whileTap: { 
      rotate: 0,
      scale: 0.9,
      transition: { duration: 0.1 }
    }
  }
};

// Premium Stagger Animations
export const premiumStaggerAnimations = {
  staggerChildren: {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  },
  
  staggerFadeIn: {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3 }
    }
  },
  
  staggerSlideUp: {
    initial: { opacity: 0, y: 30 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4 }
    }
  },
  
  staggerScale: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.3 }
    }
  },
  
  staggerRotate: {
    initial: { opacity: 0, rotate: -180 },
    animate: { 
      opacity: 1, 
      rotate: 0,
      transition: { duration: 0.5 }
    }
  }
};

// Premium Page Transitions
export const premiumPageTransitions = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.3 }
  },
  
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3 }
  },
  
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
    transition: { duration: 0.3 }
  },
  
  slideLeft: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
    transition: { duration: 0.3 }
  },
  
  slideRight: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: { duration: 0.3 }
  },
  
  scale: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
    transition: { duration: 0.3 }
  },
  
  nigerian: {
    initial: { opacity: 0, y: 20, rotate: -2 },
    animate: { 
      opacity: 1, 
      y: 0, 
      rotate: 0,
      transition: {
        type: "spring",
        damping: 0.8,
        stiffness: 100
      }
    },
    exit: { 
      opacity: 0, 
      y: -20, 
      rotate: 2,
      transition: { duration: 0.3 }
    }
  }
};

// Premium Loading Animations
export const premiumLoadingAnimations = {
  spin: {
    animate: {
      rotate: 360,
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: "linear"
      }
    }
  },
  
  pulse: {
    animate: {
      scale: [1, 1.2, 1],
      opacity: [0.5, 1, 0.5],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  },
  
  bounce: {
    animate: {
      y: [0, -20, 0],
      transition: {
        duration: 0.6,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  },
  
  wave: {
    animate: {
      rotate: [0, 10, -10, 0],
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  },
  
  nigerian: {
    animate: {
      rotate: [0, 5, -5, 0],
      scale: [1, 1.1, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  }
};

// Premium Success Animations
export const premiumSuccessAnimations = {
  checkmark: {
    initial: { scale: 0, rotate: -180 },
    animate: { 
      scale: 1, 
      rotate: 0,
      transition: {
        type: "spring",
        damping: 0.6,
        stiffness: 200
      }
    }
  },
  
  celebration: {
    initial: { scale: 0, opacity: 0 },
    animate: { 
      scale: 1, 
      opacity: 1,
      transition: {
        type: "spring",
        damping: 0.5,
        stiffness: 150
      }
    }
  },
  
  nigerian: {
    initial: { scale: 0, rotate: -180, opacity: 0 },
    animate: { 
      scale: 1, 
      rotate: 0, 
      opacity: 1,
      transition: {
        type: "spring",
        damping: 0.4,
        stiffness: 120
      }
    }
  }
};

// Premium Error Animations
export const premiumErrorAnimations = {
  shake: {
    animate: {
      x: [0, -10, 10, -10, 10, 0],
      transition: {
        duration: 0.5,
        ease: "easeInOut"
      }
    }
  },
  
  pulse: {
    animate: {
      scale: [1, 1.05, 1],
      transition: {
        duration: 0.3,
        repeat: 3,
        ease: "easeInOut"
      }
    }
  },
  
  nigerian: {
    animate: {
      rotate: [0, -5, 5, -5, 5, 0],
      scale: [1, 1.02, 1],
      transition: {
        duration: 0.6,
        ease: "easeInOut"
      }
    }
  }
};

// Premium Component Wrapper
export const PremiumAnimatedWrapper: React.FC<{
  children: React.ReactNode;
  animation?: keyof typeof premiumAnimations;
  hoverEffect?: keyof typeof premiumHoverEffects;
  className?: string;
  delay?: number;
}> = ({ 
  children, 
  animation = 'fadeIn',
  hoverEffect = 'lift',
  className = '',
  delay = 0 
}) => {
  const animationProps = premiumAnimations[animation];
  const hoverProps = premiumHoverEffects[hoverEffect];

  return (
    <motion.div
      className={className}
      initial={animationProps.initial}
      animate={animationProps.animate as any}
      exit={animationProps.exit}
      transition={{ ...(animationProps as any).transition, delay }}
      whileHover={hoverProps.whileHover as any}
      whileTap={hoverProps.whileTap as any}
    >
      {children}
    </motion.div>
  );
};

// Premium Stagger Wrapper
export const PremiumStaggerWrapper: React.FC<{
  children: React.ReactNode;
  staggerType?: keyof typeof premiumStaggerAnimations;
  className?: string;
}> = ({ 
  children, 
  staggerType = 'staggerFadeIn',
  className = '' 
}) => {
  const staggerProps = premiumStaggerAnimations[staggerType];

  return (
    <motion.div
      className={className}
      variants={premiumStaggerAnimations.staggerChildren}
      initial="initial"
      animate="animate"
    >
      {React.Children.map(children, (child, index) => (
        <motion.div
          key={index}
          variants={staggerProps}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

// Export all animation presets
export default {
  premiumAnimations,
  premiumHoverEffects,
  premiumStaggerAnimations,
  premiumPageTransitions,
  premiumLoadingAnimations,
  premiumSuccessAnimations,
  premiumErrorAnimations,
  PremiumAnimatedWrapper,
  PremiumStaggerWrapper
};


