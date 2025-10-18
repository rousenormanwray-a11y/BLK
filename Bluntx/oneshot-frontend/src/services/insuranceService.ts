import { apiService } from './api';

export interface InsurancePolicy {
  id: string;
  userId: string;
  matchId: string;
  coveragePercentage: number; // 10-90%
  premiumAmount: number; // in kobo
  stakeAmount: number; // in kobo
  status: 'active' | 'claimed' | 'expired' | 'cancelled';
  createdAt: string;
  expiresAt: string;
  claimedAt?: string;
  claimAmount?: number;
  claimReason?: string;
  claimStatus?: 'pending' | 'approved' | 'rejected';
  claimNotes?: string;
}

export interface InsuranceClaim {
  id: string;
  policyId: string;
  userId: string;
  matchId: string;
  claimAmount: number;
  claimReason: string;
  evidence: string[]; // URLs to evidence files
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
  payoutAmount?: number;
  payoutDate?: string;
  rejectionReason?: string;
}

export interface InsuranceSettings {
  minCoveragePercentage: number; // 10%
  maxCoveragePercentage: number; // 90%
  basePremiumRate: number; // Base rate for premium calculation
  riskMultipliers: {
    highStake: number; // Multiplier for high stake matches
    newUser: number; // Multiplier for new users
    frequentClaims: number; // Multiplier for users with frequent claims
    venueRisk: number; // Multiplier based on venue risk rating
  };
  maxClaimAmount: number; // Maximum claim amount per policy
  claimProcessingFee: number; // Fee for processing claims
  autoApprovalThreshold: number; // Amount below which claims are auto-approved
  claimTimeLimit: number; // Hours after match completion to file claim
  payoutTimeLimit: number; // Hours to process approved claims
}

export interface InsuranceStats {
  totalPolicies: number;
  activePolicies: number;
  totalClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  totalPremiums: number;
  totalPayouts: number;
  averageClaimAmount: number;
  claimApprovalRate: number;
  averageProcessingTime: number; // in hours
  topClaimReasons: Array<{
    reason: string;
    count: number;
    percentage: number;
  }>;
  monthlyStats: Array<{
    month: string;
    policies: number;
    claims: number;
    premiums: number;
    payouts: number;
  }>;
}

export interface RiskAssessment {
  userId: string;
  riskScore: number; // 0-100
  riskLevel: 'low' | 'medium' | 'high';
  factors: {
    accountAge: number;
    claimHistory: number;
    matchHistory: number;
    venueHistory: number;
    paymentHistory: number;
  };
  recommendations: string[];
  premiumMultiplier: number;
}

class InsuranceService {
  private readonly DEFAULT_SETTINGS: InsuranceSettings = {
    minCoveragePercentage: 10,
    maxCoveragePercentage: 90,
    basePremiumRate: 0.05, // 5% base rate
    riskMultipliers: {
      highStake: 1.5, // 50% increase for high stake matches
      newUser: 1.2, // 20% increase for new users
      frequentClaims: 2.0, // 100% increase for frequent claimers
      venueRisk: 1.3 // 30% increase for high-risk venues
    },
    maxClaimAmount: 1000000, // ₦10,000 max claim
    claimProcessingFee: 500, // ₦5 processing fee
    autoApprovalThreshold: 5000, // ₦50 auto-approval threshold
    claimTimeLimit: 24, // 24 hours to file claim
    payoutTimeLimit: 48 // 48 hours to process payout
  };

  /**
   * Calculate insurance premium for a match
   */
  calculatePremium(
    stakeAmount: number,
    coveragePercentage: number,
    riskAssessment?: RiskAssessment
  ): {
    premiumAmount: number;
    coverageAmount: number;
    riskMultiplier: number;
    breakdown: {
      basePremium: number;
      riskAdjustment: number;
      totalPremium: number;
    };
  } {
    const coverageAmount = Math.round(stakeAmount * (coveragePercentage / 100));
    const basePremium = Math.round(stakeAmount * this.DEFAULT_SETTINGS.basePremiumRate);
    
    let riskMultiplier = 1.0;
    if (riskAssessment) {
      riskMultiplier = riskAssessment.premiumMultiplier;
    }

    const riskAdjustment = Math.round(basePremium * (riskMultiplier - 1));
    const totalPremium = basePremium + riskAdjustment;

    return {
      premiumAmount: totalPremium,
      coverageAmount,
      riskMultiplier,
      breakdown: {
        basePremium,
        riskAdjustment,
        totalPremium
      }
    };
  }

  /**
   * Purchase insurance for a match
   */
  async purchaseInsurance(
    matchId: string,
    coveragePercentage: number,
    stakeAmount: number
  ): Promise<{
    success: boolean;
    policyId?: string;
    premiumAmount?: number;
    message?: string;
  }> {
    try {
      const premiumCalculation = this.calculatePremium(stakeAmount, coveragePercentage);
      
      const response = await apiService.request('/insurance/purchase', {
        method: 'POST',
        body: JSON.stringify({
          matchId,
          coveragePercentage,
          stakeAmount,
          premiumAmount: premiumCalculation.premiumAmount
        })
      });

      return response;
    } catch (error) {
      console.error('Error purchasing insurance:', error);
      throw error;
    }
  }

  /**
   * Get user's insurance policies
   */
  async getUserPolicies(
    filters?: {
      status?: string;
      startDate?: string;
      endDate?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    policies: InsurancePolicy[];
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

      const response = await apiService.request(`/insurance/policies?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch policies');
      }
    } catch (error) {
      console.error('Error fetching user policies:', error);
      throw error;
    }
  }

  /**
   * File an insurance claim
   */
  async fileClaim(
    policyId: string,
    claimData: {
      claimReason: string;
      evidence: string[];
      claimAmount: number;
    }
  ): Promise<{
    success: boolean;
    claimId?: string;
    message?: string;
  }> {
    try {
      const response = await apiService.request('/insurance/claims', {
        method: 'POST',
        body: JSON.stringify({
          policyId,
          ...claimData
        })
      });

      return response;
    } catch (error) {
      console.error('Error filing claim:', error);
      throw error;
    }
  }

  /**
   * Get user's insurance claims
   */
  async getUserClaims(
    filters?: {
      status?: string;
      startDate?: string;
      endDate?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    claims: InsuranceClaim[];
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

      const response = await apiService.request(`/insurance/claims?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch claims');
      }
    } catch (error) {
      console.error('Error fetching user claims:', error);
      throw error;
    }
  }

  /**
   * Get insurance statistics
   */
  async getInsuranceStats(): Promise<InsuranceStats> {
    try {
      const response = await apiService.request('/insurance/stats');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch insurance stats');
      }
    } catch (error) {
      console.error('Error fetching insurance stats:', error);
      throw error;
    }
  }

  /**
   * Get risk assessment for user
   */
  async getRiskAssessment(userId?: string): Promise<RiskAssessment> {
    try {
      const response = await apiService.request(`/insurance/risk-assessment${userId ? `?user_id=${userId}` : ''}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch risk assessment');
      }
    } catch (error) {
      console.error('Error fetching risk assessment:', error);
      throw error;
    }
  }

  /**
   * Get insurance settings
   */
  async getInsuranceSettings(): Promise<InsuranceSettings> {
    try {
      const response = await apiService.request('/insurance/settings');
      
      if (response.success) {
        return response.data;
      } else {
        return this.DEFAULT_SETTINGS;
      }
    } catch (error) {
      console.error('Error fetching insurance settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Update insurance settings (admin only)
   */
  async updateInsuranceSettings(settings: Partial<InsuranceSettings>): Promise<boolean> {
    try {
      const response = await apiService.request('/insurance/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });

      return response.success;
    } catch (error) {
      console.error('Error updating insurance settings:', error);
      throw error;
    }
  }

  /**
   * Process insurance claim (admin only)
   */
  async processClaim(
    claimId: string,
    action: 'approve' | 'reject',
    notes: string,
    payoutAmount?: number
  ): Promise<boolean> {
    try {
      const response = await apiService.request(`/insurance/claims/${claimId}/process`, {
        method: 'PUT',
        body: JSON.stringify({
          action,
          notes,
          payoutAmount
        })
      });

      return response.success;
    } catch (error) {
      console.error('Error processing claim:', error);
      throw error;
    }
  }

  /**
   * Get pending claims (admin only)
   */
  async getPendingClaims(): Promise<InsuranceClaim[]> {
    try {
      const response = await apiService.request('/insurance/claims/pending');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch pending claims');
      }
    } catch (error) {
      console.error('Error fetching pending claims:', error);
      throw error;
    }
  }

  /**
   * Cancel insurance policy
   */
  async cancelPolicy(policyId: string, reason?: string): Promise<boolean> {
    try {
      const response = await apiService.request(`/insurance/policies/${policyId}/cancel`, {
        method: 'PUT',
        body: JSON.stringify({ reason })
      });

      return response.success;
    } catch (error) {
      console.error('Error cancelling policy:', error);
      throw error;
    }
  }

  /**
   * Check if user can purchase insurance for a match
   */
  async canPurchaseInsurance(matchId: string): Promise<{
    canPurchase: boolean;
    reason?: string;
    maxCoverage?: number;
  }> {
    try {
      const response = await apiService.request(`/insurance/can-purchase/${matchId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to check insurance eligibility');
      }
    } catch (error) {
      console.error('Error checking insurance eligibility:', error);
      throw error;
    }
  }

  /**
   * Get insurance coverage options for a match
   */
  async getCoverageOptions(matchId: string, stakeAmount: number): Promise<Array<{
    coveragePercentage: number;
    premiumAmount: number;
    coverageAmount: number;
    riskMultiplier: number;
  }>> {
    try {
      const riskAssessment = await this.getRiskAssessment();
      const options = [];

      for (let coverage = 10; coverage <= 90; coverage += 10) {
        const calculation = this.calculatePremium(stakeAmount, coverage, riskAssessment);
        options.push({
          coveragePercentage: coverage,
          premiumAmount: calculation.premiumAmount,
          coverageAmount: calculation.coverageAmount,
          riskMultiplier: calculation.riskMultiplier
        });
      }

      return options;
    } catch (error) {
      console.error('Error getting coverage options:', error);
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
   * Get policy status color
   */
  getPolicyStatusColor(status: string): string {
    const colors = {
      'active': 'text-oneshot-success',
      'claimed': 'text-oneshot-info',
      'expired': 'text-oneshot-warning',
      'cancelled': 'text-oneshot-danger'
    };
    return colors[status as keyof typeof colors] || 'text-oneshot-text-muted';
  }

  /**
   * Get claim status color
   */
  getClaimStatusColor(status: string): string {
    const colors = {
      'pending': 'text-oneshot-warning',
      'under_review': 'text-oneshot-info',
      'approved': 'text-oneshot-success',
      'rejected': 'text-oneshot-danger'
    };
    return colors[status as keyof typeof colors] || 'text-oneshot-text-muted';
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
   * Calculate time remaining for claim filing
   */
  getTimeRemainingForClaim(matchEndTime: string): {
    hoursRemaining: number;
    canFileClaim: boolean;
    message: string;
  } {
    const matchEnd = new Date(matchEndTime);
    const now = new Date();
    const timeLimit = this.DEFAULT_SETTINGS.claimTimeLimit;
    
    const hoursRemaining = Math.max(0, timeLimit - ((now.getTime() - matchEnd.getTime()) / (1000 * 60 * 60)));
    const canFileClaim = hoursRemaining > 0;
    
    let message = '';
    if (canFileClaim) {
      message = `${Math.ceil(hoursRemaining)} hours remaining to file claim`;
    } else {
      message = 'Claim filing period has expired';
    }

    return {
      hoursRemaining,
      canFileClaim,
      message
    };
  }

  /**
   * Get common claim reasons
   */
  getCommonClaimReasons(): Array<{
    id: string;
    reason: string;
    description: string;
  }> {
    return [
      {
        id: 'opponent_no_show',
        reason: 'Opponent No-Show',
        description: 'Opponent failed to show up for the match'
      },
      {
        id: 'equipment_failure',
        reason: 'Equipment Failure',
        description: 'Pool table or equipment malfunction during match'
      },
      {
        id: 'venue_closure',
        reason: 'Venue Closure',
        description: 'Venue closed unexpectedly during match'
      },
      {
        id: 'dispute_resolution',
        reason: 'Match Dispute',
        description: 'Unresolved dispute during match'
      },
      {
        id: 'technical_issues',
        reason: 'Technical Issues',
        description: 'App or system technical problems'
      },
      {
        id: 'other',
        reason: 'Other',
        description: 'Other valid reason not listed'
      }
    ];
  }
}

export const insuranceService = new InsuranceService();
export default insuranceService;
