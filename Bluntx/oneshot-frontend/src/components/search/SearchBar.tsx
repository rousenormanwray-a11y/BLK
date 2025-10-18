import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlass, X, Command } from 'phosphor-react';
import { useGlobalSearch } from '../../hooks/useGlobalSearch';
import { SearchResult } from '../../services/globalSearchService';
import { useTranslation } from '../../contexts/TranslationContext';

interface SearchBarProps {
  placeholder?: string;
  onResultClick?: (result: SearchResult) => void;
  className?: string;
  showKeyboardShortcut?: boolean;
  autoFocus?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder,
  onResultClick,
  className = '',
  showKeyboardShortcut = true,
  autoFocus = false,
  size = 'md'
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showQuickResults, setShowQuickResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();

  const {
    query,
    updateQuery,
    searchResults,
    suggestions,
    searchLoading,
    suggestionsLoading,
    isSearchActive,
    hasResults,
    hasSuggestions,
    openSearch,
    selectResult
  } = useGlobalSearch({
    autoSearch: true,
    debounceMs: 300
  });

  // Size classes
  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-base',
    lg: 'h-12 px-5 text-lg'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  // Handle input focus
  const handleFocus = () => {
    setIsExpanded(true);
    setShowQuickResults(true);
  };

  // Handle input blur
  const handleBlur = () => {
    // Delay to allow clicking on results
    setTimeout(() => {
      setIsExpanded(false);
      setShowQuickResults(false);
    }, 200);
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateQuery(e.target.value);
  };

  // Handle result click
  const handleResultClick = (result: SearchResult) => {
    selectResult(result);
    onResultClick?.(result);
    setShowQuickResults(false);
    inputRef.current?.blur();
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: any) => {
    updateQuery(suggestion.text);
    inputRef.current?.focus();
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      
      // Escape to close
      if (e.key === 'Escape') {
        setShowQuickResults(false);
        inputRef.current?.blur();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Get quick results (first 3)
  const quickResults = searchResults.slice(0, 3);
  const quickSuggestions = suggestions.slice(0, 3);

  return (
    <div className={`relative ${className}`}>
      {/* Search Input */}
      <div className={`relative flex items-center bg-oneshot-card-light border border-oneshot-border rounded-lg transition-all duration-200 ${
        isExpanded ? 'border-oneshot-primary shadow-lg shadow-oneshot-primary/20' : 'hover:border-oneshot-border-light'
      } ${sizeClasses[size]}`}>
        <MagnifyingGlass className={`${iconSizes[size]} text-oneshot-text-muted mr-3 flex-shrink-0`} />
        
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder || t('search.placeholder') || 'Search players, venues, tournaments...'}
          className="flex-1 bg-transparent text-oneshot-text placeholder-oneshot-text-muted outline-none"
          autoFocus={autoFocus}
        />

        {query && (
          <button
            onClick={() => updateQuery('')}
            className="p-1 hover:bg-oneshot-card rounded-lg transition-colors mr-2"
          >
            <X className={`${iconSizes[size]} text-oneshot-text-muted`} />
          </button>
        )}

        {showKeyboardShortcut && !query && (
          <div className="hidden sm:flex items-center gap-1 text-xs text-oneshot-text-muted mr-2">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        )}

        {searchLoading && (
          <div className="w-4 h-4 border-2 border-oneshot-primary border-t-transparent rounded-full animate-spin mr-2" />
        )}
      </div>

      {/* Quick Results Dropdown */}
      <AnimatePresence>
        {showQuickResults && (hasResults || hasSuggestions) && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-oneshot-card border border-oneshot-border rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto"
          >
            {/* Search Results */}
            {isSearchActive && hasResults && (
              <div className="p-2">
                <div className="text-xs text-oneshot-text-muted px-3 py-2 border-b border-oneshot-border">
                  {searchResults.length} results
                </div>
                <div className="space-y-1">
                  {quickResults.map((result) => (
                    <button
                      key={result.id}
                      onClick={() => handleResultClick(result)}
                      className="w-full text-left p-3 hover:bg-oneshot-card-light rounded-lg transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg bg-oneshot-card-light flex items-center justify-center ${
                          result.type === 'user' ? 'text-blue-400' :
                          result.type === 'venue' ? 'text-green-400' :
                          result.type === 'tournament' ? 'text-yellow-400' :
                          result.type === 'challenge' ? 'text-red-400' :
                          'text-purple-400'
                        }`}>
                          {result.type === 'user' ? '👤' :
                           result.type === 'venue' ? '🏢' :
                           result.type === 'tournament' ? '🏆' :
                           result.type === 'challenge' ? '🎯' :
                           '👥'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-oneshot-text group-hover:text-oneshot-primary transition-colors truncate">
                            {result.title}
                          </div>
                          <div className="text-sm text-oneshot-text-muted truncate">
                            {result.subtitle}
                          </div>
                        </div>
                        <div className="text-xs text-oneshot-text-muted capitalize">
                          {result.type}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                
                {searchResults.length > 3 && (
                  <button
                    onClick={openSearch}
                    className="w-full text-center py-2 text-sm text-oneshot-primary hover:bg-oneshot-card-light rounded-lg transition-colors"
                  >
                    View all {searchResults.length} results
                  </button>
                )}
              </div>
            )}

            {/* Search Suggestions */}
            {!isSearchActive && hasSuggestions && (
              <div className="p-2">
                <div className="text-xs text-oneshot-text-muted px-3 py-2 border-b border-oneshot-border">
                  Suggestions
                </div>
                <div className="space-y-1">
                  {quickSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full text-left p-3 hover:bg-oneshot-card-light rounded-lg transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <MagnifyingGlass className="w-4 h-4 text-oneshot-text-muted group-hover:text-oneshot-primary transition-colors" />
                        <span className="text-oneshot-text group-hover:text-oneshot-primary transition-colors">
                          {suggestion.text}
                        </span>
                        {suggestion.count && (
                          <span className="ml-auto text-xs text-oneshot-text-muted">
                            {suggestion.count}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
