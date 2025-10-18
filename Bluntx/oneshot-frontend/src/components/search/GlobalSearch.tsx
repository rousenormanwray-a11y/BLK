import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MagnifyingGlass, 
  X, 
  Funnel, 
  MapPin, 
  Calendar, 
  CurrencyDollar,
  Tag,
  Clock,
  Users,
  Trophy,
  Target,
  House,
  User
} from 'phosphor-react';
import { GlobalSearchService, SearchResult, SearchFilters, SearchSuggestion } from '../../services/globalSearchService';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner
} from '../ui';
import { useTranslation } from '../../contexts/TranslationContext';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onResultClick?: (result: SearchResult) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({
  isOpen,
  onClose,
  onResultClick,
  placeholder = "Search players, venues, tournaments...",
  autoFocus = true
}) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  
  const searchService = GlobalSearchService.getInstance();
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();

  // Load search history on mount
  useEffect(() => {
    searchService.loadSearchHistory();
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && autoFocus && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, autoFocus]);

  // Search results query
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['global-search', query, filters],
    queryFn: () => searchService.search(query, filters, 20),
    enabled: query.length >= 2,
    staleTime: 30000, // 30 seconds
  });

  // Search suggestions query
  const { data: suggestions, isLoading: suggestionsLoading } = useQuery({
    queryKey: ['search-suggestions', query],
    queryFn: () => searchService.getSuggestions(query, 10),
    enabled: query.length >= 1,
    staleTime: 60000, // 1 minute
  });

  // Handle input change
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setShowSuggestions(value.length > 0);
    setSelectedResult(null);
  }, []);

  // Handle suggestion click
  const handleSuggestionClick = useCallback((suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    setShowSuggestions(false);
    inputRef.current?.focus();
  }, []);

  // Handle result click
  const handleResultClick = useCallback((result: SearchResult) => {
    setSelectedResult(result);
    onResultClick?.(result);
    onClose();
  }, [onResultClick, onClose]);

  // Handle filter change
  const handleFilterChange = useCallback((key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  // Clear search
  const clearSearch = useCallback(() => {
    setQuery('');
    setShowSuggestions(false);
    setSelectedResult(null);
    inputRef.current?.focus();
  }, []);

  // Get result icon
  const getResultIcon = (type: string) => {
    switch (type) {
      case 'user': return User;
      case 'venue': return House;
      case 'tournament': return Trophy;
      case 'challenge': return Target;
      case 'crew': return Users;
      default: return MagnifyingGlass;
    }
  };

  // Get result color
  const getResultColor = (type: string) => {
    switch (type) {
      case 'user': return 'text-blue-400';
      case 'venue': return 'text-green-400';
      case 'tournament': return 'text-yellow-400';
      case 'challenge': return 'text-red-400';
      case 'crew': return 'text-purple-400';
      default: return 'text-gray-400';
    }
  };

  // Format result metadata
  const formatResultMetadata = (result: SearchResult) => {
    switch (result.type) {
      case 'user':
        return `${result.metadata.level ? `Level ${result.metadata.level}` : ''} • ${result.metadata.wins || 0} wins`;
      case 'venue':
        return `${result.metadata.tables} tables • ${result.metadata.rating || 'N/A'}★`;
      case 'tournament':
        return `${result.metadata.participants}/${result.metadata.max_participants} players`;
      case 'challenge':
        return `₦${result.metadata.stake_amount?.toLocaleString() || 0} stake`;
      case 'crew':
        return `${result.metadata.members_count} members`;
      default:
        return '';
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="absolute top-20 left-1/2 transform -translate-x-1/2 w-full max-w-2xl mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <GlassCard className="p-0 overflow-hidden">
          {/* Search Input */}
          <div className="p-4 border-b border-oneshot-border">
            <div className="flex items-center gap-3">
              <MagnifyingGlass className="w-5 h-5 text-oneshot-text-muted flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleInputChange}
                placeholder={placeholder}
                className="flex-1 bg-transparent text-oneshot-text placeholder-oneshot-text-muted outline-none text-lg"
              />
              {query && (
                <button
                  onClick={clearSearch}
                  className="p-1 hover:bg-oneshot-card-light rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-oneshot-text-muted" />
                </button>
              )}
              <AnimatedButton
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2 rounded-lg transition-colors ${
                  showFilters ? 'bg-oneshot-primary text-white' : 'hover:bg-oneshot-card-light'
                }`}
              >
                <Funnel className="w-4 h-4" />
              </AnimatedButton>
            </div>

            {/* Filters */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-4 pt-4 border-t border-oneshot-border"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Location Filter */}
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">
                        <MapPin className="w-4 h-4 inline mr-1" />
                        Location
                      </label>
                      <input
                        type="text"
                        placeholder="City or area"
                        className="w-full px-3 py-2 bg-oneshot-card-light border border-oneshot-border rounded-lg text-oneshot-text placeholder-oneshot-text-muted"
                      />
                    </div>

                    {/* Date Range Filter */}
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">
                        <Calendar className="w-4 h-4 inline mr-1" />
                        Date Range
                      </label>
                      <input
                        type="date"
                        className="w-full px-3 py-2 bg-oneshot-card-light border border-oneshot-border rounded-lg text-oneshot-text"
                      />
                    </div>

                    {/* Price Range Filter */}
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">
                        <CurrencyDollar className="w-4 h-4 inline mr-1" />
                        Price Range
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder="Min"
                          className="flex-1 px-3 py-2 bg-oneshot-card-light border border-oneshot-border rounded-lg text-oneshot-text placeholder-oneshot-text-muted"
                        />
                        <input
                          type="number"
                          placeholder="Max"
                          className="flex-1 px-3 py-2 bg-oneshot-card-light border border-oneshot-border rounded-lg text-oneshot-text placeholder-oneshot-text-muted"
                        />
                      </div>
                    </div>

                    {/* Status Filter */}
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">
                        <Tag className="w-4 h-4 inline mr-1" />
                        Status
                      </label>
                      <select className="w-full px-3 py-2 bg-oneshot-card-light border border-oneshot-border rounded-lg text-oneshot-text">
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 mt-4">
                    <AnimatedButton
                      onClick={clearFilters}
                      className="px-4 py-2 text-oneshot-text-muted hover:text-oneshot-text transition-colors"
                    >
                      Clear Filters
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => setShowFilters(false)}
                      className="px-4 py-2 bg-oneshot-primary text-white rounded-lg"
                    >
                      Apply Filters
                    </AnimatedButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Search Results */}
          <div className="max-h-96 overflow-y-auto">
            {query.length < 2 ? (
              /* Search Suggestions */
              <div className="p-4">
                <div className="text-sm text-oneshot-text-muted mb-3">
                  {suggestionsLoading ? 'Loading suggestions...' : 'Popular searches'}
                </div>
                {suggestionsLoading ? (
                  <div className="flex justify-center py-8">
                    <PremiumLoadingSpinner />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {suggestions?.map((suggestion, index) => (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full text-left p-3 hover:bg-oneshot-card-light rounded-lg transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <Clock className="w-4 h-4 text-oneshot-text-muted group-hover:text-oneshot-primary transition-colors" />
                          <span className="text-oneshot-text group-hover:text-oneshot-primary transition-colors">
                            {suggestion.text}
                          </span>
                          {suggestion.count && (
                            <PremiumBadge className="ml-auto">
                              {suggestion.count}
                            </PremiumBadge>
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            ) : searchLoading ? (
              /* Loading State */
              <div className="flex justify-center py-12">
                <PremiumLoadingSpinner />
              </div>
            ) : searchResults && searchResults.length > 0 ? (
              /* Search Results */
              <div className="p-4">
                <div className="text-sm text-oneshot-text-muted mb-3">
                  {searchResults.length} results for "{query}"
                </div>
                <div className="space-y-2">
                  {searchResults.map((result, index) => {
                    const IconComponent = getResultIcon(result.type);
                    const iconColor = getResultColor(result.type);
                    
                    return (
                      <motion.button
                        key={result.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => handleResultClick(result)}
                        className="w-full text-left p-4 hover:bg-oneshot-card-light rounded-lg transition-colors group"
                      >
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-lg bg-oneshot-card-light group-hover:bg-oneshot-primary/20 transition-colors ${iconColor}`}>
                            <IconComponent className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium text-oneshot-text group-hover:text-oneshot-primary transition-colors truncate">
                                {result.title}
                              </h3>
                              <PremiumBadge className="text-xs">
                                {result.category}
                              </PremiumBadge>
                            </div>
                            <p className="text-sm text-oneshot-text-muted mb-1 truncate">
                              {result.subtitle}
                            </p>
                            {result.description && (
                              <p className="text-xs text-oneshot-text-muted truncate">
                                {result.description}
                              </p>
                            )}
                            <p className="text-xs text-oneshot-primary mt-1">
                              {formatResultMetadata(result)}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* No Results */
              <div className="p-8 text-center">
                <MagnifyingGlass className="w-12 h-12 text-oneshot-text-muted mx-auto mb-4" />
                <h3 className="text-lg font-medium text-oneshot-text mb-2">
                  No results found
                </h3>
                <p className="text-oneshot-text-muted">
                  Try adjusting your search terms or filters
                </p>
              </div>
            )}
          </div>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
};

export default GlobalSearch;
