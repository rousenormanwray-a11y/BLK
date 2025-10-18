import { apiService } from './api';

export interface SubscriptionTier {
  id: string;
  name: 'free' | 'pro' | 'elite';
  displayName: string;
  price: number; // in kobo (₦)
  billingCycle: 'monthly' | 'yearly';
  features: SubscriptionFeature[];
  isPopular?: boolean;
  description: string;
  maxChallengesPerDay?: number;
  maxCrewMembers?: number;
  maxFeedPosts?: number;
  prioritySupport?: boolean;
  advancedAnalytics?: boolean;
  customThemes?: boolean;
  voiceEffects?: boolean;
  profileCustomization?: boolean;
  boostCredits?: number;
  insuranceCoverage?: number;
  earlyAccess?: boolean;
  exclusiveTournaments?: boolean;
  adFree?: boolean;
}

export interface SubscriptionFeature {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'core' | 'premium' | 'elite' | 'exclusive';
  isIncluded: boolean;
  limit?: number;
  unlimited?: boolean;
}

export interface UserSubscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  status: 'active' | 'cancelled' | 'expired' | 'pending' | 'past_due';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  paymentMethod: string;
  nextBillingDate?: string;
  cancellationDate?: string;
  features: {
    [key: string]: {
      isActive: boolean;
      usage: number;
      limit?: number;
      resetDate?: string;
    };
  };
  usage: {
    challengesToday: number;
    crewMembers: number;
    feedPosts: number;
    boostCreditsUsed: number;
    voiceEffectsUsed: number;
  };
}

export interface SubscriptionPayment {
  id: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentMethod: string;
  transactionId?: string;
  createdAt: string;
  completedAt?: string;
  failureReason?: string;
}

export interface SubscriptionHistory {
  id: string;
  userId: string;
  tier: string;
  status: string;
  startDate: string;
  endDate: string;
  amount: number;
  paymentMethod: string;
  createdAt: string;
}

class SubscriptionService {
  private readonly SUBSCRIPTION_TIERS: SubscriptionTier[] = [
    {
      id: 'free',
      name: 'free',
      displayName: 'Free',
      price: 0,
      billingCycle: 'monthly',
      description: 'Perfect for casual players',
      features: [
        {
          id: 'basic_challenges',
          name: 'Basic Challenges',
          description: 'Up to 5 challenges per day',
          icon: 'GameController',
          category: 'core',
          isIncluded: true,
          limit: 5
        },
        {
          id: 'basic_crew',
          name: 'Basic Crew',
          description: 'Up to 10 crew members',
          icon: 'Users',
          category: 'core',
          isIncluded: true,
          limit: 10
        },
        {
          id: 'basic_feed',
          name: 'Basic Feed',
          description: 'Up to 3 posts per day',
          icon: 'ChatCircle',
          category: 'core',
          isIncluded: true,
          limit: 3
        },
        {
          id: 'basic_analytics',
          name: 'Basic Analytics',
          description: 'Basic match statistics',
          icon: 'ChartBar',
          category: 'core',
          isIncluded: true
        }
      ],
      maxChallengesPerDay: 5,
      maxCrewMembers: 10,
      maxFeedPosts: 3,
      prioritySupport: false,
      advancedAnalytics: false,
      customThemes: false,
      voiceEffects: false,
      profileCustomization: false,
      boostCredits: 0,
      insuranceCoverage: 0,
      earlyAccess: false,
      exclusiveTournaments: false,
      adFree: false
    },
    {
      id: 'pro',
      name: 'pro',
      displayName: 'Pro',
      price: 200000, // ₦2,000 in kobo
      billingCycle: 'monthly',
      description: 'For serious players who want more',
      isPopular: true,
      features: [
        {
          id: 'unlimited_challenges',
          name: 'Unlimited Challenges',
          description: 'Unlimited daily challenges',
          icon: 'GameController',
          category: 'premium',
          isIncluded: true,
          unlimited: true
        },
        {
          id: 'pro_crew',
          name: 'Pro Crew',
          description: 'Up to 50 crew members',
          icon: 'Users',
          category: 'premium',
          isIncluded: true,
          limit: 50
        },
        {
          id: 'pro_feed',
          name: 'Pro Feed',
          description: 'Unlimited feed posts',
          icon: 'ChatCircle',
          category: 'premium',
          isIncluded: true,
          unlimited: true
        },
        {
          id: 'advanced_analytics',
          name: 'Advanced Analytics',
          description: 'Detailed performance insights',
          icon: 'ChartBar',
          category: 'premium',
          isIncluded: true
        },
        {
          id: 'custom_themes',
          name: 'Custom Themes',
          description: 'Access to premium themes',
          icon: 'Palette',
          category: 'premium',
          isIncluded: true
        },
        {
          id: 'voice_effects',
          name: 'Voice Effects',
          description: '10 voice effects per month',
          icon: 'Microphone',
          category: 'premium',
          isIncluded: true,
          limit: 10
        },
        {
          id: 'profile_customization',
          name: 'Profile Customization',
          description: 'Enhanced profile features',
          icon: 'User',
          category: 'premium',
          isIncluded: true
        },
        {
          id: 'boost_credits',
          name: 'Boost Credits',
          description: '5 boost credits per month',
          icon: 'Rocket',
          category: 'premium',
          isIncluded: true,
          limit: 5
        },
        {
          id: 'priority_support',
          name: 'Priority Support',
          description: 'Faster customer support',
          icon: 'Headset',
          category: 'premium',
          isIncluded: true
        }
      ],
      maxChallengesPerDay: -1, // unlimited
      maxCrewMembers: 50,
      maxFeedPosts: -1, // unlimited
      prioritySupport: true,
      advancedAnalytics: true,
      customThemes: true,
      voiceEffects: true,
      profileCustomization: true,
      boostCredits: 5,
      insuranceCoverage: 0,
      earlyAccess: false,
      exclusiveTournaments: false,
      adFree: true
    },
    {
      id: 'elite',
      name: 'elite',
      displayName: 'Elite',
      price: 500000, // ₦5,000 in kobo
      billingCycle: 'monthly',
      description: 'For champions who demand the best',
      features: [
        {
          id: 'unlimited_challenges',
          name: 'Unlimited Challenges',
          description: 'Unlimited daily challenges',
          icon: 'GameController',
          category: 'elite',
          isIncluded: true,
          unlimited: true
        },
        {
          id: 'elite_crew',
          name: 'Elite Crew',
          description: 'Unlimited crew members',
          icon: 'Users',
          category: 'elite',
          isIncluded: true,
          unlimited: true
        },
        {
          id: 'elite_feed',
          name: 'Elite Feed',
          description: 'Unlimited feed posts',
          icon: 'ChatCircle',
          category: 'elite',
          isIncluded: true,
          unlimited: true
        },
        {
          id: 'premium_analytics',
          name: 'Premium Analytics',
          description: 'Advanced performance insights',
          icon: 'ChartBar',
          category: 'elite',
          isIncluded: true
        },
        {
          id: 'all_themes',
          name: 'All Themes',
          description: 'Access to all themes',
          icon: 'Palette',
          category: 'elite',
          isIncluded: true
        },
        {
          id: 'unlimited_voice_effects',
          name: 'Unlimited Voice Effects',
          description: 'Unlimited voice effects',
          icon: 'Microphone',
          category: 'elite',
          isIncluded: true,
          unlimited: true
        },
        {
          id: 'premium_profile',
          name: 'Premium Profile',
          description: 'Full profile customization',
          icon: 'User',
          category: 'elite',
          isIncluded: true
        },
        {
          id: 'elite_boost_credits',
          name: 'Elite Boost Credits',
          description: '20 boost credits per month',
          icon: 'Rocket',
          category: 'elite',
          isIncluded: true,
          limit: 20
        },
        {
          id: 'insurance_coverage',
          name: 'MatchGuard Insurance',
          description: '50% match insurance coverage',
          icon: 'Shield',
          category: 'elite',
          isIncluded: true,
          limit: 50
        },
        {
          id: 'early_access',
          name: 'Early Access',
          description: 'Early access to new features',
          icon: 'Clock',
          category: 'exclusive',
          isIncluded: true
        },
        {
          id: 'exclusive_tournaments',
          name: 'Exclusive Tournaments',
          description: 'Access to Elite tournaments',
          icon: 'Trophy',
          category: 'exclusive',
          isIncluded: true
        },
        {
          id: 'vip_support',
          name: 'VIP Support',
          description: '24/7 priority support',
          icon: 'Headset',
          category: 'exclusive',
          isIncluded: true
        }
      ],
      maxChallengesPerDay: -1, // unlimited
      maxCrewMembers: -1, // unlimited
      maxFeedPosts: -1, // unlimited
      prioritySupport: true,
      advancedAnalytics: true,
      customThemes: true,
      voiceEffects: true,
      profileCustomization: true,
      boostCredits: 20,
      insuranceCoverage: 50,
      earlyAccess: true,
      exclusiveTournaments: true,
      adFree: true
    }
  ];

  /**
   * Get all available subscription tiers
   */
  getSubscriptionTiers(): SubscriptionTier[] {
    return this.SUBSCRIPTION_TIERS;
  }

  /**
   * Get subscription tier by ID
   */
  getSubscriptionTier(tierId: string): SubscriptionTier | undefined {
    return this.SUBSCRIPTION_TIERS.find(tier => tier.id === tierId);
  }

  /**
   * Get user's current subscription
   */
  async getUserSubscription(): Promise<UserSubscription | null> {
    try {
      const response = await apiService.request('/subscription/current');
      if (response.success) {
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user subscription:', error);
      return null;
    }
  }

  /**
   * Subscribe to a tier
   */
  async subscribeToTier(
    tierId: string,
    paymentMethod: string,
    billingCycle: 'monthly' | 'yearly' = 'monthly'
  ): Promise<{
    success: boolean;
    subscriptionId?: string;
    paymentUrl?: string;
    message?: string;
  }> {
    try {
      const response = await apiService.request('/subscription/subscribe', {
        method: 'POST',
        body: JSON.stringify({
          tierId,
          paymentMethod,
          billingCycle
        })
      });

      return response;
    } catch (error) {
      console.error('Error subscribing to tier:', error);
      throw error;
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(
    subscriptionId: string,
    reason?: string
  ): Promise<{
    success: boolean;
    message?: string;
    cancellationDate?: string;
  }> {
    try {
      const response = await apiService.request(`/subscription/${subscriptionId}/cancel`, {
        method: 'PUT',
        body: JSON.stringify({ reason })
      });

      return response;
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      throw error;
    }
  }

  /**
   * Update subscription (upgrade/downgrade)
   */
  async updateSubscription(
    subscriptionId: string,
    newTierId: string,
    immediate: boolean = false
  ): Promise<{
    success: boolean;
    message?: string;
    newSubscription?: UserSubscription;
  }> {
    try {
      const response = await apiService.request(`/subscription/${subscriptionId}/update`, {
        method: 'PUT',
        body: JSON.stringify({
          newTierId,
          immediate
        })
      });

      return response;
    } catch (error) {
      console.error('Error updating subscription:', error);
      throw error;
    }
  }

  /**
   * Get subscription history
   */
  async getSubscriptionHistory(): Promise<SubscriptionHistory[]> {
    try {
      const response = await apiService.request('/subscription/history');
      if (response.success) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('Error fetching subscription history:', error);
      return [];
    }
  }

  /**
   * Get subscription payments
   */
  async getSubscriptionPayments(
    subscriptionId: string
  ): Promise<SubscriptionPayment[]> {
    try {
      const response = await apiService.request(`/subscription/${subscriptionId}/payments`);
      if (response.success) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('Error fetching subscription payments:', error);
      return [];
    }
  }

  /**
   * Check if user has access to a feature
   */
  async hasFeatureAccess(featureId: string): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription();
      if (!subscription) return false;

      const feature = subscription.features[featureId];
      return feature ? feature.isActive : false;
    } catch (error) {
      console.error('Error checking feature access:', error);
      return false;
    }
  }

  /**
   * Get feature usage
   */
  async getFeatureUsage(featureId: string): Promise<{
    usage: number;
    limit?: number;
    unlimited: boolean;
    resetDate?: string;
  }> {
    try {
      const subscription = await this.getUserSubscription();
      if (!subscription) {
        return { usage: 0, unlimited: false };
      }

      const feature = subscription.features[featureId];
      if (!feature) {
        return { usage: 0, unlimited: false };
      }

      return {
        usage: feature.usage,
        limit: feature.limit,
        unlimited: !feature.limit,
        resetDate: feature.resetDate
      };
    } catch (error) {
      console.error('Error getting feature usage:', error);
      return { usage: 0, unlimited: false };
    }
  }

  /**
   * Check if user can perform an action
   */
  async canPerformAction(action: string): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription();
      if (!subscription) return false;

      const tier = this.getSubscriptionTier(subscription.tier.name);
      if (!tier) return false;

      switch (action) {
        case 'create_challenge':
          if (tier.maxChallengesPerDay === -1) return true;
          return subscription.usage.challengesToday < tier.maxChallengesPerDay;
        
        case 'add_crew_member':
          if (tier.maxCrewMembers === -1) return true;
          return subscription.usage.crewMembers < tier.maxCrewMembers;
        
        case 'create_feed_post':
          if (tier.maxFeedPosts === -1) return true;
          return subscription.usage.feedPosts < tier.maxFeedPosts;
        
        case 'use_voice_effect':
          return tier.voiceEffects && subscription.usage.voiceEffectsUsed < (tier.voiceEffects ? 10 : 0);
        
        case 'use_boost':
          return subscription.usage.boostCreditsUsed < tier.boostCredits;
        
        case 'access_advanced_analytics':
          return tier.advancedAnalytics;
        
        case 'access_custom_themes':
          return tier.customThemes;
        
        case 'access_early_features':
          return tier.earlyAccess;
        
        case 'join_elite_tournaments':
          return tier.exclusiveTournaments;
        
        default:
          return false;
      }
    } catch (error) {
      console.error('Error checking action permission:', error);
      return false;
    }
  }

  /**
   * Get upgrade benefits for a tier
   */
  getUpgradeBenefits(currentTier: string, targetTier: string): string[] {
    const current = this.getSubscriptionTier(currentTier);
    const target = this.getSubscriptionTier(targetTier);
    
    if (!current || !target) return [];

    const benefits: string[] = [];
    
    // Compare features
    target.features.forEach(targetFeature => {
      const currentFeature = current.features.find(f => f.id === targetFeature.id);
      
      if (!currentFeature || !currentFeature.isIncluded) {
        benefits.push(targetFeature.description);
      } else if (targetFeature.limit && currentFeature.limit) {
        if (targetFeature.limit > currentFeature.limit) {
          benefits.push(`Increased ${targetFeature.name} limit to ${targetFeature.limit}`);
        }
      } else if (targetFeature.unlimited && !currentFeature.unlimited) {
        benefits.push(`Unlimited ${targetFeature.name}`);
      }
    });

    return benefits;
  }

  /**
   * Format price for display
   */
  formatPrice(priceInKobo: number): string {
    const naira = priceInKobo / 100;
    return `₦${naira.toLocaleString()}`;
  }

  /**
   * Get tier display color
   */
  getTierColor(tierName: string): string {
    const colors = {
      'free': 'text-oneshot-text-muted',
      'pro': 'text-oneshot-primary',
      'elite': 'text-oneshot-warning'
    };
    return colors[tierName as keyof typeof colors] || 'text-oneshot-text-muted';
  }

  /**
   * Get tier badge variant
   */
  getTierBadgeVariant(tierName: string): 'default' | 'primary' | 'warning' | 'success' {
    const variants = {
      'free': 'default' as const,
      'pro': 'primary' as const,
      'elite': 'warning' as const
    };
    return variants[tierName as keyof typeof variants] || 'default';
  }

  /**
   * Calculate savings for yearly billing
   */
  calculateYearlySavings(monthlyPrice: number): number {
    const yearlyPrice = monthlyPrice * 12;
    const savings = yearlyPrice * 0.2; // 20% discount
    return savings;
  }

  /**
   * Get subscription status color
   */
  getSubscriptionStatusColor(status: string): string {
    const colors = {
      'active': 'text-oneshot-success',
      'cancelled': 'text-oneshot-danger',
      'expired': 'text-oneshot-warning',
      'pending': 'text-oneshot-info',
      'past_due': 'text-oneshot-danger'
    };
    return colors[status as keyof typeof colors] || 'text-oneshot-text-muted';
  }

  /**
   * Get days until renewal
   */
  getDaysUntilRenewal(endDate: string): number {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  /**
   * Check if subscription is expiring soon
   */
  isSubscriptionExpiringSoon(endDate: string, daysThreshold: number = 7): boolean {
    return this.getDaysUntilRenewal(endDate) <= daysThreshold;
  }
}

export const subscriptionService = new SubscriptionService();
export default subscriptionService;
