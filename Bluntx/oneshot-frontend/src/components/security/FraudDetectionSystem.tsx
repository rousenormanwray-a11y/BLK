import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumModal,
  PremiumToast
} from '../ui';
import { PoolIcons } from '../icons/PoolIcons';
import { 
  ShieldExclamationIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  UserIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  FlagIcon,
  LockClosedIcon,
  KeyIcon,
  IdentificationIcon,
  CreditCardIcon,
  BanknotesIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  DocumentDuplicateIcon,
  ClipboardDocumentListIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  AdjustmentsHorizontalIcon,
  BellIcon,
  AlertTriangleIcon,
  BugAntIcon,
  CpuChipIcon,
  ServerIcon,
  DatabaseIcon,
  CloudIcon,
  WifiIcon,
  SignalIcon,
  BatteryIcon,
  LightBulbIcon,
  CogIcon,
  WrenchScrewdriverIcon,
  ToolIcon,
  BeakerIcon,
  TestTubeIcon,
  MicroscopeIcon,
  MagnifyingGlassCircleIcon,
  EyeSlashIcon,
  EyeDropperIcon,
  PaintBrushIcon,
  SwatchIcon,
  ColorSwatchIcon,
  SparklesIcon,
  StarIcon,
  HeartIcon,
  FireIcon,
  BoltIcon,
  ZapIcon,
  SunIcon,
  MoonIcon,
  CloudIcon as CloudIconSolid,
  StarIcon as StarSolidIcon,
  HeartIcon as HeartSolidIcon,
  FireIcon as FireSolidIcon,
  BoltIcon as BoltSolidIcon,
  ZapIcon as ZapSolidIcon,
  SunIcon as SunSolidIcon,
  MoonIcon as MoonSolidIcon,
  SparklesIcon as SparklesSolidIcon,
  ShieldExclamationIcon as ShieldExclamationSolidIcon,
  ExclamationTriangleIcon as ExclamationTriangleSolidIcon,
  CheckCircleIcon as CheckCircleSolidIcon,
  XCircleIcon as XCircleSolidIcon,
  FlagIcon as FlagSolidIcon,
  LockClosedIcon as LockClosedSolidIcon,
  KeyIcon as KeySolidIcon,
  IdentificationIcon as IdentificationSolidIcon,
  CreditCardIcon as CreditCardSolidIcon,
  BanknotesIcon as BanknotesSolidIcon,
  BuildingOfficeIcon as BuildingOfficeSolidIcon,
  PhoneIcon as PhoneSolidIcon,
  EnvelopeIcon as EnvelopeSolidIcon,
  GlobeAltIcon as GlobeAltSolidIcon,
  DocumentDuplicateIcon as DocumentDuplicateSolidIcon,
  ClipboardDocumentListIcon as ClipboardDocumentListSolidIcon,
  ExclamationCircleIcon as ExclamationCircleSolidIcon,
  InformationCircleIcon as InformationCircleSolidIcon,
  BellIcon as BellSolidIcon,
  AlertTriangleIcon as AlertTriangleSolidIcon,
  BugAntIcon as BugAntSolidIcon,
  CpuChipIcon as CpuChipSolidIcon,
  ServerIcon as ServerSolidIcon,
  DatabaseIcon as DatabaseSolidIcon,
  CloudIcon as CloudSolidIcon,
  WifiIcon as WifiSolidIcon,
  SignalIcon as SignalSolidIcon,
  BatteryIcon as BatterySolidIcon,
  LightBulbIcon as LightBulbSolidIcon,
  CogIcon as CogSolidIcon,
  WrenchScrewdriverIcon as WrenchScrewdriverSolidIcon,
  ToolIcon as ToolSolidIcon,
  BeakerIcon as BeakerSolidIcon,
  TestTubeIcon as TestTubeSolidIcon,
  MicroscopeIcon as MicroscopeSolidIcon,
  MagnifyingGlassCircleIcon as MagnifyingGlassCircleSolidIcon,
  EyeSlashIcon as EyeSlashSolidIcon,
  EyeDropperIcon as EyeDropperSolidIcon,
  PaintBrushIcon as PaintBrushSolidIcon,
  SwatchIcon as SwatchSolidIcon,
  ColorSwatchIcon as ColorSwatchSolidIcon
} from '@heroicons/react/24/outline';

interface FraudAlert {
  id: string;
  user_id: string;
  type: 'suspicious_activity' | 'fake_win' | 'repeated_loss' | 'unusual_pattern' | 'account_takeover' | 'money_laundering' | 'collusion' | 'bot_activity';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'investigating' | 'resolved' | 'false_positive' | 'confirmed';
  title: string;
  description: string;
  evidence: FraudEvidence[];
  risk_score: number;
  confidence: number;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  resolved_by?: string;
  resolution_notes?: string;
  user: {
    id: string;
    nickname: string;
    avatar: string;
    level: number;
    rank: number;
  };
}

interface FraudEvidence {
  id: string;
  type: 'transaction' | 'match' | 'behavior' | 'pattern' | 'location' | 'device' | 'ip' | 'social';
  title: string;
  description: string;
  data: any;
  confidence: number;
  created_at: string;
}

interface FraudPattern {
  id: string;
  name: string;
  description: string;
  type: string;
  severity: string;
  conditions: any[];
  is_active: boolean;
  created_at: string;
}

interface FraudStats {
  total_alerts: number;
  pending_alerts: number;
  resolved_alerts: number;
  false_positives: number;
  confirmed_fraud: number;
  risk_score_average: number;
  alerts_by_type: Record<string, number>;
  alerts_by_severity: Record<string, number>;
  top_risk_users: Array<{
    user_id: string;
    nickname: string;
    risk_score: number;
    alert_count: number;
  }>;
}

const FraudDetectionSystem: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'alerts' | 'patterns' | 'stats' | 'users'>('alerts');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch fraud alerts
  const { data: fraudAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['fraud-alerts', filterSeverity, filterStatus, filterType, searchQuery],
    queryFn: async () => {
      const response = await apiService.get('/fraud/alerts', {
        params: { 
          severity: filterSeverity, 
          status: filterStatus, 
          type: filterType,
          search: searchQuery
        }
      });
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
  });

  // Fetch fraud patterns
  const { data: fraudPatterns } = useQuery({
    queryKey: ['fraud-patterns'],
    queryFn: async () => {
      const response = await apiService.get('/fraud/patterns');
      return response.data;
    },
  });

  // Fetch fraud statistics
  const { data: fraudStats } = useQuery({
    queryKey: ['fraud-stats'],
    queryFn: async () => {
      const response = await apiService.get('/fraud/stats');
      return response.data;
    },
    staleTime: 60 * 1000, // 1 minute
  });

  // Resolve alert mutation
  const resolveAlertMutation = useMutation({
    mutationFn: async (data: { alertId: string; status: string; notes?: string }) => {
      const response = await apiService.post(`/fraud/alerts/${data.alertId}/resolve`, {
        status: data.status,
        resolution_notes: data.notes
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Alert resolved successfully!');
      queryClient.invalidateQueries({ queryKey: ['fraud-alerts'] });
      queryClient.invalidateQueries({ queryKey: ['fraud-stats'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to resolve alert');
    }
  });

  // Handle alert resolution
  const handleResolveAlert = (alertId: string, status: string, notes?: string) => {
    resolveAlertMutation.mutate({ alertId, status, notes });
  };

  // Get alert type display
  const getAlertTypeDisplay = (type: string) => {
    switch (type) {
      case 'suspicious_activity': return 'Suspicious Activity';
      case 'fake_win': return 'Fake Win';
      case 'repeated_loss': return 'Repeated Loss';
      case 'unusual_pattern': return 'Unusual Pattern';
      case 'account_takeover': return 'Account Takeover';
      case 'money_laundering': return 'Money Laundering';
      case 'collusion': return 'Collusion';
      case 'bot_activity': return 'Bot Activity';
      default: return type;
    }
  };

  // Get alert type icon
  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case 'suspicious_activity': return <ExclamationTriangleIcon className="w-5 h-5" />;
      case 'fake_win': return <FlagIcon className="w-5 h-5" />;
      case 'repeated_loss': return <ChartBarIcon className="w-5 h-5" />;
      case 'unusual_pattern': return <MagnifyingGlassIcon className="w-5 h-5" />;
      case 'account_takeover': return <LockClosedIcon className="w-5 h-5" />;
      case 'money_laundering': return <BanknotesIcon className="w-5 h-5" />;
      case 'collusion': return <UserIcon className="w-5 h-5" />;
      case 'bot_activity': return <CpuChipIcon className="w-5 h-5" />;
      default: return <ExclamationTriangleIcon className="w-5 h-5" />;
    }
  };

  // Get severity color
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // Get severity display
  const getSeverityDisplay = (severity: string) => {
    switch (severity) {
      case 'low': return 'Low';
      case 'medium': return 'Medium';
      case 'high': return 'High';
      case 'critical': return 'Critical';
      default: return severity;
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'investigating': return 'bg-blue-500';
      case 'resolved': return 'bg-green-500';
      case 'false_positive': return 'bg-gray-500';
      case 'confirmed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // Get status display
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'investigating': return 'Investigating';
      case 'resolved': return 'Resolved';
      case 'false_positive': return 'False Positive';
      case 'confirmed': return 'Confirmed';
      default: return status;
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (alertsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="relative">
            <ShieldExclamationSolidIcon className="w-12 h-12 text-oneshot-primary" />
            <ExclamationTriangleSolidIcon className="w-6 h-6 text-red-500 absolute -top-1 -right-1" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-oneshot-text mb-2">
          Fraud Detection
        </h1>
        <p className="text-oneshot-text-muted">
          Monitor and detect suspicious activities and fraudulent behavior
        </p>
      </div>

      {/* Statistics Overview */}
      {fraudStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <PremiumCard className="p-4 bg-gradient-to-r from-red-500/10 to-orange-500/10 border-red-500/20">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
                <ExclamationTriangleSolidIcon className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-500">
                  {fraudStats.total_alerts}
                </div>
                <div className="text-sm text-oneshot-text-muted">Total Alerts</div>
              </div>
            </div>
          </PremiumCard>

          <PremiumCard className="p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/20">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-full flex items-center justify-center">
                <ClockIcon className="w-6 h-6 text-yellow-500" />
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-500">
                  {fraudStats.pending_alerts}
                </div>
                <div className="text-sm text-oneshot-text-muted">Pending</div>
              </div>
            </div>
          </PremiumCard>

          <PremiumCard className="p-4 bg-gradient-to-r from-green-500/10 to-blue-500/10 border-green-500/20">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircleSolidIcon className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-500">
                  {fraudStats.resolved_alerts}
                </div>
                <div className="text-sm text-oneshot-text-muted">Resolved</div>
              </div>
            </div>
          </PremiumCard>

          <PremiumCard className="p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center">
                <ChartBarIcon className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-500">
                  {fraudStats.risk_score_average.toFixed(1)}
                </div>
                <div className="text-sm text-oneshot-text-muted">Avg Risk Score</div>
              </div>
            </div>
          </PremiumCard>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex space-x-2">
          <AnimatedButton
            variant={activeTab === 'alerts' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('alerts')}
            size="sm"
          >
            Alerts
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'patterns' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('patterns')}
            size="sm"
          >
            Patterns
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'stats' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('stats')}
            size="sm"
          >
            Statistics
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'users' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('users')}
            size="sm"
          >
            Risk Users
          </AnimatedButton>
        </div>

        <div className="flex space-x-2">
          <div className="relative">
            <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-oneshot-text-muted" />
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
            />
          </div>
          
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
          >
            <option value="all">All Severities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="false_positive">False Positive</option>
            <option value="confirmed">Confirmed</option>
          </select>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          {fraudAlerts?.map((alert: FraudAlert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => {
                  setSelectedAlert(alert);
                  setShowDetailsModal(true);
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      {getAlertTypeIcon(alert.type)}
                      <h3 className="text-lg font-semibold text-oneshot-text">
                        {alert.title}
                      </h3>
                    </div>
                    
                    <p className="text-sm text-oneshot-text-muted mb-4">
                      {alert.description}
                    </p>
                    
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="flex items-center space-x-2">
                        <UserIcon className="w-4 h-4 text-oneshot-text-muted" />
                        <span className="text-sm text-oneshot-text">
                          {alert.user.nickname}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <ClockIcon className="w-4 h-4 text-oneshot-text-muted" />
                        <span className="text-sm text-oneshot-text">
                          {formatDate(alert.created_at)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <PremiumBadge 
                        variant="secondary" 
                        size="sm"
                        className={getSeverityColor(alert.severity)}
                      >
                        {getSeverityDisplay(alert.severity)}
                      </PremiumBadge>
                      <PremiumBadge 
                        variant="secondary" 
                        size="sm"
                        className={getStatusColor(alert.status)}
                      >
                        {getStatusDisplay(alert.status)}
                      </PremiumBadge>
                      <PremiumBadge variant="outline" size="sm">
                        {getAlertTypeDisplay(alert.type)}
                      </PremiumBadge>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-oneshot-primary">
                      {alert.risk_score}
                    </div>
                    <div className="text-xs text-oneshot-text-muted">Risk Score</div>
                    <div className="text-sm text-oneshot-text-muted mt-1">
                      {alert.confidence}% confidence
                    </div>
                  </div>
                </div>
              </PremiumCard>
            </motion.div>
          ))}
        </div>
      )}

      {activeTab === 'patterns' && (
        <div className="space-y-4">
          {fraudPatterns?.map((pattern: FraudPattern) => (
            <PremiumCard key={pattern.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-oneshot-text mb-2">
                    {pattern.name}
                  </h3>
                  <p className="text-sm text-oneshot-text-muted mb-4">
                    {pattern.description}
                  </p>
                  <div className="flex items-center space-x-2">
                    <PremiumBadge 
                      variant="secondary" 
                      size="sm"
                      className={getSeverityColor(pattern.severity)}
                    >
                      {getSeverityDisplay(pattern.severity)}
                    </PremiumBadge>
                    <PremiumBadge variant="outline" size="sm">
                      {pattern.type}
                    </PremiumBadge>
                    <PremiumBadge 
                      variant={pattern.is_active ? 'success' : 'secondary'} 
                      size="sm"
                    >
                      {pattern.is_active ? 'Active' : 'Inactive'}
                    </PremiumBadge>
                  </div>
                </div>
              </div>
            </PremiumCard>
          ))}
        </div>
      )}

      {activeTab === 'stats' && fraudStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PremiumCard className="p-6">
            <h3 className="text-lg font-semibold text-oneshot-text mb-4">
              Alerts by Type
            </h3>
            <div className="space-y-3">
              {Object.entries(fraudStats.alerts_by_type).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm text-oneshot-text">
                    {getAlertTypeDisplay(type)}
                  </span>
                  <span className="text-sm font-semibold text-oneshot-primary">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </PremiumCard>

          <PremiumCard className="p-6">
            <h3 className="text-lg font-semibold text-oneshot-text mb-4">
              Alerts by Severity
            </h3>
            <div className="space-y-3">
              {Object.entries(fraudStats.alerts_by_severity).map(([severity, count]) => (
                <div key={severity} className="flex items-center justify-between">
                  <span className="text-sm text-oneshot-text">
                    {getSeverityDisplay(severity)}
                  </span>
                  <span className="text-sm font-semibold text-oneshot-primary">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </PremiumCard>
        </div>
      )}

      {activeTab === 'users' && fraudStats && (
        <div className="space-y-4">
          <PremiumCard className="p-6">
            <h3 className="text-lg font-semibold text-oneshot-text mb-4">
              Top Risk Users
            </h3>
            <div className="space-y-3">
              {fraudStats.top_risk_users.map((riskUser) => (
                <div key={riskUser.user_id} className="flex items-center justify-between p-3 bg-oneshot-card rounded">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                      <UserIcon className="w-4 h-4 text-oneshot-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-oneshot-text">
                        {riskUser.nickname}
                      </p>
                      <p className="text-xs text-oneshot-text-muted">
                        {riskUser.alert_count} alerts
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-500">
                      {riskUser.risk_score}
                    </div>
                    <div className="text-xs text-oneshot-text-muted">Risk Score</div>
                  </div>
                </div>
              ))}
            </div>
          </PremiumCard>
        </div>
      )}

      {/* Empty State */}
      {fraudAlerts?.length === 0 && activeTab === 'alerts' && (
        <div className="text-center py-12">
          <ShieldExclamationIcon className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">
            No fraud alerts found
          </h3>
          <p className="text-oneshot-text-muted">
            No alerts match your current filters
          </p>
        </div>
      )}

      {/* Details Modal */}
      <PremiumModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Fraud Alert Details"
        size="lg"
      >
        {selectedAlert && (
          <div className="space-y-6">
            {/* Alert Info */}
            <div>
              <h2 className="text-2xl font-bold text-oneshot-text mb-2">
                {selectedAlert.title}
              </h2>
              <p className="text-oneshot-text-muted mb-4">
                {selectedAlert.description}
              </p>
              <div className="flex space-x-4">
                <PremiumBadge 
                  variant="secondary"
                  className={getSeverityColor(selectedAlert.severity)}
                >
                  {getSeverityDisplay(selectedAlert.severity)}
                </PremiumBadge>
                <PremiumBadge 
                  variant="secondary"
                  className={getStatusColor(selectedAlert.status)}
                >
                  {getStatusDisplay(selectedAlert.status)}
                </PremiumBadge>
                <PremiumBadge variant="outline">
                  {getAlertTypeDisplay(selectedAlert.type)}
                </PremiumBadge>
              </div>
            </div>

            {/* User Info */}
            <div>
              <h3 className="text-lg font-semibold text-oneshot-text mb-3">
                User Information
              </h3>
              <div className="flex items-center space-x-3 p-3 bg-oneshot-card rounded">
                <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <UserIcon className="w-5 h-5 text-oneshot-primary" />
                </div>
                <div>
                  <p className="font-medium text-oneshot-text">
                    {selectedAlert.user.nickname}
                  </p>
                  <p className="text-sm text-oneshot-text-muted">
                    Level {selectedAlert.user.level} • Rank #{selectedAlert.user.rank}
                  </p>
                </div>
              </div>
            </div>

            {/* Risk Assessment */}
            <div>
              <h3 className="text-lg font-semibold text-oneshot-text mb-3">
                Risk Assessment
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-red-500/10 border border-red-500/20 rounded">
                  <div className="text-2xl font-bold text-red-500">
                    {selectedAlert.risk_score}
                  </div>
                  <div className="text-sm text-oneshot-text-muted">Risk Score</div>
                </div>
                <div className="text-center p-4 bg-blue-500/10 border border-blue-500/20 rounded">
                  <div className="text-2xl font-bold text-blue-500">
                    {selectedAlert.confidence}%
                  </div>
                  <div className="text-sm text-oneshot-text-muted">Confidence</div>
                </div>
              </div>
            </div>

            {/* Evidence */}
            <div>
              <h3 className="text-lg font-semibold text-oneshot-text mb-3">
                Evidence
              </h3>
              <div className="space-y-3">
                {selectedAlert.evidence.map((evidence) => (
                  <div key={evidence.id} className="p-3 bg-oneshot-card rounded">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-oneshot-text">
                        {evidence.title}
                      </h4>
                      <span className="text-sm text-oneshot-text-muted">
                        {evidence.confidence}% confidence
                      </span>
                    </div>
                    <p className="text-sm text-oneshot-text-muted">
                      {evidence.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <AnimatedButton
                variant="outline"
                onClick={() => setShowDetailsModal(false)}
                className="flex-1"
              >
                Close
              </AnimatedButton>
              
              {selectedAlert.status === 'pending' && (
                <>
                  <AnimatedButton
                    variant="success"
                    onClick={() => {
                      handleResolveAlert(selectedAlert.id, 'resolved', 'Resolved by admin');
                      setShowDetailsModal(false);
                    }}
                    className="flex-1"
                  >
                    Mark Resolved
                  </AnimatedButton>
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => {
                      handleResolveAlert(selectedAlert.id, 'false_positive', 'False positive');
                      setShowDetailsModal(false);
                    }}
                    className="flex-1"
                  >
                    False Positive
                  </AnimatedButton>
                </>
              )}
            </div>
          </div>
        )}
      </PremiumModal>
    </div>
  );
};

export default FraudDetectionSystem;
