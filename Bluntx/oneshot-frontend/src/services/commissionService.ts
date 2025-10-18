import { apiService } from './api';

export interface CommissionTransaction {
  id: string;
  venueId: string;
  venueName: string;
  matchId: string;
  stakeAmount: number;
  commissionRate: number;
  commissionAmount: number;
  platformFee: number;
  winnerPayout: number;
  status: 'pending' | 'processed' | 'paid' | 'disputed';
  createdAt: string;
  processedAt?: string;
  paidAt?: string;
  payoutMethod: 'bank_transfer' | 'mobile_money' | 'cash';
  payoutDetails?: {
    accountNumber?: string;
    bankName?: string;
    accountName?: string;
    phoneNumber?: string;
    provider?: string;
  };
}

export interface VenueEarnings {
  venueId: string;
  venueName: string;
  totalEarnings: number;
  pendingEarnings: number;
  paidEarnings: number;
  totalMatches: number;
  totalStake: number;
  averageCommission: number;
  commissionRate: number;
  lastPayout?: string;
  nextPayout?: string;
  payoutFrequency: 'weekly' | 'monthly';
  isFeatured: boolean;
  featuredUntil?: string;
  featuredCost: number;
}

export interface PayoutSchedule {
  id: string;
  venueId: string;
  venueName: string;
  scheduledDate: string;
  amount: number;
  status: 'scheduled' | 'processing' | 'completed' | 'failed';
  transactions: CommissionTransaction[];
  payoutMethod: string;
  createdAt: string;
  processedAt?: string;
  completedAt?: string;
  failureReason?: string;
}

export interface CommissionStats {
  totalVenues: number;
  activeVenues: number;
  totalCommissions: number;
  pendingPayouts: number;
  totalPaid: number;
  averageCommissionRate: number;
  topEarningVenues: Array<{
    venueId: string;
    venueName: string;
    totalEarnings: number;
    matchCount: number;
  }>;
  weeklyTrends: Array<{
    week: string;
    totalCommissions: number;
    venueCount: number;
    averageEarnings: number;
  }>;
}

class CommissionService {
  private readonly DEFAULT_COMMISSION_RATE = 0.10; // 10%
  private readonly PLATFORM_FEE_RATE = 0.10; // 10%
  private readonly FEATURED_LISTING_COST = 10000; // ₦10,000 per week

  /**
   * Calculate commission breakdown for a match
   */
  calculateCommissionBreakdown(stakeAmount: number, commissionRate?: number): {
    stakeAmount: number;
    commissionAmount: number;
    platformFee: number;
    winnerPayout: number;
    totalFees: number;
  } {
    const rate = commissionRate || this.DEFAULT_COMMISSION_RATE;
    const commissionAmount = stakeAmount * rate;
    const platformFee = stakeAmount * this.PLATFORM_FEE_RATE;
    const totalFees = commissionAmount + platformFee;
    const winnerPayout = stakeAmount - totalFees;

    return {
      stakeAmount,
      commissionAmount: Math.round(commissionAmount),
      platformFee: Math.round(platformFee),
      winnerPayout: Math.round(winnerPayout),
      totalFees: Math.round(totalFees)
    };
  }

  /**
   * Process commission for a completed match
   */
  async processMatchCommission(matchData: {
    matchId: string;
    venueId: string;
    stakeAmount: number;
    winnerId: string;
    commissionRate?: number;
  }): Promise<CommissionTransaction> {
    try {
      const breakdown = this.calculateCommissionBreakdown(
        matchData.stakeAmount,
        matchData.commissionRate
      );

      const response = await apiService.request('/commission/process-match', {
        method: 'POST',
        body: JSON.stringify({
          matchId: matchData.matchId,
          venueId: matchData.venueId,
          stakeAmount: matchData.stakeAmount,
          winnerId: matchData.winnerId,
          commissionAmount: breakdown.commissionAmount,
          platformFee: breakdown.platformFee,
          winnerPayout: breakdown.winnerPayout,
          commissionRate: matchData.commissionRate || this.DEFAULT_COMMISSION_RATE
        })
      });

      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to process commission');
      }
    } catch (error) {
      console.error('Commission processing error:', error);
      throw error;
    }
  }

  /**
   * Get venue earnings summary
   */
  async getVenueEarnings(venueId: string): Promise<VenueEarnings> {
    try {
      const response = await apiService.request(`/commission/venue-earnings/${venueId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch venue earnings');
      }
    } catch (error) {
      console.error('Venue earnings error:', error);
      throw error;
    }
  }

  /**
   * Get all venue earnings (admin)
   */
  async getAllVenueEarnings(): Promise<VenueEarnings[]> {
    try {
      const response = await apiService.request('/commission/venue-earnings');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch venue earnings');
      }
    } catch (error) {
      console.error('All venue earnings error:', error);
      throw error;
    }
  }

  /**
   * Get commission transactions for a venue
   */
  async getVenueTransactions(
    venueId: string,
    filters?: {
      status?: string;
      startDate?: string;
      endDate?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    transactions: CommissionTransaction[];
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

      const response = await apiService.request(
        `/commission/venue-transactions/${venueId}?${params.toString()}`
      );
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch transactions');
      }
    } catch (error) {
      console.error('Venue transactions error:', error);
      throw error;
    }
  }

  /**
   * Get payout schedule
   */
  async getPayoutSchedule(venueId?: string): Promise<PayoutSchedule[]> {
    try {
      const endpoint = venueId 
        ? `/commission/payout-schedule/${venueId}`
        : '/commission/payout-schedule';
      
      const response = await apiService.request(endpoint);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch payout schedule');
      }
    } catch (error) {
      console.error('Payout schedule error:', error);
      throw error;
    }
  }

  /**
   * Process weekly payouts
   */
  async processWeeklyPayouts(): Promise<{
    processed: number;
    totalAmount: number;
    failed: number;
    errors: string[];
  }> {
    try {
      const response = await apiService.request('/commission/process-weekly-payouts', {
        method: 'POST'
      });
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to process payouts');
      }
    } catch (error) {
      console.error('Weekly payouts error:', error);
      throw error;
    }
  }

  /**
   * Update venue payout details
   */
  async updatePayoutDetails(
    venueId: string,
    payoutDetails: {
      method: 'bank_transfer' | 'mobile_money' | 'cash';
      accountNumber?: string;
      bankName?: string;
      accountName?: string;
      phoneNumber?: string;
      provider?: string;
    }
  ): Promise<boolean> {
    try {
      const response = await apiService.request(`/commission/venue-payout-details/${venueId}`, {
        method: 'PUT',
        body: JSON.stringify(payoutDetails)
      });
      
      return response.success;
    } catch (error) {
      console.error('Payout details update error:', error);
      throw error;
    }
  }

  /**
   * Purchase featured listing
   */
  async purchaseFeaturedListing(
    venueId: string,
    duration: number, // in weeks
    paymentMethod: string
  ): Promise<{
    success: boolean;
    transactionId?: string;
    featuredUntil?: string;
    cost?: number;
  }> {
    try {
      const cost = this.FEATURED_LISTING_COST * duration;
      
      const response = await apiService.request('/commission/purchase-featured-listing', {
        method: 'POST',
        body: JSON.stringify({
          venueId,
          duration,
          cost,
          paymentMethod
        })
      });
      
      if (response.success) {
        return {
          success: true,
          transactionId: response.data.transactionId,
          featuredUntil: response.data.featuredUntil,
          cost
        };
      } else {
        throw new Error(response.message || 'Failed to purchase featured listing');
      }
    } catch (error) {
      console.error('Featured listing purchase error:', error);
      throw error;
    }
  }

  /**
   * Get commission statistics (admin)
   */
  async getCommissionStats(): Promise<CommissionStats> {
    try {
      const response = await apiService.request('/commission/stats');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch commission stats');
      }
    } catch (error) {
      console.error('Commission stats error:', error);
      throw error;
    }
  }

  /**
   * Get pending payouts (admin)
   */
  async getPendingPayouts(): Promise<{
    venues: Array<{
      venueId: string;
      venueName: string;
      pendingAmount: number;
      transactionCount: number;
      lastPayout?: string;
    }>;
    totalPending: number;
    totalVenues: number;
  }> {
    try {
      const response = await apiService.request('/commission/pending-payouts');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch pending payouts');
      }
    } catch (error) {
      console.error('Pending payouts error:', error);
      throw error;
    }
  }

  /**
   * Mark payout as completed
   */
  async markPayoutCompleted(
    payoutId: string,
    transactionReference?: string
  ): Promise<boolean> {
    try {
      const response = await apiService.request(`/commission/payout-completed/${payoutId}`, {
        method: 'PUT',
        body: JSON.stringify({
          transactionReference
        })
      });
      
      return response.success;
    } catch (error) {
      console.error('Mark payout completed error:', error);
      throw error;
    }
  }

  /**
   * Get commission breakdown for display
   */
  getCommissionBreakdownDisplay(stakeAmount: number, commissionRate?: number): {
    breakdown: ReturnType<typeof this.calculateCommissionBreakdown>;
    display: {
      stake: string;
      commission: string;
      platformFee: string;
      winnerPayout: string;
      totalFees: string;
    };
  } {
    const breakdown = this.calculateCommissionBreakdown(stakeAmount, commissionRate);
    
    return {
      breakdown,
      display: {
        stake: `₦${breakdown.stakeAmount.toLocaleString()}`,
        commission: `₦${breakdown.commissionAmount.toLocaleString()}`,
        platformFee: `₦${breakdown.platformFee.toLocaleString()}`,
        winnerPayout: `₦${breakdown.winnerPayout.toLocaleString()}`,
        totalFees: `₦${breakdown.totalFees.toLocaleString()}`
      }
    };
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    return `₦${amount.toLocaleString()}`;
  }

  /**
   * Calculate featured listing cost
   */
  calculateFeaturedListingCost(duration: number): number {
    return this.FEATURED_LISTING_COST * duration;
  }

  /**
   * Get payout frequency options
   */
  getPayoutFrequencies(): Array<{
    value: 'weekly' | 'monthly';
    label: string;
    description: string;
  }> {
    return [
      {
        value: 'weekly',
        label: 'Weekly',
        description: 'Payouts every Monday'
      },
      {
        value: 'monthly',
        label: 'Monthly',
        description: 'Payouts on the 1st of each month'
      }
    ];
  }

  /**
   * Get payout method options
   */
  getPayoutMethods(): Array<{
    value: 'bank_transfer' | 'mobile_money' | 'cash';
    label: string;
    description: string;
    icon: string;
  }> {
    return [
      {
        value: 'bank_transfer',
        label: 'Bank Transfer',
        description: 'Direct transfer to bank account',
        icon: '🏦'
      },
      {
        value: 'mobile_money',
        label: 'Mobile Money',
        description: 'Transfer to mobile wallet',
        icon: '📱'
      },
      {
        value: 'cash',
        label: 'Cash Pickup',
        description: 'Collect cash at venue',
        icon: '💵'
      }
    ];
  }
}

export const commissionService = new CommissionService();
export default commissionService;
