// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Clock, Eye, Gear, Money, Plus, Trophy, Shield } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface PrizeDistribution {
  id: string;
  tournament_id: string;
  tournament_name: string;
  total_prize_pool: number;
  total_entry_fees: number;
  platform_fee: number;
  venue_fee: number;
  net_prize_pool: number;
  distribution_status: 'pending' | 'calculated' | 'approved' | 'processing' | 'completed' | 'failed';
  prizes: Array<{
    position: number;
    player_id: string;
    player_name: string;
    player_avatar: string;
    prize_amount: number;
    percentage: number;
    payment_method: 'wallet' | 'bank_transfer' | 'mobile_money';
    payment_status: 'pending' | 'processing' | 'completed' | 'failed';
    transaction_id?: string;
    paid_at?: string;
    notes?: string;
  }>;
  payment_summary: {
    total_paid: number;
    pending_payments: number;
    failed_payments: number;
    processing_payments: number;
  };
  audit_trail: Array<{
    id: string;
    action: string;
    performed_by: string;
    timestamp: string;
    details: string;
  }>;
  created_at: string;
  updated_at: string;
}

interface PayoutRequest {
  id: string;
  player_id: string;
  player_name: string;
  amount: number;
  payment_method: 'wallet' | 'bank_transfer' | 'mobile_money';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  requested_at: string;
  processed_at?: string;
  transaction_id?: string;
  failure_reason?: string;
  bank_details?: {
    account_number: string;
    bank_name: string;
    account_name: string;
  };
  mobile_money_details?: {
    provider: string;
    phone_number: string;
    account_name: string;
  };
}

interface PayoutGear {
  platform_fee_percentage: number;
  venue_fee_percentage: number;
  minimum_payout_amount: number;
  maximum_payout_amount: number;
  payout_processing_fee: number;
  auto_approve_threshold: number;
  require_kyc_for_payouts: boolean;
  payout_methods: string[];
  processing_time_hours: number;
  currency: string;
}

const PrizeDistributionSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'distributions' | 'payouts' | 'settings' | 'audit'>('overview');
  const [selectedTournament, setSelectedTournament] = useState<string | null>(null);
  const [showDistributionModal, setShowDistributionModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [selectedDistribution, setSelectedDistribution] = useState<PrizeDistribution | null>(null);
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);
  const [payoutGear, setPayoutGear] = useState<PayoutGear>({
    platform_fee_percentage: 5,
    venue_fee_percentage: 10,
    minimum_payout_amount: 100,
    maximum_payout_amount: 100000,
    payout_processing_fee: 50,
    auto_approve_threshold: 1000,
    require_kyc_for_payouts: true,
    payout_methods: ['wallet', 'bank_transfer', 'mobile_money'],
    processing_time_hours: 24,
    currency: 'NGN'
  });
  const queryClient = useQueryClient();

  // Fetch prize distributions
  const { data: distributions, isLoading } = useQuery({
    queryKey: ['prize-distributions', selectedTournament],
    queryFn: async () => {
      const response = await apiService.get('/tournaments/prize-distributions', {
        params: { tournament_id: selectedTournament }
      });
      return response.data || [];
    }
  });

  // Fetch payout requests
  const { data: payoutRequests } = useQuery({
    queryKey: ['payout-requests'],
    queryFn: async () => {
      const response = await apiService.get('/tournaments/payout-requests');
      return response.data || [];
    }
  });

  // Fetch tournaments for selection
  const { data: tournaments } = useQuery({
    queryKey: ['tournaments-list'],
    queryFn: async () => {
      const response = await apiService.get('/tournaments');
      return response.data || [];
    }
  });

  // Calculate distribution mutation
  const calculateDistributionMutation = useMutation({
    mutationFn: (tournamentId: string) => 
      apiService.post(`/tournaments/${tournamentId}/calculate-distribution`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prize-distributions'] });
    }
  });

  // Approve distribution mutation
  const approveDistributionMutation = useMutation({
    mutationFn: (distributionId: string) => 
      apiService.post(`/tournaments/distributions/${distributionId}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prize-distributions'] });
    }
  });

  // Process payout mutation
  const processPayoutMutation = useMutation({
    mutationFn: ({ payoutId, action }: { payoutId: string, action: string }) => 
      apiService.post(`/tournaments/payouts/${payoutId}/${action}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payout-requests'] });
    }
  });

  // Update payout settings mutation
  const updatePayoutGearMutation = useMutation({
    mutationFn: (settings: PayoutGear) => 
      apiService.put('/tournaments/payout-settings', settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payout-settings'] });
    }
  });

  const handleCalculateDistribution = (tournamentId: string) => {
    calculateDistributionMutation.mutate(tournamentId);
  };

  const handleApproveDistribution = (distributionId: string) => {
    approveDistributionMutation.mutate(distributionId);
  };

  const handleProcessPayout = (payoutId: string, action: string) => {
    processPayoutMutation.mutate({ payoutId, action });
  };

  const handleUpdatePayoutGear = () => {
    updatePayoutGearMutation.mutate(payoutGear);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400';
      case 'processing': return 'bg-blue-500/20 text-blue-400';
      case 'completed': return 'bg-green-500/20 text-green-400';
      case 'failed': return 'bg-red-500/20 text-red-400';
      case 'cancelled': return 'bg-gray-500/20 text-gray-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getDistributionStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400';
      case 'calculated': return 'bg-blue-500/20 text-blue-400';
      case 'approved': return 'bg-green-500/20 text-green-400';
      case 'processing': return 'bg-purple-500/20 text-purple-400';
      case 'completed': return 'bg-green-500/20 text-green-400';
      case 'failed': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Prize Pool</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(distributions?.reduce((total: number, dist: PrizeDistribution) => 
                  total + dist.total_prize_pool, 0) || 0)}
              </p>
            </div>
            <Trophy className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Pending Payouts</p>
              <p className="text-2xl font-bold text-white">
                {payoutRequests?.filter((req: PayoutRequest) => req.status === 'pending').length || 0}
              </p>
            </div>
            <Clock className="w-8 h-8 text-orange-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Completed Payouts</p>
              <p className="text-2xl font-bold text-white">
                {payoutRequests?.filter((req: PayoutRequest) => req.status === 'completed').length || 0}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Paid Out</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(payoutRequests?.filter((req: PayoutRequest) => req.status === 'completed')
                  .reduce((total: number, req: PayoutRequest) => total + req.amount, 0) || 0)}
              </p>
            </div>
            <Money className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>
      </div>

      {/* Recent Distributions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Prize Distributions</h3>
        <div className="space-y-4">
          {distributions?.slice(0, 5).map((distribution: PrizeDistribution) => (
            <div key={distribution.id} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
              <div className="flex-1">
                <h4 className="text-white font-medium">{distribution.tournament_name}</h4>
                <p className="text-gray-400 text-sm">
                  {formatCurrency(distribution.total_prize_pool)} • {distribution.prizes.length} winners
                </p>
                <p className="text-gray-400 text-sm">
                  {formatDate(distribution.created_at)}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <PremiumBadge className={getDistributionStatusColor(distribution.distribution_status)}>
                  {distribution.distribution_status}
                </PremiumBadge>
                <AnimatedButton
                  onClick={() => setSelectedDistribution(distribution)}
                  size="sm"
                  variant="secondary"
                >
                  <Eye className="w-4 h-4" />
                </AnimatedButton>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Recent Payouts */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Payout Requests</h3>
        <div className="space-y-4">
          {payoutRequests?.slice(0, 5).map((payout: PayoutRequest) => (
            <div key={payout.id} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
              <div className="flex-1">
                <h4 className="text-white font-medium">{payout.player_name}</h4>
                <p className="text-gray-400 text-sm">
                  {formatCurrency(payout.amount)} • {payout.payment_method.replace('_', ' ')}
                </p>
                <p className="text-gray-400 text-sm">
                  {formatDate(payout.requested_at)}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <PremiumBadge className={getStatusColor(payout.status)}>
                  {payout.status}
                </PremiumBadge>
                <AnimatedButton
                  onClick={() => setSelectedPayout(payout)}
                  size="sm"
                  variant="secondary"
                >
                  <Eye className="w-4 h-4" />
                </AnimatedButton>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <AnimatedButton
            onClick={() => setShowDistributionModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Calculate Distribution</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('payouts')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Money className="w-4 h-4" />
            <span>Manage Payouts</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('settings')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Gear className="w-4 h-4" />
            <span>Payout Gear</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderDistributions = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Prize Distributions</h3>
      
      {distributions?.map((distribution: PrizeDistribution) => (
        <GlassCard key={distribution.id} className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-medium">{distribution.tournament_name}</h4>
            <div className="flex items-center space-x-2">
              <PremiumBadge className={getDistributionStatusColor(distribution.distribution_status)}>
                {distribution.distribution_status}
              </PremiumBadge>
              {distribution.distribution_status === 'calculated' && (
                <AnimatedButton
                  onClick={() => handleApproveDistribution(distribution.id)}
                  size="sm"
                >
                  Approve
                </AnimatedButton>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{formatCurrency(distribution.total_prize_pool)}</p>
              <p className="text-gray-400 text-sm">Total Prize Pool</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{formatCurrency(distribution.net_prize_pool)}</p>
              <p className="text-gray-400 text-sm">Net Prize Pool</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{distribution.prizes.length}</p>
              <p className="text-gray-400 text-sm">Winners</p>
            </div>
          </div>

          <div className="space-y-3">
            {distribution.prizes.map((prize) => (
              <div key={prize.position} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">
                      {prize.player_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h5 className="text-white font-medium">{prize.player_name}</h5>
                    <p className="text-gray-400 text-sm">Position #{prize.position}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-white font-semibold">{formatCurrency(prize.prize_amount)}</p>
                    <p className="text-gray-400 text-sm">{prize.percentage}%</p>
                  </div>
                  <PremiumBadge className={getStatusColor(prize.payment_status)}>
                    {prize.payment_status}
                  </PremiumBadge>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );

  const renderPayouts = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Payout Requests</h3>
      
      <div className="space-y-4">
        {payoutRequests?.map((payout: PayoutRequest) => (
          <GlassCard key={payout.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">{payout.player_name}</h4>
              <PremiumBadge className={getStatusColor(payout.status)}>
                {payout.status}
              </PremiumBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-gray-400 text-sm">Amount</p>
                <p className="text-white font-semibold">{formatCurrency(payout.amount)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Payment Method</p>
                <p className="text-white font-semibold">{payout.payment_method.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Requested</p>
                <p className="text-white font-semibold">{formatDate(payout.requested_at)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Status</p>
                <p className="text-white font-semibold">{payout.status}</p>
              </div>
            </div>

            {payout.bank_details && (
              <div className="mb-4 p-3 bg-gray-800/50 rounded-lg">
                <h5 className="text-white font-medium mb-2">Bank Details</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-gray-400">Account Number</p>
                    <p className="text-white">{payout.bank_details.account_number}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Bank Name</p>
                    <p className="text-white">{payout.bank_details.bank_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Account Name</p>
                    <p className="text-white">{payout.bank_details.account_name}</p>
                  </div>
                </div>
              </div>
            )}

            {payout.mobile_money_details && (
              <div className="mb-4 p-3 bg-gray-800/50 rounded-lg">
                <h5 className="text-white font-medium mb-2">Mobile Money Details</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-gray-400">Provider</p>
                    <p className="text-white">{payout.mobile_money_details.provider}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Phone Number</p>
                    <p className="text-white">{payout.mobile_money_details.phone_number}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Account Name</p>
                    <p className="text-white">{payout.mobile_money_details.account_name}</p>
                  </div>
                </div>
              </div>
            )}

            {payout.failure_reason && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <h5 className="text-red-400 font-medium mb-1">Failure Reason</h5>
                <p className="text-red-300 text-sm">{payout.failure_reason}</p>
              </div>
            )}

            <div className="flex space-x-3">
              {payout.status === 'pending' && (
                <>
                  <AnimatedButton
                    onClick={() => handleProcessPayout(payout.id, 'approve')}
                    size="sm"
                  >
                    Approve
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => handleProcessPayout(payout.id, 'reject')}
                    size="sm"
                    variant="secondary"
                    className="text-red-400 hover:text-red-300"
                  >
                    Reject
                  </AnimatedButton>
                </>
              )}
              {payout.status === 'processing' && (
                <AnimatedButton
                  onClick={() => handleProcessPayout(payout.id, 'complete')}
                  size="sm"
                >
                  Mark Complete
                </AnimatedButton>
              )}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderGear = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Payout Gear</h3>
      
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Platform Fee Percentage</label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={payoutGear.platform_fee_percentage}
                onChange={(e) => setPayoutGear({...payoutGear, platform_fee_percentage: parseFloat(e.target.value)})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Venue Fee Percentage</label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={payoutGear.venue_fee_percentage}
                onChange={(e) => setPayoutGear({...payoutGear, venue_fee_percentage: parseFloat(e.target.value)})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Minimum Payout Amount</label>
              <input
                type="number"
                min="0"
                value={payoutGear.minimum_payout_amount}
                onChange={(e) => setPayoutGear({...payoutGear, minimum_payout_amount: parseInt(e.target.value)})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Maximum Payout Amount</label>
              <input
                type="number"
                min="0"
                value={payoutGear.maximum_payout_amount}
                onChange={(e) => setPayoutGear({...payoutGear, maximum_payout_amount: parseInt(e.target.value)})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Payout Processing Fee</label>
              <input
                type="number"
                min="0"
                value={payoutGear.payout_processing_fee}
                onChange={(e) => setPayoutGear({...payoutGear, payout_processing_fee: parseInt(e.target.value)})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Auto Approve Threshold</label>
              <input
                type="number"
                min="0"
                value={payoutGear.auto_approve_threshold}
                onChange={(e) => setPayoutGear({...payoutGear, auto_approve_threshold: parseInt(e.target.value)})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Processing Time (Hours)</label>
              <input
                type="number"
                min="1"
                max="168"
                value={payoutGear.processing_time_hours}
                onChange={(e) => setPayoutGear({...payoutGear, processing_time_hours: parseInt(e.target.value)})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Currency</label>
              <select
                value={payoutGear.currency}
                onChange={(e) => setPayoutGear({...payoutGear, currency: e.target.value})}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              >
                <option value="NGN">NGN (Nigerian Naira)</option>
                <option value="USD">USD (US Dollar)</option>
                <option value="EUR">EUR (Euro)</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={payoutGear.require_kyc_for_payouts}
                onChange={(e) => setPayoutGear({...payoutGear, require_kyc_for_payouts: e.target.checked})}
                className="w-4 h-4 text-oneshot-primary bg-gray-800 border-gray-600 rounded focus:ring-oneshot-primary"
              />
              <span className="text-white">Require KYC for Payouts</span>
            </label>
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleUpdatePayoutGear}
              disabled={updatePayoutGearMutation.isPending}
              className="flex-1"
            >
              {updatePayoutGearMutation.isPending ? 'Updating...' : 'Update Gear'}
            </AnimatedButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderAudit = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Audit Trail</h3>
      
      {distributions?.map((distribution: PrizeDistribution) => (
        <GlassCard key={distribution.id} className="p-6">
          <h4 className="text-white font-medium mb-4">{distribution.tournament_name}</h4>
          
          <div className="space-y-3">
            {distribution.audit_trail.map((audit) => (
              <div key={audit.id} className="flex items-start space-x-3 p-3 bg-gray-800/50 rounded-lg">
                <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {audit.performed_by.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h5 className="text-white font-medium">{audit.action}</h5>
                    <span className="text-gray-400 text-sm">{formatDate(audit.timestamp)}</span>
                  </div>
                  <p className="text-gray-300 text-sm">{audit.details}</p>
                  <p className="text-gray-400 text-xs">Performed by: {audit.performed_by}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center py-12">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Prize Distribution System</h1>
            <p className="text-gray-400">Automated prize distribution and payout management</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowDistributionModal(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Calculate Distribution</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tournament Selection */}
        <GlassCard className="p-4 mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-white font-medium">Select Tournament:</label>
            <select
              value={selectedTournament || ''}
              onChange={(e) => setSelectedTournament(e.target.value || null)}
              className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
            >
              <option value="">All Tournaments</option>
              {tournaments?.map((tournament: any) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.name}
                </option>
              ))}
            </select>
          </div>
        </GlassCard>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'distributions', label: 'Distributions', icon: Trophy },
            { id: 'payouts', label: 'Payouts', icon: Money },
            { id: 'settings', label: 'Gear', icon: Gear },
            { id: 'audit', label: 'Audit', icon: Shield }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-black font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'distributions' && renderDistributions()}
          {activeTab === 'payouts' && renderPayouts()}
          {activeTab === 'settings' && renderGear()}
          {activeTab === 'audit' && renderAudit()}
        </div>

        {/* Calculate Distribution Modal */}
        {showDistributionModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-white mb-4">Calculate Prize Distribution</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Select Tournament</label>
                  <select
                    value={selectedTournament || ''}
                    onChange={(e) => setSelectedTournament(e.target.value || null)}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="">Select Tournament</option>
                    {tournaments?.map((tournament: any) => (
                      <option key={tournament.id} value={tournament.id}>
                        {tournament.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowDistributionModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => handleCalculateDistribution(selectedTournament!)}
                    disabled={calculateDistributionMutation.isPending || !selectedTournament}
                    className="flex-1"
                  >
                    {calculateDistributionMutation.isPending ? 'Calculating...' : 'Calculate'}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrizeDistributionSystem;
