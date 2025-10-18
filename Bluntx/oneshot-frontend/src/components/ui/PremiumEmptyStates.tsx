import React from 'react';
import { motion } from 'framer-motion';
import { Target, Calendar, Wallet, Users, Trophy, Star, MagnifyingGlass, Heart, ArrowRight } from 'phosphor-react';
;

// Nigerian-themed empty state messages
const nigerianEmptyMessages = {
  challenges: {
    title: "No Challenges Yet!",
    message: "Nobody don challenge you yet. Be the first to start a challenge!",
    suggestion: "Create your first challenge and show them what you're made of",
    action: "Create Challenge"
  },
  bookings: {
    title: "No Bookings Yet!",
    message: "You never book any table. Time to find your favorite spot!",
    suggestion: "Book a table at your favorite venue and start playing",
    action: "Book Table"
  },
  wallet: {
    title: "Wallet Empty!",
    message: "Your wallet don finish. Time to add some money, abeg!",
    suggestion: "Top up your wallet to start playing and winning",
    action: "Top Up Wallet"
  },
  friends: {
    title: "No Friends Yet!",
    message: "You never add any friends. Make some connections, jare!",
    suggestion: "Add friends to challenge them and have more fun",
    action: "Add Friends"
  },
  achievements: {
    title: "No Achievements Yet!",
    message: "You never win any achievements. Time to start winning!",
    suggestion: "Play more games and unlock amazing achievements",
    action: "Start Playing"
  },
  history: {
    title: "No History Yet!",
    message: "You never play any games. Time to start your journey!",
    suggestion: "Start playing games to build your history",
    action: "Find Games"
  },
  search: {
    title: "Nothing Found!",
    message: "We never find anything for your search. Try different words.",
    suggestion: "Check your spelling or try different keywords",
    action: "Try Again"
  },
  notifications: {
    title: "No Notifications!",
    message: "You no get any notifications yet. Stay tuned for updates!",
    suggestion: "Keep playing to receive notifications about your progress",
    action: "Keep Playing"
  }
};

// Nigerian Empty State Icon Component
export const NigerianEmptyIcon: React.FC<{
  type: 'challenges' | 'bookings' | 'wallet' | 'friends' | 'achievements' | 'history' | 'search' | 'notifications';
  size?: number;
  className?: string;
}> = ({ type, size = 64, className = '' }) => {
  const getIcon = () => {
    switch (type) {
      case 'challenges':
        return <Target size={size} className="text-oneshot-primary" weight="duotone" />;
      case 'bookings':
        return <Calendar size={size} className="text-oneshot-accent" weight="duotone" />;
      case 'wallet':
        return <Wallet size={size} className="text-green-400" weight="duotone" />;
      case 'friends':
        return <Users size={size} className="text-blue-400" weight="duotone" />;
      case 'achievements':
        return <Trophy size={size} className="text-yellow-400" weight="duotone" />;
      case 'history':
        return <Star size={size} className="text-purple-400" weight="duotone" />;
      case 'search':
        return <MagnifyingGlass size={size} className="text-oneshot-text-muted" weight="duotone" />;
      case 'notifications':
        return <Heart size={size} className="text-red-400" weight="duotone" />;
      default:
        return <Star size={size} className="text-oneshot-primary" weight="duotone" />;
    }
  };

  return (
    <motion.div
      className={`flex items-center justify-center ${className}`}
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", damping: 15, stiffness: 200 }}
    >
      {getIcon()}
    </motion.div>
  );
};

// Nigerian Empty State Card Component
export const NigerianEmptyCard: React.FC<{
  type: 'challenges' | 'bookings' | 'wallet' | 'friends' | 'achievements' | 'history' | 'search' | 'notifications';
  customTitle?: string;
  customMessage?: string;
  customSuggestion?: string;
  customAction?: string;
  onAction?: () => void;
  className?: string;
}> = ({
  type,
  customTitle,
  customMessage,
  customSuggestion,
  customAction,
  onAction,
  className = ''
}) => {
  const emptyInfo = nigerianEmptyMessages[type];
  const title = customTitle || emptyInfo.title;
  const message = customMessage || emptyInfo.message;
  const suggestion = customSuggestion || emptyInfo.suggestion;
  const actionText = customAction || emptyInfo.action;

  return (
    <motion.div
      className={`
        bg-gradient-to-br from-oneshot-surface/50 via-oneshot-bg to-oneshot-surface/50
        border border-oneshot-border/30 rounded-xl p-8 text-center
        backdrop-blur-sm shadow-glass
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Empty State Icon */}
      <NigerianEmptyIcon type={type} size={80} className="mx-auto mb-6" />

      {/* Empty State Title */}
      <motion.h2
        className="text-2xl font-bold text-oneshot-text mb-4 font-display"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        {title}
      </motion.h2>

      {/* Empty State Message */}
      <motion.p
        className="text-oneshot-text-muted mb-6 font-body leading-relaxed max-w-md mx-auto"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        {message}
      </motion.p>

      {/* Suggestion */}
      <motion.div
        className="bg-oneshot-primary/10 rounded-lg p-4 mb-6 max-w-md mx-auto"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <p className="text-oneshot-text text-sm font-medium">
          💡 {suggestion}
        </p>
      </motion.div>

      {/* Action Button */}
      {onAction && (
        <motion.button
          onClick={onAction}
          className="px-8 py-3 bg-gradient-to-r from-oneshot-primary to-green-400 text-black font-semibold rounded-lg hover:from-green-400 hover:to-oneshot-primary transition-all duration-300 flex items-center space-x-2 mx-auto"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span>{actionText}</span>
          <ArrowRight size={16} weight="bold" />
        </motion.button>
      )}
    </motion.div>
  );
};

// Nigerian Empty State with Illustration
export const NigerianEmptyIllustration: React.FC<{
  type: 'challenges' | 'bookings' | 'wallet' | 'friends' | 'achievements' | 'history' | 'search' | 'notifications';
  onAction?: () => void;
  className?: string;
}> = ({ type, onAction, className = '' }) => {
  const getIllustration = () => {
    switch (type) {
      case 'challenges':
        return (
          <div className="relative">
            {/* Pool table illustration */}
            <div className="w-32 h-20 bg-green-600 rounded-lg mx-auto mb-4 relative">
              <div className="absolute inset-2 bg-green-500 rounded border-2 border-white">
                <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full"></div>
                <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full"></div>
                <div className="absolute bottom-1 left-1 w-2 h-2 bg-white rounded-full"></div>
                <div className="absolute bottom-1 right-1 w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
            {/* Cue sticks */}
            <div className="absolute -top-2 -left-4 w-16 h-1 bg-oneshot-accent rounded transform rotate-12"></div>
            <div className="absolute -top-2 -right-4 w-16 h-1 bg-oneshot-accent rounded transform -rotate-12"></div>
          </div>
        );
      case 'bookings':
        return (
          <div className="relative">
            {/* Calendar illustration */}
            <div className="w-24 h-32 bg-oneshot-surface rounded-lg mx-auto mb-4 relative border-2 border-oneshot-border">
              <div className="h-8 bg-oneshot-primary rounded-t-lg flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
              <div className="p-2 grid grid-cols-7 gap-1">
                {Array.from({ length: 28 }).map((_, i) => (
                  <div key={i} className="w-2 h-2 bg-oneshot-text-muted/30 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'wallet':
        return (
          <div className="relative">
            {/* Wallet illustration */}
            <div className="w-32 h-20 bg-gradient-to-br from-green-600 to-green-400 rounded-lg mx-auto mb-4 relative">
              <div className="absolute inset-2 bg-green-500 rounded border-2 border-white">
                <div className="absolute top-1 left-1 right-1 h-1 bg-white rounded"></div>
                <div className="absolute top-3 left-1 right-1 h-1 bg-white/50 rounded"></div>
                <div className="absolute top-5 left-1 right-1 h-1 bg-white/30 rounded"></div>
              </div>
            </div>
            {/* Money symbols */}
            <div className="absolute -top-2 -left-2 text-green-400 text-lg sm:text-xl md:text-2xl font-bold">₦</div>
            <div className="absolute -top-2 -right-2 text-green-400 text-lg sm:text-xl md:text-2xl font-bold">₦</div>
          </div>
        );
      default:
        return <NigerianEmptyIcon type={type} size={80} className="mx-auto mb-6" />;
    }
  };

  return (
    <motion.div
      className={`
        bg-gradient-to-br from-oneshot-surface/30 via-oneshot-bg to-oneshot-surface/30
        border border-oneshot-border/20 rounded-xl p-8 text-center
        backdrop-blur-sm shadow-glass
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Illustration */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
      >
        {getIllustration()}
      </motion.div>

      {/* Content */}
      <NigerianEmptyCard type={type} onAction={onAction} className="bg-transparent border-none shadow-none p-0" />
    </motion.div>
  );
};

// Nigerian Empty State with Animation
export const NigerianAnimatedEmpty: React.FC<{
  type: 'challenges' | 'bookings' | 'wallet' | 'friends' | 'achievements' | 'history' | 'search' | 'notifications';
  onAction?: () => void;
  className?: string;
}> = ({ type, onAction, className = '' }) => {
  return (
    <motion.div
      className={`relative overflow-hidden ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Background animation */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-oneshot-primary/5 via-transparent to-oneshot-accent/5"
        animate={{
          background: [
            'linear-gradient(45deg, rgba(0, 255, 102, 0.05), rgba(255, 184, 107, 0.05))',
            'linear-gradient(225deg, rgba(255, 184, 107, 0.05), rgba(0, 255, 102, 0.05))',
            'linear-gradient(45deg, rgba(0, 255, 102, 0.05), rgba(255, 184, 107, 0.05))'
          ]
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Content */}
      <div className="relative z-10">
        <NigerianEmptyCard type={type} onAction={onAction} />
      </div>

      {/* Floating elements */}
      <motion.div
        className="absolute top-4 left-4 w-2 h-2 bg-oneshot-primary/30 rounded-full"
        animate={{
          y: [0, -20, 0],
          opacity: [0.3, 0.7, 0.3]
        }}
        transition={{ duration: 3, repeat: Infinity, delay: 0 }}
      />
      <motion.div
        className="absolute top-8 right-8 w-1 h-1 bg-oneshot-accent/30 rounded-full"
        animate={{
          y: [0, -15, 0],
          opacity: [0.3, 0.7, 0.3]
        }}
        transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
      />
      <motion.div
        className="absolute bottom-8 left-8 w-1.5 h-1.5 bg-green-400/30 rounded-full"
        animate={{
          y: [0, -10, 0],
          opacity: [0.3, 0.7, 0.3]
        }}
        transition={{ duration: 3.5, repeat: Infinity, delay: 2 }}
      />
    </motion.div>
  );
};

// Nigerian Empty State with Cultural Elements
export const NigerianCulturalEmpty: React.FC<{
  type: 'challenges' | 'bookings' | 'wallet' | 'friends' | 'achievements' | 'history' | 'search' | 'notifications';
  onAction?: () => void;
  className?: string;
}> = ({ type, onAction, className = '' }) => {
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Nigerian flag background */}
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-1/3 bg-green-600"></div>
        <div className="w-full h-1/3 bg-white"></div>
        <div className="w-full h-1/3 bg-green-600"></div>
      </div>

      {/* Ankara pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <svg width="100%" height="100%" viewBox="0 0 100 100">
          <defs>
            <pattern id="ankara-empty" patternUnits="userSpaceOnUse" width="20" height="20">
              <rect width="20" height="20" fill="#00FF66" />
              <circle cx="10" cy="10" r="3" fill="#FFFFFF" />
              <circle cx="5" cy="5" r="1" fill="#FFB86B" />
              <circle cx="15" cy="15" r="1" fill="#FFB86B" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ankara-empty)" />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <NigerianEmptyCard type={type} onAction={onAction} />
      </div>
    </motion.div>
  );
};

// Export all empty state components
export default {
  NigerianEmptyIcon,
  NigerianEmptyCard,
  NigerianEmptyIllustration,
  NigerianAnimatedEmpty,
  NigerianCulturalEmpty,
  nigerianEmptyMessages
};


