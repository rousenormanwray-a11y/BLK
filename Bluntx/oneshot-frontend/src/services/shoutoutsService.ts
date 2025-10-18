import { apiService } from './api';

export interface Shoutout {
  id: string;
  userId: string;
  username: string;
  userAvatar?: string;
  audioUrl: string;
  audioDuration: number; // in seconds
  transcript?: string;
  title: string;
  description?: string;
  category: 'celebration' | 'challenge' | 'achievement' | 'funny' | 'motivational' | 'other';
  tags: string[];
  isHypeKing: boolean;
  hypeKingBadge?: {
    earnedAt: string;
    streakCount: number;
    totalShoutouts: number;
  };
  goldenBorder: boolean;
  cost: number; // ₦500 in kobo
  createdAt: string;
  updatedAt: string;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  isLiked: boolean;
  isBookmarked: boolean;
  isReported: boolean;
  status: 'active' | 'hidden' | 'reported' | 'deleted';
  moderationStatus: 'approved' | 'pending' | 'rejected';
  moderationNotes?: string;
}

export interface ShoutoutComment {
  id: string;
  shoutoutId: string;
  userId: string;
  username: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
  likes: number;
  isLiked: boolean;
  replies: ShoutoutComment[];
}

export interface ShoutoutStats {
  totalShoutouts: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  averageDuration: number;
  mostPopularCategory: string;
  hypeKingStatus: {
    isHypeKing: boolean;
    streakCount: number;
    totalShoutouts: number;
    earnedAt?: string;
  };
  monthlyStats: Array<{
    month: string;
    shoutouts: number;
    views: number;
    likes: number;
    comments: number;
  }>;
}

export interface ShoutoutSettings {
  maxDuration: number; // 15 seconds
  cost: number; // ₦500 in kobo
  hypeKingThreshold: number; // Number of shoutouts to become Hype King
  hypeKingStreakDays: number; // Days to maintain Hype King status
  goldenBorderThreshold: number; // Views/likes threshold for golden border
  moderationRequired: boolean;
  autoApprovalThreshold: number; // User trust score for auto-approval
  maxTags: number;
  allowedCategories: string[];
  maxFileSize: number; // in bytes
  allowedFormats: string[];
}

export interface AudioRecording {
  blob: Blob;
  duration: number;
  url: string;
  transcript?: string;
}

export interface ShoutoutFilters {
  category?: string;
  tags?: string[];
  userId?: string;
  isHypeKing?: boolean;
  hasGoldenBorder?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
  sortBy?: 'newest' | 'oldest' | 'popular' | 'trending';
  limit?: number;
  offset?: number;
}

class ShoutoutsService {
  private readonly DEFAULT_SETTINGS: ShoutoutSettings = {
    maxDuration: 15, // 15 seconds
    cost: 50000, // ₦500 in kobo
    hypeKingThreshold: 10, // 10 shoutouts to become Hype King
    hypeKingStreakDays: 7, // 7 days to maintain status
    goldenBorderThreshold: 1000, // 1000 views for golden border
    moderationRequired: true,
    autoApprovalThreshold: 80, // 80% trust score for auto-approval
    maxTags: 5,
    allowedCategories: ['celebration', 'challenge', 'achievement', 'funny', 'motivational', 'other'],
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedFormats: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4']
  };

  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private recordingStartTime: number = 0;

  /**
   * Start audio recording
   */
  async startRecording(): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];
      this.recordingStartTime = Date.now();

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start(100); // Collect data every 100ms

      return { success: true };
    } catch (error) {
      console.error('Error starting recording:', error);
      return { 
        success: false, 
        message: 'Failed to access microphone. Please check permissions.' 
      };
    }
  }

  /**
   * Stop audio recording
   */
  async stopRecording(): Promise<{
    success: boolean;
    recording?: AudioRecording;
    message?: string;
  }> {
    if (!this.mediaRecorder) {
      return { success: false, message: 'No active recording' };
    }

    return new Promise((resolve) => {
      this.mediaRecorder!.onstop = async () => {
        try {
          const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
          const duration = (Date.now() - this.recordingStartTime) / 1000;
          const url = URL.createObjectURL(audioBlob);

          // Check duration limit
          if (duration > this.DEFAULT_SETTINGS.maxDuration) {
            resolve({
              success: false,
              message: `Recording too long. Maximum ${this.DEFAULT_SETTINGS.maxDuration} seconds allowed.`
            });
            return;
          }

          // Generate transcript (placeholder - would use speech-to-text API)
          const transcript = await this.generateTranscript(audioBlob);

          const recording: AudioRecording = {
            blob: audioBlob,
            duration,
            url,
            transcript
          };

          resolve({ success: true, recording });
        } catch (error) {
          console.error('Error processing recording:', error);
          resolve({ success: false, message: 'Failed to process recording' });
        }
      };

      this.mediaRecorder.stop();
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
    });
  }

  /**
   * Generate transcript from audio (placeholder)
   */
  private async generateTranscript(audioBlob: Blob): Promise<string> {
    // This would integrate with a speech-to-text service like Google Speech-to-Text
    // For now, return a placeholder
    return 'Audio transcript would be generated here...';
  }

  /**
   * Create a shoutout
   */
  async createShoutout(shoutoutData: {
    audioBlob: Blob;
    title: string;
    description?: string;
    category: string;
    tags: string[];
  }): Promise<{
    success: boolean;
    shoutout?: Shoutout;
    message?: string;
  }> {
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('audio', shoutoutData.audioBlob, 'shoutout.wav');
      formData.append('title', shoutoutData.title);
      formData.append('description', shoutoutData.description || '');
      formData.append('category', shoutoutData.category);
      formData.append('tags', JSON.stringify(shoutoutData.tags));

      const response = await apiService.request('/shoutouts/create', {
        method: 'POST',
        body: formData
      });

      return response;
    } catch (error) {
      console.error('Error creating shoutout:', error);
      throw error;
    }
  }

  /**
   * Get shoutouts with filters
   */
  async getShoutouts(filters?: ShoutoutFilters): Promise<{
    shoutouts: Shoutout[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.tags) params.append('tags', JSON.stringify(filters.tags));
      if (filters?.userId) params.append('user_id', filters.userId);
      if (filters?.isHypeKing) params.append('is_hype_king', filters.isHypeKing.toString());
      if (filters?.hasGoldenBorder) params.append('has_golden_border', filters.hasGoldenBorder.toString());
      if (filters?.dateRange) {
        params.append('start_date', filters.dateRange.start);
        params.append('end_date', filters.dateRange.end);
      }
      if (filters?.sortBy) params.append('sort_by', filters.sortBy);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/shoutouts?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch shoutouts');
      }
    } catch (error) {
      console.error('Error fetching shoutouts:', error);
      throw error;
    }
  }

  /**
   * Get shoutout details
   */
  async getShoutoutDetails(shoutoutId: string): Promise<Shoutout> {
    try {
      const response = await apiService.request(`/shoutouts/${shoutoutId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch shoutout details');
      }
    } catch (error) {
      console.error('Error fetching shoutout details:', error);
      throw error;
    }
  }

  /**
   * Like/unlike a shoutout
   */
  async toggleLike(shoutoutId: string): Promise<{
    success: boolean;
    isLiked: boolean;
    likesCount: number;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/shoutouts/${shoutoutId}/like`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  }

  /**
   * Bookmark/unbookmark a shoutout
   */
  async toggleBookmark(shoutoutId: string): Promise<{
    success: boolean;
    isBookmarked: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/shoutouts/${shoutoutId}/bookmark`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      throw error;
    }
  }

  /**
   * Share a shoutout
   */
  async shareShoutout(shoutoutId: string, platform: string): Promise<{
    success: boolean;
    shareUrl?: string;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/shoutouts/${shoutoutId}/share`, {
        method: 'POST',
        body: JSON.stringify({ platform })
      });

      return response;
    } catch (error) {
      console.error('Error sharing shoutout:', error);
      throw error;
    }
  }

  /**
   * Get shoutout comments
   */
  async getShoutoutComments(shoutoutId: string): Promise<ShoutoutComment[]> {
    try {
      const response = await apiService.request(`/shoutouts/${shoutoutId}/comments`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch comments');
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  }

  /**
   * Add comment to shoutout
   */
  async addComment(shoutoutId: string, content: string): Promise<{
    success: boolean;
    comment?: ShoutoutComment;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/shoutouts/${shoutoutId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });

      return response;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  }

  /**
   * Get user's shoutouts
   */
  async getUserShoutouts(userId: string): Promise<Shoutout[]> {
    try {
      const response = await apiService.request(`/shoutouts/user/${userId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch user shoutouts');
      }
    } catch (error) {
      console.error('Error fetching user shoutouts:', error);
      throw error;
    }
  }

  /**
   * Get shoutout statistics
   */
  async getShoutoutStats(): Promise<ShoutoutStats> {
    try {
      const response = await apiService.request('/shoutouts/stats');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch shoutout stats');
      }
    } catch (error) {
      console.error('Error fetching shoutout stats:', error);
      throw error;
    }
  }

  /**
   * Get shoutout settings
   */
  async getShoutoutSettings(): Promise<ShoutoutSettings> {
    try {
      const response = await apiService.request('/shoutouts/settings');
      
      if (response.success) {
        return response.data;
      } else {
        return this.DEFAULT_SETTINGS;
      }
    } catch (error) {
      console.error('Error fetching shoutout settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Report a shoutout
   */
  async reportShoutout(shoutoutId: string, reason: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/shoutouts/${shoutoutId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });

      return response;
    } catch (error) {
      console.error('Error reporting shoutout:', error);
      throw error;
    }
  }

  /**
   * Delete a shoutout
   */
  async deleteShoutout(shoutoutId: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/shoutouts/${shoutoutId}`, {
        method: 'DELETE'
      });

      return response;
    } catch (error) {
      console.error('Error deleting shoutout:', error);
      throw error;
    }
  }

  /**
   * Get trending shoutouts
   */
  async getTrendingShoutouts(): Promise<Shoutout[]> {
    try {
      const response = await apiService.request('/shoutouts/trending');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch trending shoutouts');
      }
    } catch (error) {
      console.error('Error fetching trending shoutouts:', error);
      throw error;
    }
  }

  /**
   * Get Hype King shoutouts
   */
  async getHypeKingShoutouts(): Promise<Shoutout[]> {
    try {
      const response = await apiService.request('/shoutouts/hype-kings');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch Hype King shoutouts');
      }
    } catch (error) {
      console.error('Error fetching Hype King shoutouts:', error);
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
   * Format duration for display
   */
  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Get category display name
   */
  getCategoryDisplay(category: string): string {
    const categories = {
      'celebration': 'Celebration',
      'challenge': 'Challenge',
      'achievement': 'Achievement',
      'funny': 'Funny',
      'motivational': 'Motivational',
      'other': 'Other'
    };
    return categories[category as keyof typeof categories] || category;
  }

  /**
   * Get category color
   */
  getCategoryColor(category: string): string {
    const colors = {
      'celebration': '#FF6B6B',
      'challenge': '#4ECDC4',
      'achievement': '#45B7D1',
      'funny': '#96CEB4',
      'motivational': '#FFEAA7',
      'other': '#DDA0DD'
    };
    return colors[category as keyof typeof colors] || '#95A5A6';
  }

  /**
   * Check if user can create shoutout
   */
  async canCreateShoutout(): Promise<{
    canCreate: boolean;
    reason?: string;
    cost?: number;
  }> {
    try {
      const settings = await this.getShoutoutSettings();
      
      return {
        canCreate: true,
        cost: settings.cost
      };
    } catch (error) {
      console.error('Error checking shoutout eligibility:', error);
      return {
        canCreate: false,
        reason: 'Unable to verify shoutout eligibility'
      };
    }
  }

  /**
   * Get available categories
   */
  getAvailableCategories(): Array<{
    value: string;
    label: string;
    description: string;
    color: string;
  }> {
    return [
      {
        value: 'celebration',
        label: 'Celebration',
        description: 'Celebrate victories and achievements',
        color: '#FF6B6B'
      },
      {
        value: 'challenge',
        label: 'Challenge',
        description: 'Challenge other players',
        color: '#4ECDC4'
      },
      {
        value: 'achievement',
        label: 'Achievement',
        description: 'Share your achievements',
        color: '#45B7D1'
      },
      {
        value: 'funny',
        label: 'Funny',
        description: 'Share funny moments',
        color: '#96CEB4'
      },
      {
        value: 'motivational',
        label: 'Motivational',
        description: 'Motivate and inspire others',
        color: '#FFEAA7'
      },
      {
        value: 'other',
        label: 'Other',
        description: 'Other types of shoutouts',
        color: '#DDA0DD'
      }
    ];
  }

  /**
   * Get trending tags
   */
  async getTrendingTags(): Promise<string[]> {
    try {
      const response = await apiService.request('/shoutouts/trending-tags');
      
      if (response.success) {
        return response.data;
      } else {
        return [];
      }
    } catch (error) {
      console.error('Error fetching trending tags:', error);
      return [];
    }
  }
}

export const shoutoutsService = new ShoutoutsService();
export default shoutoutsService;
