import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  X, 
  Filter, 
  User, 
  Building, 
  MapPin, 
  Clock, 
  Star, 
  Trophy, 
  MessageSquare, 
  TrendUp, 
  Users, 
  Target, 
  ExternalLink
} from 'lucide-react';

interface SearchResult {
  id: string;
  type: 'user' | 'venue' | 'post' | 'challenge' | 'tournament' | 'crew';
  title: string;
  subtitle: string;
  description?: string;
  image?: string;
  metadata: Record<string, any>;
  relevance_score: number;
  created_at: string;
}

interface SearchFilters {
  type: string[];
  location: string;
  distance: number;
  date_range: {
    start: string;
    end: string;
  };
  price_range: {
    min: number;
    max: number;
  };
  rating: number;
  tags: string[];
}

interface SearchFunctionalityProps {
  className?: string;
}

const SearchFunctionality: React.FC<SearchFunctionalityProps> = ({ className = '' }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'users' | 'venues' | 'posts' | 'challenges' | 'tournaments' | 'crews'>('all');
  const [filters, setFilters] = useState<SearchFilters>({
    type: [],
    location: '',
    distance: 50,
    date_range: {
      start: '',
      end: ''
    },
    price_range: {
      min: 0,
      max: 100000
    },
    rating: 0,
    tags: []
  });
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Fetch search data from real API
  const { data: recentSearchesData } = useQuery({
    queryKey: ['recentSearches'],
    queryFn: () => apiService.get('/search/recent'),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: popularSearchesData } = useQuery({
    queryKey: ['popularSearches'],
    queryFn: () => apiService.get('/search/popular'),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  useEffect(() => {
    if (recentSearchesData?.success && recentSearchesData?.data) {
      setRecentSearches(recentSearchesData.data);
    }
  }, [recentSearchesData]);

  useEffect(() => {
    if (popularSearchesData?.success && popularSearchesData?.data) {
      setPopularSearches(popularSearchesData.data);
    }
  }, [popularSearchesData]);

  // Real search results
  const { data: searchResultsData, isLoading: searchLoading, refetch: refetchSearch } = useQuery({
    queryKey: ['searchResults', searchQuery, activeTab],
    queryFn: async () => {
      if (searchQuery.length <= 2) return { success: true, data: [] };
      
      const params = new URLSearchParams();
      params.append('query', searchQuery);
      if (activeTab !== 'all') params.append('type', activeTab);
      
      const response = await apiService.get(`/search?${params.toString()}`);
      return response;
    },
    enabled: searchQuery.length > 2,
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  useEffect(() => {
    if (searchResultsData?.success && searchResultsData?.data) {
      setSearchResults(searchResultsData.data);
      setIsLoading(false);
    }
  }, [searchResultsData]);

  // Fallback mock search results for development
  useEffect(() => {
    if (searchQuery.length > 2 && !searchResultsData) {
      setIsLoading(true);
      
      // Simulate API call
      setTimeout(() => {
        const mockResults: SearchResult[] = [
          {
            id: '1',
            type: 'user',
            title: 'PoolMaster2024',
            subtitle: 'Professional Player',
            description: 'Elite snooker player with 5+ years experience. Available for challenges.',
            image: '/avatars/user1.jpg',
            metadata: {
              skill_level: 'expert',
              win_rate: 85,
              location: 'Lagos, Nigeria',
              verified: true
            },
            relevance_score: 95,
            created_at: '2024-01-15T10:00:00Z'
          },
          {
            id: '2',
            type: 'venue',
            title: 'Lagos Pool Hall',
            subtitle: 'Premium Pool & Snooker Center',
            description: 'State-of-the-art pool hall with 20 tables, professional lighting, and full bar service.',
            image: '/venues/lagos-pool-hall.jpg',
            metadata: {
              address: 'Victoria Island, Lagos',
              tables: 20,
              rating: 4.8,
              price_range: '₦2,000 - ₦5,000',
              amenities: ['Bar', 'Parking', 'AC', 'WiFi']
            },
            relevance_score: 92,
            created_at: '2024-01-15T09:00:00Z'
          },
          {
            id: '3',
            type: 'post',
            title: 'Epic Win Against SnookerKing!',
            subtitle: 'Posted by PoolMaster2024',
            description: 'Just had an incredible match against SnookerKing. Won ₦10,000 in a nail-biting finish!',
            image: '/posts/win-post.jpg',
            metadata: {
              author: 'PoolMaster2024',
              likes: 45,
              comments: 12,
              shares: 8,
              venue: 'Lagos Pool Hall'
            },
            relevance_score: 88,
            created_at: '2024-01-15T08:30:00Z'
          },
          {
            id: '4',
            type: 'challenge',
            title: '₦5,000 Challenge Match',
            subtitle: 'Open Challenge',
            description: 'Looking for a skilled opponent for a ₦5,000 challenge match. Must be expert level.',
            image: '/challenges/challenge1.jpg',
            metadata: {
              stake: 500000,
              skill_level: 'expert',
              venue: 'Lagos Pool Hall',
              time_limit: '2 hours',
              participants: 1
            },
            relevance_score: 85,
            created_at: '2024-01-15T07:00:00Z'
          },
          {
            id: '5',
            type: 'tournament',
            title: 'Lagos Championship 2024',
            subtitle: 'Professional Tournament',
            description: 'Annual Lagos Championship featuring the best players from across Nigeria. Prize pool: ₦500,000',
            image: '/tournaments/lagos-championship.jpg',
            metadata: {
              entry_fee: 50000,
              prize_pool: 50000000,
              participants: 32,
              start_date: '2024-02-15',
              venue: 'Lagos Pool Hall'
            },
            relevance_score: 90,
            created_at: '2024-01-15T06:00:00Z'
          },
          {
            id: '6',
            type: 'crew',
            title: 'Lagos Legends',
            subtitle: 'Elite Crew',
            description: 'Top-tier crew of professional players. We dominate tournaments and accept all challenges.',
            image: '/crews/lagos-legends.jpg',
            metadata: {
              members: 12,
              win_rate: 78,
              tournaments_won: 8,
              location: 'Lagos, Nigeria',
              verified: true
            },
            relevance_score: 87,
            created_at: '2024-01-15T05:00:00Z'
          }
        ];

        setSearchResults(mockResults);
        setIsLoading(false);
      }, 1000);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  // Generate suggestions based on search query
  useEffect(() => {
    if (searchQuery.length > 1) {
      const mockSuggestions = [
        `${searchQuery} players`,
        `${searchQuery} venues`,
        `${searchQuery} tournaments`,
        `${searchQuery} challenges`,
        `${searchQuery} crews`
      ];
      setSuggestions(mockSuggestions);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query && !recentSearches.includes(query)) {
      setRecentSearches(prev => [query, ...prev.slice(0, 9)]);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowSuggestions(false);
    searchInputRef.current?.focus();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'user': return <User className="w-4 h-4 text-blue-600" />;
      case 'venue': return <Building className="w-4 h-4 text-green-600" />;
      case 'post': return <MessageSquare className="w-4 h-4 text-purple-600" />;
      case 'challenge': return <Target className="w-4 h-4 text-orange-600" />;
      case 'tournament': return <Trophy className="w-4 h-4 text-yellow-600" />;
      case 'crew': return <Users className="w-4 h-4 text-indigo-600" />;
      default: return <Search className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'user': return 'bg-blue-100 text-blue-800';
      case 'venue': return 'bg-green-100 text-green-800';
      case 'post': return 'bg-purple-100 text-purple-800';
      case 'challenge': return 'bg-orange-100 text-orange-800';
      case 'tournament': return 'bg-yellow-100 text-yellow-800';
      case 'crew': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const filteredResults = searchResults.filter(result => {
    if (activeTab === 'all') return true;
    return result.type === activeTab.slice(0, -1); // Remove 's' from plural
  });

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Search className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Search</h1>
                <p className="text-sm text-gray-500">Find users, venues, posts, and more</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 ${
                  showFilters 
                    ? 'border-green-500 text-green-700 bg-green-50' 
                    : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="relative mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search for users, venues, posts, challenges..."
              className="w-full pl-12 pr-12 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
              >
                <div className="p-2">
                  <div className="text-xs font-medium text-gray-500 mb-2">Suggestions</div>
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearch(suggestion)}
                      className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white rounded-lg shadow-sm border p-6 mb-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    multiple
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: Array.from(e.target.selectedOptions, option => option.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="user">Users</option>
                    <option value="venue">Venues</option>
                    <option value="post">Posts</option>
                    <option value="challenge">Challenges</option>
                    <option value="tournament">Tournaments</option>
                    <option value="crew">Crews</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                    placeholder="Enter location"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Distance (km)</label>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={filters.distance}
                    onChange={(e) => setFilters({ ...filters, distance: parseInt(e.target.value) })}
                    className="w-full"
                  />
                  <div className="text-sm text-gray-500">{filters.distance} km</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                  <select
                    value={filters.rating}
                    onChange={(e) => setFilters({ ...filters, rating: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value={0}>Any Rating</option>
                    <option value={1}>1+ Stars</option>
                    <option value={2}>2+ Stars</option>
                    <option value={3}>3+ Stars</option>
                    <option value={4}>4+ Stars</option>
                    <option value={5}>5 Stars</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {[
                { key: 'all', label: 'All', count: searchResults.length },
                { key: 'users', label: 'Users', count: searchResults.filter(r => r.type === 'user').length },
                { key: 'venues', label: 'Venues', count: searchResults.filter(r => r.type === 'venue').length },
                { key: 'posts', label: 'Posts', count: searchResults.filter(r => r.type === 'post').length },
                { key: 'challenges', label: 'Challenges', count: searchResults.filter(r => r.type === 'challenge').length },
                { key: 'tournaments', label: 'Tournaments', count: searchResults.filter(r => r.type === 'tournament').length },
                { key: 'crews', label: 'Crews', count: searchResults.filter(r => r.type === 'crew').length }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.key
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                    activeTab === tab.key
                      ? 'bg-green-100 text-green-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Search Results */}
        {(isLoading || searchLoading) ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
              <p className="text-gray-600">Searching...</p>
            </div>
          </div>
        ) : searchQuery ? (
          <div className="space-y-4">
            {filteredResults.map((result) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    {result.image && (
                      <img
                        src={result.image}
                        alt={result.title}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="flex items-center space-x-2">
                          {getTypeIcon(result.type)}
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(result.type)}`}>
                            {result.type}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400" />
                          <span className="text-sm text-gray-600">{result.relevance_score}% match</span>
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{result.title}</h3>
                      <p className="text-gray-600 text-sm mb-2">{result.subtitle}</p>
                      {result.description && (
                        <p className="text-gray-500 text-sm mb-3">{result.description}</p>
                      )}
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{formatDate(result.created_at)}</span>
                          </div>
                          {result.metadata.location && (
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4" />
                              <span>{result.metadata.location}</span>
                            </div>
                          )}
                        </div>
                        <button className="text-green-600 hover:text-green-800">
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Searches */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Searches</h2>
              <div className="space-y-2">
                {recentSearches.map((search, index) => (
                  <button
                    key={index}
                    onClick={() => handleSearch(search)}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded flex items-center space-x-2"
                  >
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{search}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Popular Searches */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Popular Searches</h2>
              <div className="space-y-2">
                {popularSearches.map((search, index) => (
                  <button
                    key={index}
                    onClick={() => handleSearch(search)}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded flex items-center space-x-2"
                  >
                    <TrendUp className="w-4 h-4 text-gray-400" />
                    <span>{search}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchFunctionality;
