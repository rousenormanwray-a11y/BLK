import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Money, 
  TrendUp, 
  TrendDown, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  WarningCircle,
  Star,
  Crown,
  Bank,
  CreditCard,
  Receipt,
  Download,
  ArrowsClockwise,
  Eye,
  EyeSlash,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Trophy,
  Users,
  GameController,
  MapPin,
  Phone,
  Envelope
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

interface VenueCommissionDashboardProps {
  venueId: string;
  className?: string;
}

const VenueCommissionDashboard: React.FC<VenueCommissionDashboardProps> = ({
  venueId,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'payouts' | 'featured'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [earnings, setEarnings] = useState<VenueEarnings | null>(null);
  const [transactions, setTransactions] = useState<CommissionTransaction[]>([]);
  const [payoutSchedule, setPayoutSchedule] = useState<PayoutSchedule[]>([]);
  const [showFeaturedModal, setShowFeaturedModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  
  // Featured listing states
  const [featuredDuration, setFeaturedDuration] = useState(1);
  const [featuredPaymentMethod, setFeaturedPaymentMethod] = useState('bank_transfer');
  const [isPurchasingFeatured, setIsPurchasingFeatured] = useState(false);
  
  // Payout states
  const [payoutMethod, setPayoutMethod] = useState('bank_transfer');
  const [payoutDetails, setPayoutDetails] = useState({
    accountNumber: '',
    bankName: '',
    accountName: '',
    phoneNumber: '',
    provider: ''
  });
  const [isUpdatingPayout, setIsUpdatingPayout] = useState(false);

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, [venueId]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [earningsData, transactionsData, scheduleData] = await Promise.all([
        commissionService.getVenueEarnings(venueId),
        commissionService.getVenueTransactions(venueId, { limit: 10 }),
        commissionService.getPayoutSchedule(venueId)
      ]);

      setEarnings(earningsData);
      setTransactions(transactionsData.transactions);
      setPayoutSchedule(scheduleData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePurchaseFeatured = async () => {
    setIsPurchasingFeatured(true);
    setError('');

    try {
      const result = await commissionService.purchaseFeaturedListing(
        venueId,
        featuredDuration,
        featuredPaymentMethod
      );

      if (result.success) {
        setShowFeaturedModal(false);
        await loadDashboardData(); // Refresh data
        // Show success message
        alert(`Featured listing purchased successfully! Featured until: ${result.featuredUntil}`);
      } else {
        setError('Failed to purchase featured listing');
      }
    } catch (error) {
      console.error('Featured listing purchase error:', error);
      setError('Failed to purchase featured listing');
    } finally {
      setIsPurchasingFeatured(false);
    }
  };

  const handleUpdatePayoutDetails = async () => {
    setIsUpdatingPayout(true);
    setError('');

    try {
      const success = await commissionService.updatePayoutDetails(venueId, {
        method: payoutMethod as any,
        ...payoutDetails
      });

      if (success) {
        setShowPayoutModal(false);
        await loadDashboardData(); // Refresh data
        alert('Payout details updated successfully!');
      } else {
        setError('Failed to update payout details');
      }
    } catch (error) {
      console.error('Payout details update error:', error);
      setError('Failed to update payout details');
    } finally {
      setIsUpdatingPayout(false);
    }
  };

  const renderOverviewTab = () => {
    if (!earnings) return null;

    return (
      <div className="space-y-6">
        {/* Earnings Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Total Earnings
                </PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {commissionService.formatCurrency(earnings.totalEarnings)}
                </PremiumTypography>
              </div>
              <Money size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Pending Earnings
                </PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {commissionService.formatCurrency(earnings.pendingEarnings)}
                </PremiumTypography>
              </div>
              <Clock size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Total Matches
                </PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {earnings.totalMatches}
                </PremiumTypography>
              </div>
              <Trophy size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Commission Rate
                </PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {(earnings.commissionRate * 100).toFixed(1)}%
                </PremiumTypography>
              </div>
              <TrendUp size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>
        </div>

        {/* Featured Status */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              {earnings.isFeatured ? (
                <Crown size={24} className="text-oneshot-gold" />
              ) : (
                <Star size={24} className="text-oneshot-text-muted" />
              )}
              <PremiumTypography variant="h4">
                Featured Listing Status
              </PremiumTypography>
            </div>
            <PremiumBadge 
              variant={earnings.isFeatured ? 'success' : 'warning'}
            >
              {earnings.isFeatured ? 'Featured' : 'Not Featured'}
            </PremiumBadge>
          </div>

          {earnings.isFeatured ? (
            <div className="space-y-3">
              <PremiumTypography variant="body" color="muted">
                Your venue is currently featured and appears at the top of search results.
              </PremiumTypography>
              {earnings.featuredUntil && (
                <div className="flex items-center space-x-2">
                  <Calendar size={16} className="text-oneshot-info" />
                  <PremiumTypography variant="caption" color="muted">
                    Featured until: {new Date(earnings.featuredUntil).toLocaleDateString()}
                  </PremiumTypography>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <PremiumTypography variant="body" color="muted">
                Get more visibility by purchasing a featured listing. Your venue will appear at the top of search results.
              </PremiumTypography>
              <AnimatedButton
                onClick={() => setShowFeaturedModal(true)}
                className="w-full md:w-auto"
              >
                <Crown size={20} className="mr-2" />
                Purchase Featured Listing
              </AnimatedButton>
            </div>
          )}
        </GlassCard>

        {/* Payout Information */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h4">Payout Information</PremiumTypography>
            <AnimatedButton
              onClick={() => setShowPayoutModal(true)}
              variant="outline"
              size="sm"
            >
              <CreditCard size={16} className="mr-2" />
              Update Details
            </AnimatedButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <PremiumTypography variant="caption" color="muted">
                Payout Frequency
              </PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {earnings.payoutFrequency === 'weekly' ? 'Weekly (Mondays)' : 'Monthly (1st)'}
              </PremiumTypography>
            </div>
            
            <div>
              <PremiumTypography variant="caption" color="muted">
                Next Payout
              </PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {earnings.nextPayout ? 
                  new Date(earnings.nextPayout).toLocaleDateString() : 
                  'Not scheduled'
                }
              </PremiumTypography>
            </div>
            
            <div>
              <PremiumTypography variant="caption" color="muted">
                Last Payout
              </PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {earnings.lastPayout ? 
                  new Date(earnings.lastPayout).toLocaleDateString() : 
                  'Never'
                }
              </PremiumTypography>
            </div>
            
            <div>
              <PremiumTypography variant="caption" color="muted">
                Total Paid
              </PremiumTypography>
              <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                {commissionService.formatCurrency(earnings.paidEarnings)}
              </PremiumTypography>
            </div>
          </div>
        </GlassCard>

        {/* Recent Transactions Preview */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h4">Recent Transactions</PremiumTypography>
            <AnimatedButton
              onClick={() => setActiveTab('transactions')}
              variant="outline"
              size="sm"
            >
              View All
              <ArrowRight size={16} className="ml-2" />
            </AnimatedButton>
          </div>

          <div className="space-y-3">
            {transactions.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    transaction.status === 'paid' ? 'bg-oneshot-success' :
                    transaction.status === 'processed' ? 'bg-oneshot-info' :
                    transaction.status === 'pending' ? 'bg-oneshot-warning' :
                    'bg-oneshot-danger'
                  }`} />
                  <div>
                    <PremiumTypography variant="body" className="font-medium">
                      Match #{transaction.matchId.slice(-6)}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </PremiumTypography>
                  </div>
                </div>
                <div className="text-right">
                  <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                    +{commissionService.formatCurrency(transaction.commissionAmount)}
                  </PremiumTypography>
                  <PremiumBadge 
                    variant={
                      transaction.status === 'paid' ? 'success' :
                      transaction.status === 'processed' ? 'info' :
                      transaction.status === 'pending' ? 'warning' :
                      'danger'
                    }
                    size="sm"
                  >
                    {transaction.status}
                  </PremiumBadge>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    );
  };

  const renderTransactionsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">All Transactions</PremiumTypography>
        <AnimatedButton onClick={loadDashboardData} variant="outline">
          <Refresh size={20} className="mr-2" />
          Refresh
        </AnimatedButton>
      </div>

      <div className="space-y-4">
        {transactions.map((transaction) => (
          <GlassCard key={transaction.id} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Match ID
                </PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  #{transaction.matchId.slice(-8)}
                </PremiumTypography>
              </div>
              
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Stake Amount
                </PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {commissionService.formatCurrency(transaction.stakeAmount)}
                </PremiumTypography>
              </div>
              
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Commission
                </PremiumTypography>
                <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                  +{commissionService.formatCurrency(transaction.commissionAmount)}
                </PremiumTypography>
              </div>
              
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Status
                </PremiumTypography>
                <PremiumBadge 
                  variant={
                    transaction.status === 'paid' ? 'success' :
                    transaction.status === 'processed' ? 'info' :
                    transaction.status === 'pending' ? 'warning' :
                    'danger'
                  }
                >
                  {transaction.status}
                </PremiumBadge>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-oneshot-border">
              <div className="flex items-center justify-between text-sm text-oneshot-text-muted">
                <span>Created: {new Date(transaction.createdAt).toLocaleString()}</span>
                {transaction.paidAt && (
                  <span>Paid: {new Date(transaction.paidAt).toLocaleString()}</span>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderPayoutsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Payout Schedule</PremiumTypography>
        <AnimatedButton onClick={loadDashboardData} variant="outline">
          <Refresh size={20} className="mr-2" />
          Refresh
        </AnimatedButton>
      </div>

      <div className="space-y-4">
        {payoutSchedule.map((payout) => (
          <GlassCard key={payout.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <PremiumTypography variant="h4">
                  {commissionService.formatCurrency(payout.amount)}
                </PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  {payout.transactions.length} transactions
                </PremiumTypography>
              </div>
              <PremiumBadge 
                variant={
                  payout.status === 'completed' ? 'success' :
                  payout.status === 'processing' ? 'info' :
                  payout.status === 'scheduled' ? 'warning' :
                  'danger'
                }
              >
                {payout.status}
              </PremiumBadge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Scheduled Date
                </PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {new Date(payout.scheduledDate).toLocaleDateString()}
                </PremiumTypography>
              </div>
              
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Payout Method
                </PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {payout.payoutMethod.replace('_', ' ').toUpperCase()}
                </PremiumTypography>
              </div>
              
              <div>
                <PremiumTypography variant="caption" color="muted">
                  Created
                </PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {new Date(payout.createdAt).toLocaleDateString()}
                </PremiumTypography>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderFeaturedTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Featured Listing</PremiumTypography>
      
      <GlassCard className="p-6">
        <div className="text-center space-y-4">
          <Crown size={64} className="mx-auto text-oneshot-gold" />
          <PremiumTypography variant="h4">
            Boost Your Visibility
          </PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Featured venues appear at the top of search results and get more bookings.
            Cost: ₦10,000 per week.
          </PremiumTypography>
          
          <AnimatedButton
            onClick={() => setShowFeaturedModal(true)}
            className="w-full md:w-auto"
          >
            <Crown size={20} className="mr-2" />
            Purchase Featured Listing
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading commission dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle size={48} className="mx-auto mb-4 text-oneshot-danger" />
        <PremiumTypography variant="h4" className="mb-2">
          Error Loading Dashboard
        </PremiumTypography>
        <PremiumTypography variant="body" color="muted" className="mb-4">
          {error}
        </PremiumTypography>
        <AnimatedButton onClick={loadDashboardData}>
          <Refresh size={20} className="mr-2" />
          Try Again
        </AnimatedButton>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <TrendUp size={20} /> },
            { id: 'transactions', label: 'Transactions', icon: <Receipt size={20} /> },
            { id: 'payouts', label: 'Payouts', icon: <Bank size={20} /> },
            { id: 'featured', label: 'Featured', icon: <Crown size={20} /> }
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
          {activeTab === 'transactions' && renderTransactionsTab()}
          {activeTab === 'payouts' && renderPayoutsTab()}
          {activeTab === 'featured' && renderFeaturedTab()}
        </motion.div>
      </AnimatePresence>

      {/* Featured Listing Modal */}
      <PremiumModal
        isOpen={showFeaturedModal}
        onClose={() => setShowFeaturedModal(false)}
        title="Purchase Featured Listing"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Duration (weeks)</label>
            <div className="flex items-center space-x-2">
              <AnimatedButton
                onClick={() => setFeaturedDuration(Math.max(1, featuredDuration - 1))}
                variant="outline"
                size="sm"
              >
                <Minus size={16} />
              </AnimatedButton>
              <span className="px-4 py-2 bg-oneshot-bg rounded-lg font-medium">
                {featuredDuration}
              </span>
              <AnimatedButton
                onClick={() => setFeaturedDuration(featuredDuration + 1)}
                variant="outline"
                size="sm"
              >
                <Plus size={16} />
              </AnimatedButton>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Payment Method</label>
            <select
              value={featuredPaymentMethod}
              onChange={(e) => setFeaturedPaymentMethod(e.target.value)}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
            >
              <option value="bank_transfer">Bank Transfer</option>
              <option value="mobile_money">Mobile Money</option>
              <option value="card">Credit/Debit Card</option>
            </select>
          </div>

          <div className="p-4 bg-oneshot-bg rounded-lg">
            <div className="flex items-center justify-between">
              <PremiumTypography variant="body" className="font-medium">
                Total Cost
              </PremiumTypography>
              <PremiumTypography variant="h4" className="text-oneshot-primary">
                {commissionService.formatCurrency(commissionService.calculateFeaturedListingCost(featuredDuration))}
              </PremiumTypography>
            </div>
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handlePurchaseFeatured}
              disabled={isPurchasingFeatured}
              className="flex-1"
            >
              {isPurchasingFeatured ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Crown size={20} className="mr-2" />
                  Purchase Featured Listing
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowFeaturedModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Payout Details Modal */}
      <PremiumModal
        isOpen={showPayoutModal}
        onClose={() => setShowPayoutModal(false)}
        title="Update Payout Details"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Payout Method</label>
            <select
              value={payoutMethod}
              onChange={(e) => setPayoutMethod(e.target.value)}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
            >
              <option value="bank_transfer">Bank Transfer</option>
              <option value="mobile_money">Mobile Money</option>
              <option value="cash">Cash Pickup</option>
            </select>
          </div>

          {payoutMethod === 'bank_transfer' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Account Number</label>
                <input
                  type="text"
                  value={payoutDetails.accountNumber}
                  onChange={(e) => setPayoutDetails(prev => ({ ...prev, accountNumber: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Enter account number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Bank Name</label>
                <input
                  type="text"
                  value={payoutDetails.bankName}
                  onChange={(e) => setPayoutDetails(prev => ({ ...prev, bankName: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Enter bank name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Account Name</label>
                <input
                  type="text"
                  value={payoutDetails.accountName}
                  onChange={(e) => setPayoutDetails(prev => ({ ...prev, accountName: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Enter account name"
                />
              </div>
            </div>
          )}

          {payoutMethod === 'mobile_money' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={payoutDetails.phoneNumber}
                  onChange={(e) => setPayoutDetails(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Enter phone number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Provider</label>
                <select
                  value={payoutDetails.provider}
                  onChange={(e) => setPayoutDetails(prev => ({ ...prev, provider: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                >
                  <option value="">Select provider</option>
                  <option value="mtn">MTN</option>
                  <option value="airtel">Airtel</option>
                  <option value="glo">Glo</option>
                  <option value="9mobile">9mobile</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleUpdatePayoutDetails}
              disabled={isUpdatingPayout}
              className="flex-1"
            >
              {isUpdatingPayout ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircle size={20} className="mr-2" />
                  Update Details
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowPayoutModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>
    </div>
  );
};

export default VenueCommissionDashboard;
