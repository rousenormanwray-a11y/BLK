// ONESHOT Ranking & Tier System Service
// Handles all ranking logic, tier calculations, and challenge eligibility

export interface Player {
  id: string;
  nickname: string;
  rank: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  xp: number;
  level: number;
  winRate: number;
  totalGames: number;
  totalWins: number;
  streak: number;
  badges: string[];
  isGoldMember: boolean;
  lastActive: Date;
  location?: {
    lat: number;
    lng: number;
    city: string;
  };
}

export interface TierConfig {
  name: string;
  minRank: number;
  maxRank: number;
  minStake: number;
  challengeFee: number;
  canChallengeTop10: boolean;
  canChallengeTop1: boolean;
  perks: string[];
  color: string;
}

export interface ChallengeEligibility {
  canChallenge: boolean;
  reason: string;
  minStake: number;
  challengeFee: number;
  insuranceRequired: boolean;
  estimatedTotal: number;
}

export class RankingService {
  private static instance: RankingService;
  private tiers: TierConfig[] = [
    {
      name: 'Diamond',
      minRank: 1,
      maxRank: 1,
      minStake: 10000,
      challengeFee: 0,
      canChallengeTop10: true,
      canChallengeTop1: true,
      perks: ['Free challenges', 'Priority support', 'Exclusive tournaments'],
      color: '#FFD700'
    },
    {
      name: 'Platinum',
      minRank: 2,
      maxRank: 10,
      minStake: 5000,
      challengeFee: 0,
      canChallengeTop10: true,
      canChallengeTop1: false,
      perks: ['Free challenges within top 10', 'Premium features'],
      color: '#C0C0C0'
    },
    {
      name: 'Gold',
      minRank: 11,
      maxRank: 50,
      minStake: 2000,
      challengeFee: 1000,
      canChallengeTop10: true,
      canChallengeTop1: false,
      perks: ['Can challenge top 10 with fee', 'Gold membership benefits'],
      color: '#FFD700'
    },
    {
      name: 'Silver',
      minRank: 51,
      maxRank: 200,
      minStake: 1000,
      challengeFee: 2000,
      canChallengeTop10: false,
      canChallengeTop1: false,
      perks: ['Standard features'],
      color: '#C0C0C0'
    },
    {
      name: 'Bronze',
      minRank: 201,
      maxRank: Infinity,
      minStake: 500,
      challengeFee: 3000,
      canChallengeTop10: false,
      canChallengeTop1: false,
      perks: ['Basic features'],
      color: '#CD7F32'
    }
  ];

  public static getInstance(): RankingService {
    if (!RankingService.instance) {
      RankingService.instance = new RankingService();
    }
    return RankingService.instance;
  }

  /**
   * Calculate player's tier based on rank
   */
  public getPlayerTier(rank: number): TierConfig {
    return this.tiers.find(tier => rank >= tier.minRank && rank <= tier.maxRank) || this.tiers[this.tiers.length - 1];
  }

  /**
   * Calculate XP required for next level
   */
  public getXPForLevel(level: number): number {
    return Math.floor(1000 * Math.pow(1.2, level - 1));
  }

  /**
   * Calculate total XP for a level
   */
  public getTotalXPForLevel(level: number): number {
    let totalXP = 0;
    for (let i = 1; i < level; i++) {
      totalXP += this.getXPForLevel(i);
    }
    return totalXP;
  }

  /**
   * Calculate level from total XP
   */
  public getLevelFromXP(totalXP: number): number {
    let level = 1;
    let xpNeeded = 0;
    
    while (xpNeeded <= totalXP) {
      xpNeeded += this.getXPForLevel(level);
      level++;
    }
    
    return level - 1;
  }

  /**
   * Calculate XP gained from a match
   */
  public calculateMatchXP(winner: Player, loser: Player, stake: number): { winnerXP: number; loserXP: number } {
    const rankDifference = Math.abs(winner.rank - loser.rank);
    const baseXP = 100;
    const stakeMultiplier = Math.min(stake / 1000, 5); // Max 5x multiplier
    const rankMultiplier = Math.max(1 - (rankDifference / 100), 0.1); // Min 0.1x multiplier
    
    const winnerXP = Math.floor(baseXP * stakeMultiplier * rankMultiplier * 2);
    const loserXP = Math.floor(baseXP * stakeMultiplier * rankMultiplier * 0.5);
    
    return { winnerXP, loserXP };
  }

  /**
   * Calculate new rank after a match
   */
  public calculateNewRank(winner: Player, loser: Player): { newWinnerRank: number; newLoserRank: number } {
    const rankDifference = Math.abs(winner.rank - loser.rank);
    const kFactor = 32; // Standard ELO k-factor
    
    // Calculate expected scores
    const winnerExpected = 1 / (1 + Math.pow(10, (loser.rank - winner.rank) / 400));
    const loserExpected = 1 / (1 + Math.pow(10, (winner.rank - loser.rank) / 400));
    
    // Calculate new ratings
    const winnerNewRating = winner.rank + kFactor * (1 - winnerExpected);
    const loserNewRating = loser.rank + kFactor * (0 - loserExpected);
    
    return {
      newWinnerRank: Math.max(1, Math.floor(winnerNewRating)),
      newLoserRank: Math.max(1, Math.floor(loserNewRating))
    };
  }

  /**
   * Check if a player can challenge another player
   */
  public checkChallengeEligibility(challenger: Player, opponent: Player): ChallengeEligibility {
    const challengerTier = this.getPlayerTier(challenger.rank);
    const opponentTier = this.getPlayerTier(opponent.rank);
    
    // Check if opponent is in top 10
    const isOpponentTop10 = opponent.rank <= 10;
    const isOpponentTop1 = opponent.rank === 1;
    
    // Check if challenger is in top 10
    const isChallengerTop10 = challenger.rank <= 10;
    
    // Special rules for challenging top 1
    if (isOpponentTop1) {
      if (!isChallengerTop10) {
        return {
          canChallenge: false,
          reason: 'Only Top 10 players can challenge the #1 player',
          minStake: 0,
          challengeFee: 0,
          insuranceRequired: false,
          estimatedTotal: 0
        };
      }
    }
    
    // Check if challenger can challenge top 10
    if (isOpponentTop10 && !isChallengerTop10) {
      if (!challenger.isGoldMember && challengerTier.challengeFee > 0) {
        return {
          canChallenge: true,
          reason: 'You can challenge Top 10 players with a fee',
          minStake: challengerTier.minStake,
          challengeFee: challengerTier.challengeFee,
          insuranceRequired: true,
          estimatedTotal: challengerTier.minStake + challengerTier.challengeFee
        };
      }
    }
    
    // Standard challenge rules
    return {
      canChallenge: true,
      reason: 'Challenge is allowed',
      minStake: challengerTier.minStake,
      challengeFee: challengerTier.challengeFee,
      insuranceRequired: isOpponentTop10 && !isChallengerTop10,
      estimatedTotal: challengerTier.minStake + challengerTier.challengeFee
    };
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
   * Calculate daily quest rewards
   */
  public calculateQuestReward(questType: string, playerLevel: number): { xp: number; points: number; badge?: string } {
    const baseRewards = {
      'first_game': { xp: 50, points: 100 },
      'win_streak': { xp: 100, points: 200 },
      'challenge_friend': { xp: 75, points: 150 },
      'join_crew': { xp: 25, points: 50 },
      'book_table': { xp: 30, points: 60 },
      'share_clip': { xp: 20, points: 40 }
    };
    
    const baseReward = (baseRewards as any)[questType] || { xp: 25, points: 50 };
    const levelMultiplier = 1 + (playerLevel * 0.1);
    
    return {
      xp: Math.floor(baseReward.xp * levelMultiplier),
      points: Math.floor(baseReward.points * levelMultiplier),
      badge: questType === 'win_streak' ? 'streak_master' : undefined
    };
  }

  /**
   * Calculate leaderboard position
   */
  public calculateLeaderboardPosition(players: Player[], targetPlayer: Player): number {
    const sortedPlayers = [...players].sort((a, b) => {
      // Primary sort by rank
      if (a.rank !== b.rank) return a.rank - b.rank;
      
      // Secondary sort by XP
      if (a.xp !== b.xp) return b.xp - a.xp;
      
      // Tertiary sort by win rate
      return b.winRate - a.winRate;
    });
    
    return sortedPlayers.findIndex(p => p.id === targetPlayer.id) + 1;
  }

  /**
   * Get tier benefits
   */
  public getTierBenefits(tier: string): string[] {
    const tierConfig = this.tiers.find(t => t.name === tier);
    return tierConfig?.perks || [];
  }

  /**
   * Calculate next tier requirements
   */
  public getNextTierRequirements(currentRank: number): { nextTier: string; rankNeeded: number; benefits: string[] } {
    const currentTier = this.getPlayerTier(currentRank);
    const currentTierIndex = this.tiers.findIndex(t => t.name === currentTier.name);
    
    if (currentTierIndex === 0) {
      return {
        nextTier: 'Max Tier',
        rankNeeded: 0,
        benefits: ['You are at the highest tier!']
      };
    }
    
    const nextTier = this.tiers[currentTierIndex - 1];
    return {
      nextTier: nextTier.name,
      rankNeeded: nextTier.maxRank - currentRank,
      benefits: nextTier.perks
    };
  }

  /**
   * Calculate seasonal reset impact
   */
  public calculateSeasonalReset(currentRank: number, currentXP: number): { newRank: number; newXP: number; bonusXP: number } {
    // Keep top 100 players, reset others to 1000
    const newRank = currentRank <= 100 ? currentRank : 1000;
    
    // Convert 20% of current XP to bonus XP for next season
    const bonusXP = Math.floor(currentXP * 0.2);
    const newXP = currentXP - bonusXP;
    
    return { newRank, newXP, bonusXP };
  }
}

export default RankingService;
