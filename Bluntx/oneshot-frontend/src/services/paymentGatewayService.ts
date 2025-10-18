// ONESHOT Payment Gateway Service
// Comprehensive payment infrastructure for Paystack, Flutterwave, and Monnify

export interface PaymentGatewayConfig {
  paystack: {
    publicKey: string;
    secretKey: string;
    baseUrl: string;
    webhookSecret: string;
  };
  flutterwave: {
    publicKey: string;
    secretKey: string;
    baseUrl: string;
    webhookSecret: string;
  };
  monnify: {
    apiKey: string;
    secretKey: string;
    baseUrl: string;
    webhookSecret: string;
    contractCode: string;
  };
}

export interface PaymentRequest {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  description: string;
  provider: 'paystack' | 'flutterwave' | 'monnify';
  type: 'deposit' | 'withdrawal' | 'challenge' | 'booking' | 'tournament' | 'subscription';
  metadata?: Record<string, any>;
  callbackUrl?: string;
  redirectUrl?: string;
  customer?: {
    email: string;
    phone: string;
    name: string;
  };
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  reference: string;
  authorizationUrl?: string;
  accessCode?: string;
  message: string;
  provider: string;
  amount: number;
  currency: string;
  status: 'pending' | 'success' | 'failed' | 'cancelled';
  metadata?: Record<string, any>;
}

export interface PaymentVerification {
  success: boolean;
  transactionId: string;
  reference: string;
  amount: number;
  currency: string;
  status: 'success' | 'failed' | 'pending';
  provider: string;
  customer: {
    email: string;
    phone: string;
    name: string;
  };
  metadata?: Record<string, any>;
  fees?: number;
  netAmount?: number;
}

export interface WebhookEvent {
  id: string;
  provider: string;
  event: string;
  data: Record<string, any>;
  timestamp: Date;
  signature: string;
  verified: boolean;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_transfer' | 'ussd' | 'qr' | 'mobile_money';
  provider: string;
  name: string;
  description: string;
  icon: string;
  isActive: boolean;
  fees: {
    percentage: number;
    fixed: number;
  };
  limits: {
    min: number;
    max: number;
  };
  processingTime: string;
  supportedCurrencies: string[];
}

export interface PaymentAnalytics {
  totalTransactions: number;
  totalVolume: number;
  successRate: number;
  averageTransactionTime: number;
  providerBreakdown: {
    paystack: { count: number; volume: number; successRate: number };
    flutterwave: { count: number; volume: number; successRate: number };
    monnify: { count: number; volume: number; successRate: number };
  };
  dailyStats: {
    date: string;
    transactions: number;
    volume: number;
    successRate: number;
  }[];
}

export class PaymentGatewayService {
  private static instance: PaymentGatewayService;
  private config: PaymentGatewayConfig;
  private paymentMethods: PaymentMethod[] = [
    {
      id: 'paystack_card',
      type: 'card',
      provider: 'paystack',
      name: 'Card Payment',
      description: 'Pay with your debit/credit card',
      icon: '💳',
      isActive: true,
      fees: { percentage: 1.5, fixed: 0 },
      limits: { min: 100, max: 1000000 },
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    },
    {
      id: 'paystack_bank',
      type: 'bank_transfer',
      provider: 'paystack',
      name: 'Bank Transfer',
      description: 'Direct bank transfer',
      icon: '🏦',
      isActive: true,
      fees: { percentage: 1.5, fixed: 0 },
      limits: { min: 100, max: 1000000 },
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    },
    {
      id: 'flutterwave_card',
      type: 'card',
      provider: 'flutterwave',
      name: 'Card Payment',
      description: 'Pay with your debit/credit card',
      icon: '💳',
      isActive: true,
      fees: { percentage: 1.4, fixed: 0 },
      limits: { min: 100, max: 1000000 },
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    },
    {
      id: 'flutterwave_ussd',
      type: 'ussd',
      provider: 'flutterwave',
      name: 'USSD Payment',
      description: 'Pay via USSD code',
      icon: '📱',
      isActive: true,
      fees: { percentage: 1.4, fixed: 0 },
      limits: { min: 100, max: 1000000 },
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    },
    {
      id: 'monnify_card',
      type: 'card',
      provider: 'monnify',
      name: 'Card Payment',
      description: 'Pay with your debit/credit card',
      icon: '💳',
      isActive: true,
      fees: { percentage: 1.6, fixed: 0 },
      limits: { min: 100, max: 1000000 },
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    },
    {
      id: 'monnify_bank',
      type: 'bank_transfer',
      provider: 'monnify',
      name: 'Bank Transfer',
      description: 'Direct bank transfer',
      icon: '🏦',
      isActive: true,
      fees: { percentage: 1.6, fixed: 0 },
      limits: { min: 100, max: 1000000 },
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    }
  ];

  constructor(config: PaymentGatewayConfig) {
    this.config = config;
  }

  public static getInstance(config?: PaymentGatewayConfig): PaymentGatewayService {
    if (!PaymentGatewayService.instance) {
      if (!config) {
        throw new Error('PaymentGatewayService requires configuration on first initialization');
      }
      PaymentGatewayService.instance = new PaymentGatewayService(config);
    }
    return PaymentGatewayService.instance;
  }

  /**
   * Initialize payment with selected provider
   */
  public async initializePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      switch (request.provider) {
        case 'paystack':
          return await this.initializePaystackPayment(request);
        case 'flutterwave':
          return await this.initializeFlutterwavePayment(request);
        case 'monnify':
          return await this.initializeMonnifyPayment(request);
        default:
          throw new Error(`Unsupported payment provider: ${request.provider}`);
      }
    } catch (error) {
      console.error('Payment initialization failed:', error);
      return {
        success: false,
        transactionId: request.id,
        reference: '',
        message: error instanceof Error ? error.message : 'Unknown error',
        provider: request.provider,
        amount: request.amount,
        currency: request.currency,
        status: 'failed'
      };
    }
  }

  /**
   * Initialize Paystack payment
   */
  private async initializePaystackPayment(request: PaymentRequest): Promise<PaymentResponse> {
    const paystackRequest = {
      amount: request.amount * 100, // Convert to kobo
      email: request.customer?.email || '',
      reference: request.id,
      callback_url: request.callbackUrl,
      metadata: {
        userId: request.userId,
        type: request.type,
        ...request.metadata
      }
    };

    try {
      const response = await fetch(`${this.config.paystack.baseUrl}/transaction/initialize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.paystack.secretKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(paystackRequest)
      });

      const data = await response.json();

      if (data.status) {
        return {
          success: true,
          transactionId: request.id,
          reference: data.data.reference,
          authorizationUrl: data.data.authorization_url,
          accessCode: data.data.access_code,
          message: 'Payment initialized successfully',
          provider: 'paystack',
          amount: request.amount,
          currency: request.currency,
          status: 'pending',
          metadata: data.data
        };
      } else {
        throw new Error(data.message || 'Failed to initialize payment');
      }
    } catch (error) {
      throw new Error(`Paystack payment initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Initialize Flutterwave payment
   */
  private async initializeFlutterwavePayment(request: PaymentRequest): Promise<PaymentResponse> {
    const flutterwaveRequest = {
      tx_ref: request.id,
      amount: request.amount,
      currency: request.currency,
      redirect_url: request.redirectUrl,
      customer: {
        email: request.customer?.email || '',
        phone_number: request.customer?.phone || '',
        name: request.customer?.name || ''
      },
      customizations: {
        title: 'ONESHOT Payment',
        description: request.description,
        logo: 'https://oneshot.com/logo.png'
      },
      meta: {
        userId: request.userId,
        type: request.type,
        ...request.metadata
      }
    };

    try {
      const response = await fetch(`${this.config.flutterwave.baseUrl}/v3/payments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.flutterwave.secretKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(flutterwaveRequest)
      });

      const data = await response.json();

      if (data.status === 'success') {
        return {
          success: true,
          transactionId: request.id,
          reference: data.data.tx_ref,
          authorizationUrl: data.data.link,
          message: 'Payment initialized successfully',
          provider: 'flutterwave',
          amount: request.amount,
          currency: request.currency,
          status: 'pending',
          metadata: data.data
        };
      } else {
        throw new Error(data.message || 'Failed to initialize payment');
      }
    } catch (error) {
      throw new Error(`Flutterwave payment initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Initialize Monnify payment
   */
  private async initializeMonnifyPayment(request: PaymentRequest): Promise<PaymentResponse> {
    const monnifyRequest = {
      amount: request.amount,
      customerName: request.customer?.name || '',
      customerEmail: request.customer?.email || '',
      customerPhoneNumber: request.customer?.phone || '',
      paymentReference: request.id,
      paymentDescription: request.description,
      currencyCode: request.currency,
      contractCode: this.config.monnify.contractCode,
      redirectUrl: request.redirectUrl,
      paymentMethods: ['CARD', 'ACCOUNT_TRANSFER'],
      metadata: {
        userId: request.userId,
        type: request.type,
        ...request.metadata
      }
    };

    try {
      const response = await fetch(`${this.config.monnify.baseUrl}/api/v1/merchant/transactions/init-transaction`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.monnify.secretKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(monnifyRequest)
      });

      const data = await response.json();

      if (data.requestSuccessful) {
        return {
          success: true,
          transactionId: request.id,
          reference: data.responseBody.transactionReference,
          authorizationUrl: data.responseBody.checkoutUrl,
          message: 'Payment initialized successfully',
          provider: 'monnify',
          amount: request.amount,
          currency: request.currency,
          status: 'pending',
          metadata: data.responseBody
        };
      } else {
        throw new Error(data.responseMessage || 'Failed to initialize payment');
      }
    } catch (error) {
      throw new Error(`Monnify payment initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Verify payment status
   */
  public async verifyPayment(
    provider: string,
    reference: string
  ): Promise<PaymentVerification> {
    try {
      switch (provider) {
        case 'paystack':
          return await this.verifyPaystackPayment(reference);
        case 'flutterwave':
          return await this.verifyFlutterwavePayment(reference);
        case 'monnify':
          return await this.verifyMonnifyPayment(reference);
        default:
          throw new Error(`Unsupported payment provider: ${provider}`);
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
      return {
        success: false,
        transactionId: reference,
        reference,
        amount: 0,
        currency: 'NGN',
        status: 'failed',
        provider,
        customer: { email: '', phone: '', name: '' }
        // message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Verify Paystack payment
   */
  private async verifyPaystackPayment(reference: string): Promise<PaymentVerification> {
    try {
      const response = await fetch(`${this.config.paystack.baseUrl}/transaction/verify/${reference}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.paystack.secretKey}`
        }
      });

      const data = await response.json();

      if (data.status) {
        const transaction = data.data;
        return {
          success: transaction.status === 'success',
          transactionId: transaction.reference,
          reference: transaction.reference,
          amount: transaction.amount / 100, // Convert from kobo
          currency: transaction.currency,
          status: transaction.status === 'success' ? 'success' : 'failed',
          provider: 'paystack',
          customer: {
            email: transaction.customer.email,
            phone: transaction.customer.phone || '',
            name: transaction.customer.first_name + ' ' + transaction.customer.last_name
          },
          metadata: transaction,
          fees: transaction.fees / 100,
          netAmount: (transaction.amount - transaction.fees) / 100
        };
      } else {
        throw new Error(data.message || 'Failed to verify payment');
      }
    } catch (error) {
      throw new Error(`Paystack payment verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Verify Flutterwave payment
   */
  private async verifyFlutterwavePayment(reference: string): Promise<PaymentVerification> {
    try {
      const response = await fetch(`${this.config.flutterwave.baseUrl}/v3/transactions/${reference}/verify`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.flutterwave.secretKey}`
        }
      });

      const data = await response.json();

      if (data.status === 'success') {
        const transaction = data.data;
        return {
          success: transaction.status === 'successful',
          transactionId: transaction.tx_ref,
          reference: transaction.tx_ref,
          amount: transaction.amount,
          currency: transaction.currency,
          status: transaction.status === 'successful' ? 'success' : 'failed',
          provider: 'flutterwave',
          customer: {
            email: transaction.customer.email,
            phone: transaction.customer.phone_number || '',
            name: transaction.customer.name
          },
          metadata: transaction,
          fees: transaction.app_fee || 0,
          netAmount: transaction.amount - (transaction.app_fee || 0)
        };
      } else {
        throw new Error(data.message || 'Failed to verify payment');
      }
    } catch (error) {
      throw new Error(`Flutterwave payment verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Verify Monnify payment
   */
  private async verifyMonnifyPayment(reference: string): Promise<PaymentVerification> {
    try {
      const response = await fetch(`${this.config.monnify.baseUrl}/api/v2/transactions/${reference}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.monnify.secretKey}`
        }
      });

      const data = await response.json();

      if (data.requestSuccessful) {
        const transaction = data.responseBody;
        return {
          success: transaction.paymentStatus === 'PAID',
          transactionId: transaction.transactionReference,
          reference: transaction.transactionReference,
          amount: transaction.amountPaid,
          currency: transaction.currencyCode,
          status: transaction.paymentStatus === 'PAID' ? 'success' : 'failed',
          provider: 'monnify',
          customer: {
            email: transaction.customerEmail,
            phone: transaction.customerPhoneNumber || '',
            name: transaction.customerName
          },
          metadata: transaction,
          fees: transaction.fee || 0,
          netAmount: transaction.amountPaid - (transaction.fee || 0)
        };
      } else {
        throw new Error(data.responseMessage || 'Failed to verify payment');
      }
    } catch (error) {
      throw new Error(`Monnify payment verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Process webhook event
   */
  public async processWebhook(
    provider: string,
    payload: any,
    signature: string
  ): Promise<WebhookEvent> {
    const webhookEvent: WebhookEvent = {
      id: this.generateWebhookId(),
      provider,
      event: payload.event || payload.type || 'unknown',
      data: payload,
      timestamp: new Date(),
      signature,
      verified: false
    };

    try {
      // Verify webhook signature
      webhookEvent.verified = await this.verifyWebhookSignature(provider, payload, signature);
      
      if (webhookEvent.verified) {
        await this.handleWebhookEvent(webhookEvent);
      }

      return webhookEvent;
    } catch (error) {
      console.error('Webhook processing failed:', error);
      return webhookEvent;
    }
  }

  /**
   * Verify webhook signature
   */
  private async verifyWebhookSignature(
    provider: string,
    payload: any,
    signature: string
  ): Promise<boolean> {
    try {
      switch (provider) {
        case 'paystack':
          return this.verifyPaystackWebhook(payload, signature);
        case 'flutterwave':
          return this.verifyFlutterwaveWebhook(payload, signature);
        case 'monnify':
          return this.verifyMonnifyWebhook(payload, signature);
        default:
          return false;
      }
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      return false;
    }
  }

  /**
   * Verify Paystack webhook signature
   */
  private verifyPaystackWebhook(payload: any, signature: string): boolean {
    const crypto = require('crypto');
    const hash = crypto
      .createHmac('sha512', this.config.paystack.webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return hash === signature;
  }

  /**
   * Verify Flutterwave webhook signature
   */
  private verifyFlutterwaveWebhook(payload: any, signature: string): boolean {
    const crypto = require('crypto');
    const hash = crypto
      .createHmac('sha256', this.config.flutterwave.webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return hash === signature;
  }

  /**
   * Verify Monnify webhook signature
   */
  private verifyMonnifyWebhook(payload: any, signature: string): boolean {
    const crypto = require('crypto');
    const hash = crypto
      .createHmac('sha512', this.config.monnify.webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return hash === signature;
  }

  /**
   * Handle webhook event
   */
  private async handleWebhookEvent(event: WebhookEvent): Promise<void> {
    try {
      switch (event.provider) {
        case 'paystack':
          await this.handlePaystackWebhook(event);
          break;
        case 'flutterwave':
          await this.handleFlutterwaveWebhook(event);
          break;
        case 'monnify':
          await this.handleMonnifyWebhook(event);
          break;
      }
    } catch (error) {
      console.error('Webhook event handling failed:', error);
    }
  }

  /**
   * Handle Paystack webhook
   */
  private async handlePaystackWebhook(event: WebhookEvent): Promise<void> {
    const { event: eventType, data } = event.data;
    
    switch (eventType) {
      case 'charge.success':
        await this.processSuccessfulPayment('paystack', data.reference);
        break;
      case 'charge.failed':
        await this.processFailedPayment('paystack', data.reference);
        break;
      case 'transfer.success':
        await this.processSuccessfulTransfer('paystack', data.reference);
        break;
      case 'transfer.failed':
        await this.processFailedTransfer('paystack', data.reference);
        break;
    }
  }

  /**
   * Handle Flutterwave webhook
   */
  private async handleFlutterwaveWebhook(event: WebhookEvent): Promise<void> {
    const { event: eventType, data } = event.data;
    
    switch (eventType) {
      case 'charge.completed':
        await this.processSuccessfulPayment('flutterwave', data.tx_ref);
        break;
      case 'charge.failed':
        await this.processFailedPayment('flutterwave', data.tx_ref);
        break;
    }
  }

  /**
   * Handle Monnify webhook
   */
  private async handleMonnifyWebhook(event: WebhookEvent): Promise<void> {
    const { eventType, eventData } = event.data;
    
    switch (eventType) {
      case 'SUCCESSFUL_TRANSACTION':
        await this.processSuccessfulPayment('monnify', eventData.transactionReference);
        break;
      case 'FAILED_TRANSACTION':
        await this.processFailedPayment('monnify', eventData.transactionReference);
        break;
    }
  }

  /**
   * Process successful payment
   */
  private async processSuccessfulPayment(provider: string, reference: string): Promise<void> {
    // Update transaction status in database
    // Send success notification
    // Update wallet balance
    console.log(`Payment successful: ${provider} - ${reference}`);
  }

  /**
   * Process failed payment
   */
  private async processFailedPayment(provider: string, reference: string): Promise<void> {
    // Update transaction status in database
    // Send failure notification
    // Log failure reason
    console.log(`Payment failed: ${provider} - ${reference}`);
  }

  /**
   * Process successful transfer
   */
  private async processSuccessfulTransfer(provider: string, reference: string): Promise<void> {
    // Update transfer status in database
    // Send success notification
    console.log(`Transfer successful: ${provider} - ${reference}`);
  }

  /**
   * Process failed transfer
   */
  private async processFailedTransfer(provider: string, reference: string): Promise<void> {
    // Update transfer status in database
    // Send failure notification
    // Refund amount if necessary
    console.log(`Transfer failed: ${provider} - ${reference}`);
  }

  /**
   * Get available payment methods
   */
  public getAvailablePaymentMethods(amount: number, currency: string = 'NGN'): PaymentMethod[] {
    return this.paymentMethods.filter(method => 
      method.isActive &&
      method.supportedCurrencies.includes(currency) &&
      amount >= method.limits.min &&
      amount <= method.limits.max
    );
  }

  /**
   * Calculate payment fees
   */
  public calculatePaymentFees(amount: number, methodId: string): { fee: number; netAmount: number; totalAmount: number } {
    const method = this.paymentMethods.find(m => m.id === methodId);
    if (!method) {
      throw new Error('Payment method not found');
    }

    const percentageFee = (amount * method.fees.percentage) / 100;
    const totalFee = percentageFee + method.fees.fixed;
    const netAmount = amount - totalFee;
    const totalAmount = amount;

    return {
      fee: Math.ceil(totalFee),
      netAmount: Math.ceil(netAmount),
      totalAmount
    };
  }

  /**
   * Get payment analytics
   */
  public async getPaymentAnalytics(
    startDate: Date,
    endDate: Date
  ): Promise<PaymentAnalytics> {
    // In real implementation, this would query the database
    return {
      totalTransactions: 0,
      totalVolume: 0,
      successRate: 0,
      averageTransactionTime: 0,
      providerBreakdown: {
        paystack: { count: 0, volume: 0, successRate: 0 },
        flutterwave: { count: 0, volume: 0, successRate: 0 },
        monnify: { count: 0, volume: 0, successRate: 0 }
      },
      dailyStats: []
    };
  }

  /**
   * Generate unique IDs
   */
  private generateWebhookId(): string {
    return `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default PaymentGatewayService;
