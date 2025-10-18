import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useBreadcrumb } from '../../contexts/BreadcrumbContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { apiService } from '../../services/api';

// Import existing admin components
import AdminDashboard from './AdminDashboard';
import FraudDetectionDashboard from './FraudDetectionDashboard';
import SystemHealthMonitor from './SystemHealthMonitor';
import ActivityLogs from './ActivityLogs';
import AdvancedChallengeManagement from './AdvancedChallengeManagement';

interface SystemStats {
  users: {
    total: number;
    active: number;
    new_today: number;
    admins: number;
    agents: number;
    attendants: number;
  };
  bookings: {
    total: number;
    active: number;
    today: number;
    revenue: number;
  };
  challenges: {
    total: number;
    active: number;
    completed: number;
    disputes: number;
  };
  revenue: {
    total: number;
    today: number;
    this_month: number;
    pending: number;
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

interface User {
  id: string;
  nickname: string;
  email: string;
  phone: string;
  role: string;
  is_active: boolean;
  is_admin: boolean;
  last_login: string;
  total_games: number;
  wallet_balance: number;
  created_at: string;
}

interface Feature {
  id: number;
  feature_key: string;
  feature_name: string;
  description: string;
  is_enabled: boolean;
  is_visible: boolean;
  category: string;
  icon: string;
  color: string;
}

interface Content {
  id: number;
  content_key: string;
  content_type: string;
  section: string;
  title: string;
  content: string;
  is_active: boolean;
}

interface Setting {
  id: number;
  setting_key: string;
  setting_name: string;
  setting_type: string;
  setting_value: string;
  category: string;
  is_public: boolean;
  is_editable: boolean;
}

const CentralAdminPanel: React.FC = () => {
  const { user } = useAuth();
  const { setCustomBreadcrumbs, clearCustomBreadcrumbs } = useBreadcrumb();
  const { showSuccess, showError } = useFeedback();

  // Main navigation state
  const [activeSection, setActiveSection] = useState<'dashboard' | 'users' | 'features' | 'content' | 'settings' | 'shop' | 'gaming' | 'venues' | 'financial' | 'security' | 'analytics' | 'system'>('dashboard');
  
  // Data states
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [content, setContent] = useState<Content[]>([]);
  const [settings, setGear] = useState<Setting[]>([]);
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);

  // Set breadcrumbs
  useEffect(() => {
    if (activeSection !== 'dashboard') {
      const sectionLabels: { [key: string]: string } = {
        'users': 'User Management',
        'features': 'Feature Management',
        'content': 'Content Management',
        'settings': 'System Gear',
        'shop': 'Shop Management',
        'gaming': 'Gaming Management',
        'venues': 'Venue Management',
        'financial': 'Financial Management',
        'security': 'Security & Fraud',
        'analytics': 'Analytics & Reports',
        'system': 'System Administration'
      };

      setCustomBreadcrumbs([
        {
          label: 'Central Admin',
          path: '/admin',
          icon: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          )
        },
        {
          label: sectionLabels[activeSection] || activeSection,
          path: `/admin/${activeSection}`
        }
      ]);
    } else {
      clearCustomBreadcrumbs();
    }

    return () => clearCustomBreadcrumbs();
  }, [activeSection, setCustomBreadcrumbs, clearCustomBreadcrumbs]);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, featuresRes, contentRes, settingsRes] = await Promise.all([
        apiService.get('/admin/dashboard'),
        apiService.get('/admin/users'),
        apiService.get('/admin/features'),
        apiService.get('/admin/content'),
        apiService.get('/admin/settings')
      ]);

      if (statsRes.data.success) setSystemStats(statsRes.data.data);
      if (usersRes.data.success) setUsers(usersRes.data.data);
      if (featuresRes.data.success) setFeatures(featuresRes.data.data);
      if (contentRes.data.success) setContent(contentRes.data.data);
      if (settingsRes.data.success) setGear(settingsRes.data.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      showError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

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

  const handleUserAction = async (userId: string, action: string) => {
    try {
      const response = await apiService.post(`/admin/users/${userId}/${action}`);
      if (response.data.success) {
        showSuccess(`User ${action} successful`);
        loadDashboardData(); // Refresh data
      }
    } catch (error) {
      console.error(`Failed to ${action} user:`, error);
      showError(`Failed to ${action} user`);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-NG');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-oneshot-primary mx-auto mb-4"></div>
          <p className="text-oneshot-text-muted">Loading central admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      {/* Header */}
      <div className="bg-oneshot-card border-b border-oneshot-primary/20 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-oneshot-primary">🎯 Central Admin Panel</h1>
            <p className="text-oneshot-text-muted">Complete system administration & management</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-oneshot-text-muted">Logged in as</div>
              <div className="font-bold text-oneshot-primary">{user?.nickname || 'Admin'}</div>
            </div>
            <div className="w-12 h-12 bg-oneshot-primary rounded-full flex items-center justify-center">
              <span className="text-oneshot-bg font-bold text-xl">👑</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Main Navigation */}
        <div className="bg-oneshot-card rounded-lg p-2 mb-6 overflow-x-auto">
          <div className="flex space-x-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: '📊' },
              { id: 'users', label: 'Users', icon: '👥' },
              { id: 'features', label: 'Features', icon: '⚙️' },
              { id: 'content', label: 'Content', icon: '📝' },
              { id: 'settings', label: 'Gear', icon: '🔧' },
              { id: 'shop', label: 'Shop', icon: '🏪' },
              { id: 'gaming', label: 'Gaming', icon: '🎮' },
              { id: 'venues', label: 'Venues', icon: '🏢' },
              { id: 'financial', label: 'Financial', icon: '💰' },
              { id: 'security', label: 'Security', icon: '🛡️' },
              { id: 'analytics', label: 'Analytics', icon: '📈' },
              { id: 'system', label: 'System', icon: '⚙️' }
            ].map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md font-bold text-sm transition-colors whitespace-nowrap ${
                  activeSection === section.id
                    ? 'bg-oneshot-primary text-oneshot-bg'
                    : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-primary/10'
                }`}
              >
                <span>{section.icon}</span>
                <span>{section.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dashboard Section */}
        {activeSection === 'dashboard' && systemStats && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-oneshot-primary">{systemStats.users.total.toLocaleString()}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Users</div>
                  </div>
                  <div className="text-3xl">👥</div>
                </div>
                <div className="mt-2 text-xs text-green-400">+{systemStats.users.new_today} new today</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-green-400">{formatCurrency(systemStats.revenue.total)}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Revenue</div>
                  </div>
                  <div className="text-3xl">💰</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">+{formatCurrency(systemStats.revenue.today)} today</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-blue-400">{systemStats.bookings.total.toLocaleString()}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Bookings</div>
                  </div>
                  <div className="text-3xl">📅</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">{systemStats.bookings.active} active now</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-purple-400">{systemStats.challenges.total.toLocaleString()}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Challenges</div>
                  </div>
                  <div className="text-3xl">⚔️</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">{systemStats.challenges.active} ongoing</div>
              </div>
            </div>

            {/* System Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <h3 className="text-lg font-bold mb-4">🚨 System Alerts</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <div className="text-red-400">⚠️</div>
                    <div>
                      <div className="font-medium">Redis Connection</div>
                      <div className="text-sm text-oneshot-text-muted">Connection refused - check Redis service</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <div className="text-yellow-400">🔔</div>
                    <div>
                      <div className="font-medium">Pending Disputes</div>
                      <div className="text-sm text-oneshot-text-muted">{systemStats.challenges.disputes} challenges need review</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <h3 className="text-lg font-bold mb-4">📊 Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setActiveSection('users')}
                    className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg hover:bg-oneshot-primary/20 transition-colors"
                  >
                    <div className="text-2xl mb-2">👤</div>
                    <div className="text-sm font-medium">Manage Users</div>
                  </button>
                  <button 
                    onClick={() => setActiveSection('features')}
                    className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg hover:bg-oneshot-primary/20 transition-colors"
                  >
                    <div className="text-2xl mb-2">⚙️</div>
                    <div className="text-sm font-medium">Features</div>
                  </button>
                  <button 
                    onClick={() => setActiveSection('financial')}
                    className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg hover:bg-oneshot-primary/20 transition-colors"
                  >
                    <div className="text-2xl mb-2">💰</div>
                    <div className="text-sm font-medium">Financial</div>
                  </button>
                  <button 
                    onClick={() => setActiveSection('analytics')}
                    className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg hover:bg-oneshot-primary/20 transition-colors"
                  >
                    <div className="text-2xl mb-2">📈</div>
                    <div className="text-sm font-medium">Analytics</div>
                  </button>
                </div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <h3 className="text-lg font-bold mb-4">📈 Feature Status</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Enabled Features</span>
                    <span className="text-green-400 font-bold">{systemStats.features.enabled}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Disabled Features</span>
                    <span className="text-red-400 font-bold">{systemStats.features.disabled}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Active Content</span>
                    <span className="text-blue-400 font-bold">{systemStats.content.active}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Section */}
        {activeSection === 'users' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-oneshot-card p-4 rounded-lg border border-oneshot-primary/20">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search users by name, email, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <select className="p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none">
                    <option>All Roles</option>
                    <option>Admin</option>
                    <option>Agent</option>
                    <option>Attendant</option>
                    <option>User</option>
                  </select>
                  <select className="p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none">
                    <option>All Status</option>
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Banned</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-oneshot-card rounded-lg border border-oneshot-primary/20 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-oneshot-bg border-b border-oneshot-text-muted/20">
                    <tr>
                      <th className="text-left p-4 font-bold">User</th>
                      <th className="text-left p-4 font-bold">Role</th>
                      <th className="text-left p-4 font-bold">Status</th>
                      <th className="text-left p-4 font-bold">Games</th>
                      <th className="text-left p-4 font-bold">Balance</th>
                      <th className="text-left p-4 font-bold">Last Login</th>
                      <th className="text-left p-4 font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.filter(user => 
                      user.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      user.phone.includes(searchTerm)
                    ).map((user) => (
                      <tr key={user.id} className="border-b border-oneshot-text-muted/10 hover:bg-oneshot-bg/50">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                              <span className="text-oneshot-primary font-bold">
                                {user.nickname.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="font-medium">{user.nickname}</div>
                              <div className="text-sm text-oneshot-text-muted">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            user.is_admin ? 'bg-purple-500/20 text-purple-400' :
                            user.role === 'agent' ? 'bg-orange-500/20 text-orange-400' :
                            user.role === 'attendant' ? 'bg-green-500/20 text-green-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {user.is_admin ? 'ADMIN' : user.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            user.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {user.is_active ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                        <td className="p-4 font-medium">{user.total_games}</td>
                        <td className="p-4 font-medium text-oneshot-primary">{formatCurrency(user.wallet_balance)}</td>
                        <td className="p-4 text-sm text-oneshot-text-muted">{formatDate(user.last_login)}</td>
                        <td className="p-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setShowUserModal(true);
                              }}
                              className="px-3 py-1 bg-oneshot-primary/10 text-oneshot-primary rounded text-sm font-medium hover:bg-oneshot-primary/20 transition-colors"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleUserAction(user.id, 'ban')}
                              className="px-3 py-1 bg-red-500/10 text-red-400 rounded text-sm font-medium hover:bg-red-500/20 transition-colors"
                            >
                              Ban
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Features Section */}
        {activeSection === 'features' && (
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
                  {Array.from(new Set(features.map(f => f.category))).map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Features List */}
            <div className="space-y-4">
              {features.filter(feature => {
                const matchesSearch = feature.feature_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                     feature.description.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesCategory = selectedCategory === 'all' || feature.category === selectedCategory;
                return matchesSearch && matchesCategory;
              }).map((feature) => (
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
                            onClick={() => toggleFeatureEnabled(feature.feature_key, feature.is_visible)}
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

        {/* Content Section */}
        {activeSection === 'content' && (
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
                  {Array.from(new Set(content.map(c => c.section))).map(section => (
                    <option key={section} value={section}>{section}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Content List */}
            <div className="space-y-4">
              {content.filter(item => {
                const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                     item.content.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesCategory = selectedCategory === 'all' || item.section === selectedCategory;
                return matchesSearch && matchesCategory;
              }).map((item) => (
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

        {/* Gear Section */}
        {activeSection === 'settings' && (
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
                  {Array.from(new Set(settings.map(s => s.category))).map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Gear List */}
            <div className="space-y-4">
              {settings.filter(setting => {
                const matchesSearch = setting.setting_name.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesCategory = selectedCategory === 'all' || setting.category === selectedCategory;
                return matchesSearch && matchesCategory;
              }).map((setting) => (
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

        {/* Other Sections - Placeholders */}
        {activeSection === 'shop' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">🏪</div>
            <h3 className="text-xl font-bold mb-2">Shop Management</h3>
            <p className="text-oneshot-text-muted">Manage products, inventory, orders, and shop settings</p>
          </div>
        )}

        {activeSection === 'gaming' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">🎮</div>
            <h3 className="text-xl font-bold mb-2">Gaming Management</h3>
            <p className="text-oneshot-text-muted">Manage challenges, tournaments, crews, and gaming features</p>
          </div>
        )}

        {activeSection === 'venues' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">🏢</div>
            <h3 className="text-xl font-bold mb-2">Venue Management</h3>
            <p className="text-oneshot-text-muted">Manage venues, tables, bookings, and venue settings</p>
          </div>
        )}

        {activeSection === 'financial' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">💰</div>
            <h3 className="text-xl font-bold mb-2">Financial Management</h3>
            <p className="text-oneshot-text-muted">Manage payments, transactions, refunds, and financial reports</p>
          </div>
        )}

        {activeSection === 'security' && (
          <div className="space-y-6">
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">🛡️ Security & Fraud Detection</h3>
              <FraudDetectionDashboard />
            </div>
          </div>
        )}

        {activeSection === 'analytics' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">📈</div>
            <h3 className="text-xl font-bold mb-2">Analytics & Reports</h3>
            <p className="text-oneshot-text-muted">View system analytics, user behavior, and generate reports</p>
          </div>
        )}

        {activeSection === 'system' && (
          <div className="space-y-6">
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">⚙️ System Administration</h3>
              <SystemHealthMonitor />
            </div>
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">📋 Activity Logs</h3>
              <ActivityLogs />
            </div>
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">⚔️ Challenge Management</h3>
              <AdvancedChallengeManagement />
            </div>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-oneshot-card rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">User Details</h3>
              <button
                onClick={() => setShowUserModal(false)}
                className="text-oneshot-text-muted hover:text-oneshot-text"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-oneshot-text-muted">Nickname</label>
                <div className="font-medium">{selectedUser.nickname}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Email</label>
                <div className="font-medium">{selectedUser.email}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Phone</label>
                <div className="font-medium">{selectedUser.phone}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Role</label>
                <div className="font-medium">{selectedUser.is_admin ? 'Admin' : selectedUser.role}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Wallet Balance</label>
                <div className="font-medium text-oneshot-primary">{formatCurrency(selectedUser.wallet_balance)}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Total Games</label>
                <div className="font-medium">{selectedUser.total_games}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Last Login</label>
                <div className="font-medium">{formatDate(selectedUser.last_login)}</div>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => handleUserAction(selectedUser.id, 'impersonate')}
                className="flex-1 bg-oneshot-primary text-oneshot-bg py-2 rounded font-bold hover:bg-green-400 transition-colors"
              >
                Impersonate User
              </button>
              <button
                onClick={() => handleUserAction(selectedUser.id, 'ban')}
                className="flex-1 bg-oneshot-danger text-oneshot-bg py-2 rounded font-bold hover:bg-red-400 transition-colors"
              >
                Ban User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralAdminPanel;

