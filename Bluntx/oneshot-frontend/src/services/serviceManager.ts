// ONESHOT Service Manager
// Centralized service management and business logic orchestration

import RankingService from './rankingService';
import WalletService from './walletService';
import ChallengeService from './challengeService';
import TournamentService from './tournamentService';
import GamificationService from './gamificationService';
import BookingService from './bookingService';
import NotificationService from './notificationService';

export interface ServiceManagerConfig {
  enableNotifications: boolean;
  enableRealTimeUpdates: boolean;
  enableAnalytics: boolean;
  enableCaching: boolean;
  cacheTimeout: number;
}

export interface BusinessEvent {
  id: string;
  type: string;
  userId: string;
  data: Record<string, any>;
  timestamp: Date;
  processed: boolean;
}

export interface ServiceHealth {
  service: string;
  status: 'healthy' | 'degraded' | 'down';
  lastCheck: Date;
  responseTime: number;
  error?: string;
}

export class ServiceManager {
  private static instance: ServiceManager;
  private config: ServiceManagerConfig;
  private services: Map<string, any>;
  private eventQueue: BusinessEvent[];
  private healthChecks: Map<string, ServiceHealth>;

  constructor(config: ServiceManagerConfig = {
    enableNotifications: true,
    enableRealTimeUpdates: true,
    enableAnalytics: true,
    enableCaching: true,
    cacheTimeout: 300000 // 5 minutes
  }) {
    this.config = config;
    this.services = new Map();
    this.eventQueue = [];
    this.healthChecks = new Map();
    
    this.initializeServices();
    this.startHealthChecks();
    this.startEventProcessor();
  }

  public static getInstance(config?: ServiceManagerConfig): ServiceManager {
    if (!ServiceManager.instance) {
      ServiceManager.instance = new ServiceManager(config);
    }
    return ServiceManager.instance;
  }

  /**
   * Initialize all services
   */
  private initializeServices(): void {
    this.services.set('ranking', RankingService.getInstance());
    this.services.set('wallet', WalletService.getInstance());
    this.services.set('challenge', ChallengeService.getInstance());
    this.services.set('tournament', TournamentService.getInstance());
    this.services.set('gamification', GamificationService.getInstance());
    this.services.set('booking', BookingService.getInstance());
    this.services.set('notification', NotificationService.getInstance());
  }

  /**
   * Get a service by name
   */
  public getService<T>(serviceName: string): T {
    const service = this.services.get(serviceName);
    if (!service) {
      throw new Error(`Service ${serviceName} not found`);
    }
    return service as T;
  }

  /**
   * Process a complete challenge flow
   */
  public async processChallengeFlow(
    challengerId: string,
    opponentId: string,
    stake: number,
    type: 'pvp' | 'crew' | 'friendly' = 'pvp'
  ): Promise<{
    challenge: any;
    escrow: any;
    notifications: any[];
    xpAward: any;
  }> {
    try {
      // 1. Check challenge eligibility
      const rankingService = this.getService<RankingService>('ranking');
      const challenger = await this.getUserById(challengerId);
      const opponent = await this.getUserById(opponentId);
      
      const eligibility = rankingService.checkChallengeEligibility(challenger, opponent);
      if (!eligibility.canChallenge) {
        throw new Error(eligibility.reason);
      }

      // 2. Create challenge
      const challengeService = this.getService<ChallengeService>('challenge');
      const challenge = challengeService.createChallenge(challengerId, opponentId, stake, type);

      // 3. Calculate and lock escrow
      const walletService = this.getService<WalletService>('wallet');
      const escrowAmount = walletService.calculateChallengeEscrow(stake, 2, true);
      
      // Lock funds in escrow
      await this.lockEscrowFunds(challengerId, opponentId, escrowAmount.totalEscrow);

      // 4. Send notifications
      const notifications = [];
      if (this.config.enableNotifications) {
        const notificationService = this.getService<NotificationService>('notification');
        const notification = await notificationService.sendChallengeNotification(
          challengerId,
          opponentId,
          challenge.id,
          'received'
        );
        notifications.push(notification);
      }

      // 5. Award XP for creating challenge
      const gamificationService = this.getService<GamificationService>('gamification');
      const xpAward = gamificationService.awardXP(challengerId, 'first_challenge', {
        stake,
        opponentRank: opponent.rank
      });

      // 6. Queue business event
      this.queueBusinessEvent({
        type: 'challenge_created',
        userId: challengerId,
        data: {
          challengeId: challenge.id,
          opponentId,
          stake,
          type
        }
      });

      return {
        challenge,
        escrow: escrowAmount,
        notifications,
        xpAward
      };
    } catch (error) {
      console.error('Error processing challenge flow:', error);
      throw error;
    }
  }

  /**
   * Process a complete booking flow
   */
  public async processBookingFlow(
    userId: string,
    venueId: string,
    tableId: string,
    date: Date,
    startTime: Date,
    duration: number,
    upsells: any[] = []
  ): Promise<{
    booking: any;
    payment: any;
    notifications: any[];
    xpAward: any;
  }> {
    try {
      // 1. Create booking
      const bookingService = this.getService<BookingService>('booking');
      const booking = bookingService.createBooking(
        userId,
        venueId,
        tableId,
        date,
        startTime,
        duration,
        upsells
      );

      // 2. Process payment
      const walletService = this.getService<WalletService>('wallet');
      const paymentResult = await this.processPayment(userId, booking.totalCost, 'booking');

      // 3. Send notifications
      const notifications = [];
      if (this.config.enableNotifications) {
        const notificationService = this.getService<NotificationService>('notification');
        const notification = await notificationService.sendBookingNotification(
          userId,
          booking.id,
          'confirmed'
        );
        notifications.push(notification);
      }

      // 4. Award XP for booking
      const gamificationService = this.getService<GamificationService>('gamification');
      const xpAward = gamificationService.awardXP(userId, 'booking', {
        venueId,
        duration,
        totalCost: booking.totalCost
      });

      // 5. Queue business event
      this.queueBusinessEvent({
        type: 'booking_created',
        userId,
        data: {
          bookingId: booking.id,
          venueId,
          tableId,
          totalCost: booking.totalCost
        }
      });

      return {
        booking,
        payment: paymentResult,
        notifications,
        xpAward
      };
    } catch (error) {
      console.error('Error processing booking flow:', error);
      throw error;
    }
  }

  /**
   * Process a complete tournament flow
   */
  public async processTournamentFlow(
    tournamentId: string,
    action: 'start' | 'end' | 'register' | 'complete'
  ): Promise<{
    tournament: any;
    notifications: any[];
    rewards: any[];
  }> {
    try {
      const tournamentService = this.getService<TournamentService>('tournament');
      const notificationService = this.getService<NotificationService>('notification');
      const gamificationService = this.getService<GamificationService>('gamification');

      let tournament;
      const notifications = [];
      const rewards = [];

      switch (action) {
        case 'start':
          tournament = await this.startTournament(tournamentId);
          // Notify all participants
          for (const participant of tournament.participants) {
            const notification = await notificationService.sendTournamentNotification(
              participant.userId,
              tournamentId,
              'started'
            );
            notifications.push(notification);
          }
          break;

        case 'end':
          tournament = await this.endTournament(tournamentId);
          // Award prizes and XP
          for (const participant of tournament.participants) {
            const xpAward = gamificationService.awardXP(
              participant.userId,
              'tournament_participation',
              { tournamentId, position: participant.position }
            );
            rewards.push(xpAward);
          }
          break;

        case 'register':
          // Handle registration logic
          break;

        case 'complete':
          // Handle completion logic
          break;
      }

      // Queue business event
      this.queueBusinessEvent({
        type: `tournament_${action}`,
        userId: 'system',
        data: { tournamentId, action }
      });

      return {
        tournament,
        notifications,
        rewards
      };
    } catch (error) {
      console.error('Error processing tournament flow:', error);
      throw error;
    }
  }

  /**
   * Process wallet transaction with fraud detection
   */
  public async processWalletTransaction(
    userId: string,
    type: 'deposit' | 'withdrawal' | 'transfer',
    amount: number,
    metadata: any = {}
  ): Promise<{
    transaction: any;
    anomalyScore: any;
    notifications: any[];
  }> {
    try {
      const walletService = this.getService<WalletService>('wallet');
      const notificationService = this.getService<NotificationService>('notification');

      // 1. Get user transaction history
      const userHistory = await this.getUserTransactionHistory(userId);

      // 2. Create transaction
      const transaction = {
        id: this.generateTransactionId(),
        userId,
        type,
        amount,
        status: 'pending',
        createdAt: new Date(),
        metadata
      };

      // 3. Calculate anomaly score
      const anomalyScore = walletService.calculateAnomalyScore(transaction as any, userHistory);

      // 4. Check if transaction should be flagged
      if (anomalyScore.riskLevel === 'high' || anomalyScore.riskLevel === 'critical') {
        transaction.status = 'flagged';
        // Notify admin
        await notificationService.sendNotification(
          'admin',
          'security_alert',
          'High Risk Transaction Detected',
          `Transaction ${transaction.id} flagged for user ${userId}`,
          {
            data: { transactionId: transaction.id, userId, anomalyScore },
            priority: 'urgent'
          }
        );
      } else {
        transaction.status = 'completed';
      }

      // 5. Send user notification
      const notifications = [];
      if (this.config.enableNotifications) {
        const notification = await notificationService.sendPaymentNotification(
          userId,
          transaction.id,
          type === 'deposit' ? 'received' : 'failed'
        );
        notifications.push(notification);
      }

      // 6. Queue business event
      this.queueBusinessEvent({
        type: 'wallet_transaction',
        userId,
        data: {
          transactionId: transaction.id,
          type,
          amount,
          anomalyScore
        }
      });

      return {
        transaction,
        anomalyScore,
        notifications
      };
    } catch (error) {
      console.error('Error processing wallet transaction:', error);
      throw error;
    }
  }

  /**
   * Process user level up
   */
  public async processLevelUp(userId: string, newLevel: number): Promise<{
    rewards: any;
    notifications: any[];
    unlocks: string[];
  }> {
    try {
      const gamificationService = this.getService<GamificationService>('gamification');
      const notificationService = this.getService<NotificationService>('notification');
      const rankingService = this.getService<RankingService>('ranking');

      // 1. Get level up rewards
      const rewards = (gamificationService as any).getLevelUpRewards(newLevel);

      // 2. Unlock new features
      const unlocks = this.getUnlockedFeatures(newLevel);

      // 3. Send notifications
      const notifications = [];
      if (this.config.enableNotifications) {
        const notification = await notificationService.sendGamificationNotification(
          userId,
          'level_up',
          { level: newLevel, rewards, unlocks }
        );
        notifications.push(notification);
      }

      // 4. Check for tier promotion
      const user = await this.getUserById(userId);
      const newTier = rankingService.getPlayerTier(user.rank);
      const nextTier = rankingService.getNextTierRequirements(user.rank);

      // 5. Queue business event
      this.queueBusinessEvent({
        type: 'level_up',
        userId,
        data: {
          newLevel,
          rewards,
          unlocks,
          tier: newTier.name,
          nextTier: nextTier.nextTier
        }
      });

      return {
        rewards,
        notifications,
        unlocks
      };
    } catch (error) {
      console.error('Error processing level up:', error);
      throw error;
    }
  }

  /**
   * Queue a business event for processing
   */
  private queueBusinessEvent(event: Omit<BusinessEvent, 'id' | 'timestamp' | 'processed'>): void {
    const businessEvent: BusinessEvent = {
      id: this.generateEventId(),
      timestamp: new Date(),
      processed: false,
      ...event
    };

    this.eventQueue.push(businessEvent);
  }

  /**
   * Process queued business events
   */
  private async processEventQueue(): Promise<void> {
    const unprocessedEvents = this.eventQueue.filter(event => !event.processed);
    
    for (const event of unprocessedEvents) {
      try {
        await this.processBusinessEvent(event);
        event.processed = true;
      } catch (error) {
        console.error(`Error processing event ${event.id}:`, error);
        // In real implementation, you might want to retry or move to dead letter queue
      }
    }

    // Clean up processed events
    this.eventQueue = this.eventQueue.filter(event => !event.processed);
  }

  /**
   * Process a single business event
   */
  private async processBusinessEvent(event: BusinessEvent): Promise<void> {
    switch (event.type) {
      case 'challenge_created':
        await this.handleChallengeCreated(event);
        break;
      case 'booking_created':
        await this.handleBookingCreated(event);
        break;
      case 'tournament_started':
        await this.handleTournamentStarted(event);
        break;
      case 'wallet_transaction':
        await this.handleWalletTransaction(event);
        break;
      case 'level_up':
        await this.handleLevelUp(event);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }

  /**
   * Handle challenge created event
   */
  private async handleChallengeCreated(event: BusinessEvent): Promise<void> {
    // Update analytics, send real-time updates, etc.
    if (this.config.enableRealTimeUpdates) {
      const notificationService = this.getService<NotificationService>('notification');
      await notificationService.sendRealTimeEvent(
        event.userId,
        'challenge_created',
        event.data
      );
    }
  }

  /**
   * Handle booking created event
   */
  private async handleBookingCreated(event: BusinessEvent): Promise<void> {
    // Update venue availability, send real-time updates, etc.
    if (this.config.enableRealTimeUpdates) {
      const notificationService = this.getService<NotificationService>('notification');
      await notificationService.sendRealTimeEvent(
        event.userId,
        'booking_created',
        event.data
      );
    }
  }

  /**
   * Handle tournament started event
   */
  private async handleTournamentStarted(event: BusinessEvent): Promise<void> {
    // Update tournament status, send real-time updates, etc.
    if (this.config.enableRealTimeUpdates) {
      const notificationService = this.getService<NotificationService>('notification');
      await notificationService.sendRealTimeEvent(
        'system',
        'tournament_started',
        event.data
      );
    }
  }

  /**
   * Handle wallet transaction event
   */
  private async handleWalletTransaction(event: BusinessEvent): Promise<void> {
    // Update fraud detection models, send real-time updates, etc.
    if (this.config.enableAnalytics) {
      // Update analytics
    }
  }

  /**
   * Handle level up event
   */
  private async handleLevelUp(event: BusinessEvent): Promise<void> {
    // Update leaderboards, send real-time updates, etc.
    if (this.config.enableRealTimeUpdates) {
      const notificationService = this.getService<NotificationService>('notification');
      await notificationService.sendRealTimeEvent(
        event.userId,
        'level_up',
        event.data
      );
    }
  }

  /**
   * Start health checks for all services
   */
  private startHealthChecks(): void {
    setInterval(() => {
      this.performHealthChecks();
    }, 30000); // Check every 30 seconds
  }

  /**
   * Perform health checks on all services
   */
  private async performHealthChecks(): Promise<void> {
    for (const [serviceName, service] of Array.from(this.services.entries())) {
      try {
        const startTime = Date.now();
        // In real implementation, you would call a health check method on each service
        const responseTime = Date.now() - startTime;
        
        this.healthChecks.set(serviceName, {
          service: serviceName,
          status: 'healthy',
          lastCheck: new Date(),
          responseTime
        });
      } catch (error) {
        this.healthChecks.set(serviceName, {
          service: serviceName,
          status: 'down',
          lastCheck: new Date(),
          responseTime: 0,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
  }

  /**
   * Start event processor
   */
  private startEventProcessor(): void {
    setInterval(() => {
      this.processEventQueue();
    }, 1000); // Process events every second
  }

  /**
   * Get service health status
   */
  public getServiceHealth(): ServiceHealth[] {
    return Array.from(this.healthChecks.values());
  }

  /**
   * Get overall system health
   */
  public getSystemHealth(): {
    status: 'healthy' | 'degraded' | 'down';
    services: ServiceHealth[];
    uptime: number;
  } {
    const services = this.getServiceHealth();
    const healthyServices = services.filter(s => s.status === 'healthy').length;
    const totalServices = services.length;
    
    let status: 'healthy' | 'degraded' | 'down';
    if (healthyServices === totalServices) {
      status = 'healthy';
    } else if (healthyServices > totalServices / 2) {
      status = 'degraded';
    } else {
      status = 'down';
    }

    return {
      status,
      services,
      uptime: process.uptime()
    };
  }

  /**
   * Get unlocked features for a level
   */
  private getUnlockedFeatures(level: number): string[] {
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
    
    return (unlocks as any)[level] || [];
  }

  /**
   * Generate unique IDs
   */
  private generateTransactionId(): string {
    return `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateEventId(): string {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Mock methods - in real implementation, these would interact with actual services
   */
  private async getUserById(id: string): Promise<any> {
    // Mock implementation
    return null;
  }

  private async lockEscrowFunds(userId1: string, userId2: string, amount: number): Promise<void> {
    // Mock implementation
  }

  private async processPayment(userId: string, amount: number, type: string): Promise<any> {
    // Mock implementation
    return { success: true, transactionId: this.generateTransactionId() };
  }

  private async getUserTransactionHistory(userId: string): Promise<any[]> {
    // Mock implementation
    return [];
  }

  private async startTournament(tournamentId: string): Promise<any> {
    // Mock implementation
    return null;
  }

  private async endTournament(tournamentId: string): Promise<any> {
    // Mock implementation
    return null;
  }
}

export default ServiceManager;
