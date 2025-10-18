import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, X } from 'phosphor-react';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

const getSizeClasses = (size: string) => {
  switch (size) {
    case 'sm':
      return 'max-w-md';
    case 'lg':
      return 'max-w-2xl';
    case 'xl':
      return 'max-w-4xl';
    case 'full':
      return 'max-w-7xl';
    default:
      return 'max-w-lg';
  }
};

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 }
};

const modalVariants = {
  hidden: { 
    opacity: 0, 
    scale: 0.8,
    y: 50
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      damping: 25,
      stiffness: 300
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.8,
    y: 50,
    transition: {
      duration: 0.2
    }
  }
};

export const PremiumModal: React.FC<PremiumModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  showBackButton = false,
  onBack,
  size = 'md',
  className = ''
}) => {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="absolute inset-0 bg-oneshot-overlay backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`
              relative w-full ${getSizeClasses(size)}
              bg-oneshot-glass backdrop-blur-md
              border border-oneshot-border-light
              rounded-2xl shadow-glass
              max-h-[90vh] overflow-hidden
              ${className}
            `}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            {(title || showBackButton) && (
              <div className="flex items-center justify-between p-6 border-b border-oneshot-border-light">
                <div className="flex items-center gap-3">
                  {showBackButton && (
                    <button
                      onClick={onBack}
                      className="p-2 rounded-lg hover:bg-oneshot-card-light transition-colors"
                      aria-label="Go back"
                    >
                      <ArrowLeft size={20} weight="bold" className="text-oneshot-text-muted" />
                    </button>
                  )}
                  {title && (
                    <h2 className="font-headline text-xl text-oneshot-text">
                      {title}
                    </h2>
                  )}
                </div>
                
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-oneshot-card-light transition-colors"
                  aria-label="Close modal"
                >
                  <X size={20} weight="bold" className="text-oneshot-text-muted" />
                </button>
              </div>
            )}
            
            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PremiumModal;
