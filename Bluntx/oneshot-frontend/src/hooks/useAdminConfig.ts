import { useState, useEffect, useCallback } from 'react';
import { adminService, AppConfig, Feature, DynamicContent, AppSetting } from '../services/adminService';

export interface UseAdminConfigReturn {
  config: AppConfig | null;
  features: Feature[];
  content: Record<string, DynamicContent[]>;
  settings: AppSetting[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  isFeatureEnabled: (featureKey: string, role?: string) => Promise<boolean>;
  getContentValue: (key: string, defaultValue?: any) => Promise<any>;
  getSettingValue: (key: string, defaultValue?: any) => Promise<any>;
  getContentBySection: (section: string) => Promise<DynamicContent[]>;
  getFeaturesByCategory: (category: string, role?: string) => Promise<Feature[]>;
}

export const useAdminConfig = (): UseAdminConfigReturn => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [content, setContent] = useState<Record<string, DynamicContent[]>>({});
  const [settings, setSettings] = useState<AppSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [appConfig, userFeatures, appSettings] = await Promise.all([
        adminService.getAppConfig(),
        adminService.getFeatures('user'),
        adminService.getSettings()
      ]);

      setConfig(appConfig);
      setFeatures(userFeatures);
      setSettings(appSettings);
    } catch (err) {
      console.error('Failed to load admin config:', err);
      setError(err instanceof Error ? err.message : 'Failed to load configuration');
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    adminService.clearCache();
    await loadConfig();
  }, [loadConfig]);

  const isFeatureEnabled = useCallback(async (featureKey: string, role: string = 'user'): Promise<boolean> => {
    try {
      return await adminService.isFeatureEnabled(featureKey, role);
    } catch (err) {
      console.error('Failed to check feature:', err);
      return false;
    }
  }, []);

  const getContentValue = useCallback(async (key: string, defaultValue: any = null): Promise<any> => {
    try {
      return await adminService.getContentValue(key, defaultValue);
    } catch (err) {
      console.error('Failed to get content value:', err);
      return defaultValue;
    }
  }, []);

  const getSettingValue = useCallback(async (key: string, defaultValue: any = null): Promise<any> => {
    try {
      return await adminService.getSettingValue(key, defaultValue);
    } catch (err) {
      console.error('Failed to get setting value:', err);
      return defaultValue;
    }
  }, []);

  const getContentBySection = useCallback(async (section: string): Promise<DynamicContent[]> => {
    try {
      // Check cache first
      if (content[section]) {
        return content[section];
      }

      const sectionContent = await adminService.getContentBySection(section);
      setContent(prev => ({
        ...prev,
        [section]: sectionContent
      }));
      return sectionContent;
    } catch (err) {
      console.error('Failed to get content by section:', err);
      return [];
    }
  }, [content]);

  const getFeaturesByCategory = useCallback(async (category: string, role: string = 'user'): Promise<Feature[]> => {
    try {
      return await adminService.getFeaturesByCategory(category, role);
    } catch (err) {
      console.error('Failed to get features by category:', err);
      return [];
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return {
    config,
    features,
    content,
    settings,
    loading,
    error,
    refresh,
    isFeatureEnabled,
    getContentValue,
    getSettingValue,
    getContentBySection,
    getFeaturesByCategory,
  };
};

// Hook for specific content sections
export const useContentSection = (section: string) => {
  const [content, setContent] = useState<DynamicContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoading(true);
        setError(null);
        const sectionContent = await adminService.getContentBySection(section);
        setContent(sectionContent);
      } catch (err) {
        console.error(`Failed to load content for section ${section}:`, err);
        setError(err instanceof Error ? err.message : 'Failed to load content');
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, [section]);

  return { content, loading, error };
};

// Hook for specific content key
export const useContentValue = (key: string, defaultValue: any = null) => {
  const [value, setValue] = useState<any>(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadValue = async () => {
      try {
        setLoading(true);
        setError(null);
        const contentValue = await adminService.getContentValue(key, defaultValue);
        setValue(contentValue);
      } catch (err) {
        console.error(`Failed to load content for key ${key}:`, err);
        setError(err instanceof Error ? err.message : 'Failed to load content');
        setValue(defaultValue);
      } finally {
        setLoading(false);
      }
    };

    loadValue();
  }, [key, defaultValue]);

  return { value, loading, error };
};

// Hook for feature checking
export const useFeatureEnabled = (featureKey: string, role: string = 'user') => {
  const [enabled, setEnabled] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkFeature = async () => {
      try {
        setLoading(true);
        setError(null);
        const isEnabled = await adminService.isFeatureEnabled(featureKey, role);
        setEnabled(isEnabled);
      } catch (err) {
        console.error(`Failed to check feature ${featureKey}:`, err);
        setError(err instanceof Error ? err.message : 'Failed to check feature');
        setEnabled(false);
      } finally {
        setLoading(false);
      }
    };

    checkFeature();
  }, [featureKey, role]);

  return { enabled, loading, error };
};

// Hook for app settings
export const useAppSetting = (key: string, defaultValue: any = null) => {
  const [value, setValue] = useState<any>(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSetting = async () => {
      try {
        setLoading(true);
        setError(null);
        const settingValue = await adminService.getSettingValue(key, defaultValue);
        setValue(settingValue);
      } catch (err) {
        console.error(`Failed to load setting ${key}:`, err);
        setError(err instanceof Error ? err.message : 'Failed to load setting');
        setValue(defaultValue);
      } finally {
        setLoading(false);
      }
    };

    loadSetting();
  }, [key, defaultValue]);

  return { value, loading, error };
};
