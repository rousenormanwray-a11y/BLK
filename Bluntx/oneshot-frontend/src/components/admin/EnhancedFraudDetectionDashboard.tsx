import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';
import { motion } from 'framer-motion';
import { ArrowClockwise, ArrowUp, CheckCircle, Clock, CreditCard, Eye, MagnifyingGlass, QrCode, Shield, Warning, XCircle, Activity, Gear } from 'phosphor-react';

interface FraudDetection {
  id: string;
  user_id: string;
  transaction_id?: string;
  qr_code_id?: string;
  scan_id?: string;
  fraud_type: string;
  risk_score: number;
  detection_reason: string;
  evidence_data: any;
  is_confirmed: boolean;
  action_taken?: string;
  resolved_by?: string;
  resolved_at?: string;
  notes?: string;
  created_at: string;
  user?: {
    id: string;
    nickname: string;
    phone: string;
  };
  transaction?: {
    id: string;
    amount: number;
    type: string;
    status: string;
  };
  qr_code?: {
    id: string;
    title: string;
    code: string;
  };
}

interface FraudStats {
  total_detections: number;
  unresolved_detections: number;
  high_risk_detections: number;
  fraud_type_stats: Record<string, number>;
  risk_level_stats: Record<string, number>;
  resolution_rate: number;
  today_detections: number;
  weekly_trend: number;
}

interface DashboardData {
  transaction_fraud: FraudStats;
  qr_fraud: {
    total_detections: number;
    unresolved_detections: number;
    high_risk_detections: number;
  };
  recent_transaction_detections: FraudDetection[];
  recent_qr_detections: FraudDetection[];
  total_unresolved: number;
  system_health: {
    status: 'healthy' | 'warning' | 'critical';
    active_rules: number;
    blocked_attempts: number;
    false_positives: number;
  };
}

const EnhancedFraudDetectionDashboard: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'transactions' | 'qr' | 'config'>('overview');
  const [selectedDetection, setSelectedDetection] = useState<FraudDetection | null>(null);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolveAction, setResolveAction] = useState('');
  const [resolveNotes, setResolveNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unresolved' | 'resolved'>('all');
  const [riskFilter, setRiskFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch dashboard data
  const { data: dashboardData, isLoading: dashboardLoading, refetch: refetchDashboard } = useQuery({
    queryKey: ['fraud-detection-dashboard'],
    queryFn: () => apiService.get('/fraud-detection/dashboard'),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch transaction fraud detections
  const { data: transactionDetections, isLoading: transactionsLoading } = useQuery({
    queryKey: ['fraud-detection-transactions', searchQuery, filterStatus, riskFilter],
    queryFn: () => apiService.get('/fraud-detection/detections', {
      search: searchQuery || undefined,
      status: filterStatus !== 'all' ? filterStatus : undefined,
      risk_level: riskFilter !== 'all' ? riskFilter : undefined,
    }),
    enabled: selectedTab === 'transactions',
  });

  // Fetch QR fraud detections
  const { data: qrDetections, isLoading: qrLoading } = useQuery({
    queryKey: ['fraud-detection-qr', searchQuery, filterStatus, riskFilter],
    queryFn: () => apiService.get('/fraud-detection/qr-detections', {
      search: searchQuery || undefined,
      status: filterStatus !== 'all' ? filterStatus : undefined,
      risk_level: riskFilter !== 'all' ? riskFilter : undefined,
    }),
    enabled: selectedTab === 'qr',
  });

  // Fetch configuration
  const { data: configData } = useQuery({
    queryKey: ['fraud-detection-config'],
    queryFn: () => apiService.get('/fraud-detection/configuration'),
    enabled: selectedTab === 'config',
  });

  // Resolve fraud detection mutation
  const resolveMutation = useMutation({
    mutationFn: ({ id, action, notes }: { id: string; action: string; notes: string }) =>
      apiService.post(`/fraud-detection/detections/${id}/resolve`, { action, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fraud-detection-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['fraud-detection-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['fraud-detection-qr'] });
      setShowResolveModal(false);
      setSelectedDetection(null);
      showSuccess('Fraud detection resolved successfully');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to resolve fraud detection');
    },
  });

  // Update configuration mutation
  const updateConfigMutation = useMutation({
    mutationFn: (config: any) => apiService.post('/fraud-detection/configuration', config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fraud-detection-config'] });
      showSuccess('Configuration updated successfully');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to update configuration');
    },
  });

  const handleResolveDetection = () => {
    if (selectedDetection && resolveAction) {
      resolveMutation.mutate({
        id: selectedDetection.id,
        action: resolveAction,
        notes: resolveNotes,
      });
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-red-500 bg-red-500/10';
    if (score >= 60) return 'text-orange-500 bg-orange-500/10';
    if (score >= 40) return 'text-yellow-500 bg-yellow-500/10';
    return 'text-green-500 bg-green-500/10';
  };

  const getRiskLevel = (score: number) => {
    if (score >= 80) return 'Critical';
    if (score >= 60) return 'High';
    if (score >= 40) return 'Medium';
    return 'Low';
  };

  const getSystemHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-500 bg-green-500/10';
      case 'warning': return 'text-yellow-500 bg-yellow-500/10';
      case 'critical': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const renderOverview = () => {
    if (dashboardLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    const data = dashboardData?.data;
    if (!data) return null;

    return (
      <div className="space-y-6">
        {/* System Health Status */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-oneshot-text">System Health</h3>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getSystemHealthColor(data.system_health?.status || 'healthy')}`}>
              {data.system_health?.status?.toUpperCase() || 'HEALTHY'}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-oneshot-primary">{data.system_health?.active_rules || 0}</div>
              <div className="text-sm text-oneshot-text-muted">Active Rules</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-oneshot-primary">{data.system_health?.blocked_attempts || 0}</div>
              <div className="text-sm text-oneshot-text-muted">Blocked Today</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-oneshot-primary">{data.system_health?.false_positives || 0}</div>
              <div className="text-sm text-oneshot-text-muted">False Positives</div>
            </div>
          </div>
        </GlassCard>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <PremiumCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Total Detections</p>
                <p className="text-2xl font-bold text-oneshot-text">{data.transaction_fraud?.total_detections || 0}</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-full">
                <Shield className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-500">+{data.transaction_fraud?.weekly_trend || 0}%</span>
              <span className="text-oneshot-text-muted ml-2">this week</span>
            </div>
          </PremiumCard>

          <PremiumCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Unresolved</p>
                <p className="text-2xl font-bold text-oneshot-text">{data.total_unresolved || 0}</p>
              </div>
              <div className="p-3 bg-orange-500/10 rounded-full">
                <Clock className="w-6 h-6 text-orange-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <Warning className="w-4 h-4 text-orange-500 mr-1" />
              <span className="text-orange-500">Requires attention</span>
            </div>
          </PremiumCard>

          <PremiumCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">High Risk</p>
                <p className="text-2xl font-bold text-oneshot-text">{data.transaction_fraud?.high_risk_detections || 0}</p>
              </div>
              <div className="p-3 bg-red-500/10 rounded-full">
                <Warning className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <XCircle className="w-4 h-4 text-red-500 mr-1" />
              <span className="text-red-500">Critical alerts</span>
            </div>
          </PremiumCard>

          <PremiumCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Resolution Rate</p>
                <p className="text-2xl font-bold text-oneshot-text">{data.transaction_fraud?.resolution_rate || 0}%</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-500">Efficient</span>
            </div>
          </PremiumCard>
        </div>

        {/* Recent Detections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-oneshot-text">Recent Transaction Alerts</h3>
              <AnimatedButton
                onClick={() => setSelectedTab('transactions')}
                className="text-sm"
              >
                View All
              </AnimatedButton>
            </div>
            <div className="space-y-3">
              {data.recent_transaction_detections?.slice(0, 5).map((detection: any) => (
                <div key={detection.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${getRiskColor(detection.risk_score)}`}>
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-oneshot-text">
                        {detection.user?.nickname || 'Unknown User'}
                      </p>
                      <p className="text-xs text-oneshot-text-muted">
                        {detection.fraud_type} • {new Date(detection.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <PremiumBadge className={getRiskColor(detection.risk_score)}>
                      {getRiskLevel(detection.risk_score)}
                    </PremiumBadge>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-oneshot-text">Recent QR Alerts</h3>
              <AnimatedButton
                onClick={() => setSelectedTab('qr')}
                className="text-sm"
              >
                View All
              </AnimatedButton>
            </div>
            <div className="space-y-3">
              {data.recent_qr_detections?.slice(0, 5).map((detection: any) => (
                <div key={detection.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${getRiskColor(detection.risk_score)}`}>
                      <QrCode className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-oneshot-text">
                        {detection.qr_code?.title || 'Unknown QR Code'}
                      </p>
                      <p className="text-xs text-oneshot-text-muted">
                        {detection.fraud_type} • {new Date(detection.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <PremiumBadge className={getRiskColor(detection.risk_score)}>
                      {getRiskLevel(detection.risk_score)}
                    </PremiumBadge>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    );
  };

  const renderDetectionsList = (detections: FraudDetection[], isLoading: boolean, type: 'transaction' | 'qr') => (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 text-oneshot-text-muted w-5 h-5" />
          <input
            type="text"
            placeholder="Search detections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
          className="px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
        >
          <option value="all">All Status</option>
          <option value="unresolved">Unresolved</option>
          <option value="resolved">Resolved</option>
        </select>
        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value as any)}
          className="px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
        >
          <option value="all">All Risk Levels</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {/* Detections List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      ) : (
        <div className="space-y-4">
          {detections?.map((detection) => (
            <motion.div
              key={detection.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-full ${getRiskColor(detection.risk_score)}`}>
                      {type === 'transaction' ? (
                        <CreditCard className="w-6 h-6" />
                      ) : (
                        <QrCode className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-oneshot-text">
                        {type === 'transaction' 
                          ? `Transaction ${detection.transaction_id}`
                          : `QR Code ${detection.qr_code_id}`
                        }
                      </h3>
                      <p className="text-sm text-oneshot-text-muted">
                        {detection.user?.nickname || 'Unknown User'} • {detection.fraud_type}
                      </p>
                      <p className="text-xs text-oneshot-text-muted mt-1">
                        {detection.detection_reason}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <PremiumBadge className={getRiskColor(detection.risk_score)}>
                      {getRiskLevel(detection.risk_score)} ({detection.risk_score})
                    </PremiumBadge>
                    <AnimatedButton
                      onClick={() => {
                        setSelectedDetection(detection);
                        setShowResolveModal(true);
                      }}
                      className="text-sm"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Review
                    </AnimatedButton>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-oneshot-border">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oneshot-text-muted">
                      {new Date(detection.created_at).toLocaleString()}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      detection.is_confirmed 
                        ? 'bg-green-500/10 text-green-500' 
                        : 'bg-orange-500/10 text-orange-500'
                    }`}>
                      {detection.is_confirmed ? 'Resolved' : 'Pending'}
                    </span>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const renderConfiguration = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-oneshot-text mb-4">Fraud Detection Rules</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-oneshot-card rounded-lg">
            <div>
              <h4 className="font-medium text-oneshot-text">Transaction Velocity Check</h4>
              <p className="text-sm text-oneshot-text-muted">Monitor rapid transaction patterns</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-oneshot-text-muted">Threshold: 5/min</span>
              <div className="w-12 h-6 bg-oneshot-primary rounded-full relative">
                <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-oneshot-card rounded-lg">
            <div>
              <h4 className="font-medium text-oneshot-text">Amount Anomaly Detection</h4>
              <p className="text-sm text-oneshot-text-muted">Flag unusual transaction amounts</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-oneshot-text-muted">Threshold: 3x avg</span>
              <div className="w-12 h-6 bg-oneshot-primary rounded-full relative">
                <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-oneshot-card rounded-lg">
            <div>
              <h4 className="font-medium text-oneshot-text">QR Code Duplicate Scan</h4>
              <p className="text-sm text-oneshot-text-muted">Prevent multiple scans of same QR</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-oneshot-text-muted">Block duplicates</span>
              <div className="w-12 h-6 bg-oneshot-primary rounded-full relative">
                <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-oneshot-text mb-2">Fraud Detection Dashboard</h1>
            <p className="text-oneshot-text-muted">
              Real-time monitoring and management of fraud detection system
            </p>
          </div>
          <div className="flex items-center gap-4">
            <AnimatedButton
              onClick={() => refetchDashboard()}
              className="flex items-center gap-2"
            >
              <ArrowClockwise className="w-4 h-4" />
              Refresh
            </AnimatedButton>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit">
          {[
            { key: 'overview', label: 'Overview', icon: Activity },
            { key: 'transactions', label: 'Transactions', icon: CreditCard },
            { key: 'qr', label: 'QR Codes', icon: QrCode },
            { key: 'config', label: 'Configuration', icon: Gear },
          ].map(({ key, label, icon: IconComponent }) => (
            <button
              key={key}
              onClick={() => setSelectedTab(key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                selectedTab === key
                  ? 'bg-oneshot-primary text-white'
                  : 'text-oneshot-text hover:bg-oneshot-hover'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {selectedTab === 'overview' && renderOverview()}
        {selectedTab === 'transactions' && renderDetectionsList(
          transactionDetections?.data || [], 
          transactionsLoading, 
          'transaction'
        )}
        {selectedTab === 'qr' && renderDetectionsList(
          qrDetections?.data || [], 
          qrLoading, 
          'qr'
        )}
        {selectedTab === 'config' && renderConfiguration()}

        {/* Resolve Modal */}
        {showResolveModal && selectedDetection && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold text-oneshot-text mb-4">Resolve Detection</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-oneshot-text mb-2">Action</label>
                  <select
                    value={resolveAction}
                    onChange={(e) => setResolveAction(e.target.value)}
                    className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  >
                    <option value="">Select action</option>
                    <option value="false_positive">False Positive</option>
                    <option value="confirmed_fraud">Confirmed Fraud</option>
                    <option value="user_warning">User Warning</option>
                    <option value="account_suspension">Account Suspension</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-oneshot-text mb-2">Notes</label>
                  <textarea
                    value={resolveNotes}
                    onChange={(e) => setResolveNotes(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    placeholder="Add resolution notes..."
                  />
                </div>
                <div className="flex gap-3">
                  <AnimatedButton
                    onClick={handleResolveDetection}
                    disabled={!resolveAction || resolveMutation.isPending}
                    className="flex-1"
                  >
                    {resolveMutation.isPending ? 'Resolving...' : 'Resolve'}
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => {
                      setShowResolveModal(false);
                      setSelectedDetection(null);
                      setResolveAction('');
                      setResolveNotes('');
                    }}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancel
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

export default EnhancedFraudDetectionDashboard;
