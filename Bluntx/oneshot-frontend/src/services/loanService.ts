import { apiService } from './api';

export interface LoanRequest {
  id: string;
  userId: string;
  amount: number; // in kobo
  purpose: 'insufficient_balance' | 'emergency' | 'tournament_entry' | 'challenge_stake' | 'other';
  reason?: string;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'repaid' | 'overdue';
  interestRate: number; // 10% default
  feeAmount: number; // 10% of loan amount
  totalAmount: number; // amount + fee
  requestedAt: string;
  approvedAt?: string;
  dueDate?: string;
  repaidAt?: string;
  approvedBy?: string;
  rejectionReason?: string;
  repaymentMethod?: 'automatic' | 'manual';
  autoRepaySource?: 'wallet' | 'bank_account' | 'agent';
}

export interface LoanRepayment {
  id: string;
  loanId: string;
  amount: number;
  paymentMethod: 'wallet' | 'bank_transfer' | 'agent_cash' | 'automatic';
  transactionId?: string;
  repaidAt: string;
  notes?: string;
}

export interface LoanEligibility {
  isEligible: boolean;
  maxLoanAmount: number;
  currentLoanAmount: number;
  availableCredit: number;
  creditScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  factors: {
    accountAge: number;
    paymentHistory: number;
    matchHistory: number;
    currentBalance: number;
    recentActivity: number;
  };
  restrictions: string[];
  recommendations: string[];
}

export interface LoanSettings {
  maxLoanAmount: number; // Maximum loan amount per user
  minLoanAmount: number; // Minimum loan amount
  interestRate: number; // Default interest rate (10%)
  feeRate: number; // Fee rate (10%)
  maxLoanDuration: number; // Maximum loan duration in days
  autoApprovalThreshold: number; // Amount below which loans are auto-approved
  creditScoreThreshold: number; // Minimum credit score for loan approval
  maxActiveLoans: number; // Maximum number of active loans per user
  gracePeriod: number; // Grace period in days before late fees
  lateFeeRate: number; // Late fee rate
  repaymentMethods: string[]; // Available repayment methods
}

export interface LoanStats {
  totalLoans: number;
  activeLoans: number;
  repaidLoans: number;
  overdueLoans: number;
  totalLoanAmount: number;
  totalRepaidAmount: number;
  totalOutstandingAmount: number;
  averageLoanAmount: number;
  averageRepaymentTime: number; // in days
  defaultRate: number; // percentage
  approvalRate: number; // percentage
  monthlyStats: Array<{
    month: string;
    loansIssued: number;
    loansRepaid: number;
    totalAmount: number;
    totalRepaid: number;
  }>;
}

class LoanService {
  private readonly DEFAULT_SETTINGS: LoanSettings = {
    maxLoanAmount: 100000, // ₦1,000 max loan
    minLoanAmount: 1000, // ₦10 min loan
    interestRate: 0.10, // 10% interest
    feeRate: 0.10, // 10% fee
    maxLoanDuration: 30, // 30 days max
    autoApprovalThreshold: 5000, // ₦50 auto-approval
    creditScoreThreshold: 60, // 60/100 minimum credit score
    maxActiveLoans: 1, // 1 active loan at a time
    gracePeriod: 3, // 3 days grace period
    lateFeeRate: 0.05, // 5% late fee
    repaymentMethods: ['wallet', 'bank_transfer', 'agent_cash', 'automatic']
  };

  /**
   * Check loan eligibility for user
   */
  async checkLoanEligibility(): Promise<LoanEligibility> {
    try {
      const response = await apiService.request('/loans/eligibility');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to check loan eligibility');
      }
    } catch (error) {
      console.error('Error checking loan eligibility:', error);
      throw error;
    }
  }

  /**
   * Request a loan
   */
  async requestLoan(loanData: {
    amount: number;
    purpose: string;
    reason?: string;
    repaymentMethod?: string;
  }): Promise<{
    success: boolean;
    loanId?: string;
    message?: string;
  }> {
    try {
      const feeAmount = Math.round(loanData.amount * this.DEFAULT_SETTINGS.feeRate);
      const totalAmount = loanData.amount + feeAmount;

      const response = await apiService.request('/loans/request', {
        method: 'POST',
        body: JSON.stringify({
          ...loanData,
          feeAmount,
          totalAmount,
          interestRate: this.DEFAULT_SETTINGS.interestRate
        })
      });

      return response;
    } catch (error) {
      console.error('Error requesting loan:', error);
      throw error;
    }
  }

  /**
   * Get user's loan history
   */
  async getUserLoans(
    filters?: {
      status?: string;
      startDate?: string;
      endDate?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    loans: LoanRequest[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/loans/user?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch user loans');
      }
    } catch (error) {
      console.error('Error fetching user loans:', error);
      throw error;
    }
  }

  /**
   * Get loan details
   */
  async getLoanDetails(loanId: string): Promise<LoanRequest> {
    try {
      const response = await apiService.request(`/loans/${loanId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch loan details');
      }
    } catch (error) {
      console.error('Error fetching loan details:', error);
      throw error;
    }
  }

  /**
   * Repay loan
   */
  async repayLoan(
    loanId: string,
    repaymentData: {
      amount: number;
      paymentMethod: string;
      notes?: string;
    }
  ): Promise<{
    success: boolean;
    repaymentId?: string;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/loans/${loanId}/repay`, {
        method: 'POST',
        body: JSON.stringify(repaymentData)
      });

      return response;
    } catch (error) {
      console.error('Error repaying loan:', error);
      throw error;
    }
  }

  /**
   * Get loan repayments
   */
  async getLoanRepayments(loanId: string): Promise<LoanRepayment[]> {
    try {
      const response = await apiService.request(`/loans/${loanId}/repayments`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch loan repayments');
      }
    } catch (error) {
      console.error('Error fetching loan repayments:', error);
      throw error;
    }
  }

  /**
   * Calculate loan details
   */
  calculateLoanDetails(amount: number): {
    loanAmount: number;
    feeAmount: number;
    totalAmount: number;
    interestRate: number;
    feeRate: number;
  } {
    const feeAmount = Math.round(amount * this.DEFAULT_SETTINGS.feeRate);
    const totalAmount = amount + feeAmount;

    return {
      loanAmount: amount,
      feeAmount,
      totalAmount,
      interestRate: this.DEFAULT_SETTINGS.interestRate,
      feeRate: this.DEFAULT_SETTINGS.feeRate
    };
  }

  /**
   * Check if user can request loan
   */
  async canRequestLoan(amount: number): Promise<{
    canRequest: boolean;
    reason?: string;
    maxAmount?: number;
  }> {
    try {
      const eligibility = await this.checkLoanEligibility();
      
      if (!eligibility.isEligible) {
        return {
          canRequest: false,
          reason: 'You are not eligible for a loan at this time'
        };
      }

      if (amount > eligibility.maxLoanAmount) {
        return {
          canRequest: false,
          reason: `Maximum loan amount is ${this.formatCurrency(eligibility.maxLoanAmount)}`,
          maxAmount: eligibility.maxLoanAmount
        };
      }

      if (amount < this.DEFAULT_SETTINGS.minLoanAmount) {
        return {
          canRequest: false,
          reason: `Minimum loan amount is ${this.formatCurrency(this.DEFAULT_SETTINGS.minLoanAmount)}`
        };
      }

      if (eligibility.currentLoanAmount > 0) {
        return {
          canRequest: false,
          reason: 'You already have an active loan'
        };
      }

      return { canRequest: true };
    } catch (error) {
      console.error('Error checking loan request eligibility:', error);
      return {
        canRequest: false,
        reason: 'Unable to verify loan eligibility'
      };
    }
  }

  /**
   * Get loan settings
   */
  async getLoanSettings(): Promise<LoanSettings> {
    try {
      const response = await apiService.request('/loans/settings');
      
      if (response.success) {
        return response.data;
      } else {
        return this.DEFAULT_SETTINGS;
      }
    } catch (error) {
      console.error('Error fetching loan settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Get loan statistics
   */
  async getLoanStats(): Promise<LoanStats> {
    try {
      const response = await apiService.request('/loans/stats');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch loan statistics');
      }
    } catch (error) {
      console.error('Error fetching loan statistics:', error);
      throw error;
    }
  }

  /**
   * Update loan settings (admin only)
   */
  async updateLoanSettings(settings: Partial<LoanSettings>): Promise<boolean> {
    try {
      const response = await apiService.request('/loans/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });

      return response.success;
    } catch (error) {
      console.error('Error updating loan settings:', error);
      throw error;
    }
  }

  /**
   * Approve loan (admin only)
   */
  async approveLoan(
    loanId: string,
    approvalData: {
      approved: boolean;
      notes?: string;
      dueDate?: string;
    }
  ): Promise<boolean> {
    try {
      const response = await apiService.request(`/loans/${loanId}/approve`, {
        method: 'PUT',
        body: JSON.stringify(approvalData)
      });

      return response.success;
    } catch (error) {
      console.error('Error approving loan:', error);
      throw error;
    }
  }

  /**
   * Get pending loans (admin only)
   */
  async getPendingLoans(): Promise<LoanRequest[]> {
    try {
      const response = await apiService.request('/loans/pending');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch pending loans');
      }
    } catch (error) {
      console.error('Error fetching pending loans:', error);
      throw error;
    }
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    return `₦${(amount / 100).toLocaleString()}`;
  }

  /**
   * Get loan status color
   */
  getLoanStatusColor(status: string): string {
    const colors = {
      'pending': 'text-oneshot-warning',
      'approved': 'text-oneshot-info',
      'rejected': 'text-oneshot-danger',
      'active': 'text-oneshot-success',
      'repaid': 'text-oneshot-primary',
      'overdue': 'text-oneshot-danger'
    };
    return colors[status as keyof typeof colors] || 'text-oneshot-text-muted';
  }

  /**
   * Get loan status badge variant
   */
  getLoanStatusBadgeVariant(status: string): 'default' | 'primary' | 'warning' | 'success' | 'danger' {
    const variants = {
      'pending': 'warning' as const,
      'approved': 'info' as const,
      'rejected': 'danger' as const,
      'active': 'success' as const,
      'repaid': 'primary' as const,
      'overdue': 'danger' as const
    };
    return variants[status as keyof typeof variants] || 'default';
  }

  /**
   * Get risk level color
   */
  getRiskLevelColor(riskLevel: string): string {
    const colors = {
      'low': 'text-oneshot-success',
      'medium': 'text-oneshot-warning',
      'high': 'text-oneshot-danger'
    };
    return colors[riskLevel as keyof typeof colors] || 'text-oneshot-text-muted';
  }

  /**
   * Get loan purpose display name
   */
  getLoanPurposeDisplay(purpose: string): string {
    const purposes = {
      'insufficient_balance': 'Insufficient Balance',
      'emergency': 'Emergency',
      'tournament_entry': 'Tournament Entry',
      'challenge_stake': 'Challenge Stake',
      'other': 'Other'
    };
    return purposes[purpose as keyof typeof purposes] || purpose;
  }

  /**
   * Calculate days until due
   */
  getDaysUntilDue(dueDate: string): number {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  /**
   * Check if loan is overdue
   */
  isLoanOverdue(dueDate: string): boolean {
    return this.getDaysUntilDue(dueDate) === 0 && new Date(dueDate) < new Date();
  }

  /**
   * Get loan purpose options
   */
  getLoanPurposeOptions(): Array<{
    value: string;
    label: string;
    description: string;
  }> {
    return [
      {
        value: 'insufficient_balance',
        label: 'Insufficient Balance',
        description: 'Need coins to complete a match or challenge'
      },
      {
        value: 'emergency',
        label: 'Emergency',
        description: 'Urgent financial need'
      },
      {
        value: 'tournament_entry',
        label: 'Tournament Entry',
        description: 'Need coins to enter a tournament'
      },
      {
        value: 'challenge_stake',
        label: 'Challenge Stake',
        description: 'Need coins to accept a challenge'
      },
      {
        value: 'other',
        label: 'Other',
        description: 'Other valid reason'
      }
    ];
  }

  /**
   * Get repayment method options
   */
  getRepaymentMethodOptions(): Array<{
    value: string;
    label: string;
    description: string;
  }> {
    return [
      {
        value: 'wallet',
        label: 'Wallet Balance',
        description: 'Repay from your wallet balance'
      },
      {
        value: 'bank_transfer',
        label: 'Bank Transfer',
        description: 'Transfer from your bank account'
      },
      {
        value: 'agent_cash',
        label: 'Agent Cash',
        description: 'Pay through an agent'
      },
      {
        value: 'automatic',
        label: 'Automatic',
        description: 'Automatic repayment when you have sufficient balance'
      }
    ];
  }
}

export const loanService = new LoanService();
export default loanService;
