import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { useTranslation } from '../../contexts/TranslationContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PageTransition,
  PremiumPoolBallIcon,
  PremiumCueStickIcon
} from '../ui';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'phosphor-react';

const Wallet: React.FC = () => {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCashoutModal, setShowCashoutModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<'paystack' | 'flutterwave' | 'monnify' | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [cashoutAmount, setCashoutAmount] = useState('');
  const [accountDetails, setAccountDetails] = useState({
    accountNumber: '',
    bankCode: '',
    accountName: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const { showSuccess, showError } = useFeedback();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch wallet data
  const { data: walletData, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => apiService.getWallet(),
  });

  // Fetch transaction history
  const { data: transactionsData, isLoading: transactionsLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiService.getTransactionHistory(),
  });

  const wallet = walletData?.data;
  const transactions = transactionsData?.data?.data || [];

  const formatAmount = (amount: number) => {
    const symbol = amount > 0 ? '+₦' : '₦';
    return `${symbol}${amount.toLocaleString()}`;
  };

  const getTransactionIcon = (type: string) => {
    if (type === 'credit') {
      return (
        <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
          <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
        </div>
      );
    } else {
      return (
        <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center">
          <svg className="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 13H5v-2h14v2z"/>
          </svg>
        </div>
      );
    }
  };

  const getTransactionColor = (type: string) => {
    return type === 'credit' ? 'text-green-400' : 'text-red-400';
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'paystack':
        return '💳';
      case 'flutterwave':
        return '🌊';
      case 'monnify':
        return '🏦';
      default:
        return '💰';
    }
  };

  const handleTopUp = async () => {
    if (!selectedProvider || !paymentAmount) return;

    setIsLoading(true);
    try {
      console.log('Processing payment:', {
        provider: selectedProvider,
        amount: paymentAmount
      });
      
      // Use real payment API based on selected provider
      let response;
      const amount = parseFloat(paymentAmount);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      if (selectedProvider === 'paystack') {
        response = await apiService.initializePaystackPayment({
          amount: amount * 100, // Convert to kobo
          email: user.email || 'user@example.com',
          callback_url: `${window.location.origin}/payment/callback`
        });
      } else if (selectedProvider === 'flutterwave') {
        response = await apiService.initializeFlutterwavePayment({
          amount: amount,
          email: user.email || 'user@example.com',
          name: user.nickname || 'User',
          callback_url: `${window.location.origin}/payment/callback`
        });
      } else {
        throw new Error('Unsupported payment provider');
      }
      
      if (response.success) {
        // Redirect to payment gateway
        const paymentUrl = response.data?.authorization_url || response.data?.payment_url;
        if (paymentUrl) {
          window.location.href = paymentUrl;
        } else {
          showSuccess(t('wallet.payment_success'));
          queryClient.invalidateQueries({ queryKey: ['wallet'] });
        }
      } else {
        throw new Error(response.message || 'Payment initialization failed');
      }
    } catch (error) {
      console.error('Payment failed:', error);
      showError(error.message || t('wallet.payment_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCashout = async () => {
    if (!selectedProvider || !cashoutAmount || !accountDetails.accountNumber) return;

    setIsLoading(true);
    try {
      const response = await apiService.createWithdrawal({
        amount: parseFloat(cashoutAmount),
        account_number: accountDetails.accountNumber,
        bank_code: accountDetails.bankCode,
        account_name: accountDetails.accountName,
        provider: selectedProvider
      });

      if (response.success) {
        setShowCashoutModal(false);
        setCashoutAmount('');
        setAccountDetails({ accountNumber: '', bankCode: '', accountName: '' });
        setSelectedProvider(null);
        showSuccess('Withdrawal request submitted successfully!');
        queryClient.invalidateQueries({ queryKey: ['wallet'] });
        queryClient.invalidateQueries({ queryKey: ['transactions'] });
      } else {
        showError(response.message || 'Withdrawal failed');
      }
    } catch (error) {
      console.error('Cashout failed:', error);
      showError('Withdrawal failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const paymentProviders = [
    {
      id: 'paystack',
      name: 'Paystack',
      description: 'Card & Bank Transfer',
      icon: '💳',
      fees: '1.5%',
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: 'flutterwave',
      name: 'Flutterwave',
      description: 'Card & USSD',
      icon: '🌊',
      fees: '1.4%',
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 'monnify',
      name: 'Monnify',
      description: 'Bank Transfer',
      icon: '🏦',
      fees: '1.6%',
      color: 'from-green-500 to-green-600'
    }
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Enhanced Header */}
          <motion.div 
            className="mb-6 lg:mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
                <PremiumPoolBallIcon size={24} variant="8-ball" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold font-headline text-gradient">
                  My Wallet
                </h1>
                <p className="text-oneshot-text-muted lg:text-lg font-body">Manage your ONESHOT balance</p>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Balance Card */}
          <motion.div 
            className="bg-gradient-to-br from-oneshot-primary via-green-400 to-oneshot-primary p-6 lg:p-8 rounded-xl mb-6 lg:mb-8 text-oneshot-bg relative overflow-hidden shadow-glow"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4 lg:mb-6">
                <div className="flex items-center space-x-2 lg:space-x-3">
                  <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <PremiumPoolBallIcon size={20} variant="cue-ball" />
                  </div>
                  <div>
                    <h2 className="text-lg lg:text-xl font-bold font-display">ONESHOT Wallet</h2>
                    <p className="text-sm lg:text-base opacity-90 font-body">Available Balance</p>
                  </div>
                </div>
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <PremiumCueStickIcon size={20} variant="premium" />
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-mono font-bold mb-2 lg:mb-4 text-glow">
                  {walletLoading ? (
                    <div className="animate-pulse bg-white/20 h-8 sm:h-10 md:h-12 lg:h-16 w-32 sm:w-40 md:w-48 lg:w-64 mx-auto rounded"></div>
                  ) : (
                    <span className="inline-flex items-center">
                      <span 
                        className="naira-symbol text-green-400 mr-1 text-lg sm:text-xl md:text-2xl lg:text-3xl"
                        style={{ 
                          textShadow: '0 0 8px rgba(0, 255, 102, 0.3)'
                        }}
                        title="Nigerian Naira"
                        aria-label="Nigerian Naira symbol"
                      >
                        ₦
                      </span>
                      <span className="font-mono">{wallet?.cash_balance?.toLocaleString() || '0'}</span>
                    </span>
                  )}
                </div>
                <p className="text-sm lg:text-base opacity-90 font-body">Available for games and challenges</p>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Quick Actions */}
          <motion.div 
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-6 lg:mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <GlassCard 
              onClick={() => setShowPaymentModal(true)}
              className="group p-4 lg:p-6 text-center hover:shadow-glass-hover transition-all duration-300 transform hover:scale-105 cursor-pointer"
            >
              <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:shadow-lg group-hover:shadow-oneshot-primary/30">
                <PremiumPoolBallIcon size={32} variant="solid" />
              </div>
              <div className="font-bold text-sm lg:text-base font-display">Top Up</div>
              <div className="text-xs lg:text-sm text-oneshot-text-muted mt-1 font-body">Add money</div>
            </GlassCard>
            <GlassCard 
              onClick={() => setShowCashoutModal(true)}
              className="group p-4 lg:p-6 text-center hover:shadow-glass-hover transition-all duration-300 transform hover:scale-105 cursor-pointer"
            >
              <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-oneshot-accent to-orange-400 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:shadow-lg group-hover:shadow-oneshot-accent/30">
                <PremiumPoolBallIcon size={32} variant="striped" />
              </div>
              <div className="font-bold text-sm lg:text-base font-display">Cash Out</div>
              <div className="text-xs lg:text-sm text-oneshot-text-muted mt-1 font-body">Withdraw</div>
            </GlassCard>
            <GlassCard className="group p-4 lg:p-6 text-center hover:shadow-glass-hover transition-all duration-300 transform hover:scale-105 cursor-pointer">
              <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:shadow-lg group-hover:shadow-blue-500/30">
                <ArrowUpRight className="w-6 h-6 lg:w-8 lg:h-8 text-white" />
              </div>
              <div className="font-bold text-sm lg:text-base font-display">History</div>
              <div className="text-xs lg:text-sm text-oneshot-text-muted mt-1 font-body">View all</div>
            </GlassCard>
            <GlassCard className="group p-4 lg:p-6 text-center hover:shadow-glass-hover transition-all duration-300 transform hover:scale-105 cursor-pointer">
              <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:shadow-lg group-hover:shadow-purple-500/30">
                <PremiumCueStickIcon size={32} variant="gold" />
              </div>
              <div className="font-bold text-sm lg:text-base font-display">Help</div>
              <div className="text-xs lg:text-sm text-oneshot-text-muted mt-1 font-body">Support</div>
            </GlassCard>
          </motion.div>

        {/* Transaction History */}
        <div className="bg-oneshot-card p-4 lg:p-6 rounded-lg">
          <h3 className="text-lg lg:text-xl font-bold mb-4 lg:mb-6">📊 Transaction History</h3>
          
          {transactionsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-oneshot-bg rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-oneshot-text-muted/20 rounded-full animate-pulse"></div>
                    <div>
                      <div className="h-4 bg-oneshot-text-muted/20 rounded w-32 mb-2 animate-pulse"></div>
                      <div className="h-3 bg-oneshot-text-muted/20 rounded w-24 animate-pulse"></div>
                    </div>
                  </div>
                  <div className="h-4 bg-oneshot-text-muted/20 rounded w-16 animate-pulse"></div>
                </div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8 text-oneshot-text-muted">
              <div className="text-4xl mb-2">📭</div>
              <p>No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-3 lg:space-y-4">
              {transactions.map((transaction: any) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 lg:p-6 bg-oneshot-bg rounded-xl hover:bg-oneshot-card/50 transition-colors">
                  <div className="flex items-center space-x-3 lg:space-x-4">
                    <div className="relative">
                      {getTransactionIcon(transaction.type)}
                      {transaction.provider && transaction.provider !== 'internal' && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 lg:w-5 lg:h-5 bg-oneshot-primary rounded-full flex items-center justify-center">
                          <span className="text-xs lg:text-sm">{getProviderIcon(transaction.provider)}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium lg:text-lg">{transaction.description}</div>
                      <div className="text-sm lg:text-base text-oneshot-text-muted">
                        {new Date(transaction.created_at).toLocaleDateString()} at {new Date(transaction.created_at).toLocaleTimeString()}
                        {transaction.provider && transaction.provider !== 'internal' && (
                          <span className="ml-2 text-xs lg:text-sm bg-oneshot-primary/20 text-oneshot-primary px-2 py-1 rounded">
                            {transaction.provider}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className={`font-mono font-bold lg:text-lg ${getTransactionColor(transaction.type)}`}>
                    {formatAmount(transaction.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-6 lg:mt-8 p-6 lg:p-8 bg-gradient-to-r from-oneshot-accent/10 to-orange-400/10 rounded-xl border border-oneshot-accent/20">
          <div className="flex items-center space-x-2 lg:space-x-3 mb-3 lg:mb-4">
            <div className="w-8 h-8 lg:w-10 lg:h-10 bg-oneshot-accent/20 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 lg:w-5 lg:h-5 text-oneshot-accent" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
              </svg>
            </div>
            <h4 className="font-bold lg:text-lg">Need Help?</h4>
          </div>
          <p className="text-sm lg:text-base text-oneshot-text-muted mb-4 lg:mb-6">
            Having issues with your wallet? Contact support or check our FAQ.
          </p>
          <div className="flex flex-col lg:flex-row gap-3 lg:gap-4">
            <button className="flex-1 bg-gradient-to-r from-oneshot-accent to-orange-400 text-oneshot-bg py-3 lg:py-4 rounded-lg font-bold text-sm lg:text-base flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-oneshot-accent/30 transition-all duration-300">
              <svg className="w-4 h-4 lg:w-5 lg:h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
              </svg>
              <span>Contact Support</span>
            </button>
            <button className="flex-1 bg-oneshot-card text-oneshot-text py-3 lg:py-4 rounded-lg font-bold text-sm lg:text-base flex items-center justify-center space-x-2 hover:bg-oneshot-primary/20 transition-all duration-300">
              <svg className="w-4 h-4 lg:w-5 lg:h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
              </svg>
              <span>View FAQ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-oneshot-card rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">Top Up Wallet</h3>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="w-8 h-8 bg-oneshot-bg rounded-full flex items-center justify-center hover:bg-oneshot-primary/20 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Amount (₦)</label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg focus:border-oneshot-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Payment Method</label>
                <div className="space-y-2">
                  {paymentProviders.map((provider) => (
                    <button
                      key={provider.id}
                      onClick={() => setSelectedProvider(provider.id as any)}
                      className={`w-full p-3 rounded-lg border transition-colors ${
                        selectedProvider === provider.id
                          ? 'border-oneshot-primary bg-oneshot-primary/10'
                          : 'border-oneshot-text-muted/20 bg-oneshot-bg hover:border-oneshot-primary/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">{provider.icon}</span>
                          <div>
                            <div className="font-medium">{provider.name}</div>
                            <div className="text-xs text-oneshot-text-muted">{provider.description}</div>
                          </div>
                        </div>
                        <span className="text-sm text-oneshot-text-muted">{provider.fees}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {paymentAmount && selectedProvider && (
                <div className="p-4 bg-oneshot-bg rounded-lg">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Amount:</span>
                    <span className="font-mono">₦{parseFloat(paymentAmount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Fee:</span>
                    <span className="font-mono">₦{Math.ceil(parseFloat(paymentAmount) * 0.015).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-oneshot-text-muted/20 pt-2">
                    <span>Total:</span>
                    <span className="font-mono">₦{(parseFloat(paymentAmount) + Math.ceil(parseFloat(paymentAmount) * 0.015)).toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button
                onClick={handleTopUp}
                disabled={!paymentAmount || !selectedProvider || isLoading}
                className="w-full py-3 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold hover:bg-oneshot-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Processing...' : 'Continue to Payment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cashout Modal */}
      {showCashoutModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-oneshot-card rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Cash Out</h2>
              <button 
                onClick={() => setShowCashoutModal(false)}
                className="text-oneshot-text-muted hover:text-oneshot-text"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Amount (₦)</label>
                <input
                  type="number"
                  value={cashoutAmount}
                  onChange={(e) => setCashoutAmount(e.target.value)}
                  placeholder="Enter amount to withdraw"
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Payment Provider</label>
                <div className="grid grid-cols-3 gap-2">
                  {paymentProviders.map((provider) => (
                    <button
                      key={provider.id}
                      onClick={() => setSelectedProvider(provider.id as any)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        selectedProvider === provider.id
                          ? 'border-oneshot-primary bg-oneshot-primary/10'
                          : 'border-oneshot-text-muted/20 hover:border-oneshot-primary/50'
                      }`}
                    >
                      <div className="text-2xl mb-1">{provider.icon}</div>
                      <div className="text-xs font-medium">{provider.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Account Number</label>
                <input
                  type="text"
                  value={accountDetails.accountNumber}
                  onChange={(e) => setAccountDetails({...accountDetails, accountNumber: e.target.value})}
                  placeholder="Enter account number"
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bank Code</label>
                <input
                  type="text"
                  value={accountDetails.bankCode}
                  onChange={(e) => setAccountDetails({...accountDetails, bankCode: e.target.value})}
                  placeholder="Enter bank code"
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Account Name</label>
                <input
                  type="text"
                  value={accountDetails.accountName}
                  onChange={(e) => setAccountDetails({...accountDetails, accountName: e.target.value})}
                  placeholder="Enter account name"
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                />
              </div>

              {cashoutAmount && selectedProvider && (
                <div className="bg-oneshot-bg p-4 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span>Amount:</span>
                    <span className="font-mono">₦{parseFloat(cashoutAmount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Fee:</span>
                    <span className="font-mono">₦{Math.ceil(parseFloat(cashoutAmount) * 0.005).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-oneshot-text-muted/20 pt-2">
                    <span>Total:</span>
                    <span className="font-mono">₦{(parseFloat(cashoutAmount) - Math.ceil(parseFloat(cashoutAmount) * 0.005)).toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button
                onClick={handleCashout}
                disabled={!cashoutAmount || !selectedProvider || !accountDetails.accountNumber || isLoading}
                className="w-full py-3 bg-oneshot-accent text-oneshot-bg rounded-lg font-bold hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Processing...' : 'Withdraw Funds'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </PageTransition>
  );
};

export default Wallet;