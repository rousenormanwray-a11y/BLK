import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  QrCode, 
  Money, 
  Users, 
  TrendUp, 
  TrendDown, 
  Clock, 
  CheckCircle, 
  XCircle, 
  WarningCircle,
  MapPin,
  Phone,
  Envelope,
  Star,
  Shield,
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
  Calendar,
  Timer,
  Wallet,
  Coins,
  HandCoins,
  UserPlus,
  UserMinus,
  Building,
  Navigation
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
import { agentService, Agent, AgentTransaction, AgentStats, NearbyAgent } from '../../services/agentService';
import { apiService } from '../../services/api';

interface AgentNetworkDashboardProps {
  agentId?: string;
  className?: string;
}

const AgentNetworkDashboard: React.FC<AgentNetworkDashboardProps> = ({
  agentId = 'current',
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'transactions' | 'scan' | 'earnings' | 'profile'>('transactions');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [agent, setAgent] = useState<Agent | null>(null);
  const [transactions, setTransactions] = useState<AgentTransaction[]>([]);
  const [stats, setStats] = useState<AgentStats | null>(null);
  const [nearbyAgents, setNearbyAgents] = useState<NearbyAgent[]>([]);
  
  // Transaction states
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<AgentTransaction | null>(null);
  const [isProcessingTransaction, setIsProcessingTransaction] = useState(false);
  const [transactionNotes, setTransactionNotes] = useState('');
  
  // QR Scan states
  const [isScanning, setIsScanning] = useState(false);
  const [scannedData, setScannedData] = useState<string>('');
  const [scanResult, setScanResult] = useState<any>(null);
  
  // Profile states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    services: [] as string[],
    maxTransactionAmount: 100000,
    minTransactionAmount: 1000
  });

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, [agentId]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [agentData, transactionsData, statsData] = await Promise.all([
        agentService.getAgentDetails(agentId),
        agentService.getAgentTransactions(agentId, { limit: 20 }),
        agentService.getAgentStats(agentId)
      ]);

      setAgent(agentData);
      setTransactions(transactionsData.transactions);
      setStats(statsData);
      
      // Set profile data
      setProfileData({
        name: agentData.name,
        phone: agentData.phone,
        email: agentData.email,
        address: agentData.location.address,
        city: agentData.location.city,
        state: agentData.location.state,
        services: agentData.services,
        maxTransactionAmount: agentData.maxTransactionAmount,
        minTransactionAmount: agentData.minTransactionAmount
      });
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQRScan = async (qrData: string) => {
    setScannedData(qrData);
    setIsScanning(false);
    
    try {
      const result = await agentService.scanQRCode(qrData);
      setScanResult(result);
      setSelectedTransaction(result.transaction);
      setShowTransactionModal(true);
    } catch (error) {
      console.error('QR scan error:', error);
      setError('Invalid QR code or transaction not found');
    }
  };

  const handleCompleteTransaction = async () => {
    if (!selectedTransaction) return;

    setIsProcessingTransaction(true);
    setError('');

    try {
      const success = await agentService.completeTransaction(selectedTransaction.id, {
        amount: selectedTransaction.amount,
        notes: transactionNotes
      });

      if (success) {
        setShowTransactionModal(false);
        setSelectedTransaction(null);
        setTransactionNotes('');
        setScanResult(null);
        await loadDashboardData(); // Refresh data
        alert('Transaction completed successfully!');
      } else {
        setError('Failed to complete transaction');
      }
    } catch (error) {
      console.error('Transaction completion error:', error);
      setError('Failed to complete transaction');
    } finally {
      setIsProcessingTransaction(false);
    }
  };

  const handleCancelTransaction = async () => {
    if (!selectedTransaction) return;

    setIsProcessingTransaction(true);
    setError('');

    try {
      const success = await agentService.cancelTransaction(
        selectedTransaction.id,
        transactionNotes || 'Cancelled by agent'
      );

      if (success) {
        setShowTransactionModal(false);
        setSelectedTransaction(null);
        setTransactionNotes('');
        setScanResult(null);
        await loadDashboardData(); // Refresh data
        alert('Transaction cancelled successfully!');
      } else {
        setError('Failed to cancel transaction');
      }
    } catch (error) {
      console.error('Transaction cancellation error:', error);
      setError('Failed to cancel transaction');
    } finally {
      setIsProcessingTransaction(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!agent) return;

    try {
      const success = await agentService.updateAgentProfile(agent.id, {
        name: profileData.name,
        phone: profileData.phone,
        email: profileData.email,
        location: {
          address: profileData.address,
          city: profileData.city,
          state: profileData.state,
          coordinates: agent.location.coordinates // Keep existing coordinates
        },
        services: profileData.services,
        maxTransactionAmount: profileData.maxTransactionAmount,
        minTransactionAmount: profileData.minTransactionAmount
      });

      if (success) {
        setIsEditingProfile(false);
        await loadDashboardData(); // Refresh data
        alert('Profile updated successfully!');
      } else {
        setError('Failed to update profile');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      setError('Failed to update profile');
    }
  };

  const renderTransactionsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Recent Transactions</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {transactions.length} Transactions
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {transactions.map((transaction) => (
          <GlassCard key={transaction.id} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <PremiumTypography variant="h4">
                      {agentService.getTransactionTypeDisplay(transaction.type)}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      Customer: {transaction.customerName} • {transaction.customerPhone}
                    </PremiumTypography>
                  </div>
                  <PremiumBadge 
                    variant={
                      transaction.status === 'completed' ? 'success' :
                      transaction.status === 'pending' ? 'warning' :
                      transaction.status === 'cancelled' ? 'danger' :
                      'info'
                    }
                  >
                    {transaction.status}
                  </PremiumBadge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <PremiumTypography variant="caption" color="muted">Amount</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {agentService.formatCurrency(transaction.amount)}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Fee</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                      +{agentService.formatCurrency(transaction.fee)}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Coins</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {transaction.coins?.toLocaleString() || 'N/A'}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Created</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </PremiumTypography>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <div className="flex items-center space-x-2">
                  <QrCode size={20} className="text-oneshot-info" />
                  <PremiumTypography variant="body" className="font-mono text-sm">
                    {transaction.qrCode}
                  </PremiumTypography>
                </div>

                {transaction.notes && (
                  <div>
                    <PremiumTypography variant="caption" color="muted">Notes</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {transaction.notes}
                    </PremiumTypography>
                  </div>
                )}

                <div className="flex space-x-2">
                  {transaction.status === 'pending' && (
                    <>
                      <AnimatedButton
                        onClick={() => {
                          setSelectedTransaction(transaction);
                          setShowTransactionModal(true);
                        }}
                        size="sm"
                        className="flex-1"
                      >
                        <CheckCircle size={16} className="mr-1" />
                        Complete
                      </AnimatedButton>
                      
                      <AnimatedButton
                        onClick={() => {
                          setSelectedTransaction(transaction);
                          setShowTransactionModal(true);
                        }}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        <XCircle size={16} className="mr-1" />
                        Cancel
                      </AnimatedButton>
                    </>
                  )}
                  
                  <AnimatedButton
                    onClick={() => {
                      setSelectedTransaction(transaction);
                      setShowTransactionModal(true);
                    }}
                    variant="outline"
                    size="sm"
                  >
                    <Eye size={16} />
                  </AnimatedButton>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderScanTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3" className="text-center mb-6">
        QR Code Scanner
      </PremiumTypography>

      {!isScanning ? (
        <div className="text-center">
          <GlassCard className="p-8">
            <QrCode size={64} className="mx-auto mb-4 text-oneshot-primary" />
            <PremiumTypography variant="h4" className="mb-4">
              Scan Customer QR Code
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted" className="mb-6">
              Position the customer's QR code within the camera view to process their transaction
            </PremiumTypography>
            <AnimatedButton onClick={() => setIsScanning(true)} className="w-full">
              <QrCode size={20} className="mr-2" />
              Start Scanning
            </AnimatedButton>
          </GlassCard>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <div className="w-full h-64 bg-black rounded-lg flex items-center justify-center">
              <PremiumTypography variant="body" color="muted">
                Camera view would be here
              </PremiumTypography>
            </div>
            <div className="absolute inset-0 border-2 border-oneshot-primary rounded-lg pointer-events-none">
              <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-oneshot-primary"></div>
              <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-oneshot-primary"></div>
              <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-oneshot-primary"></div>
              <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-oneshot-primary"></div>
            </div>
          </div>
          
          <div className="text-center">
            <AnimatedButton onClick={() => setIsScanning(false)} variant="outline">
              <XCircle size={20} className="mr-2" />
              Stop Scanning
            </AnimatedButton>
          </div>
        </div>
      )}

      {scannedData && (
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <PremiumTypography variant="body" className="font-medium">
                Scanned: {scannedData}
              </PremiumTypography>
            </div>
            <AnimatedButton
              onClick={() => setScannedData('')}
              variant="outline"
              size="sm"
            >
              Clear
            </AnimatedButton>
          </div>
        </GlassCard>
      )}
    </div>
  );

  const renderEarningsTab = () => {
    if (!stats) return null;

    return (
      <div className="space-y-6">
        <PremiumTypography variant="h3">Earnings Overview</PremiumTypography>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Volume</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {agentService.formatCurrency(stats.totalVolume)}
                </PremiumTypography>
              </div>
              <Money size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Fees</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {agentService.formatCurrency(stats.totalFees)}
                </PremiumTypography>
              </div>
              <TrendUp size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Transactions</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {stats.totalTransactions}
                </PremiumTypography>
              </div>
              <Receipt size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Avg Transaction</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {agentService.formatCurrency(stats.averageTransaction)}
                </PremiumTypography>
              </div>
              <TrendUp size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Today's Performance</PremiumTypography>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Transactions</span>
                <span className="font-medium">{stats.todayTransactions}</span>
              </div>
              <div className="flex justify-between">
                <span>Volume</span>
                <span className="font-medium">{agentService.formatCurrency(stats.todayVolume)}</span>
              </div>
              <div className="flex justify-between">
                <span>Fees</span>
                <span className="font-medium text-oneshot-success">{agentService.formatCurrency(stats.todayFees)}</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Top Customers</PremiumTypography>
            <div className="space-y-3">
              {stats.topCustomers.slice(0, 3).map((customer, index) => (
                <div key={customer.customerId} className="flex justify-between items-center">
                  <div>
                    <PremiumTypography variant="body" className="font-medium">
                      {customer.customerName}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {customer.transactionCount} transactions
                    </PremiumTypography>
                  </div>
                  <PremiumTypography variant="body" className="font-medium">
                    {agentService.formatCurrency(customer.totalVolume)}
                  </PremiumTypography>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    );
  };

  const renderProfileTab = () => {
    if (!agent) return null;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <PremiumTypography variant="h3">Agent Profile</PremiumTypography>
          <AnimatedButton
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            variant="outline"
          >
            {isEditingProfile ? (
              <>
                <Save size={20} className="mr-2" />
                Save Changes
              </>
            ) : (
              <>
                <Edit size={20} className="mr-2" />
                Edit Profile
              </>
            )}
          </AnimatedButton>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Basic Information</PremiumTypography>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                  disabled={!isEditingProfile}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={!isEditingProfile}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                  disabled={!isEditingProfile}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent disabled:opacity-50"
                />
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Location</PremiumTypography>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Address</label>
                <input
                  type="text"
                  value={profileData.address}
                  onChange={(e) => setProfileData(prev => ({ ...prev, address: e.target.value }))}
                  disabled={!isEditingProfile}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent disabled:opacity-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">City</label>
                  <input
                    type="text"
                    value={profileData.city}
                    onChange={(e) => setProfileData(prev => ({ ...prev, city: e.target.value }))}
                    disabled={!isEditingProfile}
                    className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">State</label>
                  <input
                    type="text"
                    value={profileData.state}
                    onChange={(e) => setProfileData(prev => ({ ...prev, state: e.target.value }))}
                    disabled={!isEditingProfile}
                    className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6 lg:col-span-2">
            <PremiumTypography variant="h4" className="mb-4">Transaction Limits</PremiumTypography>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Minimum Transaction (₦)</label>
                <input
                  type="number"
                  min="1000"
                  value={profileData.minTransactionAmount}
                  onChange={(e) => setProfileData(prev => ({ ...prev, minTransactionAmount: parseInt(e.target.value) }))}
                  disabled={!isEditingProfile}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Maximum Transaction (₦)</label>
                <input
                  type="number"
                  min="10000"
                  value={profileData.maxTransactionAmount}
                  onChange={(e) => setProfileData(prev => ({ ...prev, maxTransactionAmount: parseInt(e.target.value) }))}
                  disabled={!isEditingProfile}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent disabled:opacity-50"
                />
              </div>
            </div>
          </GlassCard>
        </div>

        {isEditingProfile && (
          <div className="flex justify-end space-x-3">
            <AnimatedButton
              onClick={() => setIsEditingProfile(false)}
              variant="outline"
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton onClick={handleSaveProfile}>
              <Save size={20} className="mr-2" />
              Save Profile
            </AnimatedButton>
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading agent dashboard...</span>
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
      {/* Agent Info Header */}
      {agent && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                <Users size={32} className="text-oneshot-primary" />
              </div>
              <div>
                <PremiumTypography variant="h3">{agent.name}</PremiumTypography>
                <PremiumTypography variant="body" color="muted">
                  Agent ID: {agent.id} • {agent.location.city}, {agent.location.state}
                </PremiumTypography>
              </div>
            </div>
            <div className="text-right">
              <PremiumBadge 
                variant={agent.status === 'active' ? 'success' : 'warning'}
              >
                {agent.status}
              </PremiumBadge>
              <div className="mt-2">
                <PremiumTypography variant="body" className="font-medium">
                  {agentService.formatCurrency(agent.availableBalance)} Available
                </PremiumTypography>
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'transactions', label: 'Transactions', icon: <Receipt size={20} /> },
            { id: 'scan', label: 'QR Scanner', icon: <QrCode size={20} /> },
            { id: 'earnings', label: 'Earnings', icon: <Money size={20} /> },
            { id: 'profile', label: 'Profile', icon: <Users size={20} /> }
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
          {activeTab === 'transactions' && renderTransactionsTab()}
          {activeTab === 'scan' && renderScanTab()}
          {activeTab === 'earnings' && renderEarningsTab()}
          {activeTab === 'profile' && renderProfileTab()}
        </motion.div>
      </AnimatePresence>

      {/* Transaction Modal */}
      <PremiumModal
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
        title="Transaction Details"
      >
        {selectedTransaction && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <PremiumTypography variant="caption" color="muted">Customer</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {selectedTransaction.customerName}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="caption" color="muted">Phone</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {selectedTransaction.customerPhone}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="caption" color="muted">Amount</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {agentService.formatCurrency(selectedTransaction.amount)}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="caption" color="muted">Fee</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                  +{agentService.formatCurrency(selectedTransaction.fee)}
                </PremiumTypography>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Transaction Notes</label>
              <textarea
                value={transactionNotes}
                onChange={(e) => setTransactionNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Add any notes about this transaction..."
              />
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={handleCompleteTransaction}
                disabled={isProcessingTransaction}
                className="flex-1"
              >
                {isProcessingTransaction ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle size={20} className="mr-2" />
                    Complete Transaction
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={handleCancelTransaction}
                disabled={isProcessingTransaction}
                variant="outline"
                className="flex-1"
              >
                <XCircle size={20} className="mr-2" />
                Cancel Transaction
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

export default AgentNetworkDashboard;
