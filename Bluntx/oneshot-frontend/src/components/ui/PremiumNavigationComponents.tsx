import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CaretDoubleLeft, CaretLeft, DotsThree, CaretRight, CaretDoubleRight, MagnifyingGlass, Funnel } from 'phosphor-react';

// Premium Breadcrumb Component
export const PremiumBreadcrumb: React.FC<{
  items: { label: string; href?: string; active?: boolean }[];
  variant?: 'default' | 'ankara' | 'flag';
  separator?: React.ReactNode;
  className?: string;
}> = ({ 
  items, 
  variant = 'default',
  separator = <ArrowRight size={16} className="text-oneshot-text-muted" />,
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20',
          active: 'text-oneshot-primary',
          inactive: 'text-oneshot-text-muted hover:text-oneshot-text'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20',
          active: 'text-oneshot-primary',
          inactive: 'text-oneshot-text-muted hover:text-oneshot-text'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20',
          active: 'text-oneshot-primary',
          inactive: 'text-oneshot-text-muted hover:text-oneshot-text'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.nav
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg p-4 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <ol className="flex items-center space-x-2">
        {items.map((item, index) => (
          <React.Fragment key={index}>
            {index > 0 && (
              <motion.li
                className="flex items-center"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                {separator}
              </motion.li>
            )}
            <motion.li
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              {item.active ? (
                <span className={`font-medium ${styles.active}`}>
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className={`${styles.inactive} transition-colors duration-200`}
                >
                  {item.label}
                </a>
              )}
            </motion.li>
          </React.Fragment>
        ))}
      </ol>
    </motion.nav>
  );
};

// Premium Pagination Component
export const PremiumPagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  variant?: 'default' | 'ankara' | 'flag';
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  maxVisiblePages?: number;
  className?: string;
}> = ({ 
  currentPage, 
  totalPages, 
  onPageChange,
  variant = 'default',
  showFirstLast = true,
  showPrevNext = true,
  maxVisiblePages = 5,
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20',
          active: 'bg-gradient-to-r from-oneshot-primary to-green-400 text-black',
          inactive: 'bg-oneshot-surface/50 text-oneshot-text hover:bg-oneshot-surface/70',
          disabled: 'bg-oneshot-surface/20 text-oneshot-text-muted cursor-not-allowed'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20',
          active: 'bg-gradient-to-r from-oneshot-primary via-white to-green-400 text-black',
          inactive: 'bg-oneshot-surface/50 text-oneshot-text hover:bg-oneshot-surface/70',
          disabled: 'bg-oneshot-surface/20 text-oneshot-text-muted cursor-not-allowed'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20',
          active: 'bg-oneshot-primary text-black',
          inactive: 'bg-oneshot-surface/50 text-oneshot-text hover:bg-oneshot-surface/70',
          disabled: 'bg-oneshot-surface/20 text-oneshot-text-muted cursor-not-allowed'
        };
    }
  };

  const styles = getVariantStyles();

  const getVisiblePages = () => {
    const pages: (number | string)[] = [];
    const half = Math.floor(maxVisiblePages / 2);
    
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, currentPage + half);
    
    if (end - start + 1 < maxVisiblePages) {
      if (start === 1) {
        end = Math.min(totalPages, start + maxVisiblePages - 1);
      } else {
        start = Math.max(1, end - maxVisiblePages + 1);
      }
    }
    
    if (start > 1) {
      pages.push(1);
      if (start > 2) {
        pages.push('...');
      }
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    if (end < totalPages) {
      if (end < totalPages - 1) {
        pages.push('...');
      }
      pages.push(totalPages);
    }
    
    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg p-4 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-center space-x-2">
        {showFirstLast && (
          <motion.button
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            className={`
              p-2 rounded-lg transition-all duration-200
              ${currentPage === 1 ? styles.disabled : styles.inactive}
            `}
            whileHover={{ scale: currentPage === 1 ? 1 : 1.05 }}
            whileTap={{ scale: currentPage === 1 ? 1 : 0.95 }}
          >
            <CaretDoubleLeft size={16} />
          </motion.button>
        )}
        
        {showPrevNext && (
          <motion.button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`
              p-2 rounded-lg transition-all duration-200
              ${currentPage === 1 ? styles.disabled : styles.inactive}
            `}
            whileHover={{ scale: currentPage === 1 ? 1 : 1.05 }}
            whileTap={{ scale: currentPage === 1 ? 1 : 0.95 }}
          >
            <CaretLeft size={16} />
          </motion.button>
        )}

        {visiblePages.map((page, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            {page === '...' ? (
              <div className="px-3 py-2 text-oneshot-text-muted">
                <DotsThree size={16} />
              </div>
            ) : (
              <motion.button
                onClick={() => onPageChange(page as number)}
                className={`
                  px-3 py-2 rounded-lg font-medium transition-all duration-200
                  ${currentPage === page ? styles.active : styles.inactive}
                `}
                whileHover={{ scale: currentPage === page ? 1 : 1.05 }}
                whileTap={{ scale: currentPage === page ? 1 : 0.95 }}
              >
                {page}
              </motion.button>
            )}
          </motion.div>
        ))}

        {showPrevNext && (
          <motion.button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`
              p-2 rounded-lg transition-all duration-200
              ${currentPage === totalPages ? styles.disabled : styles.inactive}
            `}
            whileHover={{ scale: currentPage === totalPages ? 1 : 1.05 }}
            whileTap={{ scale: currentPage === totalPages ? 1 : 0.95 }}
          >
            <CaretRight size={16} />
          </motion.button>
        )}
        
        {showFirstLast && (
          <motion.button
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            className={`
              p-2 rounded-lg transition-all duration-200
              ${currentPage === totalPages ? styles.disabled : styles.inactive}
            `}
            whileHover={{ scale: currentPage === totalPages ? 1 : 1.05 }}
            whileTap={{ scale: currentPage === totalPages ? 1 : 0.95 }}
          >
            <CaretDoubleRight size={16} />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};

// Premium Tabs Component
export const PremiumTabs: React.FC<{
  tabs: { id: string; label: string; icon?: React.ReactNode; disabled?: boolean }[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ 
  tabs, 
  activeTab, 
  onTabChange,
  variant = 'default',
  size = 'md',
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20',
          active: 'bg-gradient-to-r from-oneshot-primary to-green-400 text-black',
          inactive: 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-surface/30',
          disabled: 'text-oneshot-text-muted/50 cursor-not-allowed'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20',
          active: 'bg-gradient-to-r from-oneshot-primary via-white to-green-400 text-black',
          inactive: 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-surface/30',
          disabled: 'text-oneshot-text-muted/50 cursor-not-allowed'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20',
          active: 'bg-oneshot-primary text-black',
          inactive: 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-surface/30',
          disabled: 'text-oneshot-text-muted/50 cursor-not-allowed'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 text-sm';
      case 'lg':
        return 'px-6 py-4 text-lg';
      default:
        return 'px-4 py-3 text-base';
    }
  };

  const styles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex space-x-1 p-1">
        {tabs.map((tab, index) => (
          <motion.button
            key={tab.id}
            onClick={() => !tab.disabled && onTabChange(tab.id)}
            disabled={tab.disabled}
            className={`
              ${sizeStyles} rounded-lg font-medium transition-all duration-200
              flex items-center space-x-2
              ${tab.disabled ? styles.disabled : 
                activeTab === tab.id ? styles.active : styles.inactive}
            `}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ scale: tab.disabled ? 1 : 1.02 }}
            whileTap={{ scale: tab.disabled ? 1 : 0.98 }}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

// Premium Search Bar Component
export const PremiumSearchBar: React.FC<{
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onSearch?: (value: string) => void;
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  showFilters?: boolean;
  onFilterClick?: () => void;
  className?: string;
}> = ({ 
  placeholder = "Search...", 
  value, 
  onChange,
  onSearch,
  variant = 'default',
  size = 'md',
  showFilters = false,
  onFilterClick,
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20',
          focus: 'focus:border-oneshot-primary focus:ring-oneshot-primary/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/50',
          border: 'border-oneshot-border/30',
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
  const sizeStyles = getSizeStyles();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(value);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg backdrop-blur-sm p-4
        ${className}
      `}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center space-x-3">
        <div className="relative flex-1">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-oneshot-text-muted">
            <MagnifyingGlass size={20} />
          </div>
          <input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`
              w-full ${sizeStyles} pl-10 pr-4
              ${styles.bg} ${styles.border} ${styles.focus}
              border rounded-lg backdrop-blur-sm
              text-oneshot-text placeholder-oneshot-text-muted
              transition-all duration-300
            `}
          />
        </div>
        {showFilters && (
          <motion.button
            type="button"
            onClick={onFilterClick}
            className="p-2 bg-oneshot-surface/50 text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-surface/70 rounded-lg transition-all duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Funnel size={20} />
          </motion.button>
        )}
      </div>
    </motion.form>
  );
};

// Premium Sort Component
export const PremiumSort: React.FC<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  options, 
  value, 
  onChange,
  variant = 'default',
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg backdrop-blur-sm p-4
        ${className}
      `}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center space-x-3">
        <span className="text-oneshot-text-muted text-sm font-medium">Sort by:</span>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="px-3 py-2 bg-oneshot-surface/50 border border-oneshot-border/30 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:ring-oneshot-primary/20 transition-all duration-300"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value} className="bg-oneshot-surface text-oneshot-text">
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
};

// Export all navigation components
export default {
  PremiumBreadcrumb,
  PremiumPagination,
  PremiumTabs,
  PremiumSearchBar,
  PremiumSort
};


