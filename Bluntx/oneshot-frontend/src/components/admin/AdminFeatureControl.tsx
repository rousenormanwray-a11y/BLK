import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Gear, 
  ToggleLeft, 
  ToggleRight,
  CheckCircle, 
  XCircle, 
  WarningCircle,
  Shield,
  ShieldCheck,
  ShieldWarning,
  ShieldSlash,
  Money,
  Users,
  GameController,
  Crown,
  Wrench,
  TrendUp,
  TrendDown,
  Clock,
  Eye,
  EyeSlash,
  Pencil,
  FloppyDisk,
  Trash,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Trophy,
  Calendar,
  Timer,
  Wallet,
  Coins,
  HandCoins,
  Building,
  Navigation,
  Zap,
  Sparkle,
  Diamond,
  Fire,
  Lightning,
  FileText,
  Camera,
  PaperPlane,
  Star,
  Target,
  Warning,
  Info,
  Question,
  Search,
  Filter,
  ArrowsClockwise,
  Download,
  Upload,
  ChartBar,
  ChartPie,
  Activity
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  PremiumBadge,
  PremiumModal,
  PremiumProgressBar
} from '../ui';
import { 
  featureControlService, 
  FeatureControl, 
  FeatureUsage,
  FeatureAnalytics 
} from '../../services/featureControlService';
import { apiService } from '../../services/api';

interface AdminFeatureControlProps {
  className?: string;
}

const AdminFeatureControl: React.FC<AdminFeatureControlProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'features' | 'analytics' | 'settings'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [features, setFeatures] = useState<FeatureControl[]>([]);
  const [featureUsage, setFeatureUsage] = useState<FeatureUsage[]>([]);
  const [analytics, setAnalytics] = useState<FeatureAnalytics | null>(null);
  
  // UI states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showBulkUpdateModal, setShowBulkUpdateModal] = useState(false);
  const [bulkUpdates, setBulkUpdates] = useState<Array<{ featureId: string; isEnabled: boolean }>>([]);

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [featuresData, usageData, analyticsData] = await Promise.all([
        featureControlService.getFeatureControls(),
        featureControlService.getFeatureUsage(),
        featureControlService.getFeatureAnalytics()
      ]);

      setFeatures(featuresData);
      setFeatureUsage(usageData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load feature control data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFeature = async (featureId: string, enabled: boolean) => {
    setIsProcessing(true);
    setError('');

    try {
      const success = await featureControlService.toggleFeature(featureId, enabled);
      
      if (success) {
        // Update local state
        setFeatures(prev => prev.map(feature => 
          feature.id === featureId ? { ...feature, isEnabled: enabled } : feature
        ));
        alert(`Feature ${enabled ? 'enabled' : 'disabled'} successfully!`);
      } else {
        setError(`Failed to ${enabled ? 'enable' : 'disable'} feature`);
      }
    } catch (error) {
      console.error('Feature toggle error:', error);
      setError(`Failed to ${enabled ? 'enable' : 'disable'} feature`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkUpdate = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const success = await featureControlService.bulkUpdateFeatures(bulkUpdates);
      
      if (success) {
        // Update local state
        setFeatures(prev => prev.map(feature => {
          const update = bulkUpdates.find(u => u.featureId === feature.id);
          return update ? { ...feature, isEnabled: update.isEnabled } : feature;
        }));
        
        setShowBulkUpdateModal(false);
        setBulkUpdates([]);
        alert('Bulk update completed successfully!');
      } else {
        setError('Failed to perform bulk update');
      }
    } catch (error) {
      console.error('Bulk update error:', error);
      setError('Failed to perform bulk update');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredFeatures = features.filter(feature => {
    const matchesCategory = selectedCategory === 'all' || feature.category === selectedCategory;
    const matchesSearch = feature.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         feature.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ['all', ...Array.from(new Set(features.map(f => f.category)))];

  const renderOverviewTab = () => {
    const summary = featureControlService.getFeatureStatusSummary(features);

    return (
      <div className="space-y-6">
        <PremiumTypography variant="h3">Feature Control Overview</PremiumTypography>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Features</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {summary.total}
                </PremiumTypography>
              </div>
              <Gear size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Enabled</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {summary.enabled}
                </PremiumTypography>
              </div>
              <ShieldCheck size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Disabled</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-danger">
                  {summary.disabled}
                </PremiumTypography>
              </div>
              <ShieldSlash size={32} className="text-oneshot-danger" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Enable Rate</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {Math.round((summary.enabled / summary.total) * 100)}%
                </PremiumTypography>
              </div>
              <TrendUp size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>
        </div>

        {/* Category Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">By Category</PremiumTypography>
            <div className="space-y-3">
              {Object.entries(summary.byCategory).map(([category, stats]) => (
                <div key={category} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-oneshot-primary"></div>
                    <PremiumTypography variant="body" className="font-medium">
                      {featureControlService.getCategoryDisplayName(category)}
                    </PremiumTypography>
                  </div>
                  <div className="text-right">
                    <PremiumTypography variant="body" className="font-medium">
                      {stats.enabled}/{stats.total}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {Math.round((stats.enabled / stats.total) * 100)}%
                    </PremiumTypography>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">By Impact</PremiumTypography>
            <div className="space-y-3">
              {Object.entries(summary.byImpact).map(([impact, stats]) => (
                <div key={impact} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <PremiumBadge 
                      variant={featureControlService.getImpactBadgeVariant(impact)}
                      size="sm"
                    >
                      {impact.toUpperCase()}
                    </PremiumBadge>
                  </div>
                  <div className="text-right">
                    <PremiumTypography variant="body" className="font-medium">
                      {stats.enabled}/{stats.total}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {Math.round((stats.enabled / stats.total) * 100)}%
                    </PremiumTypography>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Quick Actions */}
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Quick Actions</PremiumTypography>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <AnimatedButton
              onClick={() => setActiveTab('features')}
              className="w-full"
            >
              <Gear size={20} className="mr-2" />
              Manage Features
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setActiveTab('analytics')}
              variant="outline"
              className="w-full"
            >
              <ChartBar size={20} className="mr-2" />
              View Analytics
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowBulkUpdateModal(true)}
              variant="outline"
              className="w-full"
            >
              <Edit size={20} className="mr-2" />
              Bulk Update
            </AnimatedButton>
          </div>
        </GlassCard>
      </div>
    );
  };

  const renderFeaturesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Feature Management</PremiumTypography>
        <div className="flex items-center space-x-3">
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search features..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
            />
          </div>
          <div className="flex space-x-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg transition-all ${
                  selectedCategory === category
                    ? 'bg-oneshot-primary text-oneshot-bg'
                    : 'bg-oneshot-card text-oneshot-text-muted hover:text-oneshot-text'
                }`}
              >
                {category === 'all' ? 'All' : featureControlService.getCategoryDisplayName(category)}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Features List */}
      <div className="space-y-4">
        {filteredFeatures.map((feature) => {
          const canDisable = featureControlService.canDisableFeature(feature, features);
          const dependencies = featureControlService.validateDependencies(feature, features);

          return (
            <GlassCard key={feature.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <PremiumTypography variant="h4">{feature.name}</PremiumTypography>
                    <PremiumBadge 
                      variant={feature.isEnabled ? 'success' : 'danger'}
                      size="sm"
                    >
                      {feature.isEnabled ? 'Enabled' : 'Disabled'}
                    </PremiumBadge>
                    <PremiumBadge 
                      variant={featureControlService.getImpactBadgeVariant(feature.impact)}
                      size="sm"
                    >
                      {feature.impact.toUpperCase()}
                    </PremiumBadge>
                  </div>
                  
                  <PremiumTypography variant="body" color="muted" className="mb-3">
                    {feature.description}
                  </PremiumTypography>

                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <span className="text-oneshot-text-muted">Category:</span>
                      <span className="font-medium">
                        {featureControlService.getCategoryDisplayName(feature.category)}
                      </span>
                    </div>
                    
                    {feature.isSubscriptionBased && (
                      <div className="flex items-center space-x-1">
                        <Crown size={16} className="text-oneshot-warning" />
                        <span className="text-oneshot-warning font-medium">
                          {feature.requiredSubscriptionTier?.toUpperCase()}
                        </span>
                      </div>
                    )}

                    {feature.dependencies.length > 0 && (
                      <div className="flex items-center space-x-1">
                        <span className="text-oneshot-text-muted">Dependencies:</span>
                        <span className="font-medium">{feature.dependencies.length}</span>
                      </div>
                    )}
                  </div>

                  {!dependencies.isValid && (
                    <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-sm">
                      <Warning size={16} className="inline mr-1" />
                      Missing dependencies: {dependencies.missingDependencies.join(', ')}
                    </div>
                  )}

                  {!canDisable.canDisable && feature.isEnabled && (
                    <div className="mt-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-yellow-400 text-sm">
                      <AlertCircle size={16} className="inline mr-1" />
                      {canDisable.reason}
                      {canDisable.dependentFeatures && (
                        <div className="mt-1">
                          Dependent features: {canDisable.dependentFeatures.join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="ml-6">
                  <button
                    onClick={() => handleToggleFeature(feature.id, !feature.isEnabled)}
                    disabled={isProcessing || (!canDisable.canDisable && feature.isEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      feature.isEnabled ? 'bg-oneshot-success' : 'bg-oneshot-text-muted'
                    } ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        feature.isEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Feature Analytics</PremiumTypography>

      {analytics && (
        <>
          {/* Usage Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Most Used</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-success">
                    {analytics.mostUsedFeatures[0]?.usageRate || 0}%
                  </PremiumTypography>
                </div>
                <TrendUp size={32} className="text-oneshot-success" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Least Used</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-warning">
                    {analytics.leastUsedFeatures[0]?.usageRate || 0}%
                  </PremiumTypography>
                </div>
                <TrendDown size={32} className="text-oneshot-warning" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Total Users</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-info">
                    {featureUsage.reduce((sum, usage) => sum + usage.totalUsers, 0)}
                  </PremiumTypography>
                </div>
                <Users size={32} className="text-oneshot-info" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Active Users</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-primary">
                    {featureUsage.reduce((sum, usage) => sum + usage.activeUsers, 0)}
                  </PremiumTypography>
                </div>
                <Activity size={32} className="text-oneshot-primary" />
              </div>
            </GlassCard>
          </div>

          {/* Most Used Features */}
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Most Used Features</PremiumTypography>
            <div className="space-y-3">
              {analytics.mostUsedFeatures.slice(0, 5).map((feature, index) => (
                <div key={feature.featureId} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                      <span className="text-oneshot-primary font-bold">{index + 1}</span>
                    </div>
                    <div>
                      <PremiumTypography variant="body" className="font-medium">
                        {feature.name}
                      </PremiumTypography>
                      <PremiumTypography variant="caption" color="muted">
                        {feature.usageCount} uses
                      </PremiumTypography>
                    </div>
                  </div>
                  <div className="text-right">
                    <PremiumTypography variant="body" className="font-medium">
                      {feature.usageRate}%
                    </PremiumTypography>
                    <PremiumProgressBar value={feature.usageRate} className="w-20 h-2" />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );

  const renderGearTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Feature Gear</PremiumTypography>

      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">System Gear</PremiumTypography>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <PremiumTypography variant="body" className="font-medium">
                Auto-enable new features
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Automatically enable new features when they are added
              </PremiumTypography>
            </div>
            <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-oneshot-success">
              <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <PremiumTypography variant="body" className="font-medium">
                Feature usage tracking
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Track feature usage for analytics
              </PremiumTypography>
            </div>
            <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-oneshot-success">
              <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <PremiumTypography variant="body" className="font-medium">
                Dependency validation
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Validate feature dependencies before enabling/disabling
              </PremiumTypography>
            </div>
            <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-oneshot-success">
              <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading feature controls...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <ChartBar size={20} /> },
            { id: 'features', label: 'Features', icon: <Gear size={20} /> },
            { id: 'analytics', label: 'Analytics', icon: <PieChart size={20} /> },
            { id: 'settings', label: 'Gear', icon: <Wrench size={20} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center px-6 py-3 rounded-md transition-all ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              {tab.icon}
              <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'features' && renderFeaturesTab()}
          {activeTab === 'analytics' && renderAnalyticsTab()}
          {activeTab === 'settings' && renderGearTab()}
        </motion.div>
      </AnimatePresence>

      {/* Bulk Update Modal */}
      <PremiumModal
        isOpen={showBulkUpdateModal}
        onClose={() => setShowBulkUpdateModal(false)}
        title="Bulk Update Features"
      >
        <div className="space-y-6">
          <PremiumTypography variant="body" color="muted">
            Select features to enable or disable in bulk.
          </PremiumTypography>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {features.map((feature) => (
              <div key={feature.id} className="flex items-center justify-between p-3 border border-oneshot-border rounded-lg">
                <div>
                  <PremiumTypography variant="body" className="font-medium">
                    {feature.name}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {featureControlService.getCategoryDisplayName(feature.category)}
                  </PremiumTypography>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setBulkUpdates(prev => prev.filter(u => u.featureId !== feature.id));
                      setBulkUpdates(prev => [...prev, { featureId: feature.id, isEnabled: true }]);
                    }}
                    className={`px-3 py-1 rounded text-sm ${
                      bulkUpdates.find(u => u.featureId === feature.id && u.isEnabled)
                        ? 'bg-oneshot-success text-oneshot-bg'
                        : 'bg-oneshot-card text-oneshot-text-muted'
                    }`}
                  >
                    Enable
                  </button>
                  <button
                    onClick={() => {
                      setBulkUpdates(prev => prev.filter(u => u.featureId !== feature.id));
                      setBulkUpdates(prev => [...prev, { featureId: feature.id, isEnabled: false }]);
                    }}
                    className={`px-3 py-1 rounded text-sm ${
                      bulkUpdates.find(u => u.featureId === feature.id && !u.isEnabled)
                        ? 'bg-oneshot-danger text-oneshot-bg'
                        : 'bg-oneshot-card text-oneshot-text-muted'
                    }`}
                  >
                    Disable
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleBulkUpdate}
              disabled={isProcessing || bulkUpdates.length === 0}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Updating...
                </>
              ) : (
                <>
                  <Save size={20} className="mr-2" />
                  Update {bulkUpdates.length} Features
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowBulkUpdateModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default AdminFeatureControl;
