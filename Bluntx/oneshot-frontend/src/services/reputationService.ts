import { apiService } from './api';

export interface ReputationScore {
  userId: string;
  overallScore: number;
  trustLevel: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Very Poor';
  totalRatings: number;
  averageRating: number;
  breakdown: {
    matchPerformance: number;
    paymentReliability: number;
    communication: number;
    sportsmanship: number;
    punctuality: number;
  };
  recentActivity: {
    lastMatch: string;
    lastRating: string;
    activityLevel: 'High' | 'Medium' | 'Low';
  };
  restrictions: {
    canCreateChallenges: boolean;
    canAcceptChallenges: boolean;
    canSellItems: boolean;
    canBuyItems: boolean;
    maxChallengeAmount: number;
    cooldownPeriod: number;
  };
  badges: string[];
  warnings: number;
  strikes: number;
}

export interface Rating {
  id: string;
  fromUserId: string;
  toUserId: string;
  matchId?: string;
  transactionId?: string;
  rating: number;
  category: 'match_performance' | 'payment_reliability' | 'communication' | 'sportsmanship' | 'punctuality';
  comment?: string;
  createdAt: string;
  isVerified: boolean;
}

export interface ReputationHistory {
  date: string;
  score: number;
  change: number;
  reason: string;
  details?: string;
}

export interface ReputationSettings {
  minScoreForChallenges: number;
  minScoreForSelling: number;
  minScoreForHighValue: number;
  cooldownPeriods: {
    lowScore: number;
    veryLowScore: number;
    strikes: number;
  };
  ratingWeights: {
    matchPerformance: number;
    paymentReliability: number;
    communication: number;
    sportsmanship: number;
    punctuality: number;
  };
  autoRestrictions: {
    enabled: boolean;
    thresholds: {
      poor: number;
      veryPoor: number;
    };
  };
}

export interface ReputationAnalytics {
  totalUsers: number;
  scoreDistribution: {
    excellent: number;
    good: number;
    fair: number;
    poor: number;
    veryPoor: number;
  };
  averageScore: number;
  topPerformers: Array<{
    userId: string;
    username: string;
    score: number;
    badge: string;
  }>;
  recentActivity: {
    ratingsGiven: number;
    ratingsReceived: number;
    scoreChanges: number;
  };
  categoryBreakdown: {
    matchPerformance: number;
    paymentReliability: number;
    communication: number;
    sportsmanship: number;
    punctuality: number;
  };
}

class ReputationService {
  private baseUrl = '/api/reputation';

  // Get user reputation score
  async getUserReputation(userId: string): Promise<ReputationScore> {
    try {
      const response = await apiService.get(`${this.baseUrl}/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Get user reputation error:', error);
      throw error;
    }
  }

  // Get current user's reputation
  async getMyReputation(): Promise<ReputationScore> {
    try {
      const response = await apiService.get(`${this.baseUrl}/my-reputation`);
      return response.data;
    } catch (error) {
      console.error('Get my reputation error:', error);
      throw error;
    }
  }

  // Submit a rating
  async submitRating(ratingData: {
    toUserId: string;
    matchId?: string;
    transactionId?: string;
    rating: number;
    category: string;
    comment?: string;
  }): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/rate`, ratingData);
      return response.data;
    } catch (error) {
      console.error('Submit rating error:', error);
      throw error;
    }
  }

  // Get user's rating history
  async getRatingHistory(userId: string, limit = 20): Promise<{
    ratings: Rating[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/user/${userId}/ratings`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get rating history error:', error);
      throw error;
    }
  }

  // Get reputation history
  async getReputationHistory(userId: string, limit = 30): Promise<{
    history: ReputationHistory[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/user/${userId}/history`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get reputation history error:', error);
      throw error;
    }
  }

  // Get reputation settings (admin)
  async getReputationSettings(): Promise<ReputationSettings> {
    try {
      const response = await apiService.get(`${this.baseUrl}/settings`);
      return response.data;
    } catch (error) {
      console.error('Get reputation settings error:', error);
      throw error;
    }
  }

  // Update reputation settings (admin)
  async updateReputationSettings(settings: Partial<ReputationSettings>): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.put(`${this.baseUrl}/settings`, settings);
      return response.data;
    } catch (error) {
      console.error('Update reputation settings error:', error);
      throw error;
    }
  }

  // Get reputation analytics (admin)
  async getReputationAnalytics(): Promise<ReputationAnalytics> {
    try {
      const response = await apiService.get(`${this.baseUrl}/analytics`);
      return response.data;
    } catch (error) {
      console.error('Get reputation analytics error:', error);
      throw error;
    }
  }

  // Appeal reputation restriction
  async appealRestriction(appealData: {
    restrictionType: string;
    reason: string;
    evidence?: string;
  }): Promise<{ success: boolean; message: string; appealId: string }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/appeal`, appealData);
      return response.data;
    } catch (error) {
      console.error('Appeal restriction error:', error);
      throw error;
    }
  }

  // Get pending appeals (admin)
  async getPendingAppeals(): Promise<Array<{
    id: string;
    userId: string;
    username: string;
    restrictionType: string;
    reason: string;
    evidence?: string;
    submittedAt: string;
    status: 'pending' | 'approved' | 'rejected';
  }>> {
    try {
      const response = await apiService.get(`${this.baseUrl}/appeals/pending`);
      return response.data;
    } catch (error) {
      console.error('Get pending appeals error:', error);
      throw error;
    }
  }

  // Process appeal (admin)
  async processAppeal(appealId: string, decision: 'approve' | 'reject', adminNotes?: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/appeals/${appealId}/process`, {
        decision,
        adminNotes
      });
      return response.data;
    } catch (error) {
      console.error('Process appeal error:', error);
      throw error;
    }
  }

  // Get users with low reputation (admin)
  async getLowReputationUsers(threshold = 30): Promise<Array<{
    userId: string;
    username: string;
    email: string;
    reputationScore: number;
    trustLevel: string;
    restrictions: any;
    lastActivity: string;
    warnings: number;
    strikes: number;
  }>> {
    try {
      const response = await apiService.get(`${this.baseUrl}/low-reputation`, {
        params: { threshold }
      });
      return response.data;
    } catch (error) {
      console.error('Get low reputation users error:', error);
      throw error;
    }
  }

  // Issue warning (admin)
  async issueWarning(userId: string, reason: string, severity: 'low' | 'medium' | 'high'): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/warn`, {
        userId,
        reason,
        severity
      });
      return response.data;
    } catch (error) {
      console.error('Issue warning error:', error);
      throw error;
    }
  }

  // Issue strike (admin)
  async issueStrike(userId: string, reason: string, duration?: number): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/strike`, {
        userId,
        reason,
        duration
      });
      return response.data;
    } catch (error) {
      console.error('Issue strike error:', error);
      throw error;
    }
  }

  // Get reputation leaderboard
  async getReputationLeaderboard(limit = 50): Promise<Array<{
    rank: number;
    userId: string;
    username: string;
    reputationScore: number;
    trustLevel: string;
    badge: string;
    totalRatings: number;
  }>> {
    try {
      const response = await apiService.get(`${this.baseUrl}/leaderboard`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get reputation leaderboard error:', error);
      throw error;
    }
  }

  // Check if user can perform action
  async checkUserPermissions(userId: string, action: string): Promise<{
    allowed: boolean;
    reason?: string;
    restrictions?: any;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/permissions/${userId}`, {
        params: { action }
      });
      return response.data;
    } catch (error) {
      console.error('Check user permissions error:', error);
      throw error;
    }
  }

  // Utility functions
  getTrustLevelColor(trustLevel: string): string {
    switch (trustLevel) {
      case 'Excellent': return 'text-green-500';
      case 'Good': return 'text-blue-500';
      case 'Fair': return 'text-yellow-500';
      case 'Poor': return 'text-orange-500';
      case 'Very Poor': return 'text-red-500';
      default: return 'text-gray-500';
    }
  }

  getTrustLevelBadge(trustLevel: string): string {
    switch (trustLevel) {
      case 'Excellent': return '🏆';
      case 'Good': return '⭐';
      case 'Fair': return '👍';
      case 'Poor': return '⚠️';
      case 'Very Poor': return '🚫';
      default: return '❓';
    }
  }

  formatScore(score: number): string {
    return score.toFixed(1);
  }

  getScoreColor(score: number): string {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-blue-500';
    if (score >= 40) return 'text-yellow-500';
    if (score >= 20) return 'text-orange-500';
    return 'text-red-500';
  }

  getRestrictionMessage(restrictions: any): string {
    const messages = [];
    
    if (!restrictions.canCreateChallenges) {
      messages.push('Cannot create challenges');
    }
    if (!restrictions.canAcceptChallenges) {
      messages.push('Cannot accept challenges');
    }
    if (!restrictions.canSellItems) {
      messages.push('Cannot sell items');
    }
    if (!restrictions.canBuyItems) {
      messages.push('Cannot buy items');
    }
    if (restrictions.maxChallengeAmount > 0) {
      messages.push(`Challenge amount limited to ₦${restrictions.maxChallengeAmount}`);
    }
    if (restrictions.cooldownPeriod > 0) {
      messages.push(`${restrictions.cooldownPeriod}h cooldown period`);
    }

    return messages.length > 0 ? messages.join(', ') : 'No restrictions';
  }
}

export const reputationService = new ReputationService();

