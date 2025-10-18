import { apiService } from './api';

export interface FeatureControl {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'monetization' | 'social' | 'gaming' | 'premium' | 'admin';
  isEnabled: boolean;
  isGlobal: boolean; // Can be enabled/disabled globally
  isUserSpecific: boolean; // Can be enabled/disabled per user
  isSubscriptionBased: boolean; // Requires subscription
  requiredSubscriptionTier?: 'pro' | 'elite';
  dependencies: string[]; // Other features this depends on
  impact: 'low' | 'medium' | 'high' | 'critical';
  lastModified: string;
  modifiedBy: string;
  settings?: {
    [key: string]: any;
  };
}

export interface FeatureUsage {
  featureId: string;
  totalUsers: number;
  activeUsers: number;
  usageRate: number;
  lastUsed: string;
  performance: {
    averageLoadTime: number;
    errorRate: number;
    successRate: number;
  };
}

export interface FeatureAnalytics {
  totalFeatures: number;
  enabledFeatures: number;
  disabledFeatures: number;
  mostUsedFeatures: Array<{
    featureId: string;
    name: string;
    usageCount: number;
    usageRate: number;
  }>;
  leastUsedFeatures: Array<{
    featureId: string;
    name: string;
    usageCount: number;
    usageRate: number;
  }>;
  categoryBreakdown: {
    [category: string]: {
      total: number;
      enabled: number;
      disabled: number;
    };
  };
}

class FeatureControlService {
  private readonly DEFAULT_FEATURES: FeatureControl[] = [
    // Core Features
    {
      id: 'user_authentication',
      name: 'User Authentication',
      description: 'User login, registration, and account management',
      category: 'core',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: [],
      impact: 'critical',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'match_system',
      name: 'Match System',
      description: 'Core match creation, joining, and management',
      category: 'core',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['user_authentication'],
      impact: 'critical',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'payment_system',
      name: 'Payment System',
      description: 'Payment processing and wallet management',
      category: 'core',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['user_authentication'],
      impact: 'critical',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },

    // Monetization Features
    {
      id: 'venue_commission',
      name: 'Venue Commission System',
      description: '10% commission system for venues with weekly payouts',
      category: 'monetization',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['match_system', 'payment_system'],
      impact: 'high',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'agent_network',
      name: 'Agent Network',
      description: 'Cash-in/cash-out agent system with 5% fees',
      category: 'monetization',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['payment_system'],
      impact: 'high',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'subscription_tiers',
      name: 'Subscription Tiers',
      description: 'Pro (₦2,000) and Elite (₦5,000) subscription system',
      category: 'monetization',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['payment_system'],
      impact: 'high',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'insurance_system',
      name: 'MatchGuard Insurance',
      description: '10-90% coverage insurance system with dynamic fees',
      category: 'monetization',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['match_system', 'payment_system'],
      impact: 'medium',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },

    // Social Features
    {
      id: 'crew_system',
      name: 'Crew System',
      description: 'User crews and team management',
      category: 'social',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['user_authentication'],
      impact: 'medium',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'feed_system',
      name: 'Social Feed',
      description: 'User posts, comments, and social interactions',
      category: 'social',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['user_authentication'],
      impact: 'medium',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'friend_system',
      name: 'Friend System',
      description: 'Friend requests, connections, and social features',
      category: 'social',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['user_authentication'],
      impact: 'medium',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },

    // Gaming Features
    {
      id: 'challenge_system',
      name: 'Challenge System',
      description: 'Player challenges and match invitations',
      category: 'gaming',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['match_system', 'user_authentication'],
      impact: 'high',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'tournament_system',
      name: 'Tournament System',
      description: 'Tournament creation, joining, and management',
      category: 'gaming',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['match_system', 'payment_system'],
      impact: 'medium',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'geofencing',
      name: 'Geofencing',
      description: 'Location-based match restrictions and venue validation',
      category: 'gaming',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['match_system'],
      impact: 'medium',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },

    // Premium Features
    {
      id: 'voice_effects',
      name: 'Voice Effects',
      description: '₦50-₦500 voice effects for celebrations',
      category: 'premium',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: true,
      isSubscriptionBased: true,
      requiredSubscriptionTier: 'pro',
      dependencies: ['subscription_tiers'],
      impact: 'low',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'boost_system',
      name: 'Boost System',
      description: 'Feed, crew, and challenge boost features',
      category: 'premium',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: true,
      isSubscriptionBased: true,
      requiredSubscriptionTier: 'pro',
      dependencies: ['subscription_tiers', 'feed_system'],
      impact: 'low',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'custom_themes',
      name: 'Custom Themes',
      description: 'Premium themes and customization options',
      category: 'premium',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: true,
      isSubscriptionBased: true,
      requiredSubscriptionTier: 'pro',
      dependencies: ['subscription_tiers'],
      impact: 'low',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'advanced_analytics',
      name: 'Advanced Analytics',
      description: 'Detailed performance insights and statistics',
      category: 'premium',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: true,
      isSubscriptionBased: true,
      requiredSubscriptionTier: 'pro',
      dependencies: ['subscription_tiers'],
      impact: 'low',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },

    // Admin Features
    {
      id: 'admin_dashboard',
      name: 'Admin Dashboard',
      description: 'Administrative controls and system management',
      category: 'admin',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['user_authentication'],
      impact: 'critical',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'venue_approval',
      name: 'Venue Approval System',
      description: 'Admin approval workflow for venue registrations',
      category: 'admin',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['venue_commission'],
      impact: 'high',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    },
    {
      id: 'fraud_detection',
      name: 'Fraud Detection',
      description: 'Automated fraud detection and prevention',
      category: 'admin',
      isEnabled: true,
      isGlobal: true,
      isUserSpecific: false,
      isSubscriptionBased: false,
      dependencies: ['payment_system', 'match_system'],
      impact: 'high',
      lastModified: new Date().toISOString(),
      modifiedBy: 'system'
    }
  ];

  /**
   * Get all feature controls
   */
  async getFeatureControls(): Promise<FeatureControl[]> {
    try {
      const response = await apiService.request('/admin/feature-controls');
      if (response.success) {
        return response.data;
      }
      return this.DEFAULT_FEATURES;
    } catch (error) {
      console.error('Error fetching feature controls:', error);
      return this.DEFAULT_FEATURES;
    }
  }

  /**
   * Update feature control
   */
  async updateFeatureControl(
    featureId: string,
    updates: {
      isEnabled?: boolean;
      settings?: { [key: string]: any };
    }
  ): Promise<boolean> {
    try {
      const response = await apiService.request(`/admin/feature-controls/${featureId}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });

      return response.success;
    } catch (error) {
      console.error('Error updating feature control:', error);
      throw error;
    }
  }

  /**
   * Toggle feature on/off
   */
  async toggleFeature(featureId: string, enabled: boolean): Promise<boolean> {
    try {
      const response = await apiService.request(`/admin/feature-controls/${featureId}/toggle`, {
        method: 'PUT',
        body: JSON.stringify({ enabled })
      });

      return response.success;
    } catch (error) {
      console.error('Error toggling feature:', error);
      throw error;
    }
  }

  /**
   * Get feature usage statistics
   */
  async getFeatureUsage(): Promise<FeatureUsage[]> {
    try {
      const response = await apiService.request('/admin/feature-usage');
      if (response.success) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('Error fetching feature usage:', error);
      return [];
    }
  }

  /**
   * Get feature analytics
   */
  async getFeatureAnalytics(): Promise<FeatureAnalytics> {
    try {
      const response = await apiService.request('/admin/feature-analytics');
      if (response.success) {
        return response.data;
      }
      return {
        totalFeatures: 0,
        enabledFeatures: 0,
        disabledFeatures: 0,
        mostUsedFeatures: [],
        leastUsedFeatures: [],
        categoryBreakdown: {}
      };
    } catch (error) {
      console.error('Error fetching feature analytics:', error);
      throw error;
    }
  }

  /**
   * Bulk update features
   */
  async bulkUpdateFeatures(updates: Array<{
    featureId: string;
    isEnabled: boolean;
  }>): Promise<boolean> {
    try {
      const response = await apiService.request('/admin/feature-controls/bulk-update', {
        method: 'PUT',
        body: JSON.stringify({ updates })
      });

      return response.success;
    } catch (error) {
      console.error('Error bulk updating features:', error);
      throw error;
    }
  }

  /**
   * Get features by category
   */
  getFeaturesByCategory(features: FeatureControl[], category: string): FeatureControl[] {
    return features.filter(feature => feature.category === category);
  }

  /**
   * Get enabled features
   */
  getEnabledFeatures(features: FeatureControl[]): FeatureControl[] {
    return features.filter(feature => feature.isEnabled);
  }

  /**
   * Get disabled features
   */
  getDisabledFeatures(features: FeatureControl[]): FeatureControl[] {
    return features.filter(feature => !feature.isEnabled);
  }

  /**
   * Get critical features
   */
  getCriticalFeatures(features: FeatureControl[]): FeatureControl[] {
    return features.filter(feature => feature.impact === 'critical');
  }

  /**
   * Check if feature can be disabled
   */
  canDisableFeature(feature: FeatureControl, allFeatures: FeatureControl[]): {
    canDisable: boolean;
    reason?: string;
    dependentFeatures?: string[];
  } {
    // Check if other features depend on this one
    const dependentFeatures = allFeatures.filter(f => 
      f.dependencies.includes(feature.id) && f.isEnabled
    );

    if (dependentFeatures.length > 0) {
      return {
        canDisable: false,
        reason: 'Other enabled features depend on this feature',
        dependentFeatures: dependentFeatures.map(f => f.name)
      };
    }

    // Check if it's a critical feature
    if (feature.impact === 'critical') {
      return {
        canDisable: false,
        reason: 'This is a critical system feature'
      };
    }

    return { canDisable: true };
  }

  /**
   * Get category display name
   */
  getCategoryDisplayName(category: string): string {
    const names = {
      'core': 'Core Features',
      'monetization': 'Monetization',
      'social': 'Social Features',
      'gaming': 'Gaming Features',
      'premium': 'Premium Features',
      'admin': 'Admin Features'
    };
    return names[category as keyof typeof names] || category;
  }

  /**
   * Get impact color
   */
  getImpactColor(impact: string): string {
    const colors = {
      'low': 'text-oneshot-success',
      'medium': 'text-oneshot-warning',
      'high': 'text-oneshot-danger',
      'critical': 'text-oneshot-primary'
    };
    return colors[impact as keyof typeof colors] || 'text-oneshot-text-muted';
  }

  /**
   * Get impact badge variant
   */
  getImpactBadgeVariant(impact: string): 'default' | 'primary' | 'warning' | 'success' | 'danger' {
    const variants = {
      'low': 'success' as const,
      'medium': 'warning' as const,
      'high': 'danger' as const,
      'critical': 'primary' as const
    };
    return variants[impact as keyof typeof variants] || 'default';
  }

  /**
   * Validate feature dependencies
   */
  validateDependencies(feature: FeatureControl, allFeatures: FeatureControl[]): {
    isValid: boolean;
    missingDependencies: string[];
  } {
    const missingDependencies = feature.dependencies.filter(depId => {
      const depFeature = allFeatures.find(f => f.id === depId);
      return !depFeature || !depFeature.isEnabled;
    });

    return {
      isValid: missingDependencies.length === 0,
      missingDependencies
    };
  }

  /**
   * Get feature status summary
   */
  getFeatureStatusSummary(features: FeatureControl[]): {
    total: number;
    enabled: number;
    disabled: number;
    byCategory: { [category: string]: { total: number; enabled: number; disabled: number } };
    byImpact: { [impact: string]: { total: number; enabled: number; disabled: number } };
  } {
    const summary = {
      total: features.length,
      enabled: features.filter(f => f.isEnabled).length,
      disabled: features.filter(f => !f.isEnabled).length,
      byCategory: {} as { [category: string]: { total: number; enabled: number; disabled: number } },
      byImpact: {} as { [impact: string]: { total: number; enabled: number; disabled: number } }
    };

    // Group by category
    features.forEach(feature => {
      if (!summary.byCategory[feature.category]) {
        summary.byCategory[feature.category] = { total: 0, enabled: 0, disabled: 0 };
      }
      summary.byCategory[feature.category].total++;
      if (feature.isEnabled) {
        summary.byCategory[feature.category].enabled++;
      } else {
        summary.byCategory[feature.category].disabled++;
      }
    });

    // Group by impact
    features.forEach(feature => {
      if (!summary.byImpact[feature.impact]) {
        summary.byImpact[feature.impact] = { total: 0, enabled: 0, disabled: 0 };
      }
      summary.byImpact[feature.impact].total++;
      if (feature.isEnabled) {
        summary.byImpact[feature.impact].enabled++;
      } else {
        summary.byImpact[feature.impact].disabled++;
      }
    });

    return summary;
  }
}

export const featureControlService = new FeatureControlService();
export default featureControlService;
