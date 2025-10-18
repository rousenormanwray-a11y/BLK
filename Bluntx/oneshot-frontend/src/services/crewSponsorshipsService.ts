import { apiService } from './api';

export interface CrewSponsorship {
  id: string;
  crewId: string;
  crewName: string;
  crewAvatar?: string;
  brandId: string;
  brandName: string;
  brandLogo?: string;
  brandWebsite?: string;
  title: string;
  description: string;
  category: 'gaming' | 'sports' | 'lifestyle' | 'tech' | 'food' | 'fashion' | 'other';
  type: 'banner' | 'video' | 'product_placement' | 'event' | 'social_media' | 'other';
  budget: number; // Total budget in kobo
  crewShare: number; // 70% of budget
  platformShare: number; // 30% of budget
  duration: number; // Duration in days
  startDate: string;
  endDate: string;
  status: 'draft' | 'pending' | 'approved' | 'active' | 'completed' | 'cancelled' | 'rejected';
  requirements: string[];
  deliverables: string[];
  metrics: {
    targetViews: number;
    targetEngagement: number;
    targetClicks: number;
    actualViews: number;
    actualEngagement: number;
    actualClicks: number;
  };
  paymentStatus: 'pending' | 'partial' | 'completed';
  paymentHistory: Array<{
    id: string;
    amount: number;
    type: 'advance' | 'milestone' | 'final';
    paidAt: string;
    crewAmount: number;
    platformAmount: number;
  }>;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  completedAt?: string;
  rejectionReason?: string;
  cancellationReason?: string;
}

export interface Crew {
  id: string;
  name: string;
  description: string;
  avatar?: string;
  coverImage?: string;
  members: Array<{
    id: string;
    username: string;
    role: 'leader' | 'member' | 'admin';
    joinedAt: string;
  }>;
  stats: {
    totalMembers: number;
    totalMatches: number;
    totalWins: number;
    winRate: number;
    totalEarnings: number;
    totalSponsorships: number;
    averageRating: number;
  };
  socialMedia: {
    instagram?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };
  location: {
    city: string;
    state: string;
    country: string;
  };
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Brand {
  id: string;
  name: string;
  description: string;
  logo?: string;
  website?: string;
  category: string;
  industry: string;
  contactEmail: string;
  contactPhone?: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
  };
  isVerified: boolean;
  isActive: boolean;
  totalSpent: number;
  totalCampaigns: number;
  averageRating: number;
  createdAt: string;
  updatedAt: string;
}

export interface SponsorshipProposal {
  id: string;
  crewId: string;
  brandId: string;
  title: string;
  description: string;
  proposedBudget: number;
  proposedDuration: number;
  proposedStartDate: string;
  requirements: string[];
  deliverables: string[];
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
  submittedAt?: string;
  reviewedAt?: string;
  feedback?: string;
  rejectionReason?: string;
}

export interface SponsorshipStats {
  totalSponsorships: number;
  totalBudget: number;
  totalCrewEarnings: number;
  totalPlatformEarnings: number;
  activeSponsorships: number;
  completedSponsorships: number;
  averageBudget: number;
  averageDuration: number;
  topCategories: Array<{
    category: string;
    count: number;
    totalBudget: number;
  }>;
  monthlyStats: Array<{
    month: string;
    sponsorships: number;
    budget: number;
    crewEarnings: number;
    platformEarnings: number;
  }>;
}

export interface SponsorshipSettings {
  crewSharePercentage: number; // 70%
  platformSharePercentage: number; // 30%
  minimumBudget: number; // Minimum sponsorship budget
  maximumBudget: number; // Maximum sponsorship budget
  minimumDuration: number; // Minimum duration in days
  maximumDuration: number; // Maximum duration in days
  approvalRequired: boolean; // Admin approval required
  autoApprovalThreshold: number; // Budget threshold for auto-approval
  paymentTerms: {
    advancePercentage: number; // Percentage paid upfront
    milestonePercentage: number; // Percentage paid at milestones
    finalPercentage: number; // Percentage paid on completion
  };
  allowedCategories: string[];
  allowedTypes: string[];
}

class CrewSponsorshipsService {
  private readonly DEFAULT_SETTINGS: SponsorshipSettings = {
    crewSharePercentage: 70, // 70%
    platformSharePercentage: 30, // 30%
    minimumBudget: 100000, // ₦1,000 minimum
    maximumBudget: 10000000, // ₦100,000 maximum
    minimumDuration: 7, // 7 days minimum
    maximumDuration: 365, // 1 year maximum
    approvalRequired: true,
    autoApprovalThreshold: 500000, // ₦5,000 auto-approval
    paymentTerms: {
      advancePercentage: 30, // 30% upfront
      milestonePercentage: 40, // 40% at milestones
      finalPercentage: 30 // 30% on completion
    },
    allowedCategories: ['gaming', 'sports', 'lifestyle', 'tech', 'food', 'fashion', 'other'],
    allowedTypes: ['banner', 'video', 'product_placement', 'event', 'social_media', 'other']
  };

  /**
   * Get crew sponsorships
   */
  async getCrewSponsorships(
    filters?: {
      crewId?: string;
      brandId?: string;
      status?: string;
      category?: string;
      startDate?: string;
      endDate?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    sponsorships: CrewSponsorship[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.crewId) params.append('crew_id', filters.crewId);
      if (filters?.brandId) params.append('brand_id', filters.brandId);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.category) params.append('category', filters.category);
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/crew-sponsorships?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch crew sponsorships');
      }
    } catch (error) {
      console.error('Error fetching crew sponsorships:', error);
      throw error;
    }
  }

  /**
   * Get sponsorship details
   */
  async getSponsorshipDetails(sponsorshipId: string): Promise<CrewSponsorship> {
    try {
      const response = await apiService.request(`/crew-sponsorships/${sponsorshipId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch sponsorship details');
      }
    } catch (error) {
      console.error('Error fetching sponsorship details:', error);
      throw error;
    }
  }

  /**
   * Create sponsorship proposal
   */
  async createSponsorshipProposal(proposalData: {
    crewId: string;
    brandId: string;
    title: string;
    description: string;
    proposedBudget: number;
    proposedDuration: number;
    proposedStartDate: string;
    requirements: string[];
    deliverables: string[];
  }): Promise<{
    success: boolean;
    proposalId?: string;
    message?: string;
  }> {
    try {
      const response = await apiService.request('/crew-sponsorships/proposals', {
        method: 'POST',
        body: JSON.stringify(proposalData)
      });

      return response;
    } catch (error) {
      console.error('Error creating sponsorship proposal:', error);
      throw error;
    }
  }

  /**
   * Approve sponsorship
   */
  async approveSponsorship(
    sponsorshipId: string,
    approvalData: {
      approved: boolean;
      feedback?: string;
      rejectionReason?: string;
    }
  ): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/crew-sponsorships/${sponsorshipId}/approve`, {
        method: 'PUT',
        body: JSON.stringify(approvalData)
      });

      return response;
    } catch (error) {
      console.error('Error approving sponsorship:', error);
      throw error;
    }
  }

  /**
   * Update sponsorship metrics
   */
  async updateSponsorshipMetrics(
    sponsorshipId: string,
    metrics: {
      actualViews: number;
      actualEngagement: number;
      actualClicks: number;
    }
  ): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/crew-sponsorships/${sponsorshipId}/metrics`, {
        method: 'PUT',
        body: JSON.stringify(metrics)
      });

      return response;
    } catch (error) {
      console.error('Error updating sponsorship metrics:', error);
      throw error;
    }
  }

  /**
   * Get crews
   */
  async getCrews(
    filters?: {
      location?: string;
      category?: string;
      isVerified?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    crews: Crew[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.location) params.append('location', filters.location);
      if (filters?.category) params.append('category', filters.category);
      if (filters?.isVerified) params.append('is_verified', filters.isVerified.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/crews?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch crews');
      }
    } catch (error) {
      console.error('Error fetching crews:', error);
      throw error;
    }
  }

  /**
   * Get crew details
   */
  async getCrewDetails(crewId: string): Promise<Crew> {
    try {
      const response = await apiService.request(`/crews/${crewId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch crew details');
      }
    } catch (error) {
      console.error('Error fetching crew details:', error);
      throw error;
    }
  }

  /**
   * Get brands
   */
  async getBrands(
    filters?: {
      category?: string;
      industry?: string;
      isVerified?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    brands: Brand[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.industry) params.append('industry', filters.industry);
      if (filters?.isVerified) params.append('is_verified', filters.isVerified.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/brands?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch brands');
      }
    } catch (error) {
      console.error('Error fetching brands:', error);
      throw error;
    }
  }

  /**
   * Get brand details
   */
  async getBrandDetails(brandId: string): Promise<Brand> {
    try {
      const response = await apiService.request(`/brands/${brandId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch brand details');
      }
    } catch (error) {
      console.error('Error fetching brand details:', error);
      throw error;
    }
  }

  /**
   * Get sponsorship statistics
   */
  async getSponsorshipStats(): Promise<SponsorshipStats> {
    try {
      const response = await apiService.request('/crew-sponsorships/stats');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch sponsorship stats');
      }
    } catch (error) {
      console.error('Error fetching sponsorship stats:', error);
      throw error;
    }
  }

  /**
   * Get sponsorship settings
   */
  async getSponsorshipSettings(): Promise<SponsorshipSettings> {
    try {
      const response = await apiService.request('/crew-sponsorships/settings');
      
      if (response.success) {
        return response.data;
      } else {
        return this.DEFAULT_SETTINGS;
      }
    } catch (error) {
      console.error('Error fetching sponsorship settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Calculate revenue split
   */
  calculateRevenueSplit(budget: number): {
    crewShare: number;
    platformShare: number;
    crewPercentage: number;
    platformPercentage: number;
  } {
    const crewPercentage = this.DEFAULT_SETTINGS.crewSharePercentage;
    const platformPercentage = this.DEFAULT_SETTINGS.platformSharePercentage;
    
    const crewShare = Math.round(budget * (crewPercentage / 100));
    const platformShare = budget - crewShare;

    return {
      crewShare,
      platformShare,
      crewPercentage,
      platformPercentage
    };
  }

  /**
   * Calculate payment schedule
   */
  calculatePaymentSchedule(budget: number): {
    advance: number;
    milestone: number;
    final: number;
  } {
    const terms = this.DEFAULT_SETTINGS.paymentTerms;
    
    return {
      advance: Math.round(budget * (terms.advancePercentage / 100)),
      milestone: Math.round(budget * (terms.milestonePercentage / 100)),
      final: Math.round(budget * (terms.finalPercentage / 100))
    };
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    return `₦${(amount / 100).toLocaleString()}`;
  }

  /**
   * Get category display name
   */
  getCategoryDisplay(category: string): string {
    const categories = {
      'gaming': 'Gaming',
      'sports': 'Sports',
      'lifestyle': 'Lifestyle',
      'tech': 'Technology',
      'food': 'Food & Beverage',
      'fashion': 'Fashion',
      'other': 'Other'
    };
    return categories[category as keyof typeof categories] || category;
  }

  /**
   * Get type display name
   */
  getTypeDisplay(type: string): string {
    const types = {
      'banner': 'Banner Advertisement',
      'video': 'Video Content',
      'product_placement': 'Product Placement',
      'event': 'Event Sponsorship',
      'social_media': 'Social Media',
      'other': 'Other'
    };
    return types[type as keyof typeof types] || type;
  }

  /**
   * Get status color
   */
  getStatusColor(status: string): string {
    const colors = {
      'draft': '#95A5A6',
      'pending': '#F39C12',
      'approved': '#27AE60',
      'active': '#3498DB',
      'completed': '#9B59B6',
      'cancelled': '#E74C3C',
      'rejected': '#E74C3C'
    };
    return colors[status as keyof typeof colors] || '#95A5A6';
  }

  /**
   * Get status badge variant
   */
  getStatusBadgeVariant(status: string): 'default' | 'primary' | 'warning' | 'success' | 'danger' {
    const variants = {
      'draft': 'default' as const,
      'pending': 'warning' as const,
      'approved': 'success' as const,
      'active': 'primary' as const,
      'completed': 'success' as const,
      'cancelled': 'danger' as const,
      'rejected': 'danger' as const
    };
    return variants[status as keyof typeof variants] || 'default';
  }

  /**
   * Get available categories
   */
  getAvailableCategories(): Array<{
    value: string;
    label: string;
    description: string;
  }> {
    return [
      {
        value: 'gaming',
        label: 'Gaming',
        description: 'Gaming-related sponsorships'
      },
      {
        value: 'sports',
        label: 'Sports',
        description: 'Sports and fitness sponsorships'
      },
      {
        value: 'lifestyle',
        label: 'Lifestyle',
        description: 'Lifestyle and wellness sponsorships'
      },
      {
        value: 'tech',
        label: 'Technology',
        description: 'Technology and innovation sponsorships'
      },
      {
        value: 'food',
        label: 'Food & Beverage',
        description: 'Food and beverage sponsorships'
      },
      {
        value: 'fashion',
        label: 'Fashion',
        description: 'Fashion and style sponsorships'
      },
      {
        value: 'other',
        label: 'Other',
        description: 'Other types of sponsorships'
      }
    ];
  }

  /**
   * Get available types
   */
  getAvailableTypes(): Array<{
    value: string;
    label: string;
    description: string;
  }> {
    return [
      {
        value: 'banner',
        label: 'Banner Advertisement',
        description: 'Display banner advertisements'
      },
      {
        value: 'video',
        label: 'Video Content',
        description: 'Sponsored video content'
      },
      {
        value: 'product_placement',
        label: 'Product Placement',
        description: 'Product placement in content'
      },
      {
        value: 'event',
        label: 'Event Sponsorship',
        description: 'Sponsor events and tournaments'
      },
      {
        value: 'social_media',
        label: 'Social Media',
        description: 'Social media promotions'
      },
      {
        value: 'other',
        label: 'Other',
        description: 'Other sponsorship types'
      }
    ];
  }

  /**
   * Check if user can create sponsorship
   */
  async canCreateSponsorship(): Promise<{
    canCreate: boolean;
    reason?: string;
    requirements?: string[];
  }> {
    try {
      // This would check user permissions, crew membership, etc.
      return {
        canCreate: true,
        requirements: [
          'Must be a crew member',
          'Must have verified crew',
          'Must meet minimum requirements'
        ]
      };
    } catch (error) {
      console.error('Error checking sponsorship eligibility:', error);
      return {
        canCreate: false,
        reason: 'Unable to verify sponsorship eligibility'
      };
    }
  }
}

export const crewSponsorshipsService = new CrewSponsorshipsService();
export default crewSponsorshipsService;

