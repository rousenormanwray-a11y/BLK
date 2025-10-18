import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Gear, 
  CheckCircle, 
  XCircle, 
  WarningCircle, 
  Clock, 
  Money, 
  ChartLineUp, 
  TrendDown,
  Users,
  Buildings,
  Crown,
  Bank,
  CreditCard,
  Receipt,
  Download,
  Upload,
  ArrowsClockwise,
  Search,
  Filter,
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
  GameController,
  MapPin,
  Phone,
  Envelope,
  Calendar,
  Star,
  Shield,
  Warning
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
import { commissionService, VenueEarnings, CommissionTransaction, PayoutSchedule } from '../../services/commissionService';
import { apiService } from '../../services/api';

interface VenueApproval {
  id: string;
  venueName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  businessType: string;
  totalTables: number;
  hourlyRate: number;
  description: string;
  photos: string[];
  businessLicense?: string;
  taxCertificate?: string;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  notes?: string;
}

interface CommissionGear {
  defaultCommissionRate: number;
  platformFeeRate: number;
  featuredListingCost: number;
  payoutFrequency: 'weekly' | 'monthly';
  payoutDay: number; // 1-7 for weekly (Monday=1), 1-31 for monthly
  minimumPayoutAmount: number;
  maximumPayoutAmount: number;
  autoPayoutEnabled: boolean;
  payoutMethods: string[];
  commissionTiers: Array<{
    minMatches: number;
    maxMatches?: number;
    commissionRate: number;
    description: string;
  }>;
}

interface AdminCommissionSettingsProps {
  className?: string;
}

const AdminCommissionSettings: React.FC<AdminCommissionSettingsProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'approvals' | 'settings' | 'payouts' | 'analytics'>('approvals');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Venue approvals
  const [pendingApprovals, setPendingApprovals] = useState<VenueApproval[]>([]);
  const [selectedApproval, setSelectedApproval] = useState<VenueApproval | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject'>('approve');
  const [approvalNotes, setApprovalNotes] = useState('');
  const [isProcessingApproval, setIsProcessingApproval] = useState(false);
  
  // Commission settings
  const [commissionGear, setCommissionGear] = useState<CommissionGear>({
    defaultCommissionRate: 0.10,
    platformFeeRate: 0.10,
    featuredListingCost: 10000,
    payoutFrequency: 'weekly',
    payoutDay: 1,
    minimumPayoutAmount: 1000,
    maximumPayoutAmount: 1000000,
    autoPayoutEnabled: true,
    payoutMethods: ['bank_transfer', 'mobile_money'],
    commissionTiers: [
      { minMatches: 0, maxMatches: 10, commissionRate: 0.08, description: 'New Venue (0-10 matches)' },
      { minMatches: 11, maxMatches: 50, commissionRate: 0.10, description: 'Established Venue (11-50 matches)' },
      { minMatches: 51, commissionRate: 0.12, description: 'Premium Venue (50+ matches)' }
    ]
  });
  const [isSavingGear, setIsSavingGear] = useState(false);
  
  // Payouts
  const [pendingPayouts, setPendingPayouts] = useState<any[]>([]);
  const [isProcessingPayouts, setIsProcessingPayouts] = useState(false);
  
  // Analytics
  const [commissionStats, setCommissionStats] = useState<any>(null);

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [approvalsData, settingsData, payoutsData, statsData] = await Promise.all([
        apiService.request('/admin/venue-approvals'),
        apiService.request('/admin/commission-settings'),
        apiService.request('/admin/pending-payouts'),
        commissionService.getCommissionStats()
      ]);

      setPendingApprovals(approvalsData.data || []);
      setCommissionGear(settingsData.data || commissionGear);
      setPendingPayouts(payoutsData.data || []);
      setCommissionStats(statsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVenueApproval = async (action: 'approve' | 'reject') => {
    if (!selectedApproval) return;

    setIsProcessingApproval(true);
    setError('');

    try {
      const response = await apiService.request(`/admin/venue-approval/${selectedApproval.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          action,
          notes: approvalNotes,
          rejectionReason: action === 'reject' ? approvalNotes : undefined
        })
      });

      if (response.success) {
        setShowApprovalModal(false);
        setSelectedApproval(null);
        setApprovalNotes('');
        await loadDashboardData(); // Refresh data
        alert(`Venue ${action === 'approve' ? 'approved' : 'rejected'} successfully!`);
      } else {
        setError(response.message || `Failed to ${action} venue`);
      }
    } catch (error) {
      console.error('Venue approval error:', error);
      setError(`Failed to ${action} venue`);
    } finally {
      setIsProcessingApproval(false);
    }
  };

  const handleSaveGear = async () => {
    setIsSavingGear(true);
    setError('');

    try {
      const response = await apiService.request('/admin/commission-settings', {
        method: 'PUT',
        body: JSON.stringify(commissionGear)
      });

      if (response.success) {
        alert('Commission settings saved successfully!');
      } else {
        setError(response.message || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Gear save error:', error);
      setError('Failed to save settings');
    } finally {
      setIsSavingGear(false);
    }
  };

  const handleProcessPayouts = async () => {
    setIsProcessingPayouts(true);
    setError('');

    try {
      const result = await commissionService.processWeeklyPayouts();
      alert(`Payouts processed: ${result.processed} successful, ${result.failed} failed`);
      await loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Payout processing error:', error);
      setError('Failed to process payouts');
    } finally {
      setIsProcessingPayouts(false);
    }
  };

  const renderApprovalsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Venue Approvals</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="warning">
            {pendingApprovals.length} Pending
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <ArrowsClockwise size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {pendingApprovals.map((approval) => (
          <GlassCard key={approval.id} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <PremiumTypography variant="h4">{approval.venueName}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      Owner: {approval.ownerName} • {approval.businessType}
                    </PremiumTypography>
                  </div>
                  <PremiumBadge 
                    variant={
                      approval.status === 'pending' ? 'warning' :
                      approval.status === 'under_review' ? 'info' :
                      approval.status === 'approved' ? 'success' :
                      'danger'
                    }
                  >
                    {approval.status.replace('_', ' ')}
                  </PremiumBadge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <PremiumTypography variant="caption" color="muted">Location</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {approval.address}, {approval.city}, {approval.state}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Contact</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {approval.email} • {approval.phone}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Tables</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {approval.totalTables} tables • ₦{approval.hourlyRate}/hour
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Submitted</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {new Date(approval.submittedAt).toLocaleDateString()}
                    </PremiumTypography>
                  </div>
                </div>

                <div>
                  <PremiumTypography variant="caption" color="muted">Description</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {approval.description}
                  </PremiumTypography>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <PremiumTypography variant="caption" color="muted">Photos</PremiumTypography>
                  <div className="grid grid-cols-2 gap-2">
                    {approval.photos.slice(0, 4).map((photo, index) => (
                      <div key={index} className="aspect-square bg-oneshot-bg rounded-lg overflow-hidden">
                        <img 
                          src={photo} 
                          alt={`Venue photo ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <AnimatedButton
                    onClick={() => {
                      setSelectedApproval(approval);
                      setApprovalAction('approve');
                      setShowApprovalModal(true);
                    }}
                    className="flex-1"
                    size="sm"
                  >
                    <CheckCircle size={16} className="mr-1" />
                    Approve
                  </AnimatedButton>
                  
                  <AnimatedButton
                    onClick={() => {
                      setSelectedApproval(approval);
                      setApprovalAction('reject');
                      setShowApprovalModal(true);
                    }}
                    variant="outline"
                    className="flex-1"
                    size="sm"
                  >
                    <XCircle size={16} className="mr-1" />
                    Reject
                  </AnimatedButton>
                </div>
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
        <PremiumTypography variant="h3">Commission Gear</PremiumTypography>
        <AnimatedButton
          onClick={handleSaveGear}
          disabled={isSavingGear}
        >
          {isSavingGear ? (
            <>
              <PremiumLoadingSpinner size="sm" className="mr-2" />
              Saving...
            </>
          ) : (
            <>
              <FloppyDisk size={20} className="mr-2" />
              Save Gear
            </>
          )}
        </AnimatedButton>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Gear */}
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Basic Gear</PremiumTypography>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Default Commission Rate (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={commissionGear.defaultCommissionRate * 100}
                onChange={(e) => setCommissionGear(prev => ({
                  ...prev,
                  defaultCommissionRate: parseFloat(e.target.value) / 100
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Platform Fee Rate (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={commissionGear.platformFeeRate * 100}
                onChange={(e) => setCommissionGear(prev => ({
                  ...prev,
                  platformFeeRate: parseFloat(e.target.value) / 100
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Featured Listing Cost (₦)</label>
              <input
                type="number"
                min="1000"
                step="1000"
                value={commissionGear.featuredListingCost}
                onChange={(e) => setCommissionGear(prev => ({
                  ...prev,
                  featuredListingCost: parseInt(e.target.value)
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>
          </div>
        </GlassCard>

        {/* Payout Gear */}
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Payout Gear</PremiumTypography>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Payout Frequency</label>
              <select
                value={commissionGear.payoutFrequency}
                onChange={(e) => setCommissionGear(prev => ({
                  ...prev,
                  payoutFrequency: e.target.value as 'weekly' | 'monthly'
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {commissionGear.payoutFrequency === 'weekly' ? 'Payout Day (1=Monday)' : 'Payout Day (1-31)'}
              </label>
              <input
                type="number"
                min="1"
                max={commissionGear.payoutFrequency === 'weekly' ? '7' : '31'}
                value={commissionGear.payoutDay}
                onChange={(e) => setCommissionGear(prev => ({
                  ...prev,
                  payoutDay: parseInt(e.target.value)
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Min Payout (₦)</label>
                <input
                  type="number"
                  min="100"
                  value={commissionGear.minimumPayoutAmount}
                  onChange={(e) => setCommissionGear(prev => ({
                    ...prev,
                    minimumPayoutAmount: parseInt(e.target.value)
                  }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Max Payout (₦)</label>
                <input
                  type="number"
                  min="1000"
                  value={commissionGear.maximumPayoutAmount}
                  onChange={(e) => setCommissionGear(prev => ({
                    ...prev,
                    maximumPayoutAmount: parseInt(e.target.value)
                  }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoPayout"
                checked={commissionGear.autoPayoutEnabled}
                onChange={(e) => setCommissionGear(prev => ({
                  ...prev,
                  autoPayoutEnabled: e.target.checked
                }))}
                className="mr-3"
              />
              <label htmlFor="autoPayout" className="text-sm font-medium">
                Enable Automatic Payouts
              </label>
            </div>
          </div>
        </GlassCard>

        {/* Commission Tiers */}
        <GlassCard className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h4">Commission Tiers</PremiumTypography>
            <AnimatedButton
              onClick={() => setCommissionGear(prev => ({
                ...prev,
                commissionTiers: [...prev.commissionTiers, {
                  minMatches: 0,
                  commissionRate: 0.10,
                  description: 'New Tier'
                }]
              }))}
              variant="outline"
              size="sm"
            >
              <Plus size={16} className="mr-2" />
              Add Tier
            </AnimatedButton>
          </div>

          <div className="space-y-4">
            {commissionGear.commissionTiers.map((tier, index) => (
              <div key={index} className="flex items-center space-x-4 p-4 bg-oneshot-bg rounded-lg">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Min Matches</label>
                    <input
                      type="number"
                      min="0"
                      value={tier.minMatches}
                      onChange={(e) => {
                        const newTiers = [...commissionGear.commissionTiers];
                        newTiers[index].minMatches = parseInt(e.target.value);
                        setCommissionGear(prev => ({ ...prev, commissionTiers: newTiers }));
                      }}
                      className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Max Matches</label>
                    <input
                      type="number"
                      min="0"
                      value={tier.maxMatches || ''}
                      onChange={(e) => {
                        const newTiers = [...commissionGear.commissionTiers];
                        newTiers[index].maxMatches = e.target.value ? parseInt(e.target.value) : undefined;
                        setCommissionGear(prev => ({ ...prev, commissionTiers: newTiers }));
                      }}
                      className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                      placeholder="No limit"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Commission Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      step="0.1"
                      value={tier.commissionRate * 100}
                      onChange={(e) => {
                        const newTiers = [...commissionGear.commissionTiers];
                        newTiers[index].commissionRate = parseFloat(e.target.value) / 100;
                        setCommissionGear(prev => ({ ...prev, commissionTiers: newTiers }));
                      }}
                      className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <input
                    type="text"
                    value={tier.description}
                    onChange={(e) => {
                      const newTiers = [...commissionGear.commissionTiers];
                      newTiers[index].description = e.target.value;
                      setCommissionGear(prev => ({ ...prev, commissionTiers: newTiers }));
                    }}
                    className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  />
                </div>
                <AnimatedButton
                  onClick={() => {
                    const newTiers = commissionGear.commissionTiers.filter((_, i) => i !== index);
                    setCommissionGear(prev => ({ ...prev, commissionTiers: newTiers }));
                  }}
                  variant="outline"
                  size="sm"
                >
                  <Trash size={16} />
                </AnimatedButton>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );

  const renderPayoutsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Payout Management</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="warning">
            {pendingPayouts.length} Pending
          </PremiumBadge>
          <AnimatedButton
            onClick={handleProcessPayouts}
            disabled={isProcessingPayouts}
          >
            {isProcessingPayouts ? (
              <>
                <PremiumLoadingSpinner size="sm" className="mr-2" />
                Processing...
              </>
            ) : (
              <>
                <Bank size={20} className="mr-2" />
                Process Payouts
              </>
            )}
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {pendingPayouts.map((payout) => (
          <GlassCard key={payout.venueId} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="h4">{payout.venueName}</PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  {payout.transactionCount} transactions
                </PremiumTypography>
              </div>
              <div className="text-right">
                <PremiumTypography variant="h4" className="text-oneshot-success">
                  {commissionService.formatCurrency(payout.pendingAmount)}
                </PremiumTypography>
                <PremiumBadge variant="warning">Pending</PremiumBadge>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Commission Analytics</PremiumTypography>
      
      {commissionStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Venues</PremiumTypography>
                <PremiumTypography variant="h3">{commissionStats.totalVenues}</PremiumTypography>
              </div>
              <Buildings size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Commissions</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {commissionService.formatCurrency(commissionStats.totalCommissions)}
                </PremiumTypography>
              </div>
              <Money size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Pending Payouts</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {commissionService.formatCurrency(commissionStats.pendingPayouts)}
                </PremiumTypography>
              </div>
              <Clock size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Avg Commission Rate</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {(commissionStats.averageCommissionRate * 100).toFixed(1)}%
                </PremiumTypography>
              </div>
              <ChartLineUp size={32} className="text-oneshot-primary" />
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
        <span className="ml-3 text-oneshot-text-muted">Loading admin dashboard...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'approvals', label: 'Venue Approvals', icon: <CheckCircle size={20} /> },
            { id: 'settings', label: 'Commission Gear', icon: <Gear size={20} /> },
            { id: 'payouts', label: 'Payouts', icon: <Bank size={20} /> },
            { id: 'analytics', label: 'Analytics', icon: <ChartLineUp size={20} /> }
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
          {activeTab === 'approvals' && renderApprovalsTab()}
          {activeTab === 'settings' && renderGearTab()}
          {activeTab === 'payouts' && renderPayoutsTab()}
          {activeTab === 'analytics' && renderAnalyticsTab()}
        </motion.div>
      </AnimatePresence>

      {/* Venue Approval Modal */}
      <PremiumModal
        isOpen={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
        title={`${approvalAction === 'approve' ? 'Approve' : 'Reject'} Venue`}
      >
        <div className="space-y-6">
          {selectedApproval && (
            <div>
              <PremiumTypography variant="h4" className="mb-2">
                {selectedApproval.venueName}
              </PremiumTypography>
              <PremiumTypography variant="body" color="muted">
                Owner: {selectedApproval.ownerName} • {selectedApproval.businessType}
              </PremiumTypography>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">
              {approvalAction === 'approve' ? 'Approval Notes (Optional)' : 'Rejection Reason (Required)'}
            </label>
            <textarea
              value={approvalNotes}
              onChange={(e) => setApprovalNotes(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              placeholder={approvalAction === 'approve' ? 'Add any notes about the approval...' : 'Explain why the venue is being rejected...'}
              required={approvalAction === 'reject'}
            />
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => handleVenueApproval(approvalAction)}
              disabled={isProcessingApproval || (approvalAction === 'reject' && !approvalNotes.trim())}
              className="flex-1"
            >
              {isProcessingApproval ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  {approvalAction === 'approve' ? <CheckCircle size={20} className="mr-2" /> : <XCircle size={20} className="mr-2" />}
                  {approvalAction === 'approve' ? 'Approve Venue' : 'Reject Venue'}
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowApprovalModal(false)}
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

export default AdminCommissionSettings;
