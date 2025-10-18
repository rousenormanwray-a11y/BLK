// ONESHOT Gamification & XP Service
// Handles all gamification logic, XP calculations, achievements, and rewards

export interface UserProgress {
  userId: string;
  level: number;
  xp: number;
  totalXP: number;
  xpToNextLevel: number;
  streak: number;
  longestStreak: number;
  badges: Badge[];
  achievements: Achievement[];
  quests: Quest[];
  seasonPass: SeasonPassProgress;
  lastActive: Date;
  stats: UserStats;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'match' | 'streak' | 'social' | 'tournament' | 'special';
  unlockedAt: Date;
  progress?: number;
  maxProgress?: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'match' | 'streak' | 'social' | 'tournament' | 'special';
  points: number;
  unlockedAt: Date;
  isSecret: boolean;
  progress?: number;
  maxProgress?: number;
}

export interface Quest {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'special';
  category: 'match' | 'social' | 'booking' | 'challenge' | 'tournament';
  reward: QuestReward;
  progress: number;
  maxProgress: number;
  isCompleted: boolean;
  expiresAt: Date;
  requirements: QuestRequirement[];
}

export interface QuestRequirement {
  type: 'win_matches' | 'play_matches' | 'book_tables' | 'join_crews' | 'share_clips' | 'challenge_players' | 'earn_xp' | 'maintain_streak';
  value: number;
  current: number;
  description: string;
}

export interface QuestReward {
  xp: number;
  points: number;
  cash: number;
  items: string[];
  badges: string[];
}

export interface SeasonPassProgress {
  level: number;
  xp: number;
  xpToNextLevel: number;
  isPremium: boolean;
  rewards: SeasonPassReward[];
  endDate: Date;
}

export interface SeasonPassReward {
  level: number;
  type: 'free' | 'premium';
  reward: QuestReward;
  isClaimed: boolean;
  isUnlocked: boolean;
}

export interface UserStats {
  totalMatches: number;
  totalWins: number;
  totalLosses: number;
  winRate: number;
  totalFramesWon: number;
  totalFramesLost: number;
  averageFrameTime: number;
  longestBreak: number;
  totalChallenges: number;
  challengesWon: number;
  totalTournaments: number;
  tournamentsWon: number;
  totalBookings: number;
  totalCrews: number;
  totalFriends: number;
  totalClipsShared: number;
  totalXP: number;
  totalPoints: number;
  totalCashEarned: number;
  totalCashSpent: number;
}

export interface LootBox {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  cost: number;
  currency: 'points' | 'cash';
  contents: LootBoxItem[];
  dropRates: DropRate[];
}

export interface LootBoxItem {
  id: string;
  name: string;
  type: 'avatar' | 'cue' | 'badge' | 'points' | 'cash' | 'xp_boost';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  value: number;
  description: string;
}

export interface DropRate {
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  percentage: number;
}

export class GamificationService {
  private static instance: GamificationService;
  private readonly XP_PER_LEVEL_BASE = 1000;
  private readonly XP_MULTIPLIER = 1.2;
  private readonly MAX_LEVEL = 100;
  private readonly DAILY_QUEST_RESET_HOUR = 0;
  private readonly WEEKLY_QUEST_RESET_DAY = 1; // Monday

  public static getInstance(): GamificationService {
    if (!GamificationService.instance) {
      GamificationService.instance = new GamificationService();
    }
    return GamificationService.instance;
  }

  /**
   * Calculate XP required for a specific level
   */
  public calculateXPForLevel(level: number): number {
    if (level <= 1) return 0;
    return Math.floor(this.XP_PER_LEVEL_BASE * Math.pow(this.XP_MULTIPLIER, level - 2));
  }

  /**
   * Calculate total XP required to reach a level
   */
  public calculateTotalXPForLevel(level: number): number {
    let totalXP = 0;
    for (let i = 1; i < level; i++) {
      totalXP += this.calculateXPForLevel(i);
    }
    return totalXP;
  }

  /**
   * Calculate level from total XP
   */
  public calculateLevelFromXP(totalXP: number): number {
    let level = 1;
    let xpNeeded = 0;
    
    while (level <= this.MAX_LEVEL && xpNeeded <= totalXP) {
      xpNeeded += this.calculateXPForLevel(level);
      level++;
    }
    
    return Math.min(level - 1, this.MAX_LEVEL);
  }

  /**
   * Calculate XP to next level
   */
  public calculateXPToNextLevel(currentLevel: number, currentXP: number): number {
    const totalXPForNextLevel = this.calculateTotalXPForLevel(currentLevel + 1);
    const totalXPForCurrentLevel = this.calculateTotalXPForLevel(currentLevel);
    return Math.max(0, totalXPForNextLevel - currentXP);
  }

  /**
   * Award XP for various actions
   */
  public awardXP(userId: string, action: string, metadata: any = {}): { xp: number; levelUp: boolean; newLevel?: number } {
    const baseXP = this.getBaseXPForAction(action);
    const multiplier = this.calculateXPMultiplier(userId, action, metadata);
    const bonusXP = this.calculateBonusXP(userId, action, metadata);
    
    const totalXP = Math.floor((baseXP + bonusXP) * multiplier);
    
    // Update user progress
    const userProgress = this.getUserProgress(userId);
    const oldLevel = userProgress.level;
    
    userProgress.xp += totalXP;
    userProgress.totalXP += totalXP;
    userProgress.level = this.calculateLevelFromXP(userProgress.totalXP);
    
    const levelUp = userProgress.level > oldLevel;
    
    if (levelUp) {
      this.handleLevelUp(userId, userProgress.level);
    }
    
    // Check for achievements
    this.checkAchievements(userId, action, metadata);
    
    // Update quest progress
    this.updateQuestProgress(userId, action, metadata);
    
    return {
      xp: totalXP,
      levelUp,
      newLevel: levelUp ? userProgress.level : undefined
    };
  }

  /**
   * Get base XP for different actions
   */
  private getBaseXPForAction(action: string): number {
    const xpValues = {
      'match_win': 100,
      'match_loss': 25,
      'challenge_win': 150,
      'challenge_loss': 40,
      'tournament_win': 500,
      'tournament_participation': 100,
      'booking': 50,
      'crew_join': 75,
      'crew_win': 200,
      'clip_share': 30,
      'daily_login': 25,
      'quest_complete': 100,
      'achievement_unlock': 50,
      'badge_earn': 25,
      'friend_add': 20,
      'first_match': 200,
      'first_win': 300,
      'first_challenge': 150,
      'first_tournament': 250,
      'streak_3': 100,
      'streak_5': 200,
      'streak_10': 500,
      'perfect_game': 1000,
      'comeback_win': 300,
      'underdog_win': 400
    };
    
    return (xpValues as any)[action] || 10;
  }

  /**
   * Calculate XP multiplier based on various factors
   */
  private calculateXPMultiplier(userId: string, action: string, metadata: any): number {
    const userProgress = this.getUserProgress(userId);
    let multiplier = 1;
    
    // Streak bonus
    if (userProgress.streak > 0) {
      multiplier += Math.min(userProgress.streak * 0.1, 2); // Max 2x bonus
    }
    
    // Level bonus (higher levels get slightly less XP)
    multiplier *= Math.max(0.5, 1 - (userProgress.level * 0.01));
    
    // Premium membership bonus
    if (metadata.isPremium) {
      multiplier *= 1.5;
    }
    
    // Weekend bonus
    const dayOfWeek = new Date().getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      multiplier *= 1.2;
    }
    
    // Event bonus
    if (metadata.eventBonus) {
      multiplier *= metadata.eventBonus;
    }
    
    return Math.min(multiplier, 5); // Cap at 5x
  }

  /**
   * Calculate bonus XP for special circumstances
   */
  private calculateBonusXP(userId: string, action: string, metadata: any): number {
    let bonusXP = 0;
    
    // First time bonus
    if (metadata.isFirstTime) {
      bonusXP += 100;
    }
    
    // Underdog bonus
    if (metadata.isUnderdog) {
      bonusXP += 200;
    }
    
    // Perfect game bonus
    if (metadata.isPerfectGame) {
      bonusXP += 500;
    }
    
    // Comeback bonus
    if (metadata.isComeback) {
      bonusXP += 150;
    }
    
    return bonusXP;
  }

  /**
   * Handle level up rewards
   */
  private handleLevelUp(userId: string, newLevel: number): void {
    const userProgress = this.getUserProgress(userId);
    
    // Award level up rewards
    const rewards = this.getLevelUpRewards(newLevel);
    
    // Add rewards to user
    userProgress.stats.totalXP += rewards.xp;
    userProgress.stats.totalPoints += rewards.points;
    userProgress.stats.totalCashEarned += rewards.cash;
    
    // Unlock new features
    this.unlockLevelFeatures(userId, newLevel);
    
    // Check for level-based achievements
    this.checkLevelAchievements(userId, newLevel);
  }

  /**
   * Get rewards for reaching a level
   */
  private getLevelUpRewards(level: number): QuestReward {
    const baseReward = {
      xp: 0,
      points: 100,
      cash: 50,
      items: [],
      badges: []
    };
    
    // Special rewards for milestone levels
    if (level % 10 === 0) {
      baseReward.points *= 5;
      baseReward.cash *= 3;
      (baseReward.items as any[]).push(`level_${level}_badge`);
    }
    
    if (level % 25 === 0) {
      baseReward.points *= 10;
      baseReward.cash *= 5;
      (baseReward.items as any[]).push(`legendary_${level}_avatar`);
    }
    
    return baseReward;
  }

  /**
   * Unlock features based on level
   */
  private unlockLevelFeatures(userId: string, level: number): void {
    const unlocks = {
      5: ['crew_creation'],
      10: ['tournament_creation'],
      15: ['premium_features'],
      20: ['advanced_stats'],
      25: ['custom_avatars'],
      30: ['private_tournaments'],
      40: ['crew_wars'],
      50: ['admin_features'],
      75: ['beta_features'],
      100: ['legendary_status']
    };
    
    const features = (unlocks as any)[level];
    if (features) {
      // Unlock features for user
      console.log(`Unlocked features for level ${level}:`, features);
    }
  }

  /**
   * Check and unlock achievements
   */
  private checkAchievements(userId: string, action: string, metadata: any): void {
    const userProgress = this.getUserProgress(userId);
    const achievements = this.getAvailableAchievements();
    
    achievements.forEach(achievement => {
      if (userProgress.achievements.some(a => a.id === achievement.id)) {
        return; // Already unlocked
      }
      
      if (this.checkAchievementRequirement(achievement, userProgress, action, metadata)) {
        this.unlockAchievement(userId, achievement);
      }
    });
  }

  /**
   * Check if achievement requirement is met
   */
  private checkAchievementRequirement(achievement: Achievement, userProgress: UserProgress, action: string, metadata: any): boolean {
    // This would contain specific logic for each achievement
    // For now, return false as a placeholder
    return false;
  }

  /**
   * Unlock an achievement
   */
  private unlockAchievement(userId: string, achievement: Achievement): void {
    const userProgress = this.getUserProgress(userId);
    
    achievement.unlockedAt = new Date();
    userProgress.achievements.push(achievement);
    
    // Award achievement rewards
    this.awardXP(userId, 'achievement_unlock', { achievementId: achievement.id });
    
    // Send notification
    this.sendAchievementNotification(userId, achievement);
  }

  /**
   * Check and unlock badges
   */
  private checkBadges(userId: string, action: string, metadata: any): void {
    const userProgress = this.getUserProgress(userId);
    const badges = this.getAvailableBadges();
    
    badges.forEach(badge => {
      if (userProgress.badges.some(b => b.id === badge.id)) {
        return; // Already unlocked
      }
      
      if (this.checkBadgeRequirement(badge, userProgress, action, metadata)) {
        this.unlockBadge(userId, badge);
      }
    });
  }

  /**
   * Unlock a badge
   */
  private unlockBadge(userId: string, badge: Badge): void {
    const userProgress = this.getUserProgress(userId);
    
    badge.unlockedAt = new Date();
    userProgress.badges.push(badge);
    
    // Award badge rewards
    this.awardXP(userId, 'badge_earn', { badgeId: badge.id });
    
    // Send notification
    this.sendBadgeNotification(userId, badge);
  }

  /**
   * Update quest progress
   */
  private updateQuestProgress(userId: string, action: string, metadata: any): void {
    const userProgress = this.getUserProgress(userId);
    
    userProgress.quests.forEach(quest => {
      if (quest.isCompleted) return;
      
      quest.requirements.forEach(requirement => {
        if (this.matchesQuestRequirement(requirement, action, metadata)) {
          requirement.current = Math.min(requirement.current + 1, requirement.value);
        }
      });
      
      // Check if quest is completed
      const isCompleted = quest.requirements.every(req => req.current >= req.value);
      if (isCompleted && !quest.isCompleted) {
        this.completeQuest(userId, quest);
      }
    });
  }

  /**
   * Complete a quest
   */
  private completeQuest(userId: string, quest: Quest): void {
    quest.isCompleted = true;
    
    // Award quest rewards
    const userProgress = this.getUserProgress(userId);
    userProgress.stats.totalXP += quest.reward.xp;
    userProgress.stats.totalPoints += quest.reward.points;
    userProgress.stats.totalCashEarned += quest.reward.cash;
    
    // Award XP for completing quest
    this.awardXP(userId, 'quest_complete', { questId: quest.id });
    
    // Send notification
    this.sendQuestCompletionNotification(userId, quest);
  }

  /**
   * Generate daily quests
   */
  public generateDailyQuests(userId: string): Quest[] {
    const quests: Quest[] = [
      {
        id: 'daily_first_game',
        name: 'First Game',
        description: 'Play your first game today',
        type: 'daily',
        category: 'match',
        reward: { xp: 50, points: 100, cash: 0, items: [], badges: [] },
        progress: 0,
        maxProgress: 1,
        isCompleted: false,
        expiresAt: this.getNextDay(),
        requirements: [{
          type: 'play_matches',
          value: 1,
          current: 0,
          description: 'Play 1 match'
        }]
      },
      {
        id: 'daily_win_streak',
        name: 'Win Streak',
        description: 'Win 3 games in a row',
        type: 'daily',
        category: 'match',
        reward: { xp: 150, points: 300, cash: 100, items: [], badges: [] },
        progress: 0,
        maxProgress: 3,
        isCompleted: false,
        expiresAt: this.getNextDay(),
        requirements: [{
          type: 'win_matches',
          value: 3,
          current: 0,
          description: 'Win 3 matches in a row'
        }]
      },
      {
        id: 'daily_social',
        name: 'Social Butterfly',
        description: 'Share a clip or join a crew',
        type: 'daily',
        category: 'social',
        reward: { xp: 75, points: 150, cash: 50, items: [], badges: [] },
        progress: 0,
        maxProgress: 1,
        isCompleted: false,
        expiresAt: this.getNextDay(),
        requirements: [{
          type: 'share_clips',
          value: 1,
          current: 0,
          description: 'Share 1 clip or join 1 crew'
        }]
      }
    ];
    
    return quests;
  }

  /**
   * Generate weekly quests
   */
  public generateWeeklyQuests(userId: string): Quest[] {
    const quests: Quest[] = [
      {
        id: 'weekly_champion',
        name: 'Weekly Champion',
        description: 'Win 10 matches this week',
        type: 'weekly',
        category: 'match',
        reward: { xp: 500, points: 1000, cash: 500, items: ['weekly_champion_badge'], badges: [] },
        progress: 0,
        maxProgress: 10,
        isCompleted: false,
        expiresAt: this.getNextWeek(),
        requirements: [{
          type: 'win_matches',
          value: 10,
          current: 0,
          description: 'Win 10 matches'
        }]
      },
      {
        id: 'weekly_crew_warrior',
        name: 'Crew Warrior',
        description: 'Participate in 5 crew challenges',
        type: 'weekly',
        category: 'challenge',
        reward: { xp: 300, points: 600, cash: 300, items: [], badges: [] },
        progress: 0,
        maxProgress: 5,
        isCompleted: false,
        expiresAt: this.getNextWeek(),
        requirements: [{
          type: 'challenge_players',
          value: 5,
          current: 0,
          description: 'Participate in 5 crew challenges'
        }]
      }
    ];
    
    return quests;
  }

  /**
   * Open a loot box
   */
  public openLootBox(userId: string, lootBoxId: string): LootBoxItem[] {
    const lootBox = this.getLootBoxById(lootBoxId);
    if (!lootBox) {
      throw new Error('Loot box not found');
    }
    
    const userProgress = this.getUserProgress(userId);
    
    // Check if user can afford the loot box
    if (lootBox.currency === 'points' && userProgress.stats.totalPoints < lootBox.cost) {
      throw new Error('Insufficient points');
    }
    if (lootBox.currency === 'cash' && userProgress.stats.totalCashEarned < lootBox.cost) {
      throw new Error('Insufficient cash');
    }
    
    // Deduct cost
    if (lootBox.currency === 'points') {
      userProgress.stats.totalPoints -= lootBox.cost;
    } else {
      userProgress.stats.totalCashSpent += lootBox.cost;
    }
    
    // Generate random items based on drop rates
    const items = this.generateLootBoxItems(lootBox);
    
    // Add items to user inventory
    items.forEach(item => {
      this.addItemToInventory(userId, item);
    });
    
    return items;
  }

  /**
   * Generate loot box items based on drop rates
   */
  private generateLootBoxItems(lootBox: LootBox): LootBoxItem[] {
    const items: LootBoxItem[] = [];
    const numItems = Math.floor(Math.random() * 3) + 1; // 1-3 items
    
    for (let i = 0; i < numItems; i++) {
      const random = Math.random() * 100;
      let cumulativePercentage = 0;
      
      for (const dropRate of lootBox.dropRates) {
        cumulativePercentage += dropRate.percentage;
        if (random <= cumulativePercentage) {
          const availableItems = lootBox.contents.filter(item => item.rarity === dropRate.rarity);
          if (availableItems.length > 0) {
            const randomItem = availableItems[Math.floor(Math.random() * availableItems.length)];
            items.push(randomItem);
          }
          break;
        }
      }
    }
    
    return items;
  }

  /**
   * Calculate streak bonus
   */
  public calculateStreakBonus(streak: number): number {
    if (streak < 3) return 1;
    if (streak < 5) return 1.2;
    if (streak < 10) return 1.5;
    if (streak < 20) return 2;
    return 3; // Max 3x bonus
  }

  /**
   * Get next day timestamp
   */
  private getNextDay(): Date {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(this.DAILY_QUEST_RESET_HOUR, 0, 0, 0);
    return tomorrow;
  }

  /**
   * Get next week timestamp
   */
  private getNextWeek(): Date {
    const nextWeek = new Date();
    const daysUntilMonday = (8 - nextWeek.getDay()) % 7;
    nextWeek.setDate(nextWeek.getDate() + daysUntilMonday);
    nextWeek.setHours(0, 0, 0, 0);
    return nextWeek;
  }

  /**
   * Mock methods - in real implementation, these would query the database
   */
  private getUserProgress(userId: string): UserProgress {
    // Mock implementation
    return {
      userId,
      level: 1,
      xp: 0,
      totalXP: 0,
      xpToNextLevel: 1000,
      streak: 0,
      longestStreak: 0,
      badges: [],
      achievements: [],
      quests: [],
      seasonPass: {
        level: 1,
        xp: 0,
        xpToNextLevel: 1000,
        isPremium: false,
        rewards: [],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      },
      lastActive: new Date(),
      stats: {
        totalMatches: 0,
        totalWins: 0,
        totalLosses: 0,
        winRate: 0,
        totalFramesWon: 0,
        totalFramesLost: 0,
        averageFrameTime: 0,
        longestBreak: 0,
        totalChallenges: 0,
        challengesWon: 0,
        totalTournaments: 0,
        tournamentsWon: 0,
        totalBookings: 0,
        totalCrews: 0,
        totalFriends: 0,
        totalClipsShared: 0,
        totalXP: 0,
        totalPoints: 0,
        totalCashEarned: 0,
        totalCashSpent: 0
      }
    };
  }

  private getAvailableAchievements(): Achievement[] {
    // Mock implementation
    return [];
  }

  private getAvailableBadges(): Badge[] {
    // Mock implementation
    return [];
  }

  private getLootBoxById(id: string): LootBox | null {
    // Mock implementation
    return null;
  }

  private matchesQuestRequirement(requirement: QuestRequirement, action: string, metadata: any): boolean {
    // Mock implementation
    return false;
  }

  private checkBadgeRequirement(badge: Badge, userProgress: UserProgress, action: string, metadata: any): boolean {
    // Mock implementation
    return false;
  }

  private addItemToInventory(userId: string, item: LootBoxItem): void {
    // Mock implementation
  }

  private sendAchievementNotification(userId: string, achievement: Achievement): void {
    // Mock implementation
  }

  private sendBadgeNotification(userId: string, badge: Badge): void {
    // Mock implementation
  }

  private sendQuestCompletionNotification(userId: string, quest: Quest): void {
    // Mock implementation
  }

  private checkLevelAchievements(userId: string, level: number): void {
    // Mock implementation
  }
}

export default GamificationService;
