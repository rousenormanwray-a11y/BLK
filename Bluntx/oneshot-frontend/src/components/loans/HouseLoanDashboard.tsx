import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bank, 
  Money, 
  Clock, 
  CheckCircle, 
  XCircle, 
  WarningCircle,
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
  Question,
  Shield,
  ShieldCheck,
  ShieldWarning,
  ShieldSlash,
  CreditCard,
  PiggyBank,
  Calculator,
  ChartLine,
  Percent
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
  loanService, 
  LoanRequest, 
  LoanRepayment,
  LoanEligibility,
  LoanStats 
} from '../../services/loanService';
import { apiService } from '../../services/api';

interface HouseLoanDashboardProps {
  className?: string;
}

const HouseLoanDashboard: React.FC<HouseLoanDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'request' | 'loans' | 'repayments'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [repayments, setRepayments] = useState<LoanRepayment[]>([]);
  const [eligibility, setEligibility] = useState<LoanEligibility | null>(null);
  const [stats, setStats] = useState<LoanStats | null>(null);
  
  // Modal states
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showRepaymentModal, setShowRepaymentModal] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<LoanRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Request states
  const [requestData, setRequestData] = useState({
    amount: 0,
    purpose: 'insufficient_balance',
    reason: '',
    repaymentMethod: 'automatic'
  });

  // Repayment states
  const [repaymentData, setRepaymentData] = useState({
    amount: 0,
    paymentMethod: 'wallet',
    notes: ''
  });

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [loansData, eligibilityData, statsData] = await Promise.all([
        loanService.getUserLoans({ limit: 20 }),
        loanService.checkLoanEligibility(),
        loanService.getLoanStats()
      ]);

      setLoans(loansData.loans);
      setEligibility(eligibilityData);
      setStats(statsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load loan data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestLoan = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await loanService.requestLoan(requestData);

      if (result.success) {
        alert('Loan request submitted successfully!');
        setShowRequestModal(false);
        setRequestData({
          amount: 0,
          purpose: 'insufficient_balance',
          reason: '',
          repaymentMethod: 'automatic'
        });
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to request loan');
      }
    } catch (error) {
      console.error('Loan request error:', error);
      setError('Failed to request loan');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRepayLoan = async () => {
    if (!selectedLoan) return;

    setIsProcessing(true);
    setError('');

    try {
      const result = await loanService.repayLoan(selectedLoan.id, repaymentData);

      if (result.success) {
        alert('Loan repayment successful!');
        setShowRepaymentModal(false);
        setSelectedLoan(null);
        setRepaymentData({
          amount: 0,
          paymentMethod: 'wallet',
          notes: ''
        });
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to repay loan');
      }
    } catch (error) {
      console.error('Loan repayment error:', error);
      setError('Failed to repay loan');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">House Loan Overview</PremiumTypography>

      {/* Eligibility Card */}
      {eligibility && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                <Bank size={32} className="text-oneshot-primary" />
              </div>
              <div>
                <PremiumTypography variant="h4">Loan Eligibility</PremiumTypography>
                <PremiumTypography variant="body" color="muted">
                  Your current loan status
                </PremiumTypography>
              </div>
            </div>
            <div className="text-right">
              <PremiumBadge 
                variant={eligibility.isEligible ? 'success' : 'danger'}
              >
                {eligibility.isEligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
              </PremiumBadge>
              <div className="mt-2">
                <PremiumTypography variant="h4" className="text-oneshot-primary">
                  {eligibility.creditScore}/100
                </PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  Credit Score
                </PremiumTypography>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <PremiumTypography variant="h5" className="mb-3">Available Credit</PremiumTypography>
              <PremiumTypography variant="h3" className="text-oneshot-success">
                {loanService.formatCurrency(eligibility.availableCredit)}
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Max: {loanService.formatCurrency(eligibility.maxLoanAmount)}
              </PremiumTypography>
            </div>

            <div>
              <PremiumTypography variant="h5" className="mb-3">Current Loan</PremiumTypography>
              <PremiumTypography variant="h3" className="text-oneshot-warning">
                {loanService.formatCurrency(eligibility.currentLoanAmount)}
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Outstanding balance
              </PremiumTypography>
            </div>

            <div>
              <PremiumTypography variant="h5" className="mb-3">Risk Level</PremiumTypography>
              <PremiumBadge 
                variant={
                  eligibility.riskLevel === 'low' ? 'success' :
                  eligibility.riskLevel === 'medium' ? 'warning' :
                  'danger'
                }
              >
                {eligibility.riskLevel.toUpperCase()}
              </PremiumBadge>
            </div>
          </div>

          {eligibility.recommendations.length > 0 && (
            <div className="mt-6">
              <PremiumTypography variant="h5" className="mb-3">Recommendations</PremiumTypography>
              <div className="space-y-2">
                {eligibility.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <Info size={16} className="text-oneshot-info mt-0.5" />
                    <PremiumTypography variant="body" className="text-sm">
                      {recommendation}
                    </PremiumTypography>
                  </div>
                ))}
              </div>
            </div>
          )}
        </GlassCard>
      )}

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Loans</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {stats.totalLoans}
                </PremiumTypography>
              </div>
              <Bank size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Active Loans</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {stats.activeLoans}
                </PremiumTypography>
              </div>
              <Clock size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Borrowed</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {loanService.formatCurrency(stats.totalLoanAmount)}
                </PremiumTypography>
              </div>
              <Money size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Repaid</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {loanService.formatCurrency(stats.totalRepaidAmount)}
                </PremiumTypography>
              </div>
              <CheckCircle size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">Quick Actions</PremiumTypography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatedButton
            onClick={() => setActiveTab('request')}
            className="w-full"
            disabled={!eligibility?.isEligible}
          >
            <Plus size={20} className="mr-2" />
            Request Loan
          </AnimatedButton>
          
          <AnimatedButton
            onClick={() => setActiveTab('loans')}
            variant="outline"
            className="w-full"
          >
            <Eye size={20} className="mr-2" />
            View Loans
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderRequestTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Request a Loan</PremiumTypography>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Loan Details</PremiumTypography>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Loan Amount (₦)</label>
              <input
                type="number"
                min="10"
                max={eligibility?.maxLoanAmount ? eligibility.maxLoanAmount / 100 : 1000}
                step="10"
                value={requestData.amount}
                onChange={(e) => setRequestData(prev => ({ ...prev, amount: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Enter loan amount"
              />
              <PremiumTypography variant="caption" color="muted" className="mt-1">
                Max: {eligibility ? loanService.formatCurrency(eligibility.maxLoanAmount) : '₦1,000'}
              </PremiumTypography>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Purpose</label>
              <select
                value={requestData.purpose}
                onChange={(e) => setRequestData(prev => ({ ...prev, purpose: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              >
                {loanService.getLoanPurposeOptions().map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Reason (Optional)</label>
              <textarea
                value={requestData.reason}
                onChange={(e) => setRequestData(prev => ({ ...prev, reason: e.target.value }))}
                rows={3}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Explain why you need this loan..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Repayment Method</label>
              <select
                value={requestData.repaymentMethod}
                onChange={(e) => setRequestData(prev => ({ ...prev, repaymentMethod: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              >
                {loanService.getRepaymentMethodOptions().map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Loan Summary</PremiumTypography>
          
          {requestData.amount > 0 && (
            <div className="space-y-4">
              {(() => {
                const calculation = loanService.calculateLoanDetails(requestData.amount * 100);
                return (
                  <>
                    <div className="flex justify-between">
                      <span>Loan Amount</span>
                      <span className="font-medium">{loanService.formatCurrency(calculation.loanAmount)}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Fee (10%)</span>
                      <span className="font-medium text-oneshot-warning">
                        {loanService.formatCurrency(calculation.feeAmount)}
                      </span>
                    </div>
                    
                    <div className="border-t border-oneshot-border pt-4">
                      <div className="flex justify-between">
                        <span className="font-medium">Total Amount</span>
                        <span className="font-bold text-oneshot-primary">
                          {loanService.formatCurrency(calculation.totalAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 p-4 bg-oneshot-bg rounded-lg">
                      <PremiumTypography variant="caption" color="muted" className="block mb-2">
                        Loan Terms
                      </PremiumTypography>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Interest Rate:</span>
                          <span>10%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Repayment Period:</span>
                          <span>30 days</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Grace Period:</span>
                          <span>3 days</span>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          <AnimatedButton
            onClick={() => setShowRequestModal(true)}
            disabled={!eligibility?.isEligible || requestData.amount < 10}
            className="w-full mt-6"
          >
            <Bank size={20} className="mr-2" />
            Request Loan
          </AnimatedButton>
        </GlassCard>
      </div>
    </div>
  );

  const renderLoansTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">My Loans</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {loans.length} Loans
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {loans.map((loan) => (
          <GlassCard key={loan.id} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <PremiumTypography variant="h4">
                      Loan #{loan.id.slice(-8)}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {loanService.getLoanPurposeDisplay(loan.purpose)}
                    </PremiumTypography>
                  </div>
                  <PremiumBadge 
                    variant={loanService.getLoanStatusBadgeVariant(loan.status)}
                  >
                    {loan.status}
                  </PremiumBadge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <PremiumTypography variant="caption" color="muted">Loan Amount</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {loanService.formatCurrency(loan.amount)}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Fee</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium text-oneshot-warning">
                      {loanService.formatCurrency(loan.feeAmount)}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Total Amount</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium text-oneshot-primary">
                      {loanService.formatCurrency(loan.totalAmount)}
                    </PremiumTypography>
                  </div>
                  <div>
                    <PremiumTypography variant="caption" color="muted">Requested</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {new Date(loan.requestedAt).toLocaleDateString()}
                    </PremiumTypography>
                  </div>
                </div>

                {loan.dueDate && (
                  <div className="flex items-center space-x-2">
                    <Clock size={16} className="text-oneshot-warning" />
                    <PremiumTypography variant="body" className="text-sm">
                      Due: {new Date(loan.dueDate).toLocaleDateString()} 
                      ({loanService.getDaysUntilDue(loan.dueDate)} days left)
                    </PremiumTypography>
                  </div>
                )}

                {loan.reason && (
                  <div>
                    <PremiumTypography variant="caption" color="muted">Reason</PremiumTypography>
                    <PremiumTypography variant="body" className="font-medium">
                      {loan.reason}
                    </PremiumTypography>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="text-center">
                  <PremiumTypography variant="h4" className="text-oneshot-primary">
                    {loanService.formatCurrency(loan.totalAmount)}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Total Amount
                  </PremiumTypography>
                </div>

                <div className="flex space-x-2">
                  {loan.status === 'active' && (
                    <AnimatedButton
                      onClick={() => {
                        setSelectedLoan(loan);
                        setRepaymentData({
                          amount: loan.totalAmount / 100,
                          paymentMethod: 'wallet',
                          notes: ''
                        });
                        setShowRepaymentModal(true);
                      }}
                      size="sm"
                      className="flex-1"
                    >
                      <Money size={16} className="mr-1" />
                      Repay
                    </AnimatedButton>
                  )}
                  
                  <AnimatedButton
                    onClick={() => {
                      setSelectedLoan(loan);
                      setShowRepaymentModal(true);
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

  const renderRepaymentsTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Repayment History</PremiumTypography>

      <div className="space-y-4">
        {repayments.map((repayment) => (
          <GlassCard key={repayment.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-oneshot-success/20 rounded-full flex items-center justify-center">
                  <CheckCircle size={24} className="text-oneshot-success" />
                </div>
                <div>
                  <PremiumTypography variant="h4">
                    Repayment #{repayment.id.slice(-8)}
                  </PremiumTypography>
                  <PremiumTypography variant="body" color="muted">
                    {new Date(repayment.repaidAt).toLocaleDateString()}
                  </PremiumTypography>
                </div>
              </div>
              <div className="text-right">
                <PremiumTypography variant="h4" className="text-oneshot-success">
                  {loanService.formatCurrency(repayment.amount)}
                </PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  {repayment.paymentMethod.replace('_', ' ')}
                </PremiumTypography>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading loan data...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <Bank size={20} /> },
            { id: 'request', label: 'Request', icon: <Plus size={20} /> },
            { id: 'loans', label: 'My Loans', icon: <Receipt size={20} /> },
            { id: 'repayments', label: 'Repayments', icon: <CheckCircle size={20} /> }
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
          {activeTab === 'request' && renderRequestTab()}
          {activeTab === 'loans' && renderLoansTab()}
          {activeTab === 'repayments' && renderRepaymentsTab()}
        </motion.div>
      </AnimatePresence>

      {/* Request Modal */}
      <PremiumModal
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        title="Confirm Loan Request"
      >
        <div className="space-y-6">
          <PremiumTypography variant="body" color="muted">
            Please review your loan request before submitting.
          </PremiumTypography>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <PremiumTypography variant="caption" color="muted">Amount</PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {loanService.formatCurrency(requestData.amount * 100)}
              </PremiumTypography>
            </div>
            <div>
              <PremiumTypography variant="caption" color="muted">Purpose</PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {loanService.getLoanPurposeDisplay(requestData.purpose)}
              </PremiumTypography>
            </div>
            <div>
              <PremiumTypography variant="caption" color="muted">Fee (10%)</PremiumTypography>
              <PremiumTypography variant="body" className="font-medium text-oneshot-warning">
                {loanService.formatCurrency(Math.round(requestData.amount * 100 * 0.1))}
              </PremiumTypography>
            </div>
            <div>
              <PremiumTypography variant="caption" color="muted">Total</PremiumTypography>
              <PremiumTypography variant="body" className="font-medium text-oneshot-primary">
                {loanService.formatCurrency(Math.round(requestData.amount * 100 * 1.1))}
              </PremiumTypography>
            </div>
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleRequestLoan}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Bank size={20} className="mr-2" />
                  Submit Request
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowRequestModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Repayment Modal */}
      <PremiumModal
        isOpen={showRepaymentModal}
        onClose={() => setShowRepaymentModal(false)}
        title="Repay Loan"
      >
        {selectedLoan && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <PremiumTypography variant="caption" color="muted">Loan ID</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  #{selectedLoan.id.slice(-8)}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="caption" color="muted">Amount Due</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium text-oneshot-primary">
                  {loanService.formatCurrency(selectedLoan.totalAmount)}
                </PremiumTypography>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Repayment Amount (₦)</label>
              <input
                type="number"
                min="10"
                max={selectedLoan.totalAmount / 100}
                value={repaymentData.amount}
                onChange={(e) => setRepaymentData(prev => ({ ...prev, amount: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Payment Method</label>
              <select
                value={repaymentData.paymentMethod}
                onChange={(e) => setRepaymentData(prev => ({ ...prev, paymentMethod: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              >
                {loanService.getRepaymentMethodOptions().map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Notes (Optional)</label>
              <textarea
                value={repaymentData.notes}
                onChange={(e) => setRepaymentData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Add any notes about this repayment..."
              />
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={handleRepayLoan}
                disabled={isProcessing || repaymentData.amount < 10}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Money size={20} className="mr-2" />
                    Repay Loan
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowRepaymentModal(false)}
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

export default HouseLoanDashboard;
