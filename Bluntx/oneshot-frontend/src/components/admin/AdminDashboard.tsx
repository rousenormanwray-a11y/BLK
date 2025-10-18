import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { apiService } from '../../services/api';
import AnalyticsDashboard from '../analytics/AnalyticsDashboard';

interface Feature {
  id: number;
  feature_key: string;
  feature_name: string;
  description: string;
  is_enabled: boolean;
  is_visible: boolean;
  permissions: string[];
  settings: Record<string, any>;
  category: string;
  sort_order: number;
  icon: string;
  color: string;
  updated_by: string;
  updated_at: string;
}

interface DynamicContent {
  id: number;
  content_key: string;
  content_type: string;
  section: string;
  title: string;
  content: string;
  description: string;
  is_active: boolean;
  metadata: Record<string, any>;
  sort_order: number;
  updated_by: string;
  updated_at: string;
}

interface AppSetting {
  id: number;
  setting_key: string;
  setting_name: string;
  description: string;
  setting_type: string;
  setting_value: string;
  default_value: string;
  options: Record<string, any>;
  category: string;
  is_public: boolean;
  is_editable: boolean;
  sort_order: number;
  updated_by: string;
  updated_at: string;
}

interface SystemStats {
  users: {
    total: number;
    active: number;
    new_today: number;
  };
  bookings: {
    total: number;
    active: number;
    today: number;
  };
  challenges: {
    total: number;
    active: number;
    completed: number;
  };
  revenue: {
    total: number;
    today: number;
    this_month: number;
  };
  features: {
    total: number;
    enabled: number;
    disabled: number;
  };
  content: {
    total: number;
    active: number;
    inactive: number;
  };
  settings: {
    total: number;
    public: number;
    private: number;
  };
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  
  const [activeTab, setActiveTab] = useState<'overview' | 'features' | 'content' | 'settings' | 'analytics'>('overview');
  const [features, setFeatures] = useState<Feature[]>([]);
  const [content, setContent] = useState<DynamicContent[]>([]);
  const [settings, setGear] = useState<AppSetting[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, featuresRes, contentRes, settingsRes] = await Promise.all([
        apiService.get('/admin/dashboard'),
        apiService.get('/admin/features'),
        apiService.get('/admin/content'),
        apiService.get('/admin/settings')
      ]);

      if (statsRes.data.success) {
        setSystemStats(statsRes.data.data);
      }
      if (featuresRes.data.success) {
        setFeatures(featuresRes.data.data);
      }
      if (contentRes.data.success) {
        setContent(contentRes.data.data);
      }
      if (settingsRes.data.success) {
        setGear(settingsRes.data.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      showError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const toggleFeatureEnabled = async (featureKey: string, currentStatus: boolean) => {
    try {
      const response = await apiService.post(`/admin/features/${featureKey}/toggle-enabled`);
      if (response.data.success) {
        setFeatures(prev => prev.map(f => 
          f.feature_key === featureKey 
            ? { ...f, is_enabled: !currentStatus }
            : f
        ));
        showSuccess(`Feature ${!currentStatus ? 'enabled' : 'disabled'} successfully`);
      }
    } catch (error) {
      console.error('Failed to toggle feature:', error);
      showError('Failed to toggle feature status');
    }
  };

  const toggleFeatureVisibility = async (featureKey: string, currentStatus: boolean) => {
    try {
      const response = await apiService.post(`/admin/features/${featureKey}/toggle-visibility`);
      if (response.data.success) {
        setFeatures(prev => prev.map(f => 
          f.feature_key === featureKey 
            ? { ...f, is_visible: !currentStatus }
            : f
        ));
        showSuccess(`Feature ${!currentStatus ? 'shown' : 'hidden'} successfully`);
      }
    } catch (error) {
      console.error('Failed to toggle feature visibility:', error);
      showError('Failed to toggle feature visibility');
    }
  };

  const toggleContentActive = async (contentKey: string, currentStatus: boolean) => {
    try {
      const response = await apiService.post(`/admin/content/${contentKey}/toggle-active`);
      if (response.data.success) {
        setContent(prev => prev.map(c => 
          c.content_key === contentKey 
            ? { ...c, is_active: !currentStatus }
            : c
        ));
        showSuccess(`Content ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      }
    } catch (error) {
      console.error('Failed to toggle content:', error);
      showError('Failed to toggle content status');
    }
  };

  const updateSettingValue = async (settingKey: string, newValue: any) => {
    try {
      const response = await apiService.post(`/admin/settings/${settingKey}/value`, { value: newValue });
      if (response.data.success) {
        setGear(prev => prev.map(s => 
          s.setting_key === settingKey 
            ? { ...s, setting_value: newValue.toString() }
            : s
        ));
        showSuccess('Setting updated successfully');
      }
    } catch (error) {
      console.error('Failed to update setting:', error);
      showError('Failed to update setting');
    }
  };

  const filteredFeatures = features.filter(feature => {
    const matchesSearch = feature.feature_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         feature.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || feature.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredContent = content.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.section === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredGear = settings.filter(setting => {
    const matchesSearch = setting.setting_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         setting.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || setting.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = {
    features: Array.from(new Set(features.map(f => f.category))),
    content: Array.from(new Set(content.map(c => c.section))),
    settings: Array.from(new Set(settings.map(s => s.category)))
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-oneshot-primary mx-auto mb-4"></div>
          <p className="text-oneshot-text-muted">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg">
      {/* Header */}
      <div className="bg-oneshot-card border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-oneshot-text">Admin Dashboard</h1>
              <p className="text-oneshot-text-muted mt-1">Manage features, content, and settings</p>
            </div>
            <div className="text-right">
              <p className="text-oneshot-text-muted">Welcome back,</p>
              <p className="text-oneshot-primary font-bold">{user?.nickname}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Navigation Tabs */}
        <div className="flex bg-oneshot-card rounded-lg p-1 mb-6 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'features', label: 'Features', icon: '⚙️' },
            { id: 'content', label: 'Content', icon: '📝' },
            { id: 'settings', label: 'Gear', icon: '🔧' },
            { id: 'analytics', label: 'Analytics', icon: '📈' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md font-bold text-sm transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-primary/10'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && systemStats && (
          <div className="space-y-6">
            {/* System Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-oneshot-card rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-oneshot-text-muted text-sm">Total Users</p>
                    <p className="text-2xl font-bold text-oneshot-text">{systemStats.users.total.toLocaleString()}</p>
                    <p className="text-xs text-green-500">+{systemStats.users.new_today} today</p>
                  </div>
                  <div className="text-3xl">👥</div>
                </div>
              </div>

              <div className="bg-oneshot-card rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-oneshot-text-muted text-sm">Active Bookings</p>
                    <p className="text-2xl font-bold text-oneshot-text">{systemStats.bookings.active}</p>
                    <p className="text-xs text-blue-500">{systemStats.bookings.today} today</p>
                  </div>
                  <div className="text-3xl">📅</div>
                </div>
              </div>

              <div className="bg-oneshot-card rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-oneshot-text-muted text-sm">Active Challenges</p>
                    <p className="text-2xl font-bold text-oneshot-text">{systemStats.challenges.active}</p>
                    <p className="text-xs text-red-500">{systemStats.challenges.completed} completed</p>
                  </div>
                  <div className="text-3xl">⚔️</div>
                </div>
              </div>

              <div className="bg-oneshot-card rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-oneshot-text-muted text-sm">Today's Revenue</p>
                    <p className="text-2xl font-bold text-oneshot-text">₦{systemStats.revenue.today.toLocaleString()}</p>
                    <p className="text-xs text-green-500">₦{systemStats.revenue.this_month.toLocaleString()} this month</p>
                  </div>
                  <div className="text-3xl">💰</div>
                </div>
              </div>
            </div>

            {/* Feature Status Overview */}
            <div className="bg-oneshot-card rounded-lg p-6">
              <h3 className="text-xl font-bold text-oneshot-text mb-4">Feature Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-500">{systemStats.features.enabled}</p>
                  <p className="text-oneshot-text-muted">Enabled Features</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-red-500">{systemStats.features.disabled}</p>
                  <p className="text-oneshot-text-muted">Disabled Features</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-oneshot-primary">{systemStats.features.total}</p>
                  <p className="text-oneshot-text-muted">Total Features</p>
                </div>
              </div>
            </div>

            {/* Content Status Overview */}
            <div className="bg-oneshot-card rounded-lg p-6">
              <h3 className="text-xl font-bold text-oneshot-text mb-4">Content Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-500">{systemStats.content.active}</p>
                  <p className="text-oneshot-text-muted">Active Content</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-red-500">{systemStats.content.inactive}</p>
                  <p className="text-oneshot-text-muted">Inactive Content</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-oneshot-primary">{systemStats.content.total}</p>
                  <p className="text-oneshot-text-muted">Total Content</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Features Tab */}
        {activeTab === 'features' && (
          <div className="space-y-6">
            {/* Search and Filter */}
            <div className="bg-oneshot-card rounded-lg p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search features..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 bg-oneshot-bg border border-gray-700 rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 bg-oneshot-bg border border-gray-700 rounded-lg text-oneshot-text focus:outline-none focus:border-oneshot-primary"
                >
                  <option value="all">All Categories</option>
                  {categories.features.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Features List */}
            <div className="space-y-4">
              {filteredFeatures.map((feature) => (
                <div key={feature.id} className="bg-oneshot-card rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl"
                        style={{ backgroundColor: feature.color }}
                      >
                        {feature.icon}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-oneshot-text">{feature.feature_name}</h3>
                        <p className="text-oneshot-text-muted text-sm">{feature.description}</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <span className="px-2 py-1 bg-gray-700 text-xs rounded text-oneshot-text-muted">
                            {feature.category}
                          </span>
                          <span className="px-2 py-1 bg-gray-700 text-xs rounded text-oneshot-text-muted">
                            {feature.feature_key}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-oneshot-text-muted">Enabled:</span>
                          <button
                            onClick={() => toggleFeatureEnabled(feature.feature_key, feature.is_enabled)}
                            className={`w-12 h-6 rounded-full transition-colors ${
                              feature.is_enabled ? 'bg-green-500' : 'bg-gray-600'
                            }`}
                          >
                            <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                              feature.is_enabled ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                        </div>
                        <div className="flex items-center space-x-2 mt-2">
                          <span className="text-sm text-oneshot-text-muted">Visible:</span>
                          <button
                            onClick={() => toggleFeatureVisibility(feature.feature_key, feature.is_visible)}
                            className={`w-12 h-6 rounded-full transition-colors ${
                              feature.is_visible ? 'bg-blue-500' : 'bg-gray-600'
                            }`}
                          >
                            <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                              feature.is_visible ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content Tab */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            {/* Search and Filter */}
            <div className="bg-oneshot-card rounded-lg p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search content..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 bg-oneshot-bg border border-gray-700 rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 bg-oneshot-bg border border-gray-700 rounded-lg text-oneshot-text focus:outline-none focus:border-oneshot-primary"
                >
                  <option value="all">All Sections</option>
                  {categories.content.map(section => (
                    <option key={section} value={section}>{section}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Content List */}
            <div className="space-y-4">
              {filteredContent.map((item) => (
                <div key={item.id} className="bg-oneshot-card rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h3 className="text-lg font-bold text-oneshot-text">{item.title}</h3>
                        <span className="px-2 py-1 bg-gray-700 text-xs rounded text-oneshot-text-muted">
                          {item.section}
                        </span>
                        <span className="px-2 py-1 bg-gray-700 text-xs rounded text-oneshot-text-muted">
                          {item.content_type}
                        </span>
                      </div>
                      <p className="text-oneshot-text-muted text-sm mb-2">{item.description}</p>
                      <div className="bg-oneshot-bg rounded p-3">
                        <p className="text-oneshot-text text-sm">
                          {item.content_type === 'json' ? JSON.stringify(JSON.parse(item.content), null, 2) : item.content}
                        </p>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-oneshot-text-muted">Active:</span>
                        <button
                          onClick={() => toggleContentActive(item.content_key, item.is_active)}
                          className={`w-12 h-6 rounded-full transition-colors ${
                            item.is_active ? 'bg-green-500' : 'bg-gray-600'
                          }`}
                        >
                          <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                            item.is_active ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Gear Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            {/* Search and Filter */}
            <div className="bg-oneshot-card rounded-lg p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search settings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 bg-oneshot-bg border border-gray-700 rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 bg-oneshot-bg border border-gray-700 rounded-lg text-oneshot-text focus:outline-none focus:border-oneshot-primary"
                >
                  <option value="all">All Categories</option>
                  {categories.settings.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Gear List */}
            <div className="space-y-4">
              {filteredGear.map((setting) => (
                <div key={setting.id} className="bg-oneshot-card rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h3 className="text-lg font-bold text-oneshot-text">{setting.setting_name}</h3>
                        <span className="px-2 py-1 bg-gray-700 text-xs rounded text-oneshot-text-muted">
                          {setting.category}
                        </span>
                        <span className="px-2 py-1 bg-gray-700 text-xs rounded text-oneshot-text-muted">
                          {setting.setting_type}
                        </span>
                        {setting.is_public && (
                          <span className="px-2 py-1 bg-green-700 text-xs rounded text-white">
                            Public
                          </span>
                        )}
                      </div>
                      <p className="text-oneshot-text-muted text-sm mb-3">{setting.description}</p>
                      
                      {/* Setting Value Input */}
                      <div className="flex items-center space-x-4">
                        {setting.setting_type === 'boolean' ? (
                          <button
                            onClick={() => updateSettingValue(setting.setting_key, !(setting.setting_value === '1' || setting.setting_value === 'true'))}
                            className={`w-12 h-6 rounded-full transition-colors ${
                              setting.setting_value === '1' || setting.setting_value === 'true' ? 'bg-green-500' : 'bg-gray-600'
                            }`}
                          >
                            <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                              setting.setting_value === '1' || setting.setting_value === 'true' ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                        ) : setting.setting_type === 'number' ? (
                          <input
                            type="number"
                            value={setting.setting_value}
                            onChange={(e) => updateSettingValue(setting.setting_key, e.target.value)}
                            className="px-3 py-2 bg-oneshot-bg border border-gray-700 rounded text-oneshot-text focus:outline-none focus:border-oneshot-primary"
                          />
                        ) : setting.setting_type === 'color' ? (
                          <input
                            type="color"
                            value={setting.setting_value}
                            onChange={(e) => updateSettingValue(setting.setting_key, e.target.value)}
                            className="w-12 h-8 bg-oneshot-bg border border-gray-700 rounded cursor-pointer"
                          />
                        ) : (
                          <input
                            type="text"
                            value={setting.setting_value}
                            onChange={(e) => updateSettingValue(setting.setting_key, e.target.value)}
                            className="px-3 py-2 bg-oneshot-bg border border-gray-700 rounded text-oneshot-text focus:outline-none focus:border-oneshot-primary"
                          />
                        )}
                        <span className="text-sm text-oneshot-text-muted">
                          Current: {setting.setting_value}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <AnalyticsDashboard />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
