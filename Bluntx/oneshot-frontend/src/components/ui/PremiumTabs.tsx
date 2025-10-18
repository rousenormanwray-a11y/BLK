import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

interface PremiumTabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const variantClasses = {
  default: 'border-b border-oneshot-border',
  pills: 'bg-oneshot-bg/30 rounded-lg p-1',
  underline: 'border-b border-oneshot-border'
};

const sizeClasses = {
  sm: 'text-sm px-3 py-2',
  md: 'text-base px-4 py-3',
  lg: 'text-lg px-6 py-4'
};

export const PremiumTabs: React.FC<PremiumTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
  variant = 'default',
  size = 'md',
  className = ''
}) => {
  const activeTabIndex = tabs.findIndex(tab => tab.id === activeTab);

  return (
    <div className={`${variantClasses[variant]} ${className}`}>
      <div className="flex space-x-1">
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTab;
          const isDisabled = tab.disabled;

          return (
            <button
              key={tab.id}
              onClick={() => !isDisabled && onTabChange(tab.id)}
              disabled={isDisabled}
              className={`
                ${sizeClasses[size]}
                relative flex items-center gap-2 font-medium transition-all duration-300
                ${isActive 
                  ? 'text-oneshot-primary' 
                  : isDisabled 
                    ? 'text-oneshot-text-muted/50 cursor-not-allowed'
                    : 'text-oneshot-text-muted hover:text-oneshot-text'
                }
                ${variant === 'pills' && isActive ? 'bg-oneshot-primary/10' : ''}
                ${variant === 'pills' && !isActive && !isDisabled ? 'hover:bg-oneshot-bg/50' : ''}
                rounded-lg
              `}
            >
              {tab.icon && (
                <span className={isActive ? 'text-oneshot-primary' : ''}>
                  {tab.icon}
                </span>
              )}
              <span>{tab.label}</span>
              {tab.badge && (
                <span className={`
                  px-2 py-0.5 text-xs rounded-full font-bold
                  ${isActive 
                    ? 'bg-oneshot-primary text-oneshot-bg' 
                    : 'bg-oneshot-text-muted/20 text-oneshot-text-muted'
                  }
                `}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
      
      {/* Active indicator */}
      {variant === 'underline' && (
        <motion.div
          className="absolute bottom-0 h-0.5 bg-oneshot-primary rounded-full"
          initial={false}
          animate={{
            x: activeTabIndex * (100 / tabs.length) + '%',
            width: `${100 / tabs.length}%`
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        />
      )}
    </div>
  );
};

export default PremiumTabs;
