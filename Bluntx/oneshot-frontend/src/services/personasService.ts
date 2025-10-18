import { apiService } from './api';

export interface Persona {
  id: string;
  name: string;
  description: string;
  category: 'achievement' | 'seasonal' | 'special' | 'premium' | 'event' | 'milestone';
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  unlockType: 'achievement' | 'purchase' | 'event' | 'milestone' | 'special';
  unlockCondition: {
    type: string;
    value: number;
    description: string;
  };
  avatarFrame: {
    id: string;
    name: string;
    imageUrl: string;
    rarity: string;
    effects: string[];
  };
  title: {
    id: string;
    name: string;
    color: string;
    effects: string[];
  };
  emojiPack: {
    id: string;
    name: string;
    emojis: Array<{
      id: string;
      name: string;
      emoji: string;
      category: string;
    }>;
  };
  specialEffects: {
    profileGlow: string;
    chatBubble: string;
    notificationSound: string;
    celebrationAnimation: string;
  };
  isUnlocked: boolean;
  unlockedAt?: string;
  isEquipped: boolean;
  equippedAt?: string;
  usageCount: number;
  popularity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  category: 'matches' | 'wins' | 'streaks' | 'tournaments' | 'social' | 'special';
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  requirements: {
    type: string;
    value: number;
    description: string;
  };
  rewards: {
    coins: number;
    experience: number;
    personaId?: string;
    avatarFrameId?: string;
    titleId?: string;
    emojiPackId?: string;
  };
  isCompleted: boolean;
  completedAt?: string;
  progress: number;
  maxProgress: number;
  isClaimed: boolean;
  claimedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AvatarFrame {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  category: 'achievement' | 'seasonal' | 'special' | 'premium' | 'event';
  effects: string[];
  unlockCondition: {
    type: string;
    value: number;
    description: string;
  };
  isUnlocked: boolean;
  unlockedAt?: string;
  isEquipped: boolean;
  equippedAt?: string;
  usageCount: number;
  popularity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Title {
  id: string;
  name: string;
  description: string;
  color: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  category: 'achievement' | 'seasonal' | 'special' | 'premium' | 'event';
  effects: string[];
  unlockCondition: {
    type: string;
    value: number;
    description: string;
  };
  isUnlocked: boolean;
  unlockedAt?: string;
  isEquipped: boolean;
  equippedAt?: string;
  usageCount: number;
  popularity: number;
  createdAt: string;
  updatedAt: string;
}

export interface EmojiPack {
  id: string;
  name: string;
  description: string;
  category: 'achievement' | 'seasonal' | 'special' | 'premium' | 'event';
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  emojis: Array<{
    id: string;
    name: string;
    emoji: string;
    category: string;
    usage: number;
  }>;
  unlockCondition: {
    type: string;
    value: number;
    description: string;
  };
  isUnlocked: boolean;
  unlockedAt?: string;
  isEquipped: boolean;
  equippedAt?: string;
  usageCount: number;
  popularity: number;
  createdAt: string;
  updatedAt: string;
}

export interface PersonaStats {
  totalPersonas: number;
  unlockedPersonas: number;
  equippedPersona: Persona | null;
  totalAvatarFrames: number;
  unlockedAvatarFrames: number;
  equippedAvatarFrame: AvatarFrame | null;
  totalTitles: number;
  unlockedTitles: number;
  equippedTitle: Title | null;
  totalEmojiPacks: number;
  unlockedEmojiPacks: number;
  equippedEmojiPack: EmojiPack | null;
  totalAchievements: number;
  completedAchievements: number;
  totalProgress: number;
  maxProgress: number;
  completionRate: number;
  rarityBreakdown: {
    common: number;
    rare: number;
    epic: number;
    legendary: number;
    mythic: number;
  };
  monthlyStats: Array<{
    month: string;
    personasUnlocked: number;
    achievementsCompleted: number;
    framesUnlocked: number;
    titlesUnlocked: number;
    emojiPacksUnlocked: number;
  }>;
}

export interface PersonaSettings {
  maxEquippedItems: {
    persona: number;
    avatarFrame: number;
    title: number;
    emojiPack: number;
  };
  unlockRequirements: {
    achievementThreshold: number;
    milestoneThreshold: number;
    specialEventThreshold: number;
  };
  rarityProbabilities: {
    common: number;
    rare: number;
    epic: number;
    legendary: number;
    mythic: number;
  };
  allowedCategories: string[];
  allowedRarities: string[];
}

class PersonasService {
  private readonly DEFAULT_SETTINGS: PersonaSettings = {
    maxEquippedItems: {
      persona: 1,
      avatarFrame: 1,
      title: 1,
      emojiPack: 1
    },
    unlockRequirements: {
      achievementThreshold: 10,
      milestoneThreshold: 5,
      specialEventThreshold: 1
    },
    rarityProbabilities: {
      common: 50,
      rare: 30,
      epic: 15,
      legendary: 4,
      mythic: 1
    },
    allowedCategories: ['achievement', 'seasonal', 'special', 'premium', 'event', 'milestone'],
    allowedRarities: ['common', 'rare', 'epic', 'legendary', 'mythic']
  };

  /**
   * Get user personas
   */
  async getUserPersonas(
    filters?: {
      category?: string;
      rarity?: string;
      isUnlocked?: boolean;
      isEquipped?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    personas: Persona[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.rarity) params.append('rarity', filters.rarity);
      if (filters?.isUnlocked) params.append('is_unlocked', filters.isUnlocked.toString());
      if (filters?.isEquipped) params.append('is_equipped', filters.isEquipped.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/personas?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch personas');
      }
    } catch (error) {
      console.error('Error fetching personas:', error);
      throw error;
    }
  }

  /**
   * Get persona details
   */
  async getPersonaDetails(personaId: string): Promise<Persona> {
    try {
      const response = await apiService.request(`/personas/${personaId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch persona details');
      }
    } catch (error) {
      console.error('Error fetching persona details:', error);
      throw error;
    }
  }

  /**
   * Equip persona
   */
  async equipPersona(personaId: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/personas/${personaId}/equip`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error equipping persona:', error);
      throw error;
    }
  }

  /**
   * Unequip persona
   */
  async unequipPersona(personaId: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/personas/${personaId}/unequip`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error unequipping persona:', error);
      throw error;
    }
  }

  /**
   * Get achievements
   */
  async getAchievements(
    filters?: {
      category?: string;
      rarity?: string;
      isCompleted?: boolean;
      isClaimed?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    achievements: Achievement[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.rarity) params.append('rarity', filters.rarity);
      if (filters?.isCompleted) params.append('is_completed', filters.isCompleted.toString());
      if (filters?.isClaimed) params.append('is_claimed', filters.isClaimed.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/achievements?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch achievements');
      }
    } catch (error) {
      console.error('Error fetching achievements:', error);
      throw error;
    }
  }

  /**
   * Claim achievement reward
   */
  async claimAchievement(achievementId: string): Promise<{
    success: boolean;
    rewards?: {
      coins: number;
      experience: number;
      personaId?: string;
      avatarFrameId?: string;
      titleId?: string;
      emojiPackId?: string;
    };
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/achievements/${achievementId}/claim`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error claiming achievement:', error);
      throw error;
    }
  }

  /**
   * Get avatar frames
   */
  async getAvatarFrames(
    filters?: {
      category?: string;
      rarity?: string;
      isUnlocked?: boolean;
      isEquipped?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    frames: AvatarFrame[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.rarity) params.append('rarity', filters.rarity);
      if (filters?.isUnlocked) params.append('is_unlocked', filters.isUnlocked.toString());
      if (filters?.isEquipped) params.append('is_equipped', filters.isEquipped.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/avatar-frames?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch avatar frames');
      }
    } catch (error) {
      console.error('Error fetching avatar frames:', error);
      throw error;
    }
  }

  /**
   * Equip avatar frame
   */
  async equipAvatarFrame(frameId: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/avatar-frames/${frameId}/equip`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error equipping avatar frame:', error);
      throw error;
    }
  }

  /**
   * Get titles
   */
  async getTitles(
    filters?: {
      category?: string;
      rarity?: string;
      isUnlocked?: boolean;
      isEquipped?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    titles: Title[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.rarity) params.append('rarity', filters.rarity);
      if (filters?.isUnlocked) params.append('is_unlocked', filters.isUnlocked.toString());
      if (filters?.isEquipped) params.append('is_equipped', filters.isEquipped.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/titles?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch titles');
      }
    } catch (error) {
      console.error('Error fetching titles:', error);
      throw error;
    }
  }

  /**
   * Equip title
   */
  async equipTitle(titleId: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/titles/${titleId}/equip`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error equipping title:', error);
      throw error;
    }
  }

  /**
   * Get emoji packs
   */
  async getEmojiPacks(
    filters?: {
      category?: string;
      rarity?: string;
      isUnlocked?: boolean;
      isEquipped?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    packs: EmojiPack[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.rarity) params.append('rarity', filters.rarity);
      if (filters?.isUnlocked) params.append('is_unlocked', filters.isUnlocked.toString());
      if (filters?.isEquipped) params.append('is_equipped', filters.isEquipped.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/emoji-packs?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch emoji packs');
      }
    } catch (error) {
      console.error('Error fetching emoji packs:', error);
      throw error;
    }
  }

  /**
   * Equip emoji pack
   */
  async equipEmojiPack(packId: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/emoji-packs/${packId}/equip`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error equipping emoji pack:', error);
      throw error;
    }
  }

  /**
   * Get persona statistics
   */
  async getPersonaStats(): Promise<PersonaStats> {
    try {
      const response = await apiService.request('/personas/stats');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch persona stats');
      }
    } catch (error) {
      console.error('Error fetching persona stats:', error);
      throw error;
    }
  }

  /**
   * Get persona settings
   */
  async getPersonaSettings(): Promise<PersonaSettings> {
    try {
      const response = await apiService.request('/personas/settings');
      
      if (response.success) {
        return response.data;
      } else {
        return this.DEFAULT_SETTINGS;
      }
    } catch (error) {
      console.error('Error fetching persona settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Get rarity color
   */
  getRarityColor(rarity: string): string {
    const colors = {
      'common': '#95A5A6',
      'rare': '#3498DB',
      'epic': '#9B59B6',
      'legendary': '#F39C12',
      'mythic': '#E74C3C'
    };
    return colors[rarity as keyof typeof colors] || '#95A5A6';
  }

  /**
   * Get rarity badge variant
   */
  getRarityBadgeVariant(rarity: string): 'default' | 'primary' | 'warning' | 'success' | 'danger' {
    const variants = {
      'common': 'default' as const,
      'rare': 'primary' as const,
      'epic': 'warning' as const,
      'legendary': 'success' as const,
      'mythic': 'danger' as const
    };
    return variants[rarity as keyof typeof variants] || 'default';
  }

  /**
   * Get category display name
   */
  getCategoryDisplay(category: string): string {
    const categories = {
      'achievement': 'Achievement',
      'seasonal': 'Seasonal',
      'special': 'Special',
      'premium': 'Premium',
      'event': 'Event',
      'milestone': 'Milestone'
    };
    return categories[category as keyof typeof categories] || category;
  }

  /**
   * Get category color
   */
  getCategoryColor(category: string): string {
    const colors = {
      'achievement': '#3498DB',
      'seasonal': '#E67E22',
      'special': '#9B59B6',
      'premium': '#F39C12',
      'event': '#E74C3C',
      'milestone': '#27AE60'
    };
    return colors[category as keyof typeof colors] || '#95A5A6';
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
        value: 'achievement',
        label: 'Achievement',
        description: 'Unlocked through achievements',
        color: '#3498DB'
      },
      {
        value: 'seasonal',
        label: 'Seasonal',
        description: 'Limited time seasonal items',
        color: '#E67E22'
      },
      {
        value: 'special',
        label: 'Special',
        description: 'Special event items',
        color: '#9B59B6'
      },
      {
        value: 'premium',
        label: 'Premium',
        description: 'Premium paid items',
        color: '#F39C12'
      },
      {
        value: 'event',
        label: 'Event',
        description: 'Event-specific items',
        color: '#E74C3C'
      },
      {
        value: 'milestone',
        label: 'Milestone',
        description: 'Milestone achievement items',
        color: '#27AE60'
      }
    ];
  }

  /**
   * Get available rarities
   */
  getAvailableRarities(): Array<{
    value: string;
    label: string;
    description: string;
    color: string;
    probability: number;
  }> {
    return [
      {
        value: 'common',
        label: 'Common',
        description: 'Common items',
        color: '#95A5A6',
        probability: 50
      },
      {
        value: 'rare',
        label: 'Rare',
        description: 'Rare items',
        color: '#3498DB',
        probability: 30
      },
      {
        value: 'epic',
        label: 'Epic',
        description: 'Epic items',
        color: '#9B59B6',
        probability: 15
      },
      {
        value: 'legendary',
        label: 'Legendary',
        description: 'Legendary items',
        color: '#F39C12',
        probability: 4
      },
      {
        value: 'mythic',
        label: 'Mythic',
        description: 'Mythic items',
        color: '#E74C3C',
        probability: 1
      }
    ];
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    return `₦${(amount / 100).toLocaleString()}`;
  }

  /**
   * Get progress percentage
   */
  getProgressPercentage(progress: number, maxProgress: number): number {
    if (maxProgress === 0) return 0;
    return Math.min(100, Math.round((progress / maxProgress) * 100));
  }

  /**
   * Get achievement progress display
   */
  getAchievementProgressDisplay(achievement: Achievement): string {
    return `${achievement.progress}/${achievement.maxProgress}`;
  }

  /**
   * Check if item can be equipped
   */
  canEquipItem(item: any): {
    canEquip: boolean;
    reason?: string;
  } {
    if (!item.isUnlocked) {
      return {
        canEquip: false,
        reason: 'Item is not unlocked'
      };
    }

    if (item.isEquipped) {
      return {
        canEquip: false,
        reason: 'Item is already equipped'
      };
    }

    return { canEquip: true };
  }

  /**
   * Get unlock condition display
   */
  getUnlockConditionDisplay(condition: any): string {
    return condition.description || `${condition.type}: ${condition.value}`;
  }

  /**
   * Get special effects display
   */
  getSpecialEffectsDisplay(effects: any): string[] {
    const effectList = [];
    
    if (effects.profileGlow) effectList.push('Profile Glow');
    if (effects.chatBubble) effectList.push('Chat Bubble');
    if (effects.notificationSound) effectList.push('Notification Sound');
    if (effects.celebrationAnimation) effectList.push('Celebration Animation');
    
    return effectList;
  }
}

export const personasService = new PersonasService();
export default personasService;

