import { apiService } from './api';

export interface SpinReward {
  id: string;
  type: 'coins' | 'boost_credits' | 'voice_effects' | 'themes' | 'badges' | 'epic_chest';
  name: string;
  description: string;
  value: number;
  icon: string;
  color: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  probability: number; // 0-100
}

export interface SpinResult {
  id: string;
  userId: string;
  reward: SpinReward;
  isDoubleSpin: boolean;
  doubleSpinCost: number;
  totalValue: number;
  spunAt: string;
  streakBonus?: number;
  streakCount?: number;
}

export interface DailySpin {
  id: string;
  userId: string;
  date: string;
  isSpun: boolean;
  spinResult?: SpinResult;
  streakCount: number;
  lastSpinDate?: string;
  nextSpinAvailable: string;
  doubleSpinUsed: boolean;
  doubleSpinCost: number;
}

export interface EpicChest {
  id: string;
  name: string;
  description: string;
  rewards: Array<{
    type: string;
    name: string;
    value: number;
    probability: number;
  }>;
  unlockCondition: {
    type: 'streak' | 'spins' | 'coins_spent';
    value: number;
  };
  isUnlocked: boolean;
  isOpened: boolean;
  openedAt?: string;
}

export interface SpinWheelSettings {
  dailySpinCost: number; // 0 for free daily spin
  doubleSpinCost: number; // ₦200
  maxStreakBonus: number; // Maximum streak bonus multiplier
  streakResetDays: number; // Days without spin before streak resets
  epicChestUnlockStreak: number; // Streak required for epic chest
  rewardProbabilities: {
    common: number;
    rare: number;
    epic: number;
    legendary: number;
  };
  maxDailySpins: number; // Maximum spins per day
  boostCreditsReward: number; // Boost credits per spin
  voiceEffectsReward: number; // Voice effects per spin
}

export interface SpinWheelStats {
  totalSpins: number;
  totalRewards: number;
  streakRecord: number;
  currentStreak: number;
  epicChestsOpened: number;
  doubleSpinsUsed: number;
  totalDoubleSpinCost: number;
  favoriteReward: string;
  monthlyStats: Array<{
    month: string;
    spins: number;
    rewards: number;
    streak: number;
  }>;
}

class SpinWheelService {
  private readonly DEFAULT_REWARDS: SpinReward[] = [
    // Common Rewards (70% probability)
    {
      id: 'coins_10',
      type: 'coins',
      name: '₦10 Coins',
      description: 'Small coin reward',
      value: 1000, // ₦10 in kobo
      icon: 'Coins',
      color: '#FFD700',
      rarity: 'common',
      probability: 25
    },
    {
      id: 'coins_20',
      type: 'coins',
      name: '₦20 Coins',
      description: 'Medium coin reward',
      value: 2000, // ₦20 in kobo
      icon: 'Coins',
      color: '#FFD700',
      rarity: 'common',
      probability: 20
    },
    {
      id: 'boost_1',
      type: 'boost_credits',
      name: '1 Boost Credit',
      description: 'Boost your posts and challenges',
      value: 1,
      icon: 'Rocket',
      color: '#FF6B6B',
      rarity: 'common',
      probability: 15
    },
    {
      id: 'voice_1',
      type: 'voice_effects',
      name: '1 Voice Effect',
      description: 'Add voice effects to your celebrations',
      value: 1,
      icon: 'Microphone',
      color: '#4ECDC4',
      rarity: 'common',
      probability: 10
    },

    // Rare Rewards (20% probability)
    {
      id: 'coins_50',
      type: 'coins',
      name: '₦50 Coins',
      description: 'Good coin reward',
      value: 5000, // ₦50 in kobo
      icon: 'Coins',
      color: '#FFD700',
      rarity: 'rare',
      probability: 8
    },
    {
      id: 'boost_3',
      type: 'boost_credits',
      name: '3 Boost Credits',
      description: 'Multiple boost credits',
      value: 3,
      icon: 'Rocket',
      color: '#FF6B6B',
      rarity: 'rare',
      probability: 6
    },
    {
      id: 'voice_3',
      type: 'voice_effects',
      name: '3 Voice Effects',
      description: 'Multiple voice effects',
      value: 3,
      icon: 'Microphone',
      color: '#4ECDC4',
      rarity: 'rare',
      probability: 4
    },
    {
      id: 'theme_premium',
      type: 'themes',
      name: 'Premium Theme',
      description: 'Unlock a premium theme',
      value: 1,
      icon: 'Palette',
      color: '#9B59B6',
      rarity: 'rare',
      probability: 2
    },

    // Epic Rewards (8% probability)
    {
      id: 'coins_100',
      type: 'coins',
      name: '₦100 Coins',
      description: 'Great coin reward',
      value: 10000, // ₦100 in kobo
      icon: 'Coins',
      color: '#FFD700',
      rarity: 'epic',
      probability: 3
    },
    {
      id: 'boost_5',
      type: 'boost_credits',
      name: '5 Boost Credits',
      description: 'Many boost credits',
      value: 5,
      icon: 'Rocket',
      color: '#FF6B6B',
      rarity: 'epic',
      probability: 2
    },
    {
      id: 'badge_special',
      type: 'badges',
      name: 'Special Badge',
      description: 'Exclusive achievement badge',
      value: 1,
      icon: 'Trophy',
      color: '#E74C3C',
      rarity: 'epic',
      probability: 2
    },
    {
      id: 'epic_chest',
      type: 'epic_chest',
      name: 'Epic Chest',
      description: 'Contains amazing rewards',
      value: 1,
      icon: 'Chest',
      color: '#F39C12',
      rarity: 'epic',
      probability: 1
    },

    // Legendary Rewards (2% probability)
    {
      id: 'coins_500',
      type: 'coins',
      name: '₦500 Coins',
      description: 'Amazing coin reward',
      value: 50000, // ₦500 in kobo
      icon: 'Coins',
      color: '#FFD700',
      rarity: 'legendary',
      probability: 1
    },
    {
      id: 'boost_10',
      type: 'boost_credits',
      name: '10 Boost Credits',
      description: 'Maximum boost credits',
      value: 10,
      icon: 'Rocket',
      color: '#FF6B6B',
      rarity: 'legendary',
      probability: 0.5
    },
    {
      id: 'voice_10',
      type: 'voice_effects',
      name: '10 Voice Effects',
      description: 'Maximum voice effects',
      value: 10,
      icon: 'Microphone',
      color: '#4ECDC4',
      rarity: 'legendary',
      probability: 0.5
    }
  ];

  private readonly DEFAULT_SETTINGS: SpinWheelSettings = {
    dailySpinCost: 0, // Free daily spin
    doubleSpinCost: 20000, // ₦200 in kobo
    maxStreakBonus: 3, // 3x multiplier
    streakResetDays: 1, // Reset after 1 day without spin
    epicChestUnlockStreak: 7, // 7-day streak for epic chest
    rewardProbabilities: {
      common: 70,
      rare: 20,
      epic: 8,
      legendary: 2
    },
    maxDailySpins: 2, // 1 free + 1 double spin
    boostCreditsReward: 1,
    voiceEffectsReward: 1
  };

  /**
   * Get daily spin status
   */
  async getDailySpinStatus(): Promise<DailySpin> {
    try {
      const response = await apiService.request('/spin-wheel/daily-status');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch daily spin status');
      }
    } catch (error) {
      console.error('Error fetching daily spin status:', error);
      throw error;
    }
  }

  /**
   * Perform a spin
   */
  async performSpin(isDoubleSpin: boolean = false): Promise<{
    success: boolean;
    result?: SpinResult;
    message?: string;
  }> {
    try {
      const response = await apiService.request('/spin-wheel/spin', {
        method: 'POST',
        body: JSON.stringify({ isDoubleSpin })
      });

      return response;
    } catch (error) {
      console.error('Error performing spin:', error);
      throw error;
    }
  }

  /**
   * Get available rewards
   */
  async getAvailableRewards(): Promise<SpinReward[]> {
    try {
      const response = await apiService.request('/spin-wheel/rewards');
      
      if (response.success) {
        return response.data;
      } else {
        return this.DEFAULT_REWARDS;
      }
    } catch (error) {
      console.error('Error fetching rewards:', error);
      return this.DEFAULT_REWARDS;
    }
  }

  /**
   * Get spin history
   */
  async getSpinHistory(
    filters?: {
      startDate?: string;
      endDate?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    results: SpinResult[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/spin-wheel/history?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch spin history');
      }
    } catch (error) {
      console.error('Error fetching spin history:', error);
      throw error;
    }
  }

  /**
   * Get epic chests
   */
  async getEpicChests(): Promise<EpicChest[]> {
    try {
      const response = await apiService.request('/spin-wheel/epic-chests');
      
      if (response.success) {
        return response.data;
      } else {
        return [];
      }
    } catch (error) {
      console.error('Error fetching epic chests:', error);
      return [];
    }
  }

  /**
   * Open epic chest
   */
  async openEpicChest(chestId: string): Promise<{
    success: boolean;
    rewards?: Array<{
      type: string;
      name: string;
      value: number;
    }>;
    message?: string;
  }> {
    try {
      const response = await apiService.request(`/spin-wheel/epic-chests/${chestId}/open`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error opening epic chest:', error);
      throw error;
    }
  }

  /**
   * Get spin wheel statistics
   */
  async getSpinWheelStats(): Promise<SpinWheelStats> {
    try {
      const response = await apiService.request('/spin-wheel/stats');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch spin wheel stats');
      }
    } catch (error) {
      console.error('Error fetching spin wheel stats:', error);
      throw error;
    }
  }

  /**
   * Get spin wheel settings
   */
  async getSpinWheelSettings(): Promise<SpinWheelSettings> {
    try {
      const response = await apiService.request('/spin-wheel/settings');
      
      if (response.success) {
        return response.data;
      } else {
        return this.DEFAULT_SETTINGS;
      }
    } catch (error) {
      console.error('Error fetching spin wheel settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Calculate streak bonus
   */
  calculateStreakBonus(streakCount: number): number {
    const settings = this.DEFAULT_SETTINGS;
    const bonus = Math.min(streakCount, settings.maxStreakBonus);
    return bonus;
  }

  /**
   * Check if user can spin
   */
  async canSpin(): Promise<{
    canSpin: boolean;
    reason?: string;
    nextSpinAvailable?: string;
  }> {
    try {
      const dailySpin = await this.getDailySpinStatus();
      
      if (dailySpin.isSpun && !dailySpin.doubleSpinUsed) {
        return {
          canSpin: true,
          reason: 'Double spin available'
        };
      }

      if (dailySpin.isSpun && dailySpin.doubleSpinUsed) {
        return {
          canSpin: false,
          reason: 'Daily spins completed',
          nextSpinAvailable: dailySpin.nextSpinAvailable
        };
      }

      return { canSpin: true };
    } catch (error) {
      console.error('Error checking spin eligibility:', error);
      return {
        canSpin: false,
        reason: 'Unable to verify spin eligibility'
      };
    }
  }

  /**
   * Simulate spin result (for preview)
   */
  simulateSpinResult(): SpinReward {
    const rewards = this.DEFAULT_REWARDS;
    const random = Math.random() * 100;
    let cumulativeProbability = 0;

    for (const reward of rewards) {
      cumulativeProbability += reward.probability;
      if (random <= cumulativeProbability) {
        return reward;
      }
    }

    // Fallback to first reward
    return rewards[0];
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    return `₦${(amount / 100).toLocaleString()}`;
  }

  /**
   * Get rarity color
   */
  getRarityColor(rarity: string): string {
    const colors = {
      'common': '#95A5A6',
      'rare': '#3498DB',
      'epic': '#9B59B6',
      'legendary': '#F39C12'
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
      'legendary': 'success' as const
    };
    return variants[rarity as keyof typeof variants] || 'default';
  }

  /**
   * Get reward type display name
   */
  getRewardTypeDisplay(type: string): string {
    const types = {
      'coins': 'Coins',
      'boost_credits': 'Boost Credits',
      'voice_effects': 'Voice Effects',
      'themes': 'Themes',
      'badges': 'Badges',
      'epic_chest': 'Epic Chest'
    };
    return types[type as keyof typeof types] || type;
  }

  /**
   * Get time until next spin
   */
  getTimeUntilNextSpin(nextSpinAvailable: string): {
    hours: number;
    minutes: number;
    seconds: number;
    isAvailable: boolean;
  } {
    const nextSpin = new Date(nextSpinAvailable);
    const now = new Date();
    const diffTime = nextSpin.getTime() - now.getTime();

    if (diffTime <= 0) {
      return {
        hours: 0,
        minutes: 0,
        seconds: 0,
        isAvailable: true
      };
    }

    const hours = Math.floor(diffTime / (1000 * 60 * 60));
    const minutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffTime % (1000 * 60)) / 1000);

    return {
      hours,
      minutes,
      seconds,
      isAvailable: false
    };
  }

  /**
   * Get streak display
   */
  getStreakDisplay(streakCount: number): string {
    if (streakCount === 0) return 'No streak';
    if (streakCount === 1) return '1 day streak';
    return `${streakCount} day streak`;
  }

  /**
   * Get epic chest unlock progress
   */
  getEpicChestProgress(streakCount: number): {
    current: number;
    required: number;
    progress: number;
    isUnlocked: boolean;
  } {
    const required = this.DEFAULT_SETTINGS.epicChestUnlockStreak;
    const current = Math.min(streakCount, required);
    const progress = (current / required) * 100;
    const isUnlocked = streakCount >= required;

    return {
      current,
      required,
      progress,
      isUnlocked
    };
  }
}

export const spinWheelService = new SpinWheelService();
export default spinWheelService;
