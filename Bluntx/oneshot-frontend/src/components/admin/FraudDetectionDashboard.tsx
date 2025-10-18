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
;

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
}

const FraudDetectionDashboard: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'transactions' | 'qr' | 'config'>('overview');
  const [selectedDetection, setSelectedDetection] = useState<FraudDetection | null>(null);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolveAction, setResolveAction] = useState('');
  const [resolveNotes, setResolveNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unresolved' | 'resolved'>('all');
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['fraud-detection-dashboard'],
    queryFn: () => apiService.get('/fraud-detection/dashboard'),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch transaction fraud detections
  const { data: transactionDetections, isLoading: transactionsLoading } = useQuery({
    queryKey: ['fraud-detection-transactions'],
    queryFn: () => apiService.get('/fraud-detection/detections'),
    enabled: selectedTab === 'transactions',
  });

  // Fetch QR fraud detections
  const { data: qrDetections, isLoading: qrLoading } = useQuery({
    queryKey: ['fraud-detection-qr'],
    queryFn: () => apiService.get('/fraud-detection/qr-detections'),
    enabled: selectedTab === 'qr',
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

  const handleResolveDetection = () => {
    if (selectedDetection && resolveAction) {
      resolveMutation.mutate({
        id: selectedDetection.id,
        action: resolveAction,
        notes: resolveNotes,
      });
    }
  };

  const getRiskLevelColor = (score: number) => {
    if (score >= 75) return 'text-red-600 bg-red-100';
    if (score >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const getFraudTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      velocity: 'Velocity Fraud',
      circular: 'Circular Transaction',
      amount_anomaly: 'Amount Anomaly',
      frequency: 'Frequency Anomaly',
      location: 'Location Anomaly',
      device_spoofing: 'Device Spoofing',
      money_laundering: 'Money Laundering',
      account_takeover: 'Account Takeover',
      synthetic_identity: 'Synthetic Identity',
      pattern_anomaly: 'Pattern Anomaly',
      duplicate_scan: 'Duplicate Scan',
      location_mismatch: 'Location Mismatch',
      rapid_scanning: 'Rapid Scanning',
      fake_qr: 'Fake QR Code',
      suspicious_pattern: 'Suspicious Pattern',
    };
    return labels[type] || type;
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      none: 'No Action',
      warning: 'Warning Issued',
      block_user: 'User Blocked',
      freeze_wallet: 'Wallet Frozen',
      require_verification: 'Verification Required',
      report_admin: 'Reported to Admin',
      reverse_transaction: 'Transaction Reversed',
      limit_account: 'Account Limited',
      block_qr: 'QR Code Blocked',
    };
    return labels[action] || action;
  };

  if (dashboardLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fraud Detection Dashboard</h1>
          <p className="text-gray-600">Monitor and manage fraud detection alerts</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🛡️</span>
          <span className="text-sm text-gray-500">Real-time monitoring</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'transactions', label: 'Transaction Fraud', icon: '⚠️' },
            { id: 'qr', label: 'QR Fraud', icon: '👁️' },
            { id: 'config', label: 'Configuration', icon: '⚙️' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {selectedTab === 'overview' && dashboardData && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <span className="text-2xl text-red-600">⚠️</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Detections</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {dashboardData?.data?.transaction_fraud?.total_detections + dashboardData?.data?.qr_fraud?.total_detections}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <span className="text-2xl text-yellow-600">⏰</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Unresolved</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {dashboardData?.data?.total_unresolved}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <span className="text-2xl text-red-600">🚨</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">High Risk</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {dashboardData?.data?.transaction_fraud?.high_risk_detections + dashboardData?.data?.qr_fraud?.high_risk_detections}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <span className="text-2xl text-green-600">✅</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Resolution Rate</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(dashboardData?.data?.transaction_fraud?.resolution_rate || 0)}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Detections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Recent Transaction Fraud</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {dashboardData?.data?.recent_transaction_detections?.map((detection: any) => (
                    <div key={detection.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(detection.risk_score)}`}>
                            {detection.risk_score}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {getFraudTypeLabel(detection.fraud_type)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          User: {detection.user?.nickname || 'Unknown'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(detection.created_at).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedDetection(detection);
                          setShowResolveModal(true);
                        }}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Review
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Recent QR Fraud</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {dashboardData?.data?.recent_qr_detections?.map((detection: any) => (
                    <div key={detection.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(detection.risk_score)}`}>
                            {detection.risk_score}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {getFraudTypeLabel(detection.fraud_type)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          User: {detection.user?.nickname || 'Unknown'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(detection.created_at).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedDetection(detection);
                          setShowResolveModal(true);
                        }}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Review
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Fraud Tab */}
      {selectedTab === 'transactions' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Transaction Fraud Detections</h3>
          </div>
          <div className="p-6">
            {transactionsLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {transactionDetections?.data?.map((detection: any) => (
                  <div key={detection.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(detection.risk_score)}`}>
                            Risk: {detection.risk_score}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {getFraudTypeLabel(detection.fraud_type)}
                          </span>
                          {detection.is_confirmed ? (
                            <span className="text-green-600">✅</span>
                          ) : (
                            <span className="text-yellow-600">⏰</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{detection.detection_reason}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span>User: {detection.user?.nickname || 'Unknown'}</span>
                          <span>Amount: ${detection.transaction?.amount || 'N/A'}</span>
                          <span>{new Date(detection.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {detection.action_taken && (
                          <span className="text-xs text-gray-500">
                            {getActionLabel(detection.action_taken)}
                          </span>
                        )}
                        <button
                          onClick={() => {
                            setSelectedDetection(detection);
                            setShowResolveModal(true);
                          }}
                          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          {detection.is_confirmed ? 'View' : 'Resolve'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* QR Fraud Tab */}
      {selectedTab === 'qr' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">QR Fraud Detections</h3>
          </div>
          <div className="p-6">
            {qrLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {qrDetections?.data?.map((detection: any) => (
                  <div key={detection.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(detection.risk_score)}`}>
                            Risk: {detection.risk_score}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {getFraudTypeLabel(detection.fraud_type)}
                          </span>
                          {detection.is_confirmed ? (
                            <span className="text-green-600">✅</span>
                          ) : (
                            <span className="text-yellow-600">⏰</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{detection.detection_reason}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span>User: {detection.user?.nickname || 'Unknown'}</span>
                          <span>QR: {detection.qr_code?.title || 'Unknown'}</span>
                          <span>{new Date(detection.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {detection.action_taken && (
                          <span className="text-xs text-gray-500">
                            {getActionLabel(detection.action_taken)}
                          </span>
                        )}
                        <button
                          onClick={() => {
                            setSelectedDetection(detection);
                            setShowResolveModal(true);
                          }}
                          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          {detection.is_confirmed ? 'View' : 'Resolve'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Configuration Tab */}
      {selectedTab === 'config' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Fraud Detection Configuration</h3>
          </div>
          <div className="p-6">
            <div className="space-y-6">
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-4">Detection Thresholds</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Velocity Threshold</label>
                    <input
                      type="number"
                      defaultValue="5"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500">Transactions per minute</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Amount Multiplier</label>
                    <input
                      type="number"
                      defaultValue="10"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500">Multiplier for average amount</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Frequency Threshold</label>
                    <input
                      type="number"
                      defaultValue="20"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500">Transactions per hour</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Location Radius</label>
                    <input
                      type="number"
                      defaultValue="100"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500">Meters from venue</p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                  Save Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resolve Modal */}
      {showResolveModal && selectedDetection && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Resolve Fraud Detection
              </h3>
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> {getFraudTypeLabel(selectedDetection.fraud_type)}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Risk Score:</strong> {selectedDetection.risk_score}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Reason:</strong> {selectedDetection.detection_reason}
                </p>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Action to Take
                </label>
                <select
                  value={resolveAction}
                  onChange={(e) => setResolveAction(e.target.value)}
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Action</option>
                  <option value="none">No Action</option>
                  <option value="warning">Issue Warning</option>
                  <option value="block_user">Block User</option>
                  <option value="freeze_wallet">Freeze Wallet</option>
                  <option value="require_verification">Require Verification</option>
                  <option value="report_admin">Report to Admin</option>
                  <option value="reverse_transaction">Reverse Transaction</option>
                  <option value="limit_account">Limit Account</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  value={resolveNotes}
                  onChange={(e) => setResolveNotes(e.target.value)}
                  rows={3}
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Add any additional notes..."
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowResolveModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResolveDetection}
                  disabled={!resolveAction || resolveMutation.isPending}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {resolveMutation.isPending ? 'Resolving...' : 'Resolve'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FraudDetectionDashboard;
