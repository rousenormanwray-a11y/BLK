import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Warning, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Gear, 
  TrendUp, 
  Users, 
  Star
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
  reputationService, 
  ReputationGear, 
  ReputationAnalytics
} from '../../services/reputationService';

interface AdminReputationManagementProps {
  className?: string;
}

const AdminReputationManagement: React.FC<AdminReputationManagementProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'appeals' | 'settings' | 'analytics'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [lowReputationUsers, setLowReputationUsers] = useState<any[]>([]);
  const [pendingAppeals, setPendingAppeals] = useState<any[]>([]);
  const [reputationGear, setReputationGear] = useState<ReputationGear | null>(null);
  const [analytics, setAnalytics] = useState<ReputationAnalytics | null>(null);
  
  // Modal states
  const [showGearModal, setShowGearModal] = useState(false);
  const [showUserDetailsModal, setShowUserDetailsModal] = useState(false);
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [showStrikeModal, setShowStrikeModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Form states
  const [settingsForm, setGearForm] = useState<Partial<ReputationGear>>({});
  const [warningForm, setWarningForm] = useState({
    reason: '',
    severity: 'medium' as 'low' | 'medium' | 'high'
  });
  const [strikeForm, setStrikeForm] = useState({
    reason: '',
    duration: 7
  });

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [lowUsersData, appealsData, settingsData, analyticsData] = await Promise.all([
        reputationService.getLowReputationUsers(30),
        reputationService.getPendingAppeals(),
        reputationService.getReputationGear(),
        reputationService.getReputationAnalytics()
      ]);

      setLowReputationUsers(lowUsersData);
      setPendingAppeals(appealsData);
      setReputationGear(settingsData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load reputation management data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcessAppeal = async (appealId: string, decision: 'approve' | 'reject', adminNotes?: string) => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await reputationService.processAppeal(appealId, decision, adminNotes);

      if (result.success) {
        alert(`Appeal ${decision}d successfully!`);
        setShowAppealModal(false);
        loadDashboardData();
      } else {
        setError(result.message || `Failed to ${decision} appeal`);
      }
    } catch (error) {
      console.error('Process appeal error:', error);
      setError(`Failed to ${decision} appeal`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleIssueWarning = async (userId: string) => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await reputationService.issueWarning(userId, warningForm.reason, warningForm.severity);

      if (result.success) {
        alert('Warning issued successfully!');
        setShowWarningModal(false);
        setWarningForm({ reason: '', severity: 'medium' });
        loadDashboardData();
      } else {
        setError(result.message || 'Failed to issue warning');
      }
    } catch (error) {
      console.error('Issue warning error:', error);
      setError('Failed to issue warning');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleIssueStrike = async (userId: string) => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await reputationService.issueStrike(userId, strikeForm.reason, strikeForm.duration);

      if (result.success) {
        alert('Strike issued successfully!');
        setShowStrikeModal(false);
        setStrikeForm({ reason: '', duration: 7 });
        loadDashboardData();
      } else {
        setError(result.message || 'Failed to issue strike');
      }
    } catch (error) {
      console.error('Issue strike error:', error);
      setError('Failed to issue strike');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateGear = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await reputationService.updateReputationGear(settingsForm);

      if (result.success) {
        alert('Gear updated successfully!');
        setShowGearModal(false);
        loadDashboardData();
      } else {
        setError(result.message || 'Failed to update settings');
      }
    } catch (error) {
      console.error('Update settings error:', error);
      setError('Failed to update settings');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Reputation Management Overview</PremiumTypography>

      {/* Analytics Summary */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Users</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {analytics.totalUsers.toLocaleString()}
                </PremiumTypography>
              </div>
              <Users size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Average Score</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {analytics.averageScore.toFixed(1)}
                </PremiumTypography>
              </div>
              <Star size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Low Reputation</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {analytics.scoreDistribution.poor + analytics.scoreDistribution.veryPoor}
                </PremiumTypography>
              </div>
              <Warning size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Pending Appeals</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {pendingAppeals.length}
                </PremiumTypography>
              </div>
              <AlertTriangle size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* Score Distribution */}
      {analytics && (
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Score Distribution</PremiumTypography>
          <div className="space-y-3">
            {Object.entries(analytics.scoreDistribution).map(([level, count]) => (
              <div key={level} className="flex items-center justify-between">
                <PremiumTypography variant="body" className="capitalize">
                  {level.replace(/([A-Z])/g, ' $1').trim()}
                </PremiumTypography>
                <div className="flex items-center space-x-3">
                  <PremiumProgressBar 
                    value={count} 
                    max={analytics.totalUsers} 
                    size="sm" 
                    className="w-32"
                  />
                  <PremiumTypography variant="body" className="w-12 text-right">
                    {count}
                  </PremiumTypography>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Recent Activity */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-3">Recent Activity</PremiumTypography>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <PremiumTypography variant="body" className="text-sm">Ratings Given</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {analytics.recentActivity.ratingsGiven}
                </PremiumTypography>
              </div>
              <div className="flex items-center justify-between">
                <PremiumTypography variant="body" className="text-sm">Ratings Received</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {analytics.recentActivity.ratingsReceived}
                </PremiumTypography>
              </div>
              <div className="flex items-center justify-between">
                <PremiumTypography variant="body" className="text-sm">Score Changes</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {analytics.recentActivity.scoreChanges}
                </PremiumTypography>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-3">Top Performers</PremiumTypography>
            <div className="space-y-2">
              {analytics.topPerformers.slice(0, 3).map((performer, index) => (
                <div key={performer.userId} className="flex items-center justify-between">
                  <PremiumTypography variant="body" className="text-sm">
                    #{index + 1} {performer.username}
                  </PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium text-oneshot-primary">
                    {performer.score.toFixed(1)}
                  </PremiumTypography>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-3">Quick Actions</PremiumTypography>
            <div className="space-y-2">
              <AnimatedButton
                onClick={() => setShowGearModal(true)}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Gear size={16} className="mr-2" />
                Manage Gear
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setActiveTab('appeals')}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <AlertTriangle size={16} className="mr-2" />
                Review Appeals
              </AnimatedButton>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );

  const renderUsersTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Low Reputation Users</PremiumTypography>
        <AnimatedButton onClick={loadDashboardData} variant="outline">
          <TrendUp size={20} className="mr-2" />
          Refresh
        </AnimatedButton>
      </div>

      <div className="space-y-4">
        {lowReputationUsers.map((user) => (
          <GlassCard key={user.userId} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <Shield size={24} className="text-oneshot-primary" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{user.username}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {user.email}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="text-right">
                  <PremiumTypography variant="h4" className={reputationService.getScoreColor(user.reputationScore)}>
                    {reputationService.formatScore(user.reputationScore)}
                  </PremiumTypography>
                  <PremiumBadge variant="warning">
                    {user.trustLevel}
                  </PremiumBadge>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <PremiumTypography variant="caption" color="muted">Warnings</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium text-oneshot-warning">
                    {user.warnings}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Strikes</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium text-oneshot-danger">
                    {user.strikes}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Last Activity</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {new Date(user.lastActivity).toLocaleDateString()}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Restrictions</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {Object.values(user.restrictions).filter(r => typeof r === 'boolean' ? !r : r > 0).length}
                  </PremiumTypography>
                </div>
              </div>

              <div className="flex space-x-2">
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(user);
                    setShowUserDetailsModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} className="mr-1" />
                  View Details
                </AnimatedButton>
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(user);
                    setShowWarningModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Warning size={16} className="mr-1" />
                  Issue Warning
                </AnimatedButton>
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(user);
                    setShowStrikeModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <AlertTriangle size={16} className="mr-1" />
                  Issue Strike
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderAppealsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Pending Appeals</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {pendingAppeals.length} Pending
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <TrendUp size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {pendingAppeals.map((appeal) => (
          <GlassCard key={appeal.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <AlertTriangle size={24} className="text-oneshot-primary" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{appeal.username}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {appeal.restrictionType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="text-right">
                  <PremiumBadge variant="warning">
                    Pending
                  </PremiumBadge>
                  <PremiumTypography variant="caption" color="muted" className="block mt-1">
                    {new Date(appeal.submittedAt).toLocaleDateString()}
                  </PremiumTypography>
                </div>
              </div>

              <div className="bg-gray-500/10 rounded-lg p-4">
                <PremiumTypography variant="body" className="text-sm">
                  <strong>Reason:</strong> {appeal.reason}
                </PremiumTypography>
                {appeal.evidence && (
                  <PremiumTypography variant="body" className="text-sm mt-2">
                    <strong>Evidence:</strong> {appeal.evidence}
                  </PremiumTypography>
                )}
              </div>

              <div className="flex space-x-2">
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(appeal);
                    setShowAppealModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} className="mr-1" />
                  Review Appeal
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderGearTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Reputation Gear</PremiumTypography>
        <AnimatedButton onClick={() => setShowGearModal(true)}>
          <Gear size={20} className="mr-2" />
          Edit Gear
        </AnimatedButton>
      </div>

      {reputationGear && (
        <div className="space-y-6">
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Score Thresholds</PremiumTypography>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <PremiumTypography variant="body" className="font-medium mb-2">Min Score for Challenges</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {reputationGear.minScoreForChallenges}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="body" className="font-medium mb-2">Min Score for Selling</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {reputationGear.minScoreForSelling}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="body" className="font-medium mb-2">Min Score for High Value</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {reputationGear.minScoreForHighValue}
                </PremiumTypography>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Cooldown Periods</PremiumTypography>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <PremiumTypography variant="body" className="font-medium mb-2">Low Score (hours)</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {reputationGear.cooldownPeriods.lowScore}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="body" className="font-medium mb-2">Very Low Score (hours)</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-danger">
                  {reputationGear.cooldownPeriods.veryLowScore}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="body" className="font-medium mb-2">Strikes (hours)</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-danger">
                  {reputationGear.cooldownPeriods.strikes}
                </PremiumTypography>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Rating Weights</PremiumTypography>
            <div className="space-y-3">
              {Object.entries(reputationGear.ratingWeights).map(([category, weight]) => (
                <div key={category} className="flex items-center justify-between">
                  <PremiumTypography variant="body" className="capitalize">
                    {category.replace(/([A-Z])/g, ' $1').trim()}
                  </PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {weight}%
                  </PremiumTypography>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Reputation Analytics</PremiumTypography>

      {analytics && (
        <div className="space-y-6">
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Category Breakdown</PremiumTypography>
            <div className="space-y-3">
              {Object.entries(analytics.categoryBreakdown).map(([category, score]) => (
                <div key={category} className="flex items-center justify-between">
                  <PremiumTypography variant="body" className="capitalize">
                    {category.replace(/([A-Z])/g, ' $1').trim()}
                  </PremiumTypography>
                  <div className="flex items-center space-x-3">
                    <PremiumProgressBar 
                      value={score} 
                      max={100} 
                      size="sm" 
                      className="w-32"
                    />
                    <PremiumTypography variant="body" className="w-12 text-right">
                      {score.toFixed(1)}
                    </PremiumTypography>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Top Performers</PremiumTypography>
            <div className="space-y-3">
              {analytics.topPerformers.map((performer, index) => (
                <div key={performer.userId} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <PremiumTypography variant="body" className="font-medium w-8">
                      #{index + 1}
                    </PremiumTypography>
                    <PremiumTypography variant="body">
                      {performer.username}
                    </PremiumTypography>
                    <PremiumBadge variant="info">
                      {performer.badge}
                    </PremiumBadge>
                  </div>
                  <PremiumTypography variant="body" className="font-medium text-oneshot-primary">
                    {performer.score.toFixed(1)}
                  </PremiumTypography>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading reputation management data...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <Shield size={20} /> },
            { id: 'users', label: 'Users', icon: <Users size={20} /> },
            { id: 'appeals', label: 'Appeals', icon: <AlertTriangle size={20} /> },
            { id: 'settings', label: 'Gear', icon: <Gear size={20} /> },
            { id: 'analytics', label: 'Analytics', icon: <TrendUp size={20} /> }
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
          {activeTab === 'users' && renderUsersTab()}
          {activeTab === 'appeals' && renderAppealsTab()}
          {activeTab === 'settings' && renderGearTab()}
          {activeTab === 'analytics' && renderAnalyticsTab()}
        </motion.div>
      </AnimatePresence>

      {/* Gear Modal */}
      <PremiumModal
        isOpen={showGearModal}
        onClose={() => setShowGearModal(false)}
        title="Edit Reputation Gear"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Min Score for Challenges</label>
              <input
                type="number"
                value={settingsForm.minScoreForChallenges || reputationGear?.minScoreForChallenges || 0}
                onChange={(e) => setGearForm(prev => ({ ...prev, minScoreForChallenges: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Min Score for Selling</label>
              <input
                type="number"
                value={settingsForm.minScoreForSelling || reputationGear?.minScoreForSelling || 0}
                onChange={(e) => setGearForm(prev => ({ ...prev, minScoreForSelling: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleUpdateGear}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircle size={20} className="mr-2" />
                  Update Gear
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowGearModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Appeal Modal */}
      <PremiumModal
        isOpen={showAppealModal}
        onClose={() => setShowAppealModal(false)}
        title="Review Appeal"
      >
        {selectedItem && (
          <div className="space-y-6">
            <div className="bg-gray-500/10 rounded-lg p-4">
              <PremiumTypography variant="body" className="text-sm">
                <strong>User:</strong> {selectedItem.username}
              </PremiumTypography>
              <PremiumTypography variant="body" className="text-sm mt-2">
                <strong>Restriction:</strong> {selectedItem.restrictionType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </PremiumTypography>
              <PremiumTypography variant="body" className="text-sm mt-2">
                <strong>Reason:</strong> {selectedItem.reason}
              </PremiumTypography>
              {selectedItem.evidence && (
                <PremiumTypography variant="body" className="text-sm mt-2">
                  <strong>Evidence:</strong> {selectedItem.evidence}
                </PremiumTypography>
              )}
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={() => handleProcessAppeal(selectedItem.id, 'approve')}
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle size={20} className="mr-2" />
                    Approve
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => handleProcessAppeal(selectedItem.id, 'reject')}
                disabled={isProcessing}
                variant="outline"
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <XCircle size={20} className="mr-2" />
                    Reject
                  </>
                )}
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>

      {/* Warning Modal */}
      <PremiumModal
        isOpen={showWarningModal}
        onClose={() => setShowWarningModal(false)}
        title="Issue Warning"
      >
        {selectedItem && (
          <div className="space-y-6">
            <PremiumTypography variant="body" className="text-sm">
              Issuing warning to: <strong>{selectedItem.username}</strong>
            </PremiumTypography>

            <div>
              <label className="block text-sm font-medium mb-2">Reason</label>
              <textarea
                value={warningForm.reason}
                onChange={(e) => setWarningForm(prev => ({ ...prev, reason: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                rows={3}
                placeholder="Enter warning reason..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Severity</label>
              <select
                value={warningForm.severity}
                onChange={(e) => setWarningForm(prev => ({ ...prev, severity: e.target.value as any }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={() => handleIssueWarning(selectedItem.userId)}
                disabled={isProcessing || !warningForm.reason}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Issuing...
                  </>
                ) : (
                  <>
                    <Warning size={20} className="mr-2" />
                    Issue Warning
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowWarningModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>

      {/* Strike Modal */}
      <PremiumModal
        isOpen={showStrikeModal}
        onClose={() => setShowStrikeModal(false)}
        title="Issue Strike"
      >
        {selectedItem && (
          <div className="space-y-6">
            <PremiumTypography variant="body" className="text-sm">
              Issuing strike to: <strong>{selectedItem.username}</strong>
            </PremiumTypography>

            <div>
              <label className="block text-sm font-medium mb-2">Reason</label>
              <textarea
                value={strikeForm.reason}
                onChange={(e) => setStrikeForm(prev => ({ ...prev, reason: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                rows={3}
                placeholder="Enter strike reason..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Duration (days)</label>
              <input
                type="number"
                value={strikeForm.duration}
                onChange={(e) => setStrikeForm(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                min="1"
                max="30"
              />
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={() => handleIssueStrike(selectedItem.userId)}
                disabled={isProcessing || !strikeForm.reason}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Issuing...
                  </>
                ) : (
                  <>
                    <AlertTriangle size={20} className="mr-2" />
                    Issue Strike
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowStrikeModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </AnimatedButton>
            </div>
          </div>
        )}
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

export default AdminReputationManagement;

