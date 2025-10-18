import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Search, 
  Download, 
  Eye, 
  Calendar,
  DollarSign,
  TrendUp,
  TrendDown,
  Warning,
  CreditCard,
  Activity,
  RefreshCw,
  ChevronDown,
  X,
  Gift,
  ArrowRightLeft,
  Hash,
  User
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'payment' | 'refund' | 'commission' | 'bonus' | 'penalty' | 'transfer';
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  amount: number;
  currency: string;
  description: string;
  reference: string;
  user: {
    id: string;
    nickname: string;
    avatar: string;
  };
  payment_method: string;
  payment_provider: string;
  transaction_fee: number;
  net_amount: number;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  processed_at?: string;
  failed_reason?: string;
  audit_trail: AuditEntry[];
}

interface AuditEntry {
  id: string;
  action: string;
  description: string;
  performed_by: {
    id: string;
    nickname: string;
    role: string;
  };
  timestamp: string;
  ip_address: string;
  user_agent: string;
  changes: Record<string, any>;
}

interface TransactionAuditSystemProps {
  className?: string;
}

const TransactionAuditSystem: React.FC<TransactionAuditSystemProps> = ({ className = '' }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [selectedAuditEntry, setSelectedAuditEntry] = useState<AuditEntry | null>(null);

  // Mock data - replace with actual API calls
  // Fetch transactions from real API
  const { data: transactionsData, isLoading: transactionsLoading, refetch: refetchTransactions } = useQuery({
    queryKey: ['transactionAudit', activeTab, filterType, filterStatus, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (activeTab !== 'all') params.append('status', activeTab);
      if (filterType !== 'all') params.append('type', filterType);
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (searchTerm) params.append('search', searchTerm);
      
      const response = await apiService.get(`/admin/transaction-audit?${params.toString()}`);
      return response;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  useEffect(() => {
    if (transactionsData?.success && transactionsData?.data) {
      setTransactions(transactionsData.data);
      setIsLoading(false);
    }
  }, [transactionsData]);

  // Fallback mock data for development
  useEffect(() => {
    const mockTransactions: Transaction[] = [
      {
        id: '1',
        type: 'deposit',
        status: 'completed',
        amount: 50000,
        currency: 'NGN',
        description: 'Wallet top-up via Paystack',
        reference: 'TXN_001_2024',
        user: {
          id: 'user1',
          nickname: 'PoolMaster2024',
          avatar: '/avatars/user1.jpg'
        },
        payment_method: 'card',
        payment_provider: 'paystack',
        transaction_fee: 1500,
        net_amount: 48500,
        metadata: {
          card_last4: '1234',
          card_brand: 'visa',
          bank: 'GTBank'
        },
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:05:00Z',
        processed_at: '2024-01-15T10:05:00Z',
        audit_trail: [
          {
            id: 'audit1',
            action: 'transaction_created',
            description: 'Transaction initiated by user',
            performed_by: {
              id: 'user1',
              nickname: 'PoolMaster2024',
              role: 'user'
            },
            timestamp: '2024-01-15T10:00:00Z',
            ip_address: '192.168.1.100',
            user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            changes: {
              amount: 50000,
              type: 'deposit',
              status: 'pending'
            }
          },
          {
            id: 'audit2',
            action: 'payment_processed',
            description: 'Payment processed by Paystack',
            performed_by: {
              id: 'system',
              nickname: 'System',
              role: 'system'
            },
            timestamp: '2024-01-15T10:05:00Z',
            ip_address: '10.0.0.1',
            user_agent: 'Paystack-Webhook/1.0',
            changes: {
              status: 'completed',
              processed_at: '2024-01-15T10:05:00Z'
            }
          }
        ]
      },
      {
        id: '2',
        type: 'withdrawal',
        status: 'pending',
        amount: 25000,
        currency: 'NGN',
        description: 'Withdrawal to bank account',
        reference: 'TXN_002_2024',
        user: {
          id: 'user2',
          nickname: 'SnookerKing',
          avatar: '/avatars/user2.jpg'
        },
        payment_method: 'bank_transfer',
        payment_provider: 'flutterwave',
        transaction_fee: 1000,
        net_amount: 24000,
        metadata: {
          account_number: '1234567890',
          bank_code: '058',
          bank_name: 'GTBank'
        },
        created_at: '2024-01-15T11:00:00Z',
        updated_at: '2024-01-15T11:00:00Z',
        audit_trail: [
          {
            id: 'audit3',
            action: 'withdrawal_requested',
            description: 'Withdrawal request submitted',
            performed_by: {
              id: 'user2',
              nickname: 'SnookerKing',
              role: 'user'
            },
            timestamp: '2024-01-15T11:00:00Z',
            ip_address: '192.168.1.101',
            user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
            changes: {
              amount: 25000,
              type: 'withdrawal',
              status: 'pending'
            }
          }
        ]
      }
    ];

    setTimeout(() => {
      setTransactions(mockTransactions);
      setIsLoading(false);
    }, 1000);
  }, []);

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.user.nickname.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = activeTab === 'all' || transaction.status === activeTab;
    const matchesType = filterType === 'all' || transaction.type === filterType;
    const matchesStatusFilter = filterStatus === 'all' || transaction.status === filterStatus;

    const transactionDate = new Date(transaction.created_at);
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    const matchesDateRange = transactionDate >= startDate && transactionDate <= endDate;

    return matchesSearch && matchesStatus && matchesType && matchesStatusFilter && matchesDateRange;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'cancelled': return 'text-gray-600 bg-gray-100';
      case 'refunded': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'deposit': return <TrendUp className="w-4 h-4 text-green-600" />;
      case 'withdrawal': return <TrendDown className="w-4 h-4 text-red-600" />;
      case 'payment': return <CreditCard className="w-4 h-4 text-blue-600" />;
      case 'refund': return <RefreshCw className="w-4 h-4 text-orange-600" />;
      case 'commission': return <DollarSign className="w-4 h-4 text-purple-600" />;
      case 'bonus': return <Gift className="w-4 h-4 text-pink-600" />;
      case 'penalty': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'transfer': return <ArrowRightLeft className="w-4 h-4 text-indigo-600" />;
      default: return <DollarSign className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (isLoading || transactionsLoading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${className}`}>
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          <p className="text-gray-600">Loading transaction audit system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Transaction Audit</h1>
                <p className="text-sm text-gray-500">Comprehensive transaction logs and audit trails</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                <Download className="w-4 h-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Transactions List */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search transactions..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="all">All Types</option>
                    <option value="deposit">Deposit</option>
                    <option value="withdrawal">Withdrawal</option>
                    <option value="payment">Payment</option>
                    <option value="refund">Refund</option>
                    <option value="commission">Commission</option>
                    <option value="bonus">Bonus</option>
                    <option value="penalty">Penalty</option>
                    <option value="transfer">Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>
              </div>
            </div>

            {/* Transactions List */}
            <div className="space-y-4">
              {filteredTransactions.map((transaction) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedTransaction(transaction)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(transaction.type)}
                            <span className="text-sm text-gray-500 capitalize">
                              {transaction.type}
                            </span>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                            {transaction.status}
                          </span>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">
                          {formatCurrency(transaction.amount, transaction.currency)}
                        </h3>
                        <p className="text-gray-600 text-sm mb-2">{transaction.description}</p>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <User className="w-4 h-4" />
                              <span>{transaction.user.nickname}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(transaction.created_at)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Hash className="w-4 h-4" />
                              <span>{transaction.reference}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Activity className="w-4 h-4" />
                            <span>{transaction.audit_trail.length} audit entries</span>
                          </div>
                        </div>
                      </div>
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Transaction Details */}
          <div className="lg:col-span-1">
            {selectedTransaction ? (
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-6 border-b">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Transaction Details</h2>
                    <button
                      onClick={() => setSelectedTransaction(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      {getTypeIcon(selectedTransaction.type)}
                      <span className="text-sm text-gray-600 capitalize">
                        {selectedTransaction.type}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedTransaction.status)}`}>
                        {selectedTransaction.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Amount Details */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">Amount Details</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Amount:</span>
                        <span className="text-sm font-medium">{formatCurrency(selectedTransaction.amount, selectedTransaction.currency)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Transaction Fee:</span>
                        <span className="text-sm font-medium">{formatCurrency(selectedTransaction.transaction_fee, selectedTransaction.currency)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-sm font-medium text-gray-900">Net Amount:</span>
                        <span className="text-sm font-bold">{formatCurrency(selectedTransaction.net_amount, selectedTransaction.currency)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">Payment Details</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Method:</span>
                        <span className="text-sm font-medium capitalize">{selectedTransaction.payment_method}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Provider:</span>
                        <span className="text-sm font-medium capitalize">{selectedTransaction.payment_provider}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Reference:</span>
                        <span className="text-sm font-medium">{selectedTransaction.reference}</span>
                      </div>
                    </div>
                  </div>

                  {/* User Info */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">User</h3>
                    <div className="flex items-center space-x-3">
                      <img
                        src={selectedTransaction.user.avatar}
                        alt={selectedTransaction.user.nickname}
                        className="w-8 h-8 rounded-full"
                      />
                      <span className="text-sm text-gray-600">{selectedTransaction.user.nickname}</span>
                    </div>
                  </div>

                  {/* Audit Trail */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Audit Trail</h3>
                    <div className="space-y-2">
                      {selectedTransaction.audit_trail.map((entry) => (
                        <div
                          key={entry.id}
                          className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                          onClick={() => {
                            setSelectedAuditEntry(entry);
                            setShowAuditModal(true);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{entry.action.replace('_', ' ')}</p>
                              <p className="text-xs text-gray-500">{entry.description}</p>
                            </div>
                            <Eye className="w-4 h-4 text-gray-400" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Transaction</h3>
                <p className="text-gray-500">Choose a transaction from the list to view details and audit trail.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Audit Entry Modal */}
      <AnimatePresence>
        {showAuditModal && selectedAuditEntry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAuditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg max-w-2xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Audit Entry</h2>
                  <button
                    onClick={() => setShowAuditModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">Action</h3>
                  <p className="text-sm text-gray-600">{selectedAuditEntry.action.replace('_', ' ')}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">Description</h3>
                  <p className="text-sm text-gray-600">{selectedAuditEntry.description}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">Performed By</h3>
                  <p className="text-sm text-gray-600">{selectedAuditEntry.performed_by.nickname} ({selectedAuditEntry.performed_by.role})</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">Timestamp</h3>
                  <p className="text-sm text-gray-600">{formatDate(selectedAuditEntry.timestamp)}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">IP Address</h3>
                  <p className="text-sm text-gray-600">{selectedAuditEntry.ip_address}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">User Agent</h3>
                  <p className="text-sm text-gray-600 break-all">{selectedAuditEntry.user_agent}</p>
                </div>
                {Object.keys(selectedAuditEntry.changes).length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">Changes</h3>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                        {JSON.stringify(selectedAuditEntry.changes, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TransactionAuditSystem;
