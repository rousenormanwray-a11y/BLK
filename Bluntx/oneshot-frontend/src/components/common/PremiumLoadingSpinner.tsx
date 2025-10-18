import React from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'phosphor-react';

interface PremiumLoadingSpinnerProps {
  message?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const LoadingIcon: React.FC<{ size: number }> = ({ size }) => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    className="text-oneshot-primary"
  >
    <Trophy size={size} weight="fill" />
  </motion.div>
);

const LoadingDots: React.FC = () => (
  <div className="flex space-x-1">
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        className="w-2 h-2 bg-oneshot-primary rounded-full"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 0.6,
          repeat: Infinity,
          delay: i * 0.2,
        }}
      />
    ))}
  </div>
);

export const PremiumLoadingSpinner: React.FC<PremiumLoadingSpinnerProps> = ({
  message = "Loading...",
  showIcon = true,
  size = 'md'
}) => {
  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 48 : 32;
  const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base';

  return (
    <div className="flex flex-col items-center justify-center p-8">
      {showIcon && (
        <div className="mb-4">
          <LoadingIcon size={iconSize} />
        </div>
      )}
      
      <div className="flex items-center gap-3">
        <span className={`font-medium text-oneshot-text-muted ${textSize}`}>
          {message}
        </span>
        <LoadingDots />
      </div>
    </div>
  );
};

// Specialized loading components for different contexts
export const ChallengeLoadingSpinner: React.FC = () => (
  <PremiumLoadingSpinner 
    message="Loading challenges..." 
    showIcon={true}
    size="md"
  />
);

export const TournamentLoadingSpinner: React.FC = () => (
  <PremiumLoadingSpinner 
    message="Loading tournaments..." 
    showIcon={true}
    size="md"
  />
);

export const VenueLoadingSpinner: React.FC = () => (
  <PremiumLoadingSpinner 
    message="Loading venues..." 
    showIcon={true}
    size="md"
  />
);

export default PremiumLoadingSpinner;
