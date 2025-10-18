// ONESHOT Wallet & Payment Service
// Handles all wallet operations, payment calculations, and transaction logic

export interface Wallet {
  id: string;
  userId: string;
  cashBalance: number;
  pointsBalance: number;
  escrowBalance: number;
  totalDeposited: number;
  totalWithdrawn: number;
  totalWon: number;
  totalLost: number;
  lastTransaction: Date;
  isFrozen: boolean;
  freezeReason?: string;
}

export interface Transaction {
  id: string;
  walletId: string;
  type: 'deposit' | 'withdrawal' | 'transfer' | 'challenge_win' | 'challenge_loss' | 'tournament_win' | 'tournament_entry' | 'booking_payment' | 'refund' | 'bonus' | 'penalty';
  amount: number;
  currency: 'NGN' | 'POINTS';
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'disputed';
  description: string;
  reference: string;
  provider?: 'paystack' | 'flutterwave' | 'monnify' | 'internal';
  metadata?: Record<string, any>;
  createdAt: Date;
  completedAt?: Date;
  fee?: number;
  netAmount?: number;
}

export interface PaymentProvider {
  name: string;
  code: string;
  isActive: boolean;
  feePercentage: number;
  minAmount: number;
  maxAmount: number;
  processingTime: string;
  supportedCurrencies: string[];
}

export interface EscrowTransaction {
  id: string;
  challengeId: string;
  amount: number;
  participants: string[];
  status: 'locked' | 'released' | 'disputed' | 'refunded';
  lockedAt: Date;
  releasedAt?: Date;
  winnerId?: string;
  disputeReason?: string;
}

export interface AnomalyScore {
  score: number; // 0-100
  factors: {
    velocity: number;
    circular: number;
    amount: number;
    frequency: number;
    location: number;
  };
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
}

export class WalletService {
  private static instance: WalletService;
  private paymentProviders: PaymentProvider[] = [
    {
      name: 'Paystack',
      code: 'paystack',
      isActive: true,
      feePercentage: 1.5,
      minAmount: 100,
      maxAmount: 1000000,
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    },
    {
      name: 'Flutterwave',
      code: 'flutterwave',
      isActive: true,
      feePercentage: 1.4,
      minAmount: 100,
      maxAmount: 1000000,
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    },
    {
      name: 'Monnify',
      code: 'monnify',
      isActive: true,
      feePercentage: 1.6,
      minAmount: 100,
      maxAmount: 1000000,
      processingTime: 'Instant',
      supportedCurrencies: ['NGN']
    }
  ];

  public static getInstance(): WalletService {
    if (!WalletService.instance) {
      WalletService.instance = new WalletService();
    }
    return WalletService.instance;
  }

  /**
   * Calculate payment fees
   */
  public calculatePaymentFees(amount: number, provider: string): { fee: number; netAmount: number; totalAmount: number } {
    const providerConfig = this.paymentProviders.find(p => p.code === provider);
    if (!providerConfig) {
      throw new Error('Payment provider not found');
    }

    const fee = Math.max(providerConfig.minAmount, Math.floor(amount * (providerConfig.feePercentage / 100)));
    const netAmount = amount - fee;
    const totalAmount = amount;

    return { fee, netAmount, totalAmount };
  }

  /**
   * Calculate withdrawal fees
   */
  public calculateWithdrawalFees(amount: number, method: 'bank' | 'mobile_money' | 'cash'): { fee: number; netAmount: number } {
    const fees = {
      bank: 0.5, // 0.5%
      mobile_money: 1.0, // 1%
      cash: 0 // Free for cash withdrawal
    };

    const feePercentage = fees[method];
    const fee = Math.floor(amount * (feePercentage / 100));
    const netAmount = amount - fee;

    return { fee, netAmount };
  }

  /**
   * Calculate challenge escrow amount
   */
  public calculateChallengeEscrow(stake: number, participants: number, insurance: boolean = false): { totalEscrow: number; perParticipant: number; insuranceFee: number } {
    const perParticipant = stake;
    const totalEscrow = perParticipant * participants;
    const insuranceFee = insurance ? Math.floor(totalEscrow * 0.05) : 0; // 5% insurance fee

    return { totalEscrow, perParticipant, insuranceFee };
  }

  /**
   * Calculate tournament entry fees
   */
  public calculateTournamentFees(entryFee: number, participants: number, prizePool: number): { totalFees: number; platformFee: number; prizePool: number } {
    const platformFeePercentage = 0.1; // 10% platform fee
    const platformFee = Math.floor(entryFee * participants * platformFeePercentage);
    const totalFees = entryFee * participants;
    const actualPrizePool = totalFees - platformFee;

    return { totalFees, platformFee, prizePool: actualPrizePool };
  }

  /**
   * Calculate booking costs
   */
  public calculateBookingCosts(basePrice: number, duration: number, surgeMultiplier: number = 1, upsells: { [key: string]: number } = {}): { totalCost: number; breakdown: any } {
    const baseCost = basePrice * duration;
    const surgeCost = baseCost * surgeMultiplier;
    
    let upsellTotal = 0;
    const upsellBreakdown: any = {};
    
    for (const [item, price] of Object.entries(upsells)) {
      upsellTotal += price;
      upsellBreakdown[item] = price;
    }
    
    const totalCost = surgeCost + upsellTotal;
    
    return {
      totalCost,
      breakdown: {
        baseCost,
        surgeCost,
        surgeMultiplier,
        upsells: upsellBreakdown,
        upsellTotal,
        totalCost
      }
    };
  }

  /**
   * Calculate anomaly score for transaction
   */
  public calculateAnomalyScore(transaction: Transaction, userHistory: Transaction[]): AnomalyScore {
    const factors = {
      velocity: this.calculateVelocityScore(transaction, userHistory),
      circular: this.calculateCircularScore(transaction, userHistory),
      amount: this.calculateAmountScore(transaction, userHistory),
      frequency: this.calculateFrequencyScore(transaction, userHistory),
      location: this.calculateLocationScore(transaction, userHistory)
    };

    const totalScore = Object.values(factors).reduce((sum, score) => sum + score, 0) / 5;
    
    let riskLevel: 'low' | 'medium' | 'high' | 'critical';
    if (totalScore < 25) riskLevel = 'low';
    else if (totalScore < 50) riskLevel = 'medium';
    else if (totalScore < 75) riskLevel = 'high';
    else riskLevel = 'critical';

    const recommendations = this.generateRecommendations(factors, riskLevel);

    return {
      score: Math.round(totalScore),
      factors,
      riskLevel,
      recommendations
    };
  }

  /**
   * Calculate velocity score (rapid transactions)
   */
  private calculateVelocityScore(transaction: Transaction, userHistory: Transaction[]): number {
    const recentTransactions = userHistory.filter(t => 
      t.createdAt > new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
    );
    
    if (recentTransactions.length === 0) return 0;
    
    const totalAmount = recentTransactions.reduce((sum, t) => sum + t.amount, 0);
    const avgAmount = totalAmount / recentTransactions.length;
    
    if (transaction.amount > avgAmount * 5) return 80;
    if (transaction.amount > avgAmount * 3) return 60;
    if (transaction.amount > avgAmount * 2) return 40;
    return 20;
  }

  /**
   * Calculate circular transaction score
   */
  private calculateCircularScore(transaction: Transaction, userHistory: Transaction[]): number {
    // Check for circular transactions (A -> B -> A)
    const recentTransfers = userHistory.filter(t => 
      t.type === 'transfer' && 
      t.createdAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
    );
    
    // Simple circular detection - in real implementation, this would be more sophisticated
    const circularPatterns = recentTransfers.filter(t => 
      t.metadata?.recipientId === transaction.metadata?.senderId
    );
    
    return circularPatterns.length * 20;
  }

  /**
   * Calculate amount score (unusual amounts)
   */
  private calculateAmountScore(transaction: Transaction, userHistory: Transaction[]): number {
    const historicalAmounts = userHistory.map(t => t.amount);
    const avgAmount = historicalAmounts.reduce((sum, amount) => sum + amount, 0) / historicalAmounts.length;
    const maxAmount = Math.max(...historicalAmounts);
    
    if (transaction.amount > maxAmount * 2) return 90;
    if (transaction.amount > avgAmount * 10) return 70;
    if (transaction.amount > avgAmount * 5) return 50;
    return 10;
  }

  /**
   * Calculate frequency score (too many transactions)
   */
  private calculateFrequencyScore(transaction: Transaction, userHistory: Transaction[]): number {
    const recentTransactions = userHistory.filter(t => 
      t.createdAt > new Date(Date.now() - 60 * 60 * 1000) // Last hour
    );
    
    if (recentTransactions.length > 20) return 100;
    if (recentTransactions.length > 10) return 70;
    if (recentTransactions.length > 5) return 40;
    return 10;
  }

  /**
   * Calculate location score (unusual locations)
   */
  private calculateLocationScore(transaction: Transaction, userHistory: Transaction[]): number {
    // This would check for unusual locations in real implementation
    // For now, return a base score
    return 10;
  }

  /**
   * Generate recommendations based on anomaly factors
   */
  private generateRecommendations(factors: any, riskLevel: string): string[] {
    const recommendations: string[] = [];
    
    if (factors.velocity > 60) {
      recommendations.push('High velocity detected - consider rate limiting');
    }
    
    if (factors.circular > 40) {
      recommendations.push('Circular transaction pattern detected - manual review required');
    }
    
    if (factors.amount > 70) {
      recommendations.push('Unusual amount detected - verify source of funds');
    }
    
    if (factors.frequency > 50) {
      recommendations.push('High transaction frequency - consider temporary restrictions');
    }
    
    if (riskLevel === 'critical') {
      recommendations.push('CRITICAL: Immediate manual review and potential account freeze');
    }
    
    return recommendations;
  }

  /**
   * Calculate bonus rewards
   */
  public calculateBonusRewards(userLevel: number, streak: number, isGoldMember: boolean): { xpBonus: number; pointsBonus: number; cashBonus: number } {
    const levelMultiplier = 1 + (userLevel * 0.1);
    const streakMultiplier = Math.min(1 + (streak * 0.1), 3);
    const goldMultiplier = isGoldMember ? 1.5 : 1;
    
    const totalMultiplier = levelMultiplier * streakMultiplier * goldMultiplier;
    
    return {
      xpBonus: Math.floor(50 * totalMultiplier),
      pointsBonus: Math.floor(100 * totalMultiplier),
      cashBonus: Math.floor(50 * totalMultiplier)
    };
  }

  /**
   * Calculate referral rewards
   */
  public calculateReferralRewards(referrerLevel: number, refereeLevel: number): { referrerReward: number; refereeReward: number } {
    const baseReward = 500;
    const levelBonus = Math.min(referrerLevel * 50, 1000);
    
    return {
      referrerReward: baseReward + levelBonus,
      refereeReward: baseReward
    };
  }

  /**
   * Calculate daily login bonus
   */
  public calculateDailyLoginBonus(consecutiveDays: number, isGoldMember: boolean): { xp: number; points: number; streak: number } {
    const baseXP = 25;
    const basePoints = 50;
    
    const streakMultiplier = Math.min(1 + (consecutiveDays * 0.1), 5);
    const goldMultiplier = isGoldMember ? 1.5 : 1;
    
    return {
      xp: Math.floor(baseXP * streakMultiplier * goldMultiplier),
      points: Math.floor(basePoints * streakMultiplier * goldMultiplier),
      streak: consecutiveDays
    };
  }

  /**
   * Calculate season pass rewards
   */
  public calculateSeasonPassRewards(tier: 'free' | 'premium', level: number): { xp: number; points: number; items: string[] } {
    const baseRewards = {
      free: { xp: 100, points: 200, items: ['Basic avatar frame'] },
      premium: { xp: 200, points: 500, items: ['Premium avatar frame', 'Exclusive cue', 'Bonus XP boost'] }
    };
    
    const baseReward = baseRewards[tier];
    const levelMultiplier = 1 + (level * 0.2);
    
    return {
      xp: Math.floor(baseReward.xp * levelMultiplier),
      points: Math.floor(baseReward.points * levelMultiplier),
      items: baseReward.items
    };
  }

  /**
   * Get available payment providers
   */
  public getAvailableProviders(amount: number): PaymentProvider[] {
    return this.paymentProviders.filter(provider => 
      provider.isActive && 
      amount >= provider.minAmount && 
      amount <= provider.maxAmount
    );
  }

  /**
   * Calculate transaction limits
   */
  public calculateTransactionLimits(userLevel: number, isGoldMember: boolean, accountAge: number): { dailyLimit: number; monthlyLimit: number; singleTransactionLimit: number } {
    const baseDailyLimit = 10000;
    const baseMonthlyLimit = 100000;
    const baseSingleLimit = 5000;
    
    const levelMultiplier = 1 + (userLevel * 0.1);
    const goldMultiplier = isGoldMember ? 2 : 1;
    const ageMultiplier = Math.min(1 + (accountAge / 30) * 0.1, 2); // Max 2x after 30 days
    
    return {
      dailyLimit: Math.floor(baseDailyLimit * levelMultiplier * goldMultiplier * ageMultiplier),
      monthlyLimit: Math.floor(baseMonthlyLimit * levelMultiplier * goldMultiplier * ageMultiplier),
      singleTransactionLimit: Math.floor(baseSingleLimit * levelMultiplier * goldMultiplier * ageMultiplier)
    };
  }
}

export default WalletService;
