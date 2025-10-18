import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  ShieldCheck, 
  ShieldWarning, 
  ShieldSlash,
  WarningCircle,
  CheckCircle,
  Clock,
  Money,
  TrendUp,
  TrendDown,
  Users,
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
  Question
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
  insuranceService, 
  InsurancePolicy, 
  InsuranceClaim, 
  InsuranceStats,
  RiskAssessment,
  InsuranceGear 
} from '../../services/insuranceService';
import { apiService } from '../../services/api';

interface InsuranceDashboardProps {
  className?: string;
}

const InsuranceDashboard: React.FC<InsuranceDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'policies' | 'claims' | 'purchase'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [stats, setStats] = useState<InsuranceStats | null>(null);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [settings, setGear] = useState<InsuranceGear | null>(null);
  
  // Modal states
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<InsurancePolicy | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Purchase states
  const [purchaseData, setPurchaseData] = useState({
    matchId: '',
    stakeAmount: 0,
    coveragePercentage: 50,
    premiumAmount: 0
  });
  
  // Claim states
  const [claimData, setClaimData] = useState({
    claimReason: '',
    claimAmount: 0,
    evidence: [] as string[]
  });

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [policiesData, claimsData, statsData, riskData, settingsData] = await Promise.all([
        insuranceService.getUserPolicies({ limit: 20 }),
        insuranceService.getUserClaims({ limit: 20 }),
        insuranceService.getInsuranceStats(),
        insuranceService.getRiskAssessment(),
        insuranceService.getInsuranceGear()
      ]);

      setPolicies(policiesData.policies);
      setClaims(claimsData.claims);
      setStats(statsData);
      setRiskAssessment(riskData);
      setGear(settingsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load insurance data');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePurchaseInsurance = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await insuranceService.purchaseInsurance(
        purchaseData.matchId,
        purchaseData.coveragePercentage,
        purchaseData.stakeAmount
      );

      if (result.success) {
        alert('Insurance purchased successfully!');
        setShowPurchaseModal(false);
        setPurchaseData({
          matchId: '',
          stakeAmount: 0,
          coveragePercentage: 50,
          premiumAmount: 0
        });
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to purchase insurance');
      }
    } catch (error) {
      console.error('Insurance purchase error:', error);
      setError('Failed to purchase insurance');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileClaim = async () => {
    if (!selectedPolicy) return;

    setIsProcessing(true);
    setError('');

    try {
      const result = await insuranceService.fileClaim(selectedPolicy.id, claimData);

      if (result.success) {
        alert('Claim filed successfully!');
        setShowClaimModal(false);
        setSelectedPolicy(null);
        setClaimData({
          claimReason: '',
          claimAmount: 0,
          evidence: []
        });
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to file claim');
      }
    } catch (error) {
      console.error('Claim filing error:', error);
      setError('Failed to file claim');
    } finally {
      setIsProcessing(false);
    }
  };

  const calculatePremium = () => {
    if (purchaseData.stakeAmount > 0) {
      const calculation = insuranceService.calculatePremium(
        purchaseData.stakeAmount,
        purchaseData.coveragePercentage,
        riskAssessment || undefined
      );
      setPurchaseData(prev => ({
        ...prev,
        premiumAmount: calculation.premiumAmount
      }));
    }
  };

  useEffect(() => {
    calculatePremium();
  }, [purchaseData.stakeAmount, purchaseData.coveragePercentage, riskAssessment]);

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Insurance Overview</PremiumTypography>

      {/* Risk Assessment Card */}
      {riskAssessment && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                <Shield size={32} className="text-oneshot-primary" />
              </div>
              <div>
                <PremiumTypography variant="h4">Risk Assessment</PremiumTypography>
                <PremiumTypography variant="body" color="muted">
                  Your current risk profile
                </PremiumTypography>
              </div>
            </div>
            <div className="text-right">
              <PremiumBadge 
                variant={
                  riskAssessment.riskLevel === 'low' ? 'success' :
                  riskAssessment.riskLevel === 'medium' ? 'warning' :
                  'danger'
                }
              >
                {riskAssessment.riskLevel.toUpperCase()} RISK
              </PremiumBadge>
              <div className="mt-2">
                <PremiumTypography variant="h4" className="text-oneshot-primary">
                  {riskAssessment.riskScore}/100
                </PremiumTypography>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <PremiumTypography variant="h5" className="mb-3">Risk Factors</PremiumTypography>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Account Age</span>
                  <span className="font-medium">{riskAssessment.factors.accountAge}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Claim History</span>
                  <span className="font-medium">{riskAssessment.factors.claimHistory}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Match History</span>
                  <span className="font-medium">{riskAssessment.factors.matchHistory}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Venue History</span>
                  <span className="font-medium">{riskAssessment.factors.venueHistory}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment History</span>
                  <span className="font-medium">{riskAssessment.factors.paymentHistory}/100</span>
                </div>
              </div>
            </div>

            <div>
              <PremiumTypography variant="h5" className="mb-3">Recommendations</PremiumTypography>
              <div className="space-y-2">
                {riskAssessment.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <Info size={16} className="text-oneshot-info mt-0.5" />
                    <PremiumTypography variant="body" className="text-sm">
                      {recommendation}
                    </PremiumTypography>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Active Policies</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {stats.activePolicies}
                </PremiumTypography>
              </div>
              <ShieldCheck size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Claims</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {stats.totalClaims}
                </PremiumTypography>
              </div>
              <FileText size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Premiums</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {insuranceService.formatCurrency(stats.totalPremiums)}
                </PremiumTypography>
              </div>
              <Money size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Payouts</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {insuranceService.formatCurrency(stats.totalPayouts)}
                </PremiumTypography>
              </div>
              <Wallet size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">Quick Actions</PremiumTypography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatedButton
            onClick={() => setActiveTab('purchase')}
            className="w-full"
          >
            <Shield size={20} className="mr-2" />
            Purchase Insurance
          </AnimatedButton>
          
          <AnimatedButton
            onClick={() => setActiveTab('policies')}
            variant="outline"
            className="w-full"
          >
            <Eye size={20} className="mr-2" />
            View Policies
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderPoliciesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Insurance Policies</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {policies.length} Policies
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {policies.map((policy) => (
          <GlassCard key={policy.id} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <PremiumTypography variant="h4">
                      Match #{policy.matchId}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {policy.coveragePercentage}% Coverage
                    </PremiumTypography>
                  </div>
                  <PremiumBadge 
                    variant={
                      policy.status === 'active' ? 'success' :
                      policy.status === 'claimed' ? 'info' :
                      policy.status === 'expired' ? 'warning' :
                      'danger'
                    }
                  >
                    {policy.status}
                  </PremiumBadge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <PremiumTypography variant="caption" color="muted">Stake Amount</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {insuranceService.formatCurrency(policy.stakeAmount)}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Premium Paid</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {insuranceService.formatCurrency(policy.premiumAmount)}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Coverage Amount</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                      {insuranceService.formatCurrency(Math.round(policy.stakeAmount * (policy.coveragePercentage / 100)))}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Expires</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {new Date(policy.expiresAt).toLocaleDateString()}
                    </PremiumTypography>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-center">
                  <PremiumTypography variant="h4" className="text-oneshot-primary">
                    {policy.coveragePercentage}%
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Coverage
                  </PremiumTypography>
                </div>

                <div className="flex space-x-2">
                  {policy.status === 'active' && (
                    <AnimatedButton
                      onClick={() => {
                        setSelectedPolicy(policy);
                        setClaimData({
                          claimReason: '',
                          claimAmount: Math.round(policy.stakeAmount * (policy.coveragePercentage / 100)),
                          evidence: []
                        });
                        setShowClaimModal(true);
                      }}
                      size="sm"
                      className="flex-1"
                    >
                      <FileText size={16} className="mr-1" />
                      File Claim
                    </AnimatedButton>
                  )}
                  
                  <AnimatedButton
                    onClick={() => {
                      setSelectedPolicy(policy);
                      setShowClaimModal(true);
                    }}
                    variant="outline"
                    size="sm"
                    className="flex-1"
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

  const renderClaimsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Insurance Claims</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {claims.length} Claims
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {claims.map((claim) => (
          <GlassCard key={claim.id} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <PremiumTypography variant="h4">
                      Claim #{claim.id}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {claim.claimReason}
                    </PremiumTypography>
                  </div>
                  <PremiumBadge 
                    variant={
                      claim.status === 'approved' ? 'success' :
                      claim.status === 'rejected' ? 'danger' :
                      claim.status === 'under_review' ? 'info' :
                      'warning'
                    }
                  >
                    {claim.status.replace('_', ' ')}
                  </PremiumBadge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <PremiumTypography variant="caption" color="muted">Claim Amount</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {insuranceService.formatCurrency(claim.claimAmount)}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Payout Amount</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                      {claim.payoutAmount ? insuranceService.formatCurrency(claim.payoutAmount) : 'Pending'}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Submitted</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {new Date(claim.submittedAt).toLocaleDateString()}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Reviewed</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {claim.reviewedAt ? new Date(claim.reviewedAt).toLocaleDateString() : 'Pending'}
                    </PremiumTypography>
                  </div>
                </div>

                {claim.reviewNotes && (
                  <div>
                    <PremiumTypography variant="caption" color="muted">Review Notes</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {claim.reviewNotes}
                    </PremiumTypography>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="text-center">
                  <PremiumTypography variant="h4" className="text-oneshot-primary">
                    {insuranceService.formatCurrency(claim.claimAmount)}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Claim Amount
                  </PremiumTypography>
                </div>

                {claim.evidence.length > 0 && (
                  <div>
                    <PremiumTypography variant="caption" color="muted">Evidence</PremiumTypography>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {claim.evidence.slice(0, 4).map((evidence, index) => (
                        <div key={index} className="aspect-square bg-oneshot-bg rounded-lg overflow-hidden">
                          <img 
                            src={evidence} 
                            alt={`Evidence ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderPurchaseTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Purchase Insurance</PremiumTypography>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Match Details</PremiumTypography>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Match ID</label>
              <input
                type="text"
                value={purchaseData.matchId}
                onChange={(e) => setPurchaseData(prev => ({ ...prev, matchId: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Enter match ID"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Stake Amount (₦)</label>
              <input
                type="number"
                min="1000"
                step="1000"
                value={purchaseData.stakeAmount}
                onChange={(e) => setPurchaseData(prev => ({ ...prev, stakeAmount: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Enter stake amount"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Coverage Percentage: {purchaseData.coveragePercentage}%
              </label>
              <input
                type="range"
                min="10"
                max="90"
                step="10"
                value={purchaseData.coveragePercentage}
                onChange={(e) => setPurchaseData(prev => ({ ...prev, coveragePercentage: parseInt(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-oneshot-text-muted mt-1">
                <span>10%</span>
                <span>90%</span>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Insurance Summary</PremiumTypography>
          
          <div className="space-y-4">
            <div className="flex justify-between">
              <span>Stake Amount</span>
              <span className="font-medium">{insuranceService.formatCurrency(purchaseData.stakeAmount)}</span>
            </div>
            
            <div className="flex justify-between">
              <span>Coverage ({purchaseData.coveragePercentage}%)</span>
              <span className="font-medium text-oneshot-success">
                {insuranceService.formatCurrency(Math.round(purchaseData.stakeAmount * (purchaseData.coveragePercentage / 100)))}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span>Premium Amount</span>
              <span className="font-medium text-oneshot-primary">
                {insuranceService.formatCurrency(purchaseData.premiumAmount)}
              </span>
            </div>
            
            {riskAssessment && (
              <div className="flex justify-between">
                <span>Risk Multiplier</span>
                <span className="font-medium">{riskAssessment.premiumMultiplier}x</span>
              </div>
            )}
            
            <div className="border-t border-oneshot-border pt-4">
              <div className="flex justify-between">
                <span className="font-medium">Total Cost</span>
                <span className="font-bold text-oneshot-primary">
                  {insuranceService.formatCurrency(purchaseData.premiumAmount)}
                </span>
              </div>
            </div>
          </div>

          <AnimatedButton
            onClick={handlePurchaseInsurance}
            disabled={isProcessing || !purchaseData.matchId || purchaseData.stakeAmount < 1000}
            className="w-full mt-6"
          >
            {isProcessing ? (
              <>
                <PremiumLoadingSpinner size="sm" className="mr-2" />
                Processing...
              </>
            ) : (
              <>
                <Shield size={20} className="mr-2" />
                Purchase Insurance
              </>
            )}
          </AnimatedButton>
        </GlassCard>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading insurance data...</span>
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
            { id: 'policies', label: 'Policies', icon: <ShieldCheck size={20} /> },
            { id: 'claims', label: 'Claims', icon: <FileText size={20} /> },
            { id: 'purchase', label: 'Purchase', icon: <Plus size={20} /> }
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
          {activeTab === 'policies' && renderPoliciesTab()}
          {activeTab === 'claims' && renderClaimsTab()}
          {activeTab === 'purchase' && renderPurchaseTab()}
        </motion.div>
      </AnimatePresence>

      {/* Claim Modal */}
      <PremiumModal
        isOpen={showClaimModal}
        onClose={() => setShowClaimModal(false)}
        title="File Insurance Claim"
      >
        {selectedPolicy && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <PremiumTypography variant="caption" color="muted">Policy ID</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {selectedPolicy.id}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="caption" color="muted">Coverage Amount</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                  {insuranceService.formatCurrency(Math.round(selectedPolicy.stakeAmount * (selectedPolicy.coveragePercentage / 100)))}
                </PremiumTypography>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Claim Reason</label>
              <select
                value={claimData.claimReason}
                onChange={(e) => setClaimData(prev => ({ ...prev, claimReason: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              >
                <option value="">Select a reason</option>
                {insuranceService.getCommonClaimReasons().map((reason) => (
                  <option key={reason.id} value={reason.reason}>
                    {reason.reason}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Claim Amount (₦)</label>
              <input
                type="number"
                min="1000"
                max={Math.round(selectedPolicy.stakeAmount * (selectedPolicy.coveragePercentage / 100))}
                value={claimData.claimAmount}
                onChange={(e) => setClaimData(prev => ({ ...prev, claimAmount: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Evidence (Optional)</label>
              <textarea
                rows={3}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Describe any evidence or additional information..."
              />
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={handleFileClaim}
                disabled={isProcessing || !claimData.claimReason || claimData.claimAmount < 1000}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Filing...
                  </>
                ) : (
                  <>
                    <PaperPlane size={20} className="mr-2" />
                    File Claim
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowClaimModal(false)}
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

export default InsuranceDashboard;
