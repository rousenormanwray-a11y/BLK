import { apiService } from './api';

export interface SearchResult {
  id: string;
  type: 'user' | 'venue' | 'tournament' | 'challenge' | 'crew';
  title: string;
  subtitle: string;
  description?: string;
  image?: string;
  metadata: Record<string, any>;
  relevanceScore: number;
  category: string;
}

export interface SearchFilters {
  type?: string[];
  location?: {
    lat: number;
    lng: number;
    radius: number;
  };
  dateRange?: {
    start: string;
    end: string;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  status?: string[];
  tags?: string[];
}

export interface SearchSuggestion {
  text: string;
  type: 'recent' | 'popular' | 'autocomplete';
  count?: number;
}

export class GlobalSearchService {
  private static instance: GlobalSearchService;
  private searchHistory: string[] = [];
  private popularSearches: string[] = [];

  public static getInstance(): GlobalSearchService {
    if (!GlobalSearchService.instance) {
      GlobalSearchService.instance = new GlobalSearchService();
    }
    return GlobalSearchService.instance;
  }

  /**
   * Perform global search across all entities
   */
  public async search(
    query: string,
    filters?: SearchFilters,
    limit: number = 20
  ): Promise<SearchResult[]> {
    if (!query.trim()) {
      return [];
    }

    try {
      // Add to search history
      this.addToSearchHistory(query);

      // Perform parallel searches across all entities
      const [users, venues, tournaments, challenges, crews] = await Promise.all([
        this.searchUsers(query, filters, limit),
        this.searchVenues(query, filters, limit),
        this.searchTournaments(query, filters, limit),
        this.searchChallenges(query, filters, limit),
        this.searchCrews(query, filters, limit)
      ]);

      // Combine and rank results
      const allResults = [...users, ...venues, ...tournaments, ...challenges, ...crews];
      
      // Sort by relevance score
      allResults.sort((a, b) => b.relevanceScore - a.relevanceScore);

      return allResults.slice(0, limit);
    } catch (error) {
      console.error('Global search failed:', error);
      return [];
    }
  }

  /**
   * Get search suggestions based on query
   */
  public async getSuggestions(query: string, limit: number = 10): Promise<SearchSuggestion[]> {
    if (!query.trim()) {
      return this.getPopularSearches(limit);
    }

    try {
      const response = await apiService.get('/search/suggestions', {
        params: { q: query, limit }
      });

      const suggestions: SearchSuggestion[] = response.data?.suggestions || [];
      
      // Add recent searches that match
      const recentMatches = this.searchHistory
        .filter(term => term.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 3)
        .map(term => ({ text: term, type: 'recent' as const }));

      return [...recentMatches, ...suggestions].slice(0, limit);
    } catch (error) {
      console.error('Failed to get search suggestions:', error);
      return this.getPopularSearches(limit);
    }
  }

  /**
   * Search users
   */
  private async searchUsers(
    query: string,
    filters?: SearchFilters,
    limit: number = 5
  ): Promise<SearchResult[]> {
    try {
      const response = await apiService.get('/search/users', {
        params: { 
          q: query, 
          limit,
          ...(filters?.location && {
            lat: filters.location.lat,
            lng: filters.location.lng,
            radius: filters.location.radius
          })
        }
      });

      return response.data?.users?.map((user: any) => ({
        id: user.id,
        type: 'user' as const,
        title: user.nickname || user.name,
        subtitle: user.rank ? `Rank #${user.rank}` : 'Player',
        description: user.bio || `Level ${user.level} • ${user.total_wins} wins`,
        image: user.avatar,
        metadata: {
          rank: user.rank,
          level: user.level,
          wins: user.total_wins,
          crew: user.crew?.name,
          location: user.location
        },
        relevanceScore: this.calculateRelevanceScore(query, user.nickname || user.name, user.bio),
        category: 'Players'
      })) || [];
    } catch (error) {
      console.error('User search failed:', error);
      return [];
    }
  }

  /**
   * Search venues
   */
  private async searchVenues(
    query: string,
    filters?: SearchFilters,
    limit: number = 5
  ): Promise<SearchResult[]> {
    try {
      const response = await apiService.get('/search/venues', {
        params: { 
          q: query, 
          limit,
          ...(filters?.location && {
            lat: filters.location.lat,
            lng: filters.location.lng,
            radius: filters.location.radius
          }),
          ...(filters?.priceRange && {
            min_price: filters.priceRange.min,
            max_price: filters.priceRange.max
          })
        }
      });

      return response.data?.venues?.map((venue: any) => ({
        id: venue.id,
        type: 'venue' as const,
        title: venue.name,
        subtitle: venue.address,
        description: `${venue.total_tables} tables • ${venue.rating || 'N/A'}★ • ${venue.distance ? `${venue.distance.toFixed(1)}km away` : ''}`,
        image: venue.images?.[0],
        metadata: {
          tables: venue.total_tables,
          rating: venue.rating,
          distance: venue.distance,
          price_range: venue.price_range,
          amenities: venue.amenities
        },
        relevanceScore: this.calculateRelevanceScore(query, venue.name, venue.description),
        category: 'Venues'
      })) || [];
    } catch (error) {
      console.error('Venue search failed:', error);
      return [];
    }
  }

  /**
   * Search tournaments
   */
  private async searchTournaments(
    query: string,
    filters?: SearchFilters,
    limit: number = 5
  ): Promise<SearchResult[]> {
    try {
      const response = await apiService.get('/search/tournaments', {
        params: { 
          q: query, 
          limit,
          ...(filters?.dateRange && {
            start_date: filters.dateRange.start,
            end_date: filters.dateRange.end
          }),
          ...(filters?.status && {
            status: filters.status.join(',')
          })
        }
      });

      return response.data?.tournaments?.map((tournament: any) => ({
        id: tournament.id,
        type: 'tournament' as const,
        title: tournament.name,
        subtitle: tournament.venue?.name || 'Location TBD',
        description: `${tournament.participants_count}/${tournament.max_participants} players • ${tournament.prize_pool ? `₦${tournament.prize_pool.toLocaleString()} prize` : 'Free entry'}`,
        image: tournament.banner_image,
        metadata: {
          status: tournament.status,
          participants: tournament.participants_count,
          max_participants: tournament.max_participants,
          prize_pool: tournament.prize_pool,
          entry_fee: tournament.entry_fee,
          start_date: tournament.start_date,
          venue: tournament.venue
        },
        relevanceScore: this.calculateRelevanceScore(query, tournament.name, tournament.description),
        category: 'Tournaments'
      })) || [];
    } catch (error) {
      console.error('Tournament search failed:', error);
      return [];
    }
  }

  /**
   * Search challenges
   */
  private async searchChallenges(
    query: string,
    filters?: SearchFilters,
    limit: number = 5
  ): Promise<SearchResult[]> {
    try {
      const response = await apiService.get('/search/challenges', {
        params: { 
          q: query, 
          limit,
          ...(filters?.status && {
            status: filters.status.join(',')
          })
        }
      });

      return response.data?.challenges?.map((challenge: any) => ({
        id: challenge.id,
        type: 'challenge' as const,
        title: `${challenge.challenger?.nickname} vs ${challenge.opponent?.nickname}`,
        subtitle: `₦${challenge.stake_amount.toLocaleString()} stake`,
        description: `${challenge.type} challenge • ${challenge.status} • ${challenge.venue?.name || 'Location TBD'}`,
        image: challenge.challenger?.avatar,
        metadata: {
          stake_amount: challenge.stake_amount,
          type: challenge.type,
          status: challenge.status,
          challenger: challenge.challenger,
          opponent: challenge.opponent,
          venue: challenge.venue,
          created_at: challenge.created_at
        },
        relevanceScore: this.calculateRelevanceScore(
          query, 
          `${challenge.challenger?.nickname} ${challenge.opponent?.nickname}`, 
          challenge.description
        ),
        category: 'Challenges'
      })) || [];
    } catch (error) {
      console.error('Challenge search failed:', error);
      return [];
    }
  }

  /**
   * Search crews
   */
  private async searchCrews(
    query: string,
    filters?: SearchFilters,
    limit: number = 5
  ): Promise<SearchResult[]> {
    try {
      const response = await apiService.get('/search/crews', {
        params: { q: query, limit }
      });

      return response.data?.crews?.map((crew: any) => ({
        id: crew.id,
        type: 'crew' as const,
        title: crew.name,
        subtitle: `${crew.members_count} members`,
        description: crew.description || `Crew level ${crew.level} • ${crew.total_wins} wins`,
        image: crew.avatar,
        metadata: {
          members_count: crew.members_count,
          level: crew.level,
          wins: crew.total_wins,
          description: crew.description,
          is_public: crew.is_public
        },
        relevanceScore: this.calculateRelevanceScore(query, crew.name, crew.description),
        category: 'Crews'
      })) || [];
    } catch (error) {
      console.error('Crew search failed:', error);
      return [];
    }
  }

  /**
   * Calculate relevance score for search results
   */
  private calculateRelevanceScore(query: string, title: string, description?: string): number {
    const queryLower = query.toLowerCase();
    const titleLower = title.toLowerCase();
    const descLower = description?.toLowerCase() || '';

    let score = 0;

    // Exact title match gets highest score
    if (titleLower === queryLower) {
      score += 100;
    } else if (titleLower.includes(queryLower)) {
      score += 80;
    }

    // Description match gets medium score
    if (descLower.includes(queryLower)) {
      score += 40;
    }

    // Word boundary matches get bonus
    const titleWords = titleLower.split(/\s+/);
    const queryWords = queryLower.split(/\s+/);
    
    queryWords.forEach(queryWord => {
      titleWords.forEach(titleWord => {
        if (titleWord.startsWith(queryWord)) {
          score += 20;
        } else if (titleWord.includes(queryWord)) {
          score += 10;
        }
      });
    });

    return Math.min(score, 100);
  }

  /**
   * Add search term to history
   */
  private addToSearchHistory(query: string): void {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    // Remove if already exists
    this.searchHistory = this.searchHistory.filter(term => term !== trimmedQuery);
    
    // Add to beginning
    this.searchHistory.unshift(trimmedQuery);
    
    // Keep only last 20 searches
    this.searchHistory = this.searchHistory.slice(0, 20);
    
    // Save to localStorage
    localStorage.setItem('oneshot_search_history', JSON.stringify(this.searchHistory));
  }

  /**
   * Get popular searches
   */
  private getPopularSearches(limit: number): SearchSuggestion[] {
    return this.popularSearches.slice(0, limit).map(term => ({
      text: term,
      type: 'popular'
    }));
  }

  /**
   * Load search history from localStorage
   */
  public loadSearchHistory(): void {
    try {
      const saved = localStorage.getItem('oneshot_search_history');
      if (saved) {
        this.searchHistory = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Failed to load search history:', error);
    }
  }

  /**
   * Clear search history
   */
  public clearSearchHistory(): void {
    this.searchHistory = [];
    localStorage.removeItem('oneshot_search_history');
  }

  /**
   * Get search history
   */
  public getSearchHistory(): string[] {
    return [...this.searchHistory];
  }
}
