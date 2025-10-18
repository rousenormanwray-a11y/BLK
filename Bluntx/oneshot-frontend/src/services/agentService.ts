import { apiService } from './api';

export interface Agent {
  id: string;
  name: string;
  phone: string;
  email: string;
  location: {
    address: string;
    city: string;
    state: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  status: 'active' | 'inactive' | 'suspended';
  commissionRate: number; // 5% default
  availableBalance: number;
  totalTransactions: number;
  totalVolume: number;
  rating: number;
  joinedAt: string;
  lastActive: string;
  operatingHours: {
    [key: string]: {
      open: string;
      close: string;
      isClosed: boolean;
    };
  };
  services: ('cash_in' | 'cash_out' | 'coin_sale' | 'coin_purchase')[];
  maxTransactionAmount: number;
  minTransactionAmount: number;
}

export interface AgentTransaction {
  id: string;
  agentId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  type: 'cash_in' | 'cash_out' | 'coin_sale' | 'coin_purchase';
  amount: number;
  coins: number;
  fee: number;
  status: 'pending' | 'completed' | 'cancelled' | 'disputed';
  qrCode: string;
  createdAt: string;
  completedAt?: string;
  notes?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface AgentStats {
  totalTransactions: number;
  totalVolume: number;
  totalFees: number;
  averageTransaction: number;
  todayTransactions: number;
  todayVolume: number;
  todayFees: number;
  weeklyTransactions: number;
  weeklyVolume: number;
  weeklyFees: number;
  monthlyTransactions: number;
  monthlyVolume: number;
  monthlyFees: number;
  topCustomers: Array<{
    customerId: string;
    customerName: string;
    transactionCount: number;
    totalVolume: number;
  }>;
  transactionTrends: Array<{
    date: string;
    transactions: number;
    volume: number;
    fees: number;
  }>;
}

export interface NearbyAgent {
  agent: Agent;
  distance: number; // in meters
  estimatedTravelTime: number; // in minutes
}

class AgentService {
  private readonly DEFAULT_AGENT_FEE_RATE = 0.05; // 5%
  private readonly MIN_TRANSACTION_AMOUNT = 1000; // ₦1,000
  private readonly MAX_TRANSACTION_AMOUNT = 100000; // ₦100,000

  /**
   * Calculate agent fee for a transaction
   */
  calculateAgentFee(amount: number, feeRate?: number): {
    amount: number;
    fee: number;
    total: number;
  } {
    const rate = feeRate || this.DEFAULT_AGENT_FEE_RATE;
    const fee = Math.round(amount * rate);
    const total = amount + fee;

    return {
      amount,
      fee,
      total
    };
  }

  /**
   * Get all active agents
   */
  async getActiveAgents(): Promise<Agent[]> {
    try {
      const response = await apiService.request('/agents/active');
      return response.data || [];
    } catch (error) {
      console.error('Error fetching active agents:', error);
      return [];
    }
  }

  /**
   * Get nearby agents based on location
   */
  async getNearbyAgents(
    latitude: number,
    longitude: number,
    radius: number = 5000 // 5km default
  ): Promise<NearbyAgent[]> {
    try {
      const response = await apiService.request(
        `/agents/nearby?lat=${latitude}&lng=${longitude}&radius=${radius}`
      );
      return response.data || [];
    } catch (error) {
      console.error('Error fetching nearby agents:', error);
      return [];
    }
  }

  /**
   * Get agent details
   */
  async getAgentDetails(agentId: string): Promise<Agent> {
    try {
      const response = await apiService.request(`/agents/${agentId}`);
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch agent details');
      }
    } catch (error) {
      console.error('Error fetching agent details:', error);
      throw error;
    }
  }

  /**
   * Create a new agent transaction
   */
  async createTransaction(transactionData: {
    agentId: string;
    customerId: string;
    type: 'cash_in' | 'cash_out' | 'coin_sale' | 'coin_purchase';
    amount: number;
    coins?: number;
    customerPhone: string;
    customerName: string;
    location?: {
      latitude: number;
      longitude: number;
    };
  }): Promise<AgentTransaction> {
    try {
      const agent = await this.getAgentDetails(transactionData.agentId);
      const feeCalculation = this.calculateAgentFee(transactionData.amount, agent.commissionRate);

      const response = await apiService.request('/agent-transactions', {
        method: 'POST',
        body: JSON.stringify({
          ...transactionData,
          fee: feeCalculation.fee,
          total: feeCalculation.total,
          qrCode: this.generateQRCode(transactionData.agentId, transactionData.customerId)
        })
      });

      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to create transaction');
      }
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  }

  /**
   * Complete a transaction (agent confirms payment)
   */
  async completeTransaction(
    transactionId: string,
    confirmationData: {
      amount: number;
      notes?: string;
      location?: {
        latitude: number;
        longitude: number;
      };
    }
  ): Promise<boolean> {
    try {
      const response = await apiService.request(`/agent-transactions/${transactionId}/complete`, {
        method: 'PUT',
        body: JSON.stringify(confirmationData)
      });

      return response.success;
    } catch (error) {
      console.error('Error completing transaction:', error);
      throw error;
    }
  }

  /**
   * Cancel a transaction
   */
  async cancelTransaction(
    transactionId: string,
    reason: string
  ): Promise<boolean> {
    try {
      const response = await apiService.request(`/agent-transactions/${transactionId}/cancel`, {
        method: 'PUT',
        body: JSON.stringify({ reason })
      });

      return response.success;
    } catch (error) {
      console.error('Error cancelling transaction:', error);
      throw error;
    }
  }

  /**
   * Get agent transactions
   */
  async getAgentTransactions(
    agentId: string,
    filters?: {
      status?: string;
      type?: string;
      startDate?: string;
      endDate?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    transactions: AgentTransaction[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.type) params.append('type', filters.type);
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(
        `/agents/${agentId}/transactions?${params.toString()}`
      );

      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch transactions');
      }
    } catch (error) {
      console.error('Error fetching agent transactions:', error);
      throw error;
    }
  }

  /**
   * Get agent statistics
   */
  async getAgentStats(agentId: string): Promise<AgentStats> {
    try {
      const response = await apiService.request(`/agents/${agentId}/stats`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch agent stats');
      }
    } catch (error) {
      console.error('Error fetching agent stats:', error);
      throw error;
    }
  }

  /**
   * Update agent profile
   */
  async updateAgentProfile(
    agentId: string,
    profileData: {
      name?: string;
      phone?: string;
      email?: string;
      location?: {
        address: string;
        city: string;
        state: string;
        coordinates: {
          latitude: number;
          longitude: number;
        };
      };
      operatingHours?: {
        [key: string]: {
          open: string;
          close: string;
          isClosed: boolean;
        };
      };
      services?: string[];
      maxTransactionAmount?: number;
      minTransactionAmount?: number;
    }
  ): Promise<boolean> {
    try {
      const response = await apiService.request(`/agents/${agentId}/profile`, {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });

      return response.success;
    } catch (error) {
      console.error('Error updating agent profile:', error);
      throw error;
    }
  }

  /**
   * Get transaction by QR code
   */
  async getTransactionByQR(qrCode: string): Promise<AgentTransaction> {
    try {
      const response = await apiService.request(`/agent-transactions/qr/${qrCode}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Transaction not found');
      }
    } catch (error) {
      console.error('Error fetching transaction by QR:', error);
      throw error;
    }
  }

  /**
   * Scan QR code for transaction
   */
  async scanQRCode(qrCode: string): Promise<{
    transaction: AgentTransaction;
    agent: Agent;
    customer: {
      id: string;
      name: string;
      phone: string;
      avatar?: string;
    };
  }> {
    try {
      const response = await apiService.request(`/agent-transactions/scan/${qrCode}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Invalid QR code');
      }
    } catch (error) {
      console.error('Error scanning QR code:', error);
      throw error;
    }
  }

  /**
   * Generate QR code for transaction
   */
  private generateQRCode(agentId: string, customerId: string): string {
    const timestamp = Date.now();
    const data = `${agentId}:${customerId}:${timestamp}`;
    return btoa(data); // Simple base64 encoding for demo
  }

  /**
   * Get agent earnings
   */
  async getAgentEarnings(
    agentId: string,
    period: 'today' | 'week' | 'month' | 'year' = 'month'
  ): Promise<{
    totalEarnings: number;
    totalFees: number;
    totalTransactions: number;
    averageTransaction: number;
    period: string;
  }> {
    try {
      const response = await apiService.request(`/agents/${agentId}/earnings?period=${period}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch earnings');
      }
    } catch (error) {
      console.error('Error fetching agent earnings:', error);
      throw error;
    }
  }

  /**
   * Request agent withdrawal
   */
  async requestWithdrawal(
    agentId: string,
    amount: number,
    method: 'bank_transfer' | 'mobile_money',
    details: {
      accountNumber?: string;
      bankName?: string;
      accountName?: string;
      phoneNumber?: string;
      provider?: string;
    }
  ): Promise<{
    success: boolean;
    transactionId?: string;
    message?: string;
  }> {
    try {
      const response = await apiService.request('/agents/withdrawal-request', {
        method: 'POST',
        body: JSON.stringify({
          agentId,
          amount,
          method,
          details
        })
      });

      return response;
    } catch (error) {
      console.error('Error requesting withdrawal:', error);
      throw error;
    }
  }

  /**
   * Get withdrawal history
   */
  async getWithdrawalHistory(agentId: string): Promise<Array<{
    id: string;
    amount: number;
    method: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    requestedAt: string;
    processedAt?: string;
    completedAt?: string;
    failureReason?: string;
  }>> {
    try {
      const response = await apiService.request(`/agents/${agentId}/withdrawals`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch withdrawal history');
      }
    } catch (error) {
      console.error('Error fetching withdrawal history:', error);
      throw error;
    }
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    return `₦${amount.toLocaleString()}`;
  }

  /**
   * Calculate distance between two points
   */
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Format distance for display
   */
  formatDistance(distance: number): string {
    if (distance < 1000) {
      return `${Math.round(distance)}m`;
    } else {
      return `${(distance / 1000).toFixed(1)}km`;
    }
  }

  /**
   * Get transaction type display name
   */
  getTransactionTypeDisplay(type: string): string {
    const types = {
      'cash_in': 'Cash In',
      'cash_out': 'Cash Out',
      'coin_sale': 'Coin Sale',
      'coin_purchase': 'Coin Purchase'
    };
    return types[type as keyof typeof types] || type;
  }

  /**
   * Get transaction status color
   */
  getTransactionStatusColor(status: string): string {
    const colors = {
      'pending': 'text-oneshot-warning',
      'completed': 'text-oneshot-success',
      'cancelled': 'text-oneshot-danger',
      'disputed': 'text-oneshot-info'
    };
    return colors[status as keyof typeof colors] || 'text-oneshot-text-muted';
  }

  /**
   * Validate transaction amount
   */
  validateTransactionAmount(amount: number): {
    isValid: boolean;
    message?: string;
  } {
    if (amount < this.MIN_TRANSACTION_AMOUNT) {
      return {
        isValid: false,
        message: `Minimum transaction amount is ${this.formatCurrency(this.MIN_TRANSACTION_AMOUNT)}`
      };
    }

    if (amount > this.MAX_TRANSACTION_AMOUNT) {
      return {
        isValid: false,
        message: `Maximum transaction amount is ${this.formatCurrency(this.MAX_TRANSACTION_AMOUNT)}`
      };
    }

    return { isValid: true };
  }
}

export const agentService = new AgentService();
export default agentService;
