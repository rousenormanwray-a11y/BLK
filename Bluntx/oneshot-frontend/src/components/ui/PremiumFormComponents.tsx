import React, { forwardRef, useState } from 'react';
import { motion } from 'framer-motion';
import { EyeSlash, Eye, Check, CaretDown, MagnifyingGlass } from 'phosphor-react';
;

// Premium Input Component
export const PremiumInput = forwardRef<HTMLInputElement, {
  label?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'search';
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  success?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
  [key: string]: any;
}>(({ 
  label, 
  placeholder, 
  type = 'text', 
  variant = 'default',
  size = 'md',
  error,
  success,
  disabled,
  icon,
  className = '',
  ...props 
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/50',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 text-sm';
      case 'lg':
        return 'px-4 py-4 text-lg';
      default:
        return 'px-4 py-3 text-base';
    }
  };

  const styles = getVariantStyles();
  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-oneshot-text">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-oneshot-text-muted">
            {icon}
          </div>
        )}
        <motion.input
          ref={ref}
          type={inputType}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full ${getSizeStyles()}
            ${styles.bg} ${styles.border} ${styles.focus}
            border rounded-lg backdrop-blur-sm
            text-oneshot-text placeholder-oneshot-text-muted
            transition-all duration-300
            ${icon ? 'pl-10' : ''}
            ${type === 'password' ? 'pr-10' : ''}
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
            ${success ? 'border-green-500 focus:border-green-500 focus:ring-green-500/20' : ''}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-oneshot-primary/50'}
          `}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          whileFocus={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
          {...props}
        />
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-oneshot-text-muted hover:text-oneshot-text transition-colors"
          >
            {showPassword ? <EyeSlash size={20} /> : <Eye size={20} />}
          </button>
        )}
        {success && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500">
            <Check size={20} weight="fill" />
          </div>
        )}
      </div>
      {error && (
        <motion.p
          className="text-red-400 text-sm"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

// Premium Select Component
export const PremiumSelect = forwardRef<HTMLSelectElement, {
  label?: string;
  placeholder?: string;
  options: { value: string; label: string; disabled?: boolean }[];
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  disabled?: boolean;
  className?: string;
  [key: string]: any;
}>(({ 
  label, 
  placeholder, 
  options,
  variant = 'default',
  size = 'md',
  error,
  disabled,
  className = '',
  ...props 
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/50',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 text-sm';
      case 'lg':
        return 'px-4 py-4 text-lg';
      default:
        return 'px-4 py-3 text-base';
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-oneshot-text">
          {label}
        </label>
      )}
      <div className="relative">
        <motion.select
          ref={ref}
          disabled={disabled}
          className={`
            w-full ${getSizeStyles()}
            ${styles.bg} ${styles.border} ${styles.focus}
            border rounded-lg backdrop-blur-sm
            text-oneshot-text
            transition-all duration-300
            pr-10 appearance-none cursor-pointer
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-oneshot-primary/50'}
          `}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          whileFocus={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
                {options.map((option: any) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="bg-oneshot-surface text-oneshot-text"
            >
              {option.label}
            </option>
          ))}
        </motion.select>
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-oneshot-text-muted pointer-events-none">
          <CaretDown size={20} />
        </div>
      </div>
      {error && (
        <motion.p
          className="text-red-400 text-sm"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

// Premium Checkbox Component
export const PremiumCheckbox = forwardRef<HTMLInputElement, {
  label?: string;
  description?: string;
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  disabled?: boolean;
  className?: string;
  [key: string]: any;
}>(({ 
  label, 
  description,
  variant = 'default',
  size = 'md',
  error,
  disabled,
  className = '',
  ...props 
}, ref) => {
  const [isChecked, setIsChecked] = useState(props.checked || false);

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-oneshot-border/30',
          checked: 'bg-gradient-to-br from-oneshot-primary to-green-400'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-oneshot-border/30',
          checked: 'bg-gradient-to-r from-oneshot-primary via-white to-green-400'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/50',
          border: 'border-oneshot-border/30',
          checked: 'bg-oneshot-primary'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4';
      case 'lg':
        return 'w-6 h-6';
      default:
        return 'w-5 h-5';
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="flex items-start space-x-3 cursor-pointer">
        <div className="relative">
          <motion.input
            ref={ref}
            type="checkbox"
            className="sr-only"
            onChange={(e: any) => {
              setIsChecked(e.target.checked);
              props.onChange?.(e);
            }}
            disabled={disabled}
            {...props}
          />
          <motion.div
            className={`
              ${getSizeStyles()} ${styles.bg} ${styles.border}
              border rounded backdrop-blur-sm
              flex items-center justify-center
              transition-all duration-300
              ${isChecked ? styles.checked : ''}
              ${error ? 'border-red-500' : ''}
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-oneshot-primary/50'}
            `}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={{
              scale: isChecked ? 1.1 : 1,
              rotate: isChecked ? 360 : 0
            }}
            transition={{ duration: 0.3 }}
          >
            {isChecked && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Check size={size === 'sm' ? 12 : size === 'lg' ? 20 : 16} weight="bold" className="text-black" />
              </motion.div>
            )}
          </motion.div>
        </div>
        <div className="flex-1">
          {label && (
            <span className="text-oneshot-text font-medium">
              {label}
            </span>
          )}
          {description && (
            <p className="text-oneshot-text-muted text-sm mt-1">
              {description}
            </p>
          )}
        </div>
      </label>
      {error && (
        <motion.p
          className="text-red-400 text-sm"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

// Premium Textarea Component
export const PremiumTextarea = forwardRef<HTMLTextAreaElement, {
  label?: string;
  placeholder?: string;
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  disabled?: boolean;
  rows?: number;
  className?: string;
  [key: string]: any;
}>(({ 
  label, 
  placeholder, 
  variant = 'default',
  size = 'md',
  error,
  disabled,
  rows = 4,
  className = '',
  ...props 
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/50',
          border: isFocused ? 'border-oneshot-primary' : 'border-oneshot-border/30',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 text-sm';
      case 'lg':
        return 'px-4 py-4 text-lg';
      default:
        return 'px-4 py-3 text-base';
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-oneshot-text">
          {label}
        </label>
      )}
      <motion.textarea
        ref={ref}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        className={`
          w-full ${getSizeStyles()}
          ${styles.bg} ${styles.border} ${styles.focus}
          border rounded-lg backdrop-blur-sm
          text-oneshot-text placeholder-oneshot-text-muted
          transition-all duration-300 resize-none
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-oneshot-primary/50'}
        `}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        whileFocus={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
        {...props}
      />
      {error && (
        <motion.p
          className="text-red-400 text-sm"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

// Premium Form Group Component
export const PremiumFormGroup: React.FC<{
  children: React.ReactNode;
  title?: string;
  description?: string;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  children, 
  title, 
  description,
  variant = 'default',
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return 'bg-gradient-to-br from-green-600/10 to-gold-400/5 border-green-500/20';
      case 'flag':
        return 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10 border-green-500/20';
      default:
        return 'bg-oneshot-surface/30 border-oneshot-border/20';
    }
  };

  return (
    <motion.div
      className={`
        ${getVariantStyles()}
        border rounded-xl p-6 space-y-4 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {title && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-oneshot-text">
            {title}
          </h3>
          {description && (
            <p className="text-oneshot-text-muted text-sm">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="space-y-4">
        {children}
      </div>
    </motion.div>
  );
};

// Premium Search Input Component
export const PremiumSearchInput: React.FC<{
  placeholder?: string;
  onSearch: (query: string) => void;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  placeholder = "Search...", 
  onSearch,
  variant = 'default',
  className = '' 
}) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <PremiumInput
        type="search"
        placeholder={placeholder}
        value={query}
        onChange={(e: any) => setQuery(e.target.value)}
        variant={variant}
        icon={<MagnifyingGlass size={20} />}
        className="w-full"
      />
    </form>
  );
};

// Export all form components
export default {
  PremiumInput,
  PremiumSelect,
  PremiumCheckbox,
  PremiumTextarea,
  PremiumFormGroup,
  PremiumSearchInput
};


