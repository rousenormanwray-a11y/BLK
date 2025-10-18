import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Shield, Star, User } from 'phosphor-react';

interface PremiumAvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'default' | 'premium' | 'admin' | 'verified';
  online?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeClasses = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
  '2xl': 'w-20 h-20 text-2xl'
};

const variantClasses = {
  default: 'bg-gradient-to-br from-oneshot-primary to-green-400',
  premium: 'bg-gradient-to-br from-oneshot-accent to-orange-400',
  admin: 'bg-gradient-to-br from-oneshot-purple to-purple-400',
  verified: 'bg-gradient-to-br from-oneshot-cyan to-cyan-400'
};

const getVariantIcon = (variant: string) => {
  switch (variant) {
    case 'premium':
      return Crown;
    case 'admin':
      return Shield;
    case 'verified':
      return Star;
    default:
      return User;
  }
};

export const PremiumAvatar: React.FC<PremiumAvatarProps> = ({
  src,
  alt,
  name,
  size = 'md',
  variant = 'default',
  online = false,
  className = '',
  onClick
}) => {
  const IconComponent = getVariantIcon(variant);
  const initials = name
    ?.split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  const avatarContent = (
    <div className={`
      ${sizeClasses[size]}
      ${variantClasses[variant]}
      rounded-full flex items-center justify-center
      text-oneshot-bg font-bold relative overflow-hidden
      ${onClick ? 'cursor-pointer' : ''}
      ${className}
    `}>
      {src ? (
        <img
          src={src}
          alt={alt || name || 'Avatar'}
          className="w-full h-full object-cover rounded-full"
        />
      ) : (
        <span className="font-headline">{initials}</span>
      )}
      
      {/* Variant indicator */}
      {variant !== 'default' && (
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-oneshot-bg rounded-full flex items-center justify-center border-2 border-oneshot-bg">
          <IconComponent size={10} weight="fill" className="text-oneshot-primary" />
        </div>
      )}
      
      {/* Online indicator */}
      {online && (
        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-oneshot-bg" />
      )}
    </div>
  );

  if (onClick) {
    return (
      <motion.button
        onClick={onClick}
        className="focus:outline-none focus:ring-2 focus:ring-oneshot-primary/50 rounded-full"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.2 }}
      >
        {avatarContent}
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {avatarContent}
    </motion.div>
  );
};

export default PremiumAvatar;
