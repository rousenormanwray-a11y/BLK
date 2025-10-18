import { apiService } from './api';

export interface VoiceEffect {
  id: string;
  name: string;
  description: string;
  category: 'celebration' | 'interaction' | 'ambient' | 'comedy' | 'dramatic' | 'nigerian';
  price: number;
  duration: number; // in seconds
  audioUrl: string;
  previewUrl: string;
  tags: string[];
  popularity: number;
  usageCount: number;
  isPremium: boolean;
  isUnlocked: boolean;
  unlockRequirements?: {
    level?: number;
    achievement?: string;
    purchase?: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface VoiceEffectUsage {
  id: string;
  userId: string;
  effectId: string;
  effectName: string;
  context: 'match_win' | 'match_loss' | 'achievement' | 'level_up' | 'tournament' | 'social' | 'custom';
  targetUserId?: string;
  matchId?: string;
  tournamentId?: string;
  postId?: string;
  amount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  usedAt: string;
  processedAt?: string;
  metadata?: {
    volume?: number;
    pitch?: number;
    speed?: number;
    customizations?: any;
  };
}

export interface VoiceEffectCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  effects: VoiceEffect[];
  totalEffects: number;
  averagePrice: number;
}

export interface VoiceEffectStats {
  totalEffects: number;
  totalUsage: number;
  totalRevenue: number;
  averagePrice: number;
  mostPopular: VoiceEffect[];
  categoryBreakdown: {
    category: string;
    count: number;
    revenue: number;
  }[];
  usageTrends: {
    date: string;
    usage: number;
    revenue: number;
  }[];
  userStats: {
    totalPurchased: number;
    totalUsed: number;
    totalSpent: number;
    favoriteCategory: string;
  };
}

export interface VoiceEffectPurchase {
  id: string;
  userId: string;
  effectId: string;
  effectName: string;
  amount: number;
  paymentMethod: string;
  paymentReference: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  purchasedAt: string;
  expiresAt?: string;
  usageLimit?: number;
  usageCount: number;
}

export interface VoiceEffectCustomization {
  volume: number; // 0-100
  pitch: number; // -12 to +12 semitones
  speed: number; // 0.5x to 2x
  reverb: number; // 0-100
  echo: number; // 0-100
  filters: {
    lowPass: number; // 0-100
    highPass: number; // 0-100
    bandPass: number; // 0-100
  };
}

class VoiceEffectsService {
  private baseUrl = '/api/voice-effects';

  // Get all voice effects
  async getVoiceEffects(filters?: {
    category?: string;
    priceMin?: number;
    priceMax?: number;
    isUnlocked?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    effects: VoiceEffect[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/effects`, {
        params: filters
      });
      return response.data;
    } catch (error) {
      console.error('Get voice effects error:', error);
      throw error;
    }
  }

  // Get voice effect by ID
  async getVoiceEffect(effectId: string): Promise<VoiceEffect> {
    try {
      const response = await apiService.get(`${this.baseUrl}/effects/${effectId}`);
      return response.data;
    } catch (error) {
      console.error('Get voice effect error:', error);
      throw error;
    }
  }

  // Get voice effects by category
  async getVoiceEffectsByCategory(category: string): Promise<VoiceEffectCategory> {
    try {
      const response = await apiService.get(`${this.baseUrl}/categories/${category}`);
      return response.data;
    } catch (error) {
      console.error('Get voice effects by category error:', error);
      throw error;
    }
  }

  // Get all categories
  async getVoiceEffectCategories(): Promise<VoiceEffectCategory[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/categories`);
      return response.data;
    } catch (error) {
      console.error('Get voice effect categories error:', error);
      throw error;
    }
  }

  // Use a voice effect
  async useVoiceEffect(usageData: {
    effectId: string;
    context: string;
    targetUserId?: string;
    matchId?: string;
    tournamentId?: string;
    postId?: string;
    customizations?: VoiceEffectCustomization;
  }): Promise<{
    success: boolean;
    message: string;
    usageId: string;
    audioUrl: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/use`, usageData);
      return response.data;
    } catch (error) {
      console.error('Use voice effect error:', error);
      throw error;
    }
  }

  // Purchase a voice effect
  async purchaseVoiceEffect(effectId: string, paymentData: {
    paymentMethod: string;
    paymentReference: string;
  }): Promise<{
    success: boolean;
    message: string;
    purchaseId: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/purchase`, {
        effectId,
        ...paymentData
      });
      return response.data;
    } catch (error) {
      console.error('Purchase voice effect error:', error);
      throw error;
    }
  }

  // Get user's voice effect usage history
  async getUserVoiceEffectUsage(filters?: {
    effectId?: string;
    context?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    usage: VoiceEffectUsage[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/usage`, {
        params: filters
      });
      return response.data;
    } catch (error) {
      console.error('Get user voice effect usage error:', error);
      throw error;
    }
  }

  // Get user's purchased voice effects
  async getUserPurchasedEffects(): Promise<VoiceEffectPurchase[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/purchased`);
      return response.data;
    } catch (error) {
      console.error('Get user purchased effects error:', error);
      throw error;
    }
  }

  // Get voice effect statistics
  async getVoiceEffectStats(): Promise<VoiceEffectStats> {
    try {
      const response = await apiService.get(`${this.baseUrl}/stats`);
      return response.data;
    } catch (error) {
      console.error('Get voice effect stats error:', error);
      throw error;
    }
  }

  // Preview a voice effect
  async previewVoiceEffect(effectId: string, customizations?: VoiceEffectCustomization): Promise<{
    success: boolean;
    previewUrl: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/effects/${effectId}/preview`, {
        customizations
      });
      return response.data;
    } catch (error) {
      console.error('Preview voice effect error:', error);
      throw error;
    }
  }

  // Get trending voice effects
  async getTrendingVoiceEffects(limit = 10): Promise<VoiceEffect[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/trending`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get trending voice effects error:', error);
      throw error;
    }
  }

  // Get recommended voice effects
  async getRecommendedVoiceEffects(userId?: string, limit = 10): Promise<VoiceEffect[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/recommended`, {
        params: { userId, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get recommended voice effects error:', error);
      throw error;
    }
  }

  // Create custom voice effect (admin)
  async createVoiceEffect(effectData: {
    name: string;
    description: string;
    category: string;
    price: number;
    duration: number;
    audioFile: File;
    tags: string[];
    isPremium: boolean;
  }): Promise<{
    success: boolean;
    message: string;
    effectId: string;
  }> {
    try {
      const formData = new FormData();
      formData.append('name', effectData.name);
      formData.append('description', effectData.description);
      formData.append('category', effectData.category);
      formData.append('price', effectData.price.toString());
      formData.append('duration', effectData.duration.toString());
      formData.append('audioFile', effectData.audioFile);
      formData.append('tags', JSON.stringify(effectData.tags));
      formData.append('isPremium', effectData.isPremium.toString());

      const response = await apiService.post(`${this.baseUrl}/admin/effects`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Create voice effect error:', error);
      throw error;
    }
  }

  // Update voice effect (admin)
  async updateVoiceEffect(effectId: string, updates: Partial<VoiceEffect>): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.put(`${this.baseUrl}/admin/effects/${effectId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Update voice effect error:', error);
      throw error;
    }
  }

  // Delete voice effect (admin)
  async deleteVoiceEffect(effectId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.delete(`${this.baseUrl}/admin/effects/${effectId}`);
      return response.data;
    } catch (error) {
      console.error('Delete voice effect error:', error);
      throw error;
    }
  }

  // Get voice effect analytics (admin)
  async getVoiceEffectAnalytics(): Promise<{
    totalEffects: number;
    totalUsage: number;
    totalRevenue: number;
    categoryBreakdown: any[];
    usageTrends: any[];
    topEffects: VoiceEffect[];
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/admin/analytics`);
      return response.data;
    } catch (error) {
      console.error('Get voice effect analytics error:', error);
      throw error;
    }
  }

  // Utility functions
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  }

  formatDuration(seconds: number): string {
    if (seconds < 60) {
      return `${seconds}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  }

  getCategoryColor(category: string): string {
    switch (category) {
      case 'celebration': return 'text-green-500';
      case 'interaction': return 'text-blue-500';
      case 'ambient': return 'text-purple-500';
      case 'comedy': return 'text-yellow-500';
      case 'dramatic': return 'text-red-500';
      case 'nigerian': return 'text-orange-500';
      default: return 'text-gray-500';
    }
  }

  getCategoryIcon(category: string): string {
    switch (category) {
      case 'celebration': return '🎉';
      case 'interaction': return '💬';
      case 'ambient': return '🌊';
      case 'comedy': return '😂';
      case 'dramatic': return '🎭';
      case 'nigerian': return '🇳🇬';
      default: return '🎵';
    }
  }

  getContextIcon(context: string): string {
    switch (context) {
      case 'match_win': return '🏆';
      case 'match_loss': return '😔';
      case 'achievement': return '⭐';
      case 'level_up': return '📈';
      case 'tournament': return '🏅';
      case 'social': return '👥';
      case 'custom': return '🎨';
      default: return '🎵';
    }
  }

  getPriceRange(price: number): string {
    if (price <= 100) return 'Budget';
    if (price <= 250) return 'Standard';
    if (price <= 400) return 'Premium';
    return 'Luxury';
  }

  getPriceRangeColor(price: number): string {
    if (price <= 100) return 'text-green-500';
    if (price <= 250) return 'text-blue-500';
    if (price <= 400) return 'text-purple-500';
    return 'text-gold-500';
  }

  isEffectAffordable(effect: VoiceEffect, userBalance: number): boolean {
    return userBalance >= effect.price;
  }

  canUseEffect(effect: VoiceEffect, userPurchases: VoiceEffectPurchase[]): boolean {
    if (effect.isUnlocked) return true;
    
    const purchase = userPurchases.find(p => p.effectId === effect.id);
    if (!purchase) return false;
    
    if (purchase.usageLimit && purchase.usageCount >= purchase.usageLimit) return false;
    if (purchase.expiresAt && new Date(purchase.expiresAt) < new Date()) return false;
    
    return purchase.status === 'completed';
  }

  getUsageCount(effect: VoiceEffect, userPurchases: VoiceEffectPurchase[]): number {
    const purchase = userPurchases.find(p => p.effectId === effect.id);
    return purchase ? purchase.usageCount : 0;
  }

  getRemainingUsage(effect: VoiceEffect, userPurchases: VoiceEffectPurchase[]): number | null {
    const purchase = userPurchases.find(p => p.effectId === effect.id);
    if (!purchase || !purchase.usageLimit) return null;
    return Math.max(0, purchase.usageLimit - purchase.usageCount);
  }

  // Audio processing utilities
  async playAudio(audioUrl: string, volume = 1.0): Promise<void> {
    try {
      const audio = new Audio(audioUrl);
      audio.volume = volume;
      await audio.play();
    } catch (error) {
      console.error('Play audio error:', error);
    }
  }

  async stopAudio(audioUrl: string): Promise<void> {
    try {
      const audio = new Audio(audioUrl);
      audio.pause();
      audio.currentTime = 0;
    } catch (error) {
      console.error('Stop audio error:', error);
    }
  }

  // Customization utilities
  applyCustomizations(audioUrl: string, customizations: VoiceEffectCustomization): string {
    // This would typically involve server-side audio processing
    // For now, we'll return the original URL
    return audioUrl;
  }

  validateCustomizations(customizations: VoiceEffectCustomization): boolean {
    return (
      customizations.volume >= 0 && customizations.volume <= 100 &&
      customizations.pitch >= -12 && customizations.pitch <= 12 &&
      customizations.speed >= 0.5 && customizations.speed <= 2.0 &&
      customizations.reverb >= 0 && customizations.reverb <= 100 &&
      customizations.echo >= 0 && customizations.echo <= 100
    );
  }

  getDefaultCustomizations(): VoiceEffectCustomization {
    return {
      volume: 80,
      pitch: 0,
      speed: 1.0,
      reverb: 0,
      echo: 0,
      filters: {
        lowPass: 0,
        highPass: 0,
        bandPass: 0
      }
    };
  }
}

export const voiceEffectsService = new VoiceEffectsService();

