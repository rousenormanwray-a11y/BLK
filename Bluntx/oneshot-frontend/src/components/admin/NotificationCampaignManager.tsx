import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  PencilSimple, 
  Trash, 
  Play, 
  Pause, 
  Eye, 
  ChartBar,
  Users,
  PaperPlaneTilt,
  Clock,
  CheckCircle,
  XCircle,
  MagnifyingGlass,
  Funnel,
  SortAscending,
  SortDescending
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumModal
} from '../ui';
import { useNotificationManagement } from '../../contexts/NotificationManagementContext';
import { NotificationCampaign } from '../../types/notification';

const NotificationCampaignManager: React.FC = () => {
  const {
    campaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    sendCampaign,
    pauseCampaign,
    resumeCampaign,
    isLoading
  } = useNotificationManagement();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'created_at' | 'scheduled_at' | 'sent_count'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<NotificationCampaign | null>(null);

  // Filter and sort campaigns
  const filteredCampaigns = campaigns
    .filter(campaign => {
      const matchesSearch = campaign.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           campaign.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus === 'all' || campaign.status === selectedStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleCreateCampaign = () => {
    setSelectedCampaign(null);
    setShowCreateModal(true);
  };

  const handleEditCampaign = (campaign: NotificationCampaign) => {
    setSelectedCampaign(campaign);
    setShowEditModal(true);
  };

  const handleViewAnalytics = (campaign: NotificationCampaign) => {
    setSelectedCampaign(campaign);
    setShowAnalyticsModal(true);
  };

  const handleDeleteCampaign = async (campaign: NotificationCampaign) => {
    if (window.confirm(`Are you sure you want to delete "${campaign.name}"?`)) {
      await deleteCampaign(campaign.id);
    }
  };

  const handleSendCampaign = async (campaign: NotificationCampaign) => {
    if (window.confirm(`Are you sure you want to send "${campaign.name}" to ${campaign.target_audience} users?`)) {
      await sendCampaign(campaign.id);
    }
  };

  const handlePauseCampaign = async (campaign: NotificationCampaign) => {
    await pauseCampaign(campaign.id);
  };

  const handleResumeCampaign = async (campaign: NotificationCampaign) => {
    await resumeCampaign(campaign.id);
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'draft': return <Clock className="w-4 h-4" />;
      case 'scheduled': return <Clock className="w-4 h-4" />;
      case 'paused': return <Pause className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getDeliveryRate = (campaign: NotificationCampaign) => {
    if (campaign.sent_count === 0) return 0;
    return Math.round((campaign.delivered_count / campaign.sent_count) * 100);
  };

  const getOpenRate = (campaign: NotificationCampaign) => {
    if (campaign.delivered_count === 0) return 0;
    return Math.round((campaign.opened_count / campaign.delivered_count) * 100);
  };

  const getClickRate = (campaign: NotificationCampaign) => {
    if (campaign.delivered_count === 0) return 0;
    return Math.round((campaign.clicked_count / campaign.delivered_count) * 100);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-oneshot-text">Notification Campaigns</h1>
          <p className="text-oneshot-text-muted mt-2">
            Create and manage notification campaigns for targeted messaging
          </p>
        </div>
        <AnimatedButton
          onClick={handleCreateCampaign}
          className="flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Campaign
        </AnimatedButton>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-oneshot-text-muted">Total Campaigns</p>
              <p className="text-2xl font-bold text-oneshot-text">{campaigns.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <PaperPlaneTilt className="w-6 h-6 text-blue-500" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-oneshot-text-muted">Active Campaigns</p>
              <p className="text-2xl font-bold text-oneshot-text">
                {campaigns.filter(c => c.status === 'active').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Play className="w-6 h-6 text-green-500" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-oneshot-text-muted">Total Sent</p>
              <p className="text-2xl font-bold text-oneshot-text">
                {campaigns.reduce((sum, c) => sum + c.sent_count, 0).toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-500" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-oneshot-text-muted">Avg. Open Rate</p>
              <p className="text-2xl font-bold text-oneshot-text">
                {campaigns.length > 0 
                  ? Math.round(campaigns.reduce((sum, c) => sum + getOpenRate(c), 0) / campaigns.length)
                  : 0}%
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <ChartBar className="w-6 h-6 text-orange-500" />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Filters */}
      <GlassCard className="p-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 flex-1 min-w-64">
            <MagnifyingGlass className="w-5 h-5 text-oneshot-text-muted" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            />
          </div>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="name">Sort by Name</option>
              <option value="created_at">Sort by Created</option>
              <option value="scheduled_at">Sort by Scheduled</option>
              <option value="sent_count">Sort by Sent Count</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text hover:bg-oneshot-hover transition-colors"
            >
              {sortOrder === 'asc' ? <SortAscending className="w-4 h-4" /> : <SortDescending className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredCampaigns.map((campaign) => (
            <motion.div
              key={campaign.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard className="p-6 h-full flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-oneshot-text mb-2">{campaign.name}</h3>
                    <p className="text-sm text-oneshot-text-muted mb-3">{campaign.description}</p>
                  </div>
                  <PremiumBadge className={getStatusColor(campaign.status)}>
                    {getStatusIcon(campaign.status)}
                    <span className="ml-1">{campaign.status}</span>
                  </PremiumBadge>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-oneshot-text">{campaign.target_audience.toLocaleString()}</div>
                    <div className="text-xs text-oneshot-text-muted">Target Audience</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-oneshot-text">{campaign.sent_count.toLocaleString()}</div>
                    <div className="text-xs text-oneshot-text-muted">Sent</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
                  <div className="text-center">
                    <div className="font-bold text-green-500">{getDeliveryRate(campaign)}%</div>
                    <div className="text-oneshot-text-muted">Delivered</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-blue-500">{getOpenRate(campaign)}%</div>
                    <div className="text-oneshot-text-muted">Opened</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-purple-500">{getClickRate(campaign)}%</div>
                    <div className="text-oneshot-text-muted">Clicked</div>
                  </div>
                </div>

                <div className="mt-auto">
                  <div className="flex items-center justify-between text-xs text-oneshot-text-muted mb-4">
                    <span>Created: {new Date(campaign.created_at).toLocaleDateString()}</span>
                    {campaign.scheduled_at && (
                      <span>Scheduled: {new Date(campaign.scheduled_at).toLocaleDateString()}</span>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <AnimatedButton
                      onClick={() => handleViewAnalytics(campaign)}
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                    >
                      <ChartBar className="w-4 h-4" />
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleEditCampaign(campaign)}
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                    >
                      <PencilSimple className="w-4 h-4" />
                    </AnimatedButton>
                    {campaign.status === 'draft' && (
                      <AnimatedButton
                        onClick={() => handleSendCampaign(campaign)}
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                      >
                        <PaperPlaneTilt className="w-4 h-4" />
                      </AnimatedButton>
                    )}
                    {campaign.status === 'active' && (
                      <AnimatedButton
                        onClick={() => handlePauseCampaign(campaign)}
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                      >
                        <Pause className="w-4 h-4" />
                      </AnimatedButton>
                    )}
                    {campaign.status === 'paused' && (
                      <AnimatedButton
                        onClick={() => handleResumeCampaign(campaign)}
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                      >
                        <Play className="w-4 h-4" />
                      </AnimatedButton>
                    )}
                    <AnimatedButton
                      onClick={() => handleDeleteCampaign(campaign)}
                      size="sm"
                      variant="secondary"
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash className="w-4 h-4" />
                    </AnimatedButton>
                  </div>
                </div>
              </PremiumCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredCampaigns.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📢</div>
          <h3 className="text-xl font-semibold text-oneshot-text mb-2">No campaigns found</h3>
          <p className="text-oneshot-text-muted mb-6">
            {searchQuery || selectedStatus !== 'all'
              ? 'Try adjusting your filters to see more campaigns.'
              : 'Create your first notification campaign to start engaging users.'}
          </p>
          <AnimatedButton onClick={handleCreateCampaign}>
            <Plus className="w-5 h-5 mr-2" />
            Create Campaign
          </AnimatedButton>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <NotificationCampaignForm
          campaign={null}
          onClose={() => setShowCreateModal(false)}
          onSave={createCampaign}
        />
      )}

      {showEditModal && selectedCampaign && (
        <NotificationCampaignForm
          campaign={selectedCampaign}
          onClose={() => setShowEditModal(false)}
          onSave={(campaign) => updateCampaign(selectedCampaign.id, campaign)}
        />
      )}

      {showAnalyticsModal && selectedCampaign && (
        <NotificationCampaignAnalytics
          campaign={selectedCampaign}
          onClose={() => setShowAnalyticsModal(false)}
        />
      )}
    </div>
  );
};

// Placeholder components - these would be implemented separately
const NotificationCampaignForm: React.FC<{
  campaign: NotificationCampaign | null;
  onClose: () => void;
  onSave: (campaign: any) => void;
}> = ({ campaign, onClose, onSave }) => {
  return (
    <PremiumModal isOpen onClose={onClose} title={campaign ? 'Edit Campaign' : 'Create Campaign'}>
      <div className="p-6">
        <p className="text-oneshot-text-muted">Campaign form will be implemented here...</p>
      </div>
    </PremiumModal>
  );
};

const NotificationCampaignAnalytics: React.FC<{
  campaign: NotificationCampaign;
  onClose: () => void;
}> = ({ campaign, onClose }) => {
  return (
    <PremiumModal isOpen onClose={onClose} title="Campaign Analytics">
      <div className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-oneshot-text">{campaign.name}</h3>
            <p className="text-oneshot-text-muted">{campaign.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-semibold text-oneshot-text mb-2">Sent:</h4>
              <p className="text-2xl font-bold text-oneshot-primary">{campaign.sent_count.toLocaleString()}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-oneshot-text mb-2">Delivered:</h4>
              <p className="text-2xl font-bold text-green-500">{campaign.delivered_count.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </PremiumModal>
  );
};

export default NotificationCampaignManager;
