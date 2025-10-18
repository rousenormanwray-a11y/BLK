import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, Shield, XCircle, CreditCard, Money, Bank, Lightning } from 'phosphor-react';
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

interface PaymentData {
  amount: number;
  currency: string;
  description: string;
  reference: string;
  customer: {
    email: string;
    name: string;
    phone?: string;
  };
  metadata?: {
    [key: string]: any;
  };
}

interface PaymentProcessorProps {
  amount: number;
  description: string;
  onSuccess: (paymentData: any) => void;
  onError: (error: any) => void;
  onCancel: () => void;
  metadata?: {
    [key: string]: any;
  };
}

const PaymentProcessor: React.FC<PaymentProcessorProps> = ({
  amount,
  description,
  onSuccess,
  onError,
  onCancel,
  metadata = {}
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [paymentStep, setPaymentStep] = useState<'method' | 'details' | 'processing' | 'result'>('method');
  const [paymentResult, setPaymentResult] = useState<'success' | 'error' | null>(null);
  const [customerDetails, setCustomerDetails] = useState({
    email: '',
    name: '',
    phone: ''
  });
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const queryClient = useQueryClient();

  // Initialize payment
  const initializePaymentMutation = useMutation({
    mutationFn: (paymentData: PaymentData) => {
      if (selectedMethod?.provider === 'paystack') {
        return apiService.initializePaystackPayment({
          amount: paymentData.amount,
          email: paymentData.customer.email,
          callback_url: `${window.location.origin}/payment/callback`,
          metadata: paymentData.metadata
        });
      } else if (selectedMethod?.provider === 'flutterwave') {
        return apiService.initializeFlutterwavePayment({
          amount: paymentData.amount,
          email: paymentData.customer.email,
          name: paymentData.customer.name || 'Customer',
          phone: paymentData.customer.phone || '',
          callback_url: `${window.location.origin}/payment/callback`,
          description: paymentData.description,
          metadata: paymentData.metadata
        });
      }
      throw new Error('Invalid payment method');
    },
    onSuccess: (response) => {
      if (response.data?.authorization_url || response.data?.payment_url) {
        // Redirect to payment gateway
        const paymentUrl = response.data.authorization_url || response.data.payment_url;
        window.location.href = paymentUrl;
      } else {
        setPaymentResult('success');
        setPaymentStep('result');
        onSuccess(response);
      }
    },
    onError: (error) => {
      setPaymentResult('error');
      setPaymentStep('result');
      onError(error);
    }
  });

  // Verify payment
  const verifyPaymentMutation = useMutation({
    mutationFn: (reference: string) => {
      if (selectedMethod?.provider === 'paystack') {
        return apiService.verifyPaystackPayment(reference);
      } else if (selectedMethod?.provider === 'flutterwave') {
        return apiService.verifyFlutterwavePayment(reference);
      }
      throw new Error('Invalid payment method');
    },
    onSuccess: (response) => {
      if (response.data?.status === 'success' || response.data?.status === 'successful') {
        setPaymentResult('success');
        setPaymentStep('result');
        onSuccess(response);
        queryClient.invalidateQueries({ queryKey: ['wallet'] });
      } else {
        setPaymentResult('error');
        setPaymentStep('result');
        onError(response);
      }
    },
    onError: (error) => {
      setPaymentResult('error');
      setPaymentStep('result');
      onError(error);
    }
  });

  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const calculateFees = (method: PaymentMethod) => {
    const percentageFee = (amount * method.fees.percentage) / 100;
    const totalFees = percentageFee + method.fees.fixed;
    return totalFees;
  };

  const getTotalAmount = (method: PaymentMethod) => {
    return amount + calculateFees(method);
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

  const handleMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setPaymentStep('details');
  };

  const handlePaymentSubmit = () => {
    if (!selectedMethod) return;

    setPaymentStep('processing');

    const paymentData: PaymentData = {
      amount: getTotalAmount(selectedMethod),
      currency: 'NGN',
      description,
      reference: `PAY_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      customer: customerDetails,
      metadata: {
        ...metadata,
        payment_method: selectedMethod.id,
        original_amount: amount,
        fees: calculateFees(selectedMethod)
      }
    };

    initializePaymentMutation.mutate(paymentData);
  };

  const renderMethodSelection = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-white mb-2">Select Payment Method</h3>
        <p className="text-oneshot-text-muted">Choose your preferred payment method</p>
      </div>

      <div className="space-y-3">
        {[
          {
            id: 'paystack-card',
            type: 'card' as const,
            provider: 'paystack' as const,
            name: 'Paystack Card Payment',
            description: 'Pay with your debit/credit card',
            is_enabled: true,
            fees: { percentage: 1.5, fixed: 100 },
            limits: { min_amount: 100, max_amount: 1000000 },
            icon: 'CreditCard'
          },
          {
            id: 'flutterwave-card',
            type: 'card' as const,
            provider: 'flutterwave' as const,
            name: 'Flutterwave Card Payment',
            description: 'Pay with your debit/credit card',
            is_enabled: true,
            fees: { percentage: 1.4, fixed: 50 },
            limits: { min_amount: 100, max_amount: 1000000 },
            icon: 'CreditCard'
          },
          {
            id: 'paystack-bank',
            type: 'bank_transfer' as const,
            provider: 'paystack' as const,
            name: 'Bank Transfer',
            description: 'Transfer directly from your bank account',
            is_enabled: true,
            fees: { percentage: 0, fixed: 0 },
            limits: { min_amount: 100, max_amount: 1000000 },
            icon: 'Bank'
          },
          {
            id: 'ussd-payment',
            type: 'ussd' as const,
            provider: 'paystack' as const,
            name: 'USSD Payment',
            description: 'Pay using USSD code',
            is_enabled: true,
            fees: { percentage: 0, fixed: 0 },
            limits: { min_amount: 100, max_amount: 100000 },
            icon: 'Phone'
          }
        ].map((method) => {
          const ProviderIcon = getProviderIcon(method.provider);
          const totalAmount = getTotalAmount(method);
          const fees = calculateFees(method);
          
          return (
            <GlassCard 
              key={method.id} 
              className="p-4 hover:scale-105 transition-transform cursor-pointer"
              onClick={() => handleMethodSelect(method)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                    <ProviderIcon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">{method.name}</h4>
                    <p className="text-sm text-oneshot-text-muted">{method.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                      <span>Fee: {method.fees.percentage}% + ₦{method.fees.fixed}</span>
                      <span>Total: {formatCurrency(totalAmount)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <PremiumBadge variant="success" className="text-xs">
                    Available
                  </PremiumBadge>
                  <ArrowRight className="w-5 h-5 text-oneshot-text-muted" />
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-4">
        <AnimatedButton
          variant="secondary"
          onClick={onCancel}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Cancel
        </AnimatedButton>
      </div>
    </div>
  );

  const renderPaymentDetails = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-white mb-2">Payment Details</h3>
        <p className="text-oneshot-text-muted">Complete your payment information</p>
      </div>

      {selectedMethod && (
        <GlassCard className="p-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
              {React.createElement(getProviderIcon(selectedMethod.provider), { className: "w-5 h-5 text-white" })}
            </div>
            <div>
              <h4 className="font-semibold text-white">{selectedMethod.name}</h4>
              <p className="text-sm text-oneshot-text-muted">
                Amount: {formatCurrency(amount)} + Fee: {formatCurrency(calculateFees(selectedMethod))} = {formatCurrency(getTotalAmount(selectedMethod))}
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-white mb-2">Full Name</label>
          <input
            type="text"
            value={customerDetails.name}
            onChange={(e) => setCustomerDetails(prev => ({ ...prev, name: e.target.value }))}
            className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-2">Email Address</label>
          <input
            type="email"
            value={customerDetails.email}
            onChange={(e) => setCustomerDetails(prev => ({ ...prev, email: e.target.value }))}
            className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            placeholder="Enter your email address"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-2">Phone Number</label>
          <input
            type="tel"
            value={customerDetails.phone}
            onChange={(e) => setCustomerDetails(prev => ({ ...prev, phone: e.target.value }))}
            className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            placeholder="Enter your phone number"
          />
        </div>

        {selectedMethod?.type === 'card' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Card Number</label>
              <input
                type="text"
                value={cardDetails.number}
                onChange={(e) => setCardDetails(prev => ({ ...prev, number: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                placeholder="1234 5678 9012 3456"
                maxLength={19}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">Expiry Date</label>
                <input
                  type="text"
                  value={cardDetails.expiry}
                  onChange={(e) => setCardDetails(prev => ({ ...prev, expiry: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  placeholder="MM/YY"
                  maxLength={5}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">CVV</label>
                <input
                  type="text"
                  value={cardDetails.cvv}
                  onChange={(e) => setCardDetails(prev => ({ ...prev, cvv: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  placeholder="123"
                  maxLength={4}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4">
        <AnimatedButton
          variant="secondary"
          onClick={() => setPaymentStep('method')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </AnimatedButton>

        <AnimatedButton
          variant="primary"
          onClick={handlePaymentSubmit}
          disabled={!customerDetails.name || !customerDetails.email || (selectedMethod?.type === 'card' && (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv))}
        >
          <Shield className="w-4 h-4 mr-2" />
          Pay {selectedMethod ? formatCurrency(getTotalAmount(selectedMethod)) : formatCurrency(amount)}
        </AnimatedButton>
      </div>
    </div>
  );

  const renderProcessing = () => (
    <div className="text-center py-8">
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-4">
        <Clock className="w-8 h-8 text-white animate-spin" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">Processing Payment</h3>
      <p className="text-oneshot-text-muted">Please wait while we process your payment...</p>
    </div>
  );

  const renderResult = () => (
    <div className="text-center py-8">
      {paymentResult === 'success' ? (
        <>
          <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Payment Successful!</h3>
          <p className="text-oneshot-text-muted mb-6">Your payment has been processed successfully.</p>
          <AnimatedButton
            variant="primary"
            onClick={() => onSuccess({ status: 'success' })}
          >
            Continue
          </AnimatedButton>
        </>
      ) : (
        <>
          <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Payment Failed</h3>
          <p className="text-oneshot-text-muted mb-6">There was an error processing your payment. Please try again.</p>
          <div className="flex items-center justify-center space-x-3">
            <AnimatedButton
              variant="secondary"
              onClick={() => setPaymentStep('method')}
            >
              Try Again
            </AnimatedButton>
            <AnimatedButton
              variant="danger"
              onClick={onCancel}
            >
              Cancel
            </AnimatedButton>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="max-w-md mx-auto">
      <GlassCard className="p-6">
        {paymentStep === 'method' && renderMethodSelection()}
        {paymentStep === 'details' && renderPaymentDetails()}
        {paymentStep === 'processing' && renderProcessing()}
        {paymentStep === 'result' && renderResult()}
      </GlassCard>
    </div>
  );
};

export default PaymentProcessor;
