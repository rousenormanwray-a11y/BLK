import React, { useState } from 'react';
import { usePrizeDistribution } from '../../contexts/PrizeDistributionContext';
import { PoolIcons } from '../icons/PoolIcons';

const PrizeDistributionDashboard: React.FC = () => {
  const {
    prizePools,
    prizePoolsLoading,
    prizePoolsError,
    prizeDistributions,
    prizeDistributionsLoading,
    prizeDistributionsError,
    prizeTemplates,
    prizeTemplatesLoading,
    prizeTemplatesError,
    prizeTransactions,
    prizeTransactionsLoading,
    prizeTransactionsError,
    createPrizePool,
    distributePrizes,
    processPayment,
    cancelDistribution,
    retryFailedPayment,
    totalPrizePools,
    totalDistributed,
    pendingDistributions,
    completedDistributions,
    failedDistributions
  } = usePrizeDistribution();

  const [activeTab, setActiveTab] = useState<'pools' | 'distributions' | 'templates' | 'transactions'>('pools');
  const [showCreatePool, setShowCreatePool] = useState(false);
  const [showDistributePrizes, setShowDistributePrizes] = useState(false);
  const [selectedPool, setSelectedPool] = useState<string | null>(null);

  const [createPoolForm, setCreatePoolForm] = useState({
    tournament_id: '',
    total_amount: '',
    distribution_type: 'percentage'
  });

  const [distributeForm, setDistributeForm] = useState({
    template_id: '',
    custom_distribution: ''
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'processing': return '🔄';
      case 'completed': return '✅';
      case 'failed': return '❌';
      default: return '❓';
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleCreatePool = async () => {
    try {
      await createPrizePool(
        parseInt(createPoolForm.tournament_id),
        parseFloat(createPoolForm.total_amount),
        createPoolForm.distribution_type
      );
      setCreatePoolForm({ tournament_id: '', total_amount: '', distribution_type: 'percentage' });
      setShowCreatePool(false);
    } catch (error) {
      console.error('Failed to create prize pool:', error);
    }
  };

  const handleDistributePrizes = async () => {
    if (!selectedPool) return;
    
    try {
      await distributePrizes(selectedPool, distributeForm.template_id || undefined);
      setDistributeForm({ template_id: '', custom_distribution: '' });
      setShowDistributePrizes(false);
      setSelectedPool(null);
    } catch (error) {
      console.error('Failed to distribute prizes:', error);
    }
  };

  const handleProcessPayment = async (distributionId: string, paymentMethod: string) => {
    try {
      await processPayment(distributionId, paymentMethod, {});
    } catch (error) {
      console.error('Failed to process payment:', error);
    }
  };

  const handleCancelDistribution = async (distributionId: string) => {
    try {
      await cancelDistribution(distributionId);
    } catch (error) {
      console.error('Failed to cancel distribution:', error);
    }
  };

  const handleRetryPayment = async (transactionId: string) => {
    try {
      await retryFailedPayment(transactionId);
    } catch (error) {
      console.error('Failed to retry payment:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">💰 Prize Distribution</h2>
            <p className="text-gray-600">Manage tournament prize pools and distributions</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{formatCurrency(totalDistributed)}</div>
              <div className="text-sm text-gray-600">Total Distributed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{totalPrizePools}</div>
              <div className="text-sm text-gray-600">Prize Pools</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{pendingDistributions}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">✅</span>
              <div>
                <div className="text-sm text-gray-600">Completed</div>
                <div className="text-lg font-semibold text-green-600">{completedDistributions}</div>
              </div>
            </div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">⏳</span>
              <div>
                <div className="text-sm text-gray-600">Pending</div>
                <div className="text-lg font-semibold text-yellow-600">{pendingDistributions}</div>
              </div>
            </div>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">❌</span>
              <div>
                <div className="text-sm text-gray-600">Failed</div>
                <div className="text-lg font-semibold text-red-600">{failedDistributions}</div>
              </div>
            </div>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">💰</span>
              <div>
                <div className="text-sm text-gray-600">Total Pools</div>
                <div className="text-lg font-semibold text-blue-600">{totalPrizePools}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'pools', label: 'Prize Pools', icon: '💰' },
            { key: 'distributions', label: 'Distributions', icon: '📊' },
            { key: 'templates', label: 'Templates', icon: '📋' },
            { key: 'transactions', label: 'Transactions', icon: '💳' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Prize Pools Tab */}
      {activeTab === 'pools' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Prize Pools</h3>
            <button
              onClick={() => setShowCreatePool(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create Prize Pool
            </button>
          </div>

          {prizePoolsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : prizePoolsError ? (
            <div className="text-center py-8">
              <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading prize pools</h3>
              <p className="mt-1 text-sm text-gray-500">{prizePoolsError}</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="divide-y divide-gray-200">
                {prizePools.map((pool) => (
                  <div key={pool.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-xl">💰</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{pool.tournament_title}</h4>
                          <p className="text-sm text-gray-600">
                            {pool.distribution_type} distribution
                          </p>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(pool.status)}`}>
                              {getStatusIcon(pool.status)} {pool.status}
                            </span>
                            <span className="text-sm text-gray-500">
                              {formatDate(pool.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          {formatCurrency(pool.total_amount, pool.currency)}
                        </div>
                        <button
                          onClick={() => {
                            setSelectedPool(pool.id);
                            setShowDistributePrizes(true);
                          }}
                          className="mt-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          Distribute
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Distributions Tab */}
      {activeTab === 'distributions' && (
        <div className="space-y-6">
          {prizeDistributionsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : prizeDistributionsError ? (
            <div className="text-center py-8">
              <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading distributions</h3>
              <p className="mt-1 text-sm text-gray-500">{prizeDistributionsError}</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="divide-y divide-gray-200">
                {prizeDistributions.map((distribution) => (
                  <div key={distribution.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-lg">#{distribution.position}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{distribution.crew_name}</h4>
                          <p className="text-sm text-gray-600">
                            Position #{distribution.position} • {distribution.percentage}%
                          </p>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(distribution.status)}`}>
                              {getStatusIcon(distribution.status)} {distribution.status}
                            </span>
                            <span className="text-sm text-gray-500">
                              {distribution.payment_method}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          {formatCurrency(distribution.amount)}
                        </div>
                        <div className="flex space-x-2 mt-2">
                          {distribution.status === 'pending' && (
                            <button
                              onClick={() => handleProcessPayment(distribution.id, 'wallet')}
                              className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                            >
                              Process
                            </button>
                          )}
                          {distribution.status === 'failed' && (
                            <button
                              onClick={() => handleRetryPayment(distribution.id)}
                              className="px-3 py-1 text-sm bg-yellow-600 text-white rounded hover:bg-yellow-700"
                            >
                              Retry
                            </button>
                          )}
                          {distribution.status === 'pending' && (
                            <button
                              onClick={() => handleCancelDistribution(distribution.id)}
                              className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          {prizeTemplatesLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : prizeTemplatesError ? (
            <div className="text-center py-8">
              <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading templates</h3>
              <p className="mt-1 text-sm text-gray-500">{prizeTemplatesError}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {prizeTemplates.map((template) => (
                <div key={template.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">{template.name}</h3>
                    {template.is_default && (
                      <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-700">Distribution Rules:</div>
                    {template.distribution_rules.map((rule, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>Position #{rule.position}:</span>
                        <span className="font-medium">
                          {rule.percentage ? `${rule.percentage}%` : formatCurrency(rule.fixed_amount || 0)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="space-y-6">
          {prizeTransactionsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : prizeTransactionsError ? (
            <div className="text-center py-8">
              <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading transactions</h3>
              <p className="mt-1 text-sm text-gray-500">{prizeTransactionsError}</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="divide-y divide-gray-200">
                {prizeTransactions.map((transaction) => (
                  <div key={transaction.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transaction.transaction_type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          <span className="text-lg">
                            {transaction.transaction_type === 'credit' ? '➕' : '➖'}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {transaction.transaction_type === 'credit' ? 'Prize Credit' : 'Fee Deduction'}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {transaction.transaction_hash ? `Hash: ${transaction.transaction_hash.substring(0, 20)}...` : 'Processing...'}
                          </p>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(transaction.status)}`}>
                              {getStatusIcon(transaction.status)} {transaction.status}
                            </span>
                            <span className="text-sm text-gray-500">
                              {formatDate(transaction.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${
                          transaction.transaction_type === 'credit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.transaction_type === 'credit' ? '+' : '-'}{formatCurrency(transaction.amount, transaction.currency)}
                        </div>
                        {transaction.status === 'failed' && (
                          <button
                            onClick={() => handleRetryPayment(transaction.id)}
                            className="mt-2 px-3 py-1 text-sm bg-yellow-600 text-white rounded hover:bg-yellow-700"
                          >
                            Retry
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Prize Pool Modal */}
      {showCreatePool && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Create Prize Pool</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tournament ID
                </label>
                <input
                  type="number"
                  value={createPoolForm.tournament_id}
                  onChange={(e) => setCreatePoolForm({ ...createPoolForm, tournament_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={createPoolForm.total_amount}
                  onChange={(e) => setCreatePoolForm({ ...createPoolForm, total_amount: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Distribution Type
                </label>
                <select
                  value={createPoolForm.distribution_type}
                  onChange={(e) => setCreatePoolForm({ ...createPoolForm, distribution_type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleCreatePool}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
              >
                Create
              </button>
              <button
                onClick={() => setShowCreatePool(false)}
                className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Distribute Prizes Modal */}
      {showDistributePrizes && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Distribute Prizes</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template (Optional)
                </label>
                <select
                  value={distributeForm.template_id}
                  onChange={(e) => setDistributeForm({ ...distributeForm, template_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Use default distribution</option>
                  {prizeTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleDistributePrizes}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
              >
                Distribute
              </button>
              <button
                onClick={() => setShowDistributePrizes(false)}
                className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrizeDistributionDashboard;
