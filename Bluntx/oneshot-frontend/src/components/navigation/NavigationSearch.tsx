import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlass, Clock, Star, TrendUp, X, ArrowRight } from 'phosphor-react';
import { useNavigation } from '../../contexts/NavigationContext';
import { useResponsive } from '../../contexts/ResponsiveContext';

interface NavigationMagnifyingGlassProps {
  className?: string;
  placeholder?: string;
  showRecent?: boolean;
  showFavorites?: boolean;
  showTrending?: boolean;
  maxResults?: number;
  onItemSelect?: (item: any) => void;
  onClose?: () => void;
}

interface MagnifyingGlassResult {
  item: any;
  score: number;
  matchType: 'exact' | 'starts' | 'contains' | 'fuzzy';
}

const NavigationMagnifyingGlass: React.FC<NavigationMagnifyingGlassProps> = ({
  className = '',
  placeholder = 'MagnifyingGlass features...',
  showRecent = true,
  showFavorites = true,
  showTrending = false,
  maxResults = 10,
  onItemSelect,
  onClose
}) => {
  const { 
    searchQuery, 
    setMagnifyingGlassQuery, 
    searchHistory, 
    addToMagnifyingGlassHistory,
    recentItems,
    favoriteItems,
    getFilteredItems,
    navigateToItem
  } = useNavigation();
  
  const { isMobile, isTablet } = useResponsive();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Enhanced search with scoring
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) {
      return [];
    }

    const allItems = getFilteredItems(searchQuery);
    const results: MagnifyingGlassResult[] = [];

    allItems.forEach(item => {
      let score = 0;
      let matchType: 'exact' | 'starts' | 'contains' | 'fuzzy' = 'fuzzy';
      
      const query = searchQuery.toLowerCase();
      const label = item.label.toLowerCase();
      const path = item.path.toLowerCase();
      
      // Exact match
      if (label === query) {
        score = 100;
        matchType = 'exact';
      }
      // Starts with
      else if (label.startsWith(query)) {
        score = 80;
        matchType = 'starts';
      }
      // Contains
      else if (label.includes(query)) {
        score = 60;
        matchType = 'contains';
      }
      // Path match
      else if (path.includes(query)) {
        score = 40;
        matchType = 'contains';
      }
      // Fuzzy match
      else {
        score = 20;
        matchType = 'fuzzy';
      }
      
      // Boost score for main items
      if (item.category === 'main') {
        score += 10;
      }
      
      // Boost score for console items
      if (item.category === 'console') {
        score += 5;
      }
      
      if (score > 0) {
        results.push({ item, score, matchType });
      }
    });

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, maxResults);
  }, [searchQuery, getFilteredItems, maxResults]);

  // Recent items (without search query)
  const recentItemsList = useMemo(() => {
    if (searchQuery.trim() || !showRecent) return [];
    
    return recentItems
      .map(itemId => {
        const allItems = [...getFilteredItems(''), ...getFilteredItems('')];
        return allItems.find(item => item.id === itemId);
      })
      .filter(Boolean)
      .slice(0, 5);
  }, [recentItems, searchQuery, showRecent, getFilteredItems]);

  // Favorite items (without search query)
  const favoriteItemsList = useMemo(() => {
    if (searchQuery.trim() || !showFavorites) return [];
    
    return favoriteItems
      .map(itemId => {
        const allItems = [...getFilteredItems(''), ...getFilteredItems('')];
        return allItems.find(item => item.id === itemId);
      })
      .filter(Boolean)
      .slice(0, 5);
  }, [favoriteItems, searchQuery, showFavorites, getFilteredItems]);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMagnifyingGlassQuery(e.target.value);
    setSelectedIndex(0);
  };

  // Handle item selection
  const handleItemSelect = (item: any) => {
    if (searchQuery.trim()) {
      addToMagnifyingGlassHistory(searchQuery);
    }
    navigateToItem(item);
    setIsOpen(false);
    setMagnifyingGlassQuery('');
    onItemSelect?.(item);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalItems = searchResults.length + recentItemsList.length + favoriteItemsList.length;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % totalItems);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + totalItems) % totalItems);
        break;
      case 'Enter':
        e.preventDefault();
        if (searchResults.length > 0) {
          handleItemSelect(searchResults[selectedIndex]?.item);
        } else if (recentItemsList.length > 0 && selectedIndex < recentItemsList.length) {
          handleItemSelect(recentItemsList[selectedIndex]);
        } else if (favoriteItemsList.length > 0) {
          const favIndex = selectedIndex - recentItemsList.length;
          handleItemSelect(favoriteItemsList[favIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setMagnifyingGlassQuery('');
        onClose?.();
        break;
    }
  };

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (resultsRef.current && !resultsRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const renderMagnifyingGlassResult = (result: MagnifyingGlassResult, index: number) => {
    const { item, matchType } = result;
    const isSelected = index === selectedIndex;
    
    return (
      <motion.button
        key={item.id}
        onClick={() => handleItemSelect(item)}
        className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
          isSelected 
            ? 'bg-oneshot-primary/10 text-oneshot-primary' 
            : 'hover:bg-oneshot-primary/5 text-oneshot-text'
        }`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex-shrink-0">
          {React.isValidElement(item.icon) ? item.icon : React.createElement(item.icon, { size: 20, weight: "regular" })}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <div className="font-medium text-sm truncate">{item.label}</div>
          <div className="text-xs text-oneshot-text-muted truncate">{item.path}</div>
        </div>
        <div className="flex-shrink-0">
          {matchType === 'exact' && <Star className="w-4 h-4 text-yellow-500" weight="fill" />}
          {matchType === 'starts' && <TrendUp className="w-4 h-4 text-green-500" weight="fill" />}
          {item.category === 'console' && <span className="text-xs bg-oneshot-accent text-oneshot-bg px-2 py-1 rounded">Console</span>}
        </div>
      </motion.button>
    );
  };

  const renderRecentItem = (item: any, index: number) => {
    const isSelected = index === selectedIndex;
    
    return (
      <motion.button
        key={item.id}
        onClick={() => handleItemSelect(item)}
        className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
          isSelected 
            ? 'bg-oneshot-primary/10 text-oneshot-primary' 
            : 'hover:bg-oneshot-primary/5 text-oneshot-text'
        }`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
      >
        <Clock className="w-4 h-4 text-oneshot-text-muted" />
        <div className="flex-1 min-w-0 text-left">
          <div className="font-medium text-sm truncate">{item.label}</div>
        </div>
        <ArrowRight className="w-4 h-4 text-oneshot-text-muted" />
      </motion.button>
    );
  };

  const renderFavoriteItem = (item: any, index: number) => {
    const isSelected = (recentItemsList.length + index) === selectedIndex;
    
    return (
      <motion.button
        key={item.id}
        onClick={() => handleItemSelect(item)}
        className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
          isSelected 
            ? 'bg-oneshot-primary/10 text-oneshot-primary' 
            : 'hover:bg-oneshot-primary/5 text-oneshot-text'
        }`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
      >
        <Star className="w-4 h-4 text-yellow-500" weight="fill" />
        <div className="flex-1 min-w-0 text-left">
          <div className="font-medium text-sm truncate">{item.label}</div>
        </div>
        <ArrowRight className="w-4 h-4 text-oneshot-text-muted" />
      </motion.button>
    );
  };

  return (
    <div className={`relative ${className}`} ref={resultsRef}>
      {/* MagnifyingGlass Input */}
      <div className="relative">
        <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-oneshot-text-muted" />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className={`w-full pl-10 pr-4 py-2 bg-oneshot-bg border border-oneshot-primary/20 rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary/50 ${
            isMobile ? 'text-base' : 'text-sm'
          }`}
        />
        {searchQuery && (
          <button
            onClick={() => {
              setMagnifyingGlassQuery('');
              setSelectedIndex(0);
            }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-oneshot-primary/10 rounded"
          >
            <X className="w-4 h-4 text-oneshot-text-muted" />
          </button>
        )}
      </div>

      {/* MagnifyingGlass Results */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute top-full left-0 right-0 mt-2 bg-oneshot-card border border-oneshot-primary/20 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* MagnifyingGlass Results */}
            {searchResults.length > 0 && (
              <div className="p-2">
                <div className="text-xs font-semibold text-oneshot-text-muted uppercase tracking-wider mb-2 px-2">
                  MagnifyingGlass Results
                </div>
                {searchResults.map((result, index) => renderMagnifyingGlassResult(result, index))}
              </div>
            )}

            {/* Recent Items */}
            {recentItemsList.length > 0 && (
              <div className="p-2 border-t border-oneshot-primary/20">
                <div className="text-xs font-semibold text-oneshot-text-muted uppercase tracking-wider mb-2 px-2">
                  Recent
                </div>
                {recentItemsList.map((item, index) => renderRecentItem(item, index))}
              </div>
            )}

            {/* Favorite Items */}
            {favoriteItemsList.length > 0 && (
              <div className="p-2 border-t border-oneshot-primary/20">
                <div className="text-xs font-semibold text-oneshot-text-muted uppercase tracking-wider mb-2 px-2">
                  Favorites
                </div>
                {favoriteItemsList.map((item, index) => renderFavoriteItem(item, index))}
              </div>
            )}

            {/* No Results */}
            {searchQuery.trim() && searchResults.length === 0 && (
              <div className="p-6 text-center">
                <MagnifyingGlass className="w-8 h-8 text-oneshot-text-muted mx-auto mb-2" />
                <div className="text-sm text-oneshot-text-muted">No results found for "{searchQuery}"</div>
                <div className="text-xs text-oneshot-text-muted mt-1">Try a different search term</div>
              </div>
            )}

            {/* Empty State */}
            {!searchQuery.trim() && recentItemsList.length === 0 && favoriteItemsList.length === 0 && (
              <div className="p-6 text-center">
                <MagnifyingGlass className="w-8 h-8 text-oneshot-text-muted mx-auto mb-2" />
                <div className="text-sm text-oneshot-text-muted">Start typing to search</div>
                <div className="text-xs text-oneshot-text-muted mt-1">Find features, pages, and more</div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NavigationMagnifyingGlass;
