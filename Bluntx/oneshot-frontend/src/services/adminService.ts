import { apiService } from './api';

export interface Feature {
  key: string;
  name: string;
  settings: Record<string, any>;
  category: string;
  icon: string;
  color: string;
}

export interface DynamicContent {
  key: string;
  type: string;
  section: string;
  title: string;
  content: any;
  metadata: Record<string, any>;
  sort_order: number;
}

export interface AppSetting {
  name: string;
  type: string;
  value: any;
  category: string;
}

export interface AppConfig {
  app: {
    name: string;
    slogan: string;
    version: string;
    maintenance_mode: boolean;
  };
  features: Feature[];
  ui: {
    primary_color: string;
    secondary_color: string;
    danger_color: string;
    default_language: string;
  };
  payment: {
    min_stake: number;
    max_stake: number;
  };
  notifications: {
    push_enabled: boolean;
    sms_enabled: boolean;
    email_enabled: boolean;
  };
}

class AdminService {
  private configCache: AppConfig | null = null;
  private contentCache: Record<string, DynamicContent[]> = {};
  private featuresCache: Feature[] | null = null;
  private settingsCache: Record<string, AppSetting[]> = {};

  /**
   * Get complete app configuration
   */
  async getAppConfig(): Promise<AppConfig> {
    if (this.configCache) {
      return this.configCache;
    }

    try {
      const response = await apiService.get('/config/app');
      if (response.data.success) {
        this.configCache = response.data.data;
        return this.configCache!;
      }
      throw new Error('Failed to load app configuration');
    } catch (error) {
      console.error('Error loading app config:', error);
      // Return default config if API fails
      return this.getDefaultConfig();
    }
  }

  /**
   * Get features for a specific role
   */
  async getFeatures(role: string = 'user'): Promise<Feature[]> {
    if (this.featuresCache && role === 'user') {
      return this.featuresCache;
    }

    try {
      const response = await apiService.get(`/config/features?role=${role}`);
      if (response.data.success) {
        if (role === 'user') {
          this.featuresCache = response.data.data;
        }
        return response.data.data;
      }
      throw new Error('Failed to load features');
    } catch (error) {
      console.error('Error loading features:', error);
      return [];
    }
  }

  /**
   * Check if a specific feature is enabled
   */
  async isFeatureEnabled(featureKey: string, role: string = 'user'): Promise<boolean> {
    try {
      const response = await apiService.get(`/config/features/${featureKey}/check?role=${role}`);
      if (response.data.success) {
        return response.data.data.enabled;
      }
      return false;
    } catch (error) {
      console.error('Error checking feature:', error);
      return false;
    }
  }

  /**
   * Get dynamic content by section
   */
  async getContentBySection(section: string): Promise<DynamicContent[]> {
    if (this.contentCache[section]) {
      return this.contentCache[section];
    }

    try {
      const response = await apiService.get(`/config/content/section/${section}`);
      if (response.data.success) {
        this.contentCache[section] = response.data.data;
        return this.contentCache[section];
      }
      throw new Error('Failed to load content');
    } catch (error) {
      console.error('Error loading content:', error);
      return [];
    }
  }

  /**
   * Get content by key
   */
  async getContentByKey(key: string): Promise<DynamicContent | null> {
    try {
      const response = await apiService.get(`/config/content/key/${key}`);
      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error('Error loading content:', error);
      return null;
    }
  }

  /**
   * Get content value by key (just the content, not the full object)
   */
  async getContentValue(key: string, defaultValue: any = null): Promise<any> {
    const content = await this.getContentByKey(key);
    return content ? content.content : defaultValue;
  }

  /**
   * Get app settings
   */
  async getSettings(category?: string): Promise<AppSetting[]> {
    const cacheKey = category || 'all';
    if (this.settingsCache[cacheKey]) {
      return this.settingsCache[cacheKey];
    }

    try {
      const url = category ? `/config/settings?category=${category}` : '/config/settings';
      const response = await apiService.get(url);
      if (response.data.success) {
        // Transform array to Record if needed
        const settingsData = response.data.data;
        const settingsRecord = Array.isArray(settingsData) 
          ? settingsData.reduce((acc, setting) => {
              acc[setting.setting_key] = setting;
              return acc;
            }, {} as Record<string, AppSetting>)
          : settingsData;
        
        this.settingsCache[cacheKey] = settingsRecord;
        return this.settingsCache[cacheKey];
      }
      throw new Error('Failed to load settings');
    } catch (error) {
      console.error('Error loading settings:', error);
      return [] as AppSetting[];
    }
  }

  /**
   * Get setting value by key
   */
  async getSettingValue(key: string, defaultValue: any = null): Promise<any> {
    try {
      const response = await apiService.get(`/config/settings/${key}`);
      if (response.data.success) {
        return response.data.data.value;
      }
      return defaultValue;
    } catch (error) {
      console.error('Error loading setting:', error);
      return defaultValue;
    }
  }

  /**
   * Get all dynamic content
   */
  async getAllContent(): Promise<DynamicContent[]> {
    try {
      const response = await apiService.get('/config/content');
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error('Failed to load content');
    } catch (error) {
      console.error('Error loading content:', error);
      return [];
    }
  }

  /**
   * Clear all caches
   */
  clearCache(): void {
    this.configCache = null;
    this.contentCache = {};
    this.featuresCache = null;
    this.settingsCache = {};
  }

  /**
   * Get default configuration when API fails
   */
  private getDefaultConfig(): AppConfig {
    return {
      app: {
        name: 'ONESHOT',
        slogan: 'One Shot. One King.',
        version: '2.1.0',
        maintenance_mode: false,
      },
      features: [],
      ui: {
        primary_color: '#00FF66',
        secondary_color: '#FFB86B',
        danger_color: '#FF3B3B',
        default_language: 'en',
      },
      payment: {
        min_stake: 100,
        max_stake: 50000,
      },
      notifications: {
        push_enabled: true,
        sms_enabled: true,
        email_enabled: true,
      },
    };
  }

  /**
   * Get content with fallback to default values
   */
  async getContentWithFallback(key: string, fallback: any): Promise<any> {
    try {
      const content = await this.getContentValue(key);
      return content !== null ? content : fallback;
    } catch (error) {
      console.error('Error getting content with fallback:', error);
      return fallback;
    }
  }

  /**
   * Get multiple content values at once
   */
  async getMultipleContentValues(keys: string[]): Promise<Record<string, any>> {
    const results: Record<string, any> = {};
    
    await Promise.all(
      keys.map(async (key) => {
        try {
          const content = await this.getContentByKey(key);
          results[key] = content ? content.content : null;
        } catch (error) {
          console.error(`Error loading content for key ${key}:`, error);
          results[key] = null;
        }
      })
    );

    return results;
  }

  /**
   * Get features by category
   */
  async getFeaturesByCategory(category: string, role: string = 'user'): Promise<Feature[]> {
    const features = await this.getFeatures(role);
    return features.filter(feature => feature.category === category);
  }

  /**
   * Check if multiple features are enabled
   */
  async areFeaturesEnabled(featureKeys: string[], role: string = 'user'): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    
    await Promise.all(
      featureKeys.map(async (key) => {
        results[key] = await this.isFeatureEnabled(key, role);
      })
    );

    return results;
  }

  /**
   * Get content by multiple sections
   */
  async getContentBySections(sections: string[]): Promise<Record<string, DynamicContent[]>> {
    const results: Record<string, DynamicContent[]> = {};
    
    await Promise.all(
      sections.map(async (section) => {
        results[section] = await this.getContentBySection(section);
      })
    );

    return results;
  }
}

export const adminService = new AdminService();
