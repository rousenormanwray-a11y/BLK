import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowClockwise, CreditCard, Gear, Link, Plus, Receipt, XCircle, CheckCircle, Clock, Question, Money, Bank, Lightning, Globe, Sun, Calendar } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_transfer' | 'ussd' | 'qr';
  provider: 'paystack' | 'flutterwave' | 'monnify' | 'rave';
  name: string;
  description: string;
  icon: string;
  is_enabled: boolean;
  fees: {
    percentage: number;
    fixed: number;
  };
  limits: {
    min_amount: number;
    max_amount: number;
  };
}

interface Transaction {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  status: 'pending' | 'successful' | 'failed' | 'cancelled';
  payment_method: string;
  description: string;
  created_at: string;
  updated_at: string;
  metadata?: {
    [key: string]: any;
  };
}

interface PaymentConfig {
  default_provider: 'paystack' | 'flutterwave';
  webhook_url: string;
  callback_url: string;
  test_mode: boolean;
  currency: string;
  auto_verify: boolean;
}

const PaymentGateway: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'methods' | 'transactions' | 'config' | 'webhooks'>('methods');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [showAddMethod, setShowAddMethod] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'successful' | 'failed' | 'cancelled'>('all');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('today');
  const queryClient = useQueryClient();

  // Form state for new payment method
  const [newMethod, setNewMethod] = useState({
    type: 'card' as const,
    provider: 'paystack' as const,
    name: '',
    description: '',
    fees_percentage: 0,
    fees_fixed: 0,
    min_amount: 0,
    max_amount: 1000000
  });

  // Fetch payment methods
  const { data: paymentMethods, isLoading: methodsLoading } = useQuery({
    queryKey: ['payment-methods'],
    queryFn: () => apiService.get('/admin/payment/methods'),
    select: (response) => response.data?.methods || []
  });

  // Fetch transactions
  const { data: transactions, isLoading: transactionsLoading, refetch: refetchTransactions } = useQuery({
    queryKey: ['payment-transactions', filterStatus, dateRange],
    queryFn: () => apiService.get(`/admin/payment/transactions?status=${filterStatus}&date_range=${dateRange}`),
    select: (response) => response.data?.transactions || []
  });

  // Fetch payment configuration
  const { data: paymentConfig, isLoading: configLoading } = useQuery({
    queryKey: ['payment-config'],
    queryFn: () => apiService.get('/admin/payment/config'),
    select: (response) => response.data?.config
  });

  // Add payment method
  const addMethodMutation = useMutation({
    mutationFn: (methodData: any) => apiService.post('/admin/payment/methods', methodData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
      setNewMethod({
        type: 'card',
        provider: 'paystack',
        name: '',
        description: '',
        fees_percentage: 0,
        fees_fixed: 0,
        min_amount: 0,
        max_amount: 1000000
      });
      setShowAddMethod(false);
    }
  });

  // Update payment method
  const updateMethodMutation = useMutation({
    mutationFn: (data: { methodId: string; updates: Partial<PaymentMethod> }) => 
      apiService.put(`/admin/payment/methods/${data.methodId}`, data.updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
      setSelectedMethod(null);
    }
  });

  // Update payment configuration
  const updateConfigMutation = useMutation({
    mutationFn: (configData: Partial<PaymentConfig>) => apiService.put('/admin/payment/config', configData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-config'] });
    }
  });

  // Retry failed transaction
  const retryTransactionMutation = useMutation({
    mutationFn: (transactionId: string) => apiService.post(`/admin/payment/transactions/${transactionId}/retry`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-transactions'] });
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'successful': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'failed': return 'text-red-400';
      case 'cancelled': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'successful': return CheckCircle;
      case 'pending': return Clock;
      case 'failed': return XCircle;
      case 'cancelled': return XCircle;
      default: return Question;
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'paystack': return CreditCard;
      case 'flutterwave': return Money;
      case 'monnify': return Bank;
      case 'rave': return Lightning;
      default: return CreditCard;
    }
  };

  const renderMethodCard = (method: PaymentMethod) => {
    const ProviderIcon = getProviderIcon(method.provider);
    
    return (
      <GlassCard key={method.id} className="p-4 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedMethod(method)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
              <ProviderIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-white">{method.name}</h4>
              <p className="text-sm text-oneshot-text-muted">{method.description}</p>
              <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                <span>{method.provider}</span>
                <span>{method.fees.percentage}% + ₦{method.fees.fixed}</span>
                <span>₦{method.limits.min_amount} - ₦{method.limits.max_amount}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={method.is_enabled ? 'success' : 'danger'}
              className="text-xs"
            >
              {method.is_enabled ? 'Enabled' : 'Disabled'}
            </PremiumBadge>
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderTransactionCard = (transaction: Transaction) => {
    const StatusIcon = getStatusIcon(transaction.status);
    const statusColor = getStatusColor(transaction.status);
    
    return (
      <GlassCard key={transaction.id} className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-6 h-6 ${statusColor}`} />
            <div>
              <h4 className="font-semibold text-white">#{transaction.reference}</h4>
              <p className="text-sm text-oneshot-text-muted">{transaction.description}</p>
              <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                <span>{formatCurrency(transaction.amount, transaction.currency)}</span>
                <span>{transaction.payment_method}</span>
                <span>{formatDate(transaction.created_at)}</span>
                <span>{formatTime(transaction.created_at)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={transaction.status === 'successful' ? 'success' : transaction.status === 'failed' ? 'danger' : 'neutral'}
              className="text-xs"
            >
              {transaction.status}
            </PremiumBadge>
            
            {transaction.status === 'failed' && (
              <AnimatedButton
                variant="primary"
                onClick={() => retryTransactionMutation.mutate(transaction.id)}
                className="px-2 py-1 text-xs"
                disabled={retryTransactionMutation.isPending}
              >
                <ArrowClockwise className="w-3 h-3 mr-1" />
                Retry
              </AnimatedButton>
            )}
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderMethodDetailModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <GlassCard className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Payment Method Details</h3>
            <AnimatedButton
              variant="secondary"
              onClick={() => setSelectedMethod(null)}
            >
              <XCircle className="w-4 h-4" />
            </AnimatedButton>
          </div>
          
          {selectedMethod && (
            <div className="space-y-6">
              {/* Method Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Method Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Name:</span>
                      <span className="text-white">{selectedMethod.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Type:</span>
                      <span className="text-white capitalize">{selectedMethod.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Provider:</span>
                      <span className="text-white capitalize">{selectedMethod.provider}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Status:</span>
                      <span className={`${selectedMethod.is_enabled ? 'text-green-400' : 'text-red-400'}`}>
                        {selectedMethod.is_enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Fees & Limits</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Fee:</span>
                      <span className="text-white">{selectedMethod.fees.percentage}% + ₦{selectedMethod.fees.fixed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Min Amount:</span>
                      <span className="text-white">₦{selectedMethod.limits.min_amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Max Amount:</span>
                      <span className="text-white">₦{selectedMethod.limits.max_amount}</span>
                    </div>
                  </div>
                </GlassCard>
              </div>

              {/* Description */}
              <GlassCard className="p-4">
                <h4 className="font-semibold text-white mb-3">Description</h4>
                <p className="text-white bg-oneshot-card p-3 rounded-lg">
                  {selectedMethod.description}
                </p>
              </GlassCard>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3">
                <AnimatedButton
                  variant={selectedMethod.is_enabled ? 'danger' : 'success'}
                  onClick={() => updateMethodMutation.mutate({
                    methodId: selectedMethod.id,
                    updates: { is_enabled: !selectedMethod.is_enabled }
                  })}
                  disabled={updateMethodMutation.isPending}
                >
                  {selectedMethod.is_enabled ? 'Disable' : 'Enable'} Method
                </AnimatedButton>
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );

  if (methodsLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Payment Gateway Management</h1>
              <p className="text-oneshot-text-muted">Manage payment methods and monitor transactions</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{paymentMethods?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Payment Methods</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{transactions?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Total Transactions</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'methods', label: 'Payment Methods', icon: CreditCard },
            { key: 'transactions', label: 'Transactions', icon: Receipt },
            { key: 'config', label: 'Configuration', icon: Gear },
            { key: 'webhooks', label: 'Webhooks', icon: Link }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'methods' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Payment Methods</h3>
                <AnimatedButton
                  variant="primary"
                  onClick={() => setShowAddMethod(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Payment Method
                </AnimatedButton>
              </div>
              
              <div className="space-y-4">
                {paymentMethods && paymentMethods.length > 0 ? (
                  paymentMethods.map(renderMethodCard)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <CreditCard className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Payment Methods</h4>
                    <p className="text-oneshot-text-muted">Add payment methods to start processing transactions.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                {/* Status Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'all', label: 'All', icon: Globe },
                    { key: 'successful', label: 'Successful', icon: CheckCircle },
                    { key: 'pending', label: 'Pending', icon: Clock },
                    { key: 'failed', label: 'Failed', icon: XCircle },
                    { key: 'cancelled', label: 'Cancelled', icon: XCircle }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setFilterStatus(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        filterStatus === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>

                {/* Date Range Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'today', label: 'Today', icon: Sun },
                    { key: 'week', label: 'Week', icon: Calendar },
                    { key: 'month', label: 'Month', icon: Calendar },
                    { key: 'all', label: 'All Time', icon: Clock }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setDateRange(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        dateRange === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Transactions List */}
              <div className="space-y-4">
                {transactions && transactions.length > 0 ? (
                  transactions.map(renderTransactionCard)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <Receipt className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Transactions Found</h4>
                    <p className="text-oneshot-text-muted">No transactions match your current filters.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'config' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Payment Configuration</h3>
              {configLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : paymentConfig ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <GlassCard className="p-6">
                    <h4 className="font-semibold text-white mb-4">General Gear</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">Default Provider</label>
                        <select
                          value={paymentConfig.default_provider}
                          onChange={(e) => updateConfigMutation.mutate({ default_provider: e.target.value as any })}
                          className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        >
                          <option value="paystack">Paystack</option>
                          <option value="flutterwave">Flutterwave</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">Currency</label>
                        <input
                          type="text"
                          value={paymentConfig.currency}
                          onChange={(e) => updateConfigMutation.mutate({ currency: e.target.value })}
                          className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        />
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={paymentConfig.test_mode}
                          onChange={(e) => updateConfigMutation.mutate({ test_mode: e.target.checked })}
                          className="w-4 h-4 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
                        />
                        <label className="text-white">Test Mode</label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={paymentConfig.auto_verify}
                          onChange={(e) => updateConfigMutation.mutate({ auto_verify: e.target.checked })}
                          className="w-4 h-4 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
                        />
                        <label className="text-white">Auto Verify Transactions</label>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard className="p-6">
                    <h4 className="font-semibold text-white mb-4">URLs & Webhooks</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">Webhook URL</label>
                        <input
                          type="url"
                          value={paymentConfig.webhook_url}
                          onChange={(e) => updateConfigMutation.mutate({ webhook_url: e.target.value })}
                          className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">Callback URL</label>
                        <input
                          type="url"
                          value={paymentConfig.callback_url}
                          onChange={(e) => updateConfigMutation.mutate({ callback_url: e.target.value })}
                          className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        />
                      </div>
                    </div>
                  </GlassCard>
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Gear className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Configuration Found</h4>
                  <p className="text-oneshot-text-muted">Payment configuration will appear here once set up.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'webhooks' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Webhook Management</h3>
              <GlassCard className="p-8 text-center">
                <Link className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-white mb-2">Webhook Management Coming Soon</h4>
                <p className="text-oneshot-text-muted">Webhook management and monitoring will be available in a future update.</p>
              </GlassCard>
            </div>
          )}
        </div>

        {/* Add Method Modal */}
        {showAddMethod && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <GlassCard className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-white">Add Payment Method</h3>
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowAddMethod(false)}
                  >
                    <XCircle className="w-4 h-4" />
                  </AnimatedButton>
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Type</label>
                      <select
                        value={newMethod.type}
                        onChange={(e) => setNewMethod(prev => ({ ...prev, type: e.target.value as any }))}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                      >
                        <option value="card">Card</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="ussd">USSD</option>
                        <option value="qr">QR Code</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Provider</label>
                      <select
                        value={newMethod.provider}
                        onChange={(e) => setNewMethod(prev => ({ ...prev, provider: e.target.value as any }))}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                      >
                        <option value="paystack">Paystack</option>
                        <option value="flutterwave">Flutterwave</option>
                        <option value="monnify">Monnify</option>
                        <option value="rave">Rave</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Name</label>
                    <input
                      type="text"
                      value={newMethod.name}
                      onChange={(e) => setNewMethod(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Description</label>
                    <textarea
                      value={newMethod.description}
                      onChange={(e) => setNewMethod(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Fee Percentage</label>
                      <input
                        type="number"
                        step="0.01"
                        value={newMethod.fees_percentage}
                        onChange={(e) => setNewMethod(prev => ({ ...prev, fees_percentage: parseFloat(e.target.value) }))}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Fixed Fee (NGN)</label>
                      <input
                        type="number"
                        value={newMethod.fees_fixed}
                        onChange={(e) => setNewMethod(prev => ({ ...prev, fees_fixed: parseInt(e.target.value) }))}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Min Amount (NGN)</label>
                      <input
                        type="number"
                        value={newMethod.min_amount}
                        onChange={(e) => setNewMethod(prev => ({ ...prev, min_amount: parseInt(e.target.value) }))}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Max Amount (NGN)</label>
                      <input
                        type="number"
                        value={newMethod.max_amount}
                        onChange={(e) => setNewMethod(prev => ({ ...prev, max_amount: parseInt(e.target.value) }))}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-end space-x-3">
                    <AnimatedButton
                      variant="secondary"
                      onClick={() => setShowAddMethod(false)}
                    >
                      Cancel
                    </AnimatedButton>
                    
                    <AnimatedButton
                      variant="primary"
                      onClick={() => addMethodMutation.mutate(newMethod)}
                      disabled={!newMethod.name.trim() || addMethodMutation.isPending}
                    >
                      {addMethodMutation.isPending ? 'Adding...' : 'Add Method'}
                    </AnimatedButton>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Method Detail Modal */}
        {selectedMethod && renderMethodDetailModal()}
      </div>
    </div>
  );
};

export default PaymentGateway;
