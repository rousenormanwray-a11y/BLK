import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  Users, 
  PaperPlaneTilt, 
  ChartBar, 
  Gear,
  Plus,
  Eye,
  Play,
  Pause,
  Clock,
  CheckCircle,
  XCircle,
  TrendUp,
  TrendDown
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumTabs
} from '../ui';
import { useNotificationManagement } from '../../contexts/NotificationManagementContext';
import NotificationTemplateManager from './NotificationTemplateManager';
import NotificationCampaignManager from './NotificationCampaignManager';
import UserSegmentationManager from './UserSegmentationManager';
import NotificationAnalyticsDashboard from './NotificationAnalyticsDashboard';

const NotificationManagementDashboard: React.FC = () => {
  const {
    templates,
    campaigns,
    segments,
    isLoading
  } = useNotificationManagement();

  const [activeTab, setActiveTab] = useState<'overview' | 'templates' | 'campaigns' | 'segments' | 'analytics'>('overview');

  // Calculate overview stats
  const totalTemplates = templates.length;
  const activeTemplates = templates.filter(t => t.status === 'active').length;
  const totalCampaigns = campaigns.length;
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const totalSegments = segments.length;
  const totalUsers = segments.reduce((sum, s) => sum + s.user_count, 0);
  const totalSent = campaigns.reduce((sum, c) => sum + c.sent_count, 0);
  const totalDelivered = campaigns.reduce((sum, c) => sum + c.delivered_count, 0);
  const totalOpened = campaigns.reduce((sum, c) => sum + c.opened_count, 0);
  const totalClicked = campaigns.reduce((sum, c) => sum + c.clicked_count, 0);

  const deliveryRate = totalSent > 0 ? Math.round((totalDelivered / totalSent) * 100) : 0;
  const openRate = totalDelivered > 0 ? Math.round((totalOpened / totalDelivered) * 100) : 0;
  const clickRate = totalDelivered > 0 ? Math.round((totalClicked / totalDelivered) * 100) : 0;

  // Recent activity
  const recentCampaigns = campaigns
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const recentTemplates = templates
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'draft': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'scheduled': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'paused': return <Pause className="w-4 h-4 text-orange-500" />;
      case 'completed': return <CheckCircle className="w-4 h-4 text-purple-500" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/10 text-green-500';
      case 'draft': return 'bg-yellow-500/10 text-yellow-500';
      case 'scheduled': return 'bg-blue-500/10 text-blue-500';
      case 'paused': return 'bg-orange-500/10 text-orange-500';
      case 'completed': return 'bg-purple-500/10 text-purple-500';
      case 'cancelled': return 'bg-red-500/10 text-red-500';
      default: return 'bg-gray-500/10 text-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  const tabs = [
    { id: 'overview', key: 'overview', label: 'Overview', icon: <ChartBar className="w-4 h-4" /> },
    { id: 'templates', key: 'templates', label: 'Templates', icon: <Bell className="w-4 h-4" /> },
    { id: 'campaigns', key: 'campaigns', label: 'Campaigns', icon: <PaperPlaneTilt className="w-4 h-4" /> },
    { id: 'segments', key: 'segments', label: 'Segments', icon: <Users className="w-4 h-4" /> },
    { id: 'analytics', key: 'analytics', label: 'Analytics', icon: <ChartBar className="w-4 h-4" /> }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-oneshot-text">Notification Management</h1>
          <p className="text-oneshot-text-muted mt-2">
            Manage notification templates, campaigns, and user segments
          </p>
        </div>
        <div className="flex gap-3">
          <AnimatedButton
            onClick={() => setActiveTab('templates')}
            variant="secondary"
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Template
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('campaigns')}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Campaign
          </AnimatedButton>
        </div>
      </div>

      {/* Tabs */}
      <PremiumTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={(tabId: string) => setActiveTab(tabId as any)}
        className="mb-6"
      />

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <GlassCard className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-oneshot-text-muted">Total Templates</p>
                    <p className="text-2xl font-bold text-oneshot-text">{totalTemplates}</p>
                    <p className="text-xs text-green-500">{activeTemplates} active</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                    <Bell className="w-6 h-6 text-blue-500" />
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-oneshot-text-muted">Total Campaigns</p>
                    <p className="text-2xl font-bold text-oneshot-text">{totalCampaigns}</p>
                    <p className="text-xs text-green-500">{activeCampaigns} active</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                    <PaperPlaneTilt className="w-6 h-6 text-green-500" />
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-oneshot-text-muted">User Segments</p>
                    <p className="text-2xl font-bold text-oneshot-text">{totalSegments}</p>
                    <p className="text-xs text-blue-500">{totalUsers.toLocaleString()} users</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-purple-500" />
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-oneshot-text-muted">Total Sent</p>
                    <p className="text-2xl font-bold text-oneshot-text">{totalSent.toLocaleString()}</p>
                    <p className="text-xs text-orange-500">{deliveryRate}% delivered</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center">
                    <ChartBar className="w-6 h-6 text-orange-500" />
                  </div>
                </div>
              </GlassCard>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassCard className="p-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-500 mb-2">{deliveryRate}%</div>
                  <div className="text-sm text-oneshot-text-muted mb-2">Delivery Rate</div>
                  <div className="text-xs text-oneshot-text-muted">
                    {totalDelivered.toLocaleString()} of {totalSent.toLocaleString()} delivered
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-500 mb-2">{openRate}%</div>
                  <div className="text-sm text-oneshot-text-muted mb-2">Open Rate</div>
                  <div className="text-xs text-oneshot-text-muted">
                    {totalOpened.toLocaleString()} of {totalDelivered.toLocaleString()} opened
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-500 mb-2">{clickRate}%</div>
                  <div className="text-sm text-oneshot-text-muted mb-2">Click Rate</div>
                  <div className="text-xs text-oneshot-text-muted">
                    {totalClicked.toLocaleString()} of {totalDelivered.toLocaleString()} clicked
                  </div>
                </div>
              </GlassCard>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-oneshot-text">Recent Campaigns</h3>
                  <AnimatedButton
                    onClick={() => setActiveTab('campaigns')}
                    size="sm"
                    variant="secondary"
                  >
                    View All
                  </AnimatedButton>
                </div>
                <div className="space-y-3">
                  {recentCampaigns.map((campaign) => (
                    <div key={campaign.id} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(campaign.status)}
                        <div>
                          <p className="text-sm font-medium text-oneshot-text">{campaign.name}</p>
                          <p className="text-xs text-oneshot-text-muted">
                            {campaign.sent_count.toLocaleString()} sent
                          </p>
                        </div>
                      </div>
                      <PremiumBadge className={getStatusColor(campaign.status)}>
                        {campaign.status}
                      </PremiumBadge>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-oneshot-text">Recent Templates</h3>
                  <AnimatedButton
                    onClick={() => setActiveTab('templates')}
                    size="sm"
                    variant="secondary"
                  >
                    View All
                  </AnimatedButton>
                </div>
                <div className="space-y-3">
                  {recentTemplates.map((template) => (
                    <div key={template.id} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                          <Bell className="w-4 h-4 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-oneshot-text">{template.name}</p>
                          <p className="text-xs text-oneshot-text-muted">{template.type} • {template.category}</p>
                        </div>
                      </div>
                      <PremiumBadge className={getStatusColor(template.status)}>
                        {template.status}
                      </PremiumBadge>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          </motion.div>
        )}

        {activeTab === 'templates' && (
          <motion.div
            key="templates"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <NotificationTemplateManager />
          </motion.div>
        )}

        {activeTab === 'campaigns' && (
          <motion.div
            key="campaigns"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <NotificationCampaignManager />
          </motion.div>
        )}

        {activeTab === 'segments' && (
          <motion.div
            key="segments"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <UserSegmentationManager />
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <NotificationAnalyticsDashboard />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationManagementDashboard;
