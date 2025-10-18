import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Warning, Info, X } from 'phosphor-react';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

interface PremiumToastProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

const toastVariants = {
  success: {
    icon: CheckCircle,
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    iconColor: 'text-green-400',
    titleColor: 'text-green-100'
  },
  error: {
    icon: XCircle,
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    iconColor: 'text-red-400',
    titleColor: 'text-red-100'
  },
  warning: {
    icon: Warning,
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/30',
    iconColor: 'text-yellow-400',
    titleColor: 'text-yellow-100'
  },
  info: {
    icon: Info,
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    iconColor: 'text-blue-400',
    titleColor: 'text-blue-100'
  }
};

export const PremiumToast: React.FC<PremiumToastProps> = ({ toast, onRemove }) => {
  const variant = toastVariants[toast.type];
  const IconComponent = variant.icon;

  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, toast.duration || 5000);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onRemove]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`
        ${variant.bgColor} ${variant.borderColor}
        border backdrop-blur-sm rounded-lg p-4 min-w-80 max-w-96
        shadow-lg relative overflow-hidden
      `}
    >
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
      
      <div className="relative flex items-start gap-3">
        <div className={`${variant.iconColor} flex-shrink-0 mt-0.5`}>
          <IconComponent size={20} weight="fill" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className={`${variant.titleColor} font-semibold text-sm`}>
            {toast.title}
          </h4>
          {toast.message && (
            <p className="text-oneshot-text-muted text-xs mt-1 leading-relaxed">
              {toast.message}
            </p>
          )}
        </div>
        
        <button
          onClick={() => onRemove(toast.id)}
          className="text-oneshot-text-muted hover:text-oneshot-text transition-colors flex-shrink-0"
        >
          <X size={16} weight="bold" />
        </button>
      </div>
    </motion.div>
  );
};

interface PremiumToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

const positionClasses = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
  'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2'
};

export const PremiumToastContainer: React.FC<PremiumToastContainerProps> = ({
  toasts,
  onRemove,
  position = 'top-right'
}) => {
  return (
    <div className={`fixed z-50 ${positionClasses[position]} space-y-3`}>
      <AnimatePresence>
        {toasts.map((toast) => (
          <PremiumToast
            key={toast.id}
            toast={toast}
            onRemove={onRemove}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default PremiumToast;
