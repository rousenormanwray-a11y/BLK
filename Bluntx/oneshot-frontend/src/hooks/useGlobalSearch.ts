import { useState, useCallback, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { GlobalSearchService, SearchResult, SearchFilters, SearchSuggestion } from '../services/globalSearchService';

interface UseGlobalSearchOptions {
  autoSearch?: boolean;
  debounceMs?: number;
  defaultFilters?: SearchFilters;
}

export const useGlobalSearch = (options: UseGlobalSearchOptions = {}) => {
  const {
    autoSearch = true,
    debounceMs = 300,
    defaultFilters = {}
  } = options;

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  
  const searchService = GlobalSearchService.getInstance();

  // Debounced search query
  const { data: searchResults, isLoading: searchLoading, error: searchError } = useQuery({
    queryKey: ['global-search', query, filters],
    queryFn: () => searchService.search(query, filters, 20),
    enabled: autoSearch && query.length >= 2,
    staleTime: 30000,
  });

  // Search suggestions query
  const { data: suggestions, isLoading: suggestionsLoading } = useQuery({
    queryKey: ['search-suggestions', query],
    queryFn: () => searchService.getSuggestions(query, 10),
    enabled: query.length >= 1,
    staleTime: 60000,
  });

  // Search history
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Load search history on mount
  useEffect(() => {
    setSearchHistory(searchService.getSearchHistory());
  }, []);

  // Update query with debouncing
  const updateQuery = useCallback((newQuery: string) => {
    setQuery(newQuery);
  }, []);

  // Update filters
  const updateFilters = useCallback((newFilters: SearchFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, [defaultFilters]);

  // Clear search
  const clearSearch = useCallback(() => {
    setQuery('');
    setSelectedResult(null);
  }, []);

  // Open search
  const openSearch = useCallback(() => {
    setIsOpen(true);
  }, []);

  // Close search
  const closeSearch = useCallback(() => {
    setIsOpen(false);
    setSelectedResult(null);
  }, []);

  // Handle result selection
  const selectResult = useCallback((result: SearchResult) => {
    setSelectedResult(result);
    setIsOpen(false);
  }, []);

  // Clear search history
  const clearSearchHistory = useCallback(() => {
    searchService.clearSearchHistory();
    setSearchHistory([]);
  }, []);

  // Perform manual search
  const search = useCallback(async (searchQuery: string, searchFilters?: SearchFilters) => {
    try {
      const results = await searchService.search(searchQuery, searchFilters || filters, 20);
      return results;
    } catch (error) {
      console.error('Manual search failed:', error);
      return [];
    }
  }, [filters]);

  // Get search statistics
  const getSearchStats = useCallback(() => {
    if (!searchResults) return null;
    
    const stats = searchResults.reduce((acc, result) => {
      acc[result.type] = (acc[result.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: searchResults.length,
      byType: stats,
      hasResults: searchResults.length > 0
    };
  }, [searchResults]);

  // Check if search is active
  const isSearchActive = query.length >= 2;

  // Get recent searches
  const getRecentSearches = useCallback(() => {
    return searchHistory.slice(0, 5);
  }, [searchHistory]);

  // Get popular searches
  const getPopularSearches = useCallback(() => {
    return suggestions?.filter(s => s.type === 'popular') || [];
  }, [suggestions]);

  return {
    // State
    query,
    filters,
    isOpen,
    selectedResult,
    searchResults: searchResults || [],
    suggestions: suggestions || [],
    searchHistory,
    
    // Loading states
    searchLoading,
    suggestionsLoading,
    
    // Errors
    searchError,
    
    // Actions
    updateQuery,
    updateFilters,
    clearFilters,
    clearSearch,
    openSearch,
    closeSearch,
    selectResult,
    clearSearchHistory,
    search,
    
    // Computed values
    isSearchActive,
    searchStats: getSearchStats(),
    recentSearches: getRecentSearches(),
    popularSearches: getPopularSearches(),
    
    // Utilities
    hasResults: searchResults && searchResults.length > 0,
    hasSuggestions: suggestions && suggestions.length > 0,
    hasHistory: searchHistory.length > 0,
  };
};
