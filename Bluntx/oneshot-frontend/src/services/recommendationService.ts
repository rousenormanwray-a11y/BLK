import { apiService } from './api';

export interface Recommendation {
  id: string;
  type: 'player' | 'venue' | 'tournament' | 'challenge' | 'crew';
  title: string;
  subtitle: string;
  description: string;
  image?: string;
  score: number;
  reason: string;
  metadata: Record<string, any>;
}

export interface RecommendationFilters {
  location?: {
    lat: number;
    lng: number;
    radius: number;
  };
  skillLevel?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  interests?: string[];
  budget?: {
    min: number;
    max: number;
  };
  timePreference?: 'morning' | 'afternoon' | 'evening' | 'night';
  availability?: string[];
}

export class RecommendationService {
  private static instance: RecommendationService;
  private userPreferences: Record<string, any> = {};
  private recommendationCache: Map<string, Recommendation[]> = new Map();

  public static getInstance(): RecommendationService {
    if (!RecommendationService.instance) {
      RecommendationService.instance = new RecommendationService();
    }
    return RecommendationService.instance;
  }

  /**
   * Get personalized recommendations for a user
   */
  public async getRecommendations(
    userId: string,
    type?: string,
    filters?: RecommendationFilters,
    limit: number = 10
  ): Promise<Recommendation[]> {
    const cacheKey = `${userId}-${type || 'all'}-${JSON.stringify(filters || {})}`;
    
    // Check cache first
    if (this.recommendationCache.has(cacheKey)) {
      const cached = this.recommendationCache.get(cacheKey);
      if (cached) {
        return cached.slice(0, limit);
      }
    }

    try {
      const response = await apiService.get('/recommendations', {
        params: {
          user_id: userId,
          type,
          ...filters,
          limit
        }
      });

      const recommendations: Recommendation[] = response.data?.recommendations || [];
      
      // Cache recommendations for 5 minutes
      this.recommendationCache.set(cacheKey, recommendations);
      setTimeout(() => {
        this.recommendationCache.delete(cacheKey);
      }, 5 * 60 * 1000);

      return recommendations;
    } catch (error) {
      console.error('Failed to get recommendations:', error);
      return this.getFallbackRecommendations(type, limit);
    }
  }

  /**
   * Get player recommendations based on skill level and location
   */
  public async getPlayerRecommendations(
    userId: string,
    filters?: RecommendationFilters,
    limit: number = 5
  ): Promise<Recommendation[]> {
    return this.getRecommendations(userId, 'player', filters, limit);
  }

  /**
   * Get venue recommendations based on location and preferences
   */
  public async getVenueRecommendations(
    userId: string,
    filters?: RecommendationFilters,
    limit: number = 5
  ): Promise<Recommendation[]> {
    return this.getRecommendations(userId, 'venue', filters, limit);
  }

  /**
   * Get tournament recommendations based on skill level and schedule
   */
  public async getTournamentRecommendations(
    userId: string,
    filters?: RecommendationFilters,
    limit: number = 5
  ): Promise<Recommendation[]> {
    return this.getRecommendations(userId, 'tournament', filters, limit);
  }

  /**
   * Get challenge recommendations based on skill level and stakes
   */
  public async getChallengeRecommendations(
    userId: string,
    filters?: RecommendationFilters,
    limit: number = 5
  ): Promise<Recommendation[]> {
    return this.getRecommendations(userId, 'challenge', filters, limit);
  }

  /**
   * Get crew recommendations based on interests and activity level
   */
  public async getCrewRecommendations(
    userId: string,
    filters?: RecommendationFilters,
    limit: number = 5
  ): Promise<Recommendation[]> {
    return this.getRecommendations(userId, 'crew', filters, limit);
  }

  /**
   * Update user preferences for better recommendations
   */
  public async updateUserPreferences(
    userId: string,
    preferences: Record<string, any>
  ): Promise<void> {
    try {
      await apiService.post('/recommendations/preferences', {
        user_id: userId,
        preferences
      });
      
      this.userPreferences = { ...this.userPreferences, ...preferences };
      
      // Clear cache to get fresh recommendations
      this.clearCache();
    } catch (error) {
      console.error('Failed to update user preferences:', error);
    }
  }

  /**
   * Get recommendation explanation
   */
  public getRecommendationExplanation(recommendation: Recommendation): string {
    const reasons = {
      'skill_match': 'Matches your skill level',
      'location_nearby': 'Close to your location',
      'popular': 'Popular among players like you',
      'trending': 'Trending in your area',
      'similar_interests': 'Matches your interests',
      'schedule_match': 'Fits your schedule',
      'budget_friendly': 'Within your budget',
      'highly_rated': 'Highly rated by other players',
      'new_venue': 'New venue in your area',
      'skill_gap': 'Good for skill development',
      'social_match': 'Good for meeting new people',
      'competitive': 'Good for competitive play'
    };

    return reasons[recommendation.reason as keyof typeof reasons] || 'Recommended for you';
  }

  /**
   * Get fallback recommendations when API fails
   */
  private getFallbackRecommendations(type?: string, limit: number = 10): Recommendation[] {
    const fallbackRecommendations: Recommendation[] = [
      {
        id: 'fallback-1',
        type: 'venue',
        title: 'Lagos Pool Hall',
        subtitle: 'Victoria Island, Lagos',
        description: 'Premium pool hall with 12 tables and professional equipment',
        score: 0.8,
        reason: 'popular',
        metadata: {
          tables: 12,
          rating: 4.5,
          distance: 2.3
        }
      },
      {
        id: 'fallback-2',
        type: 'tournament',
        title: 'Weekly Championship',
        subtitle: 'Every Saturday',
        description: 'Weekly tournament with ₦50,000 prize pool',
        score: 0.7,
        reason: 'trending',
        metadata: {
          prize_pool: 50000,
          participants: 32,
          entry_fee: 2000
        }
      },
      {
        id: 'fallback-3',
        type: 'player',
        title: 'PoolMaster2024',
        subtitle: 'Rank #15',
        description: 'Experienced player looking for challenges',
        score: 0.6,
        reason: 'skill_match',
        metadata: {
          rank: 15,
          level: 25,
          wins: 150
        }
      }
    ];

    if (type) {
      return fallbackRecommendations
        .filter(rec => rec.type === type)
        .slice(0, limit);
    }

    return fallbackRecommendations.slice(0, limit);
  }

  /**
   * Clear recommendation cache
   */
  public clearCache(): void {
    this.recommendationCache.clear();
  }

  /**
   * Get user preferences
   */
  public getUserPreferences(): Record<string, any> {
    return { ...this.userPreferences };
  }

  /**
   * Set user preferences locally
   */
  public setUserPreferences(preferences: Record<string, any>): void {
    this.userPreferences = { ...this.userPreferences, ...preferences };
  }

  /**
   * Get recommendation categories
   */
  public getRecommendationCategories(): Array<{
    type: string;
    label: string;
    description: string;
    icon: string;
  }> {
    return [
      {
        type: 'player',
        label: 'Players',
        description: 'Find players to challenge',
        icon: '👤'
      },
      {
        type: 'venue',
        label: 'Venues',
        description: 'Discover great pool halls',
        icon: '🏢'
      },
      {
        type: 'tournament',
        label: 'Tournaments',
        description: 'Join competitive tournaments',
        icon: '🏆'
      },
      {
        type: 'challenge',
        label: 'Challenges',
        description: 'Accept exciting challenges',
        icon: '🎯'
      },
      {
        type: 'crew',
        label: 'Crews',
        description: 'Join active crews',
        icon: '👥'
      }
    ];
  }
}
