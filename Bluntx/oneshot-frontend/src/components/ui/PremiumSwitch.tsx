import React from 'react';
import { motion } from 'framer-motion';

interface PremiumSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'accent' | 'success';
  className?: string;
  label?: string;
  description?: string;
}

const sizeClasses = {
  sm: 'w-8 h-4',
  md: 'w-10 h-5', 
  lg: 'w-12 h-6'
};

const thumbSizeClasses = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-5 h-5'
};

const variantClasses = {
  primary: 'bg-oneshot-primary',
  accent: 'bg-oneshot-accent', 
  success: 'bg-green-500'
};

export const PremiumSwitch: React.FC<PremiumSwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  size = 'md',
  variant = 'primary',
  className = '',
  label,
  description
}) => {
  const handleClick = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  const switchComponent = (
    <div
      className={`
        relative inline-flex cursor-pointer transition-all duration-300
        ${sizeClasses[size]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
      onClick={handleClick}
    >
      {/* Background Track */}
      <div
        className={`
          w-full h-full rounded-full border-2 transition-all duration-300
          ${checked 
            ? `${variantClasses[variant]} border-transparent` 
            : 'bg-oneshot-card border-oneshot-border'
          }
        `}
      />
      
      {/* Thumb */}
      <motion.div
        className={`
          absolute top-0.5 left-0.5 rounded-full bg-white shadow-lg
          ${thumbSizeClasses[size]}
        `}
        animate={{
          x: checked ? (size === 'sm' ? 16 : size === 'md' ? 20 : 24) : 0
        }}
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 30
        }}
      />
    </div>
  );

  if (label || description) {
    return (
      <div className="flex items-center gap-3">
        {switchComponent}
        <div className="flex-1">
          {label && (
            <div className="text-oneshot-text font-medium">{label}</div>
          )}
          {description && (
            <div className="text-oneshot-text-muted text-sm">{description}</div>
          )}
        </div>
      </div>
    );
  }

  return switchComponent;
};

export default PremiumSwitch;
