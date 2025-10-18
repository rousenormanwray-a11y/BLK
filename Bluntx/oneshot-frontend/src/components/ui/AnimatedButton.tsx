import React from 'react';
import { ArrowRight, Check, X, Plus } from 'phosphor-react';
;

interface AnimatedButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: 'arrow' | 'check' | 'x' | 'plus' | 'none';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

const getVariantClasses = (variant: string) => {
  switch (variant) {
    case 'primary':
      return 'bg-oneshot-primary text-black hover:bg-oneshot-accent hover:text-white shadow-glow';
    case 'secondary':
      return 'border border-oneshot-text-muted text-oneshot-text-muted hover:bg-gray-800 hover:border-oneshot-primary';
    case 'success':
      return 'bg-oneshot-success text-white hover:bg-green-600 shadow-glow';
    case 'danger':
      return 'bg-oneshot-danger text-white hover:bg-red-600 shadow-glow';
    case 'ghost':
      return 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-card-light';
    default:
      return 'bg-oneshot-primary text-black hover:bg-oneshot-accent hover:text-white';
  }
};

const getSizeClasses = (size: string) => {
  switch (size) {
    case 'sm':
      return 'px-4 py-2 text-sm';
    case 'lg':
      return 'px-8 py-4 text-lg';
    default:
      return 'px-6 py-3 text-base';
  }
};

const getIcon = (iconType: string, size: number) => {
  switch (iconType) {
    case 'arrow':
      return <ArrowRight size={size} />;
    case 'check':
      return <Check size={size} />;
    case 'x':
      return <X size={size} />;
    case 'plus':
      return <Plus size={size} />;
    default:
      return null;
  }
};

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  icon = 'arrow',
  disabled = false,
  loading = false,
  className = '',
  type = 'button'
}) => {
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 18 : 16;
  
  return (
    <button
      type={type}
      className={`
        ${getSizeClasses(size)}
        ${getVariantClasses(variant)}
        rounded-lg font-semibold transition-all duration-200 
        flex items-center justify-center gap-2
        active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
        disabled:active:scale-100
        ${className}
      `}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
      ) : (
        <>
          {children}
          {icon !== 'none' && getIcon(icon, iconSize)}
        </>
      )}
    </button>
  );
};

export default AnimatedButton;
