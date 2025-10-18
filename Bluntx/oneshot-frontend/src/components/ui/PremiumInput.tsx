import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { EyeSlash, Eye, Check, X } from 'phosphor-react';

interface PremiumInputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
  success?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  icon?: React.ReactNode;
  showValidation?: boolean;
}

export const PremiumInput: React.FC<PremiumInputProps> = ({
  type = 'text',
  placeholder,
  value,
  onChange,
  label,
  error,
  success = false,
  disabled = false,
  required = false,
  className = '',
  icon,
  showValidation = false
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const inputType = type === 'password' && showPassword ? 'text' : type;

  const getInputClasses = () => {
    let classes = `
      w-full px-4 py-3 bg-oneshot-bg/50 border rounded-lg
      text-oneshot-text placeholder-oneshot-text-muted
      transition-all duration-300 focus:outline-none
      ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}
    `;

    if (error) {
      classes += ' border-oneshot-danger focus:border-oneshot-danger focus:ring-2 focus:ring-oneshot-danger/20';
    } else if (success && showValidation) {
      classes += ' border-oneshot-primary focus:border-oneshot-primary focus:ring-2 focus:ring-oneshot-primary/20';
    } else if (isFocused) {
      classes += ' border-oneshot-primary focus:border-oneshot-primary focus:ring-2 focus:ring-oneshot-primary/20';
    } else {
      classes += ' border-oneshot-border hover:border-oneshot-border-strong';
    }

    return classes;
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-oneshot-text">
          {label}
          {required && <span className="text-oneshot-danger ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-oneshot-text-muted">
            {icon}
          </div>
        )}
        
        <motion.input
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          className={`
            ${getInputClasses()}
            ${icon ? 'pl-10' : ''}
            ${type === 'password' ? 'pr-20' : showValidation ? 'pr-10' : ''}
          `}
          whileFocus={{ scale: 1.01 }}
          transition={{ duration: 0.2 }}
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
        
        {showValidation && !type.includes('password') && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {success ? (
              <Check size={20} className="text-oneshot-primary" weight="bold" />
            ) : error ? (
              <X size={20} className="text-oneshot-danger" weight="bold" />
            ) : null}
          </div>
        )}
      </div>
      
      {error && (
        <motion.p
          className="text-sm text-oneshot-danger"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

export default PremiumInput;
