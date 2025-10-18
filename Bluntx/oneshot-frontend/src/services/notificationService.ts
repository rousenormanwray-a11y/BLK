// ONESHOT Notification & Real-time Update Service
// Handles all notifications, real-time updates, and communication

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  isImportant: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: Date;
  readAt?: Date;
  expiresAt?: Date;
  actions?: NotificationAction[];
  metadata?: Record<string, any>;
}

export type NotificationType = 
  | 'challenge_received'
  | 'challenge_accepted'
  | 'challenge_declined'
  | 'challenge_completed'
  | 'challenge_expired'
  | 'tournament_started'
  | 'tournament_ended'
  | 'tournament_registration'
  | 'booking_confirmed'
  | 'booking_reminder'
  | 'booking_cancelled'
  | 'payment_received'
  | 'payment_failed'
  | 'level_up'
  | 'achievement_unlocked'
  | 'badge_earned'
  | 'quest_completed'
  | 'friend_request'
  | 'friend_accepted'
  | 'crew_invite'
  | 'crew_joined'
  | 'crew_war_started'
  | 'crew_war_ended'
  | 'dispute_created'
  | 'dispute_resolved'
  | 'system_announcement'
  | 'promotion'
  | 'security_alert';

export interface NotificationAction {
  id: string;
  label: string;
  action: string;
  url?: string;
  data?: Record<string, any>;
  style: 'primary' | 'secondary' | 'danger' | 'success';
}

export interface PushNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: Record<string, any>;
  actions?: NotificationAction[];
  scheduledAt?: Date;
  sentAt?: Date;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  platform: 'web' | 'android' | 'ios';
  token?: string;
}

export interface EmailNotification {
  id: string;
  userId: string;
  to: string;
  subject: string;
  template: string;
  data?: Record<string, any>;
  scheduledAt?: Date;
  sentAt?: Date;
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'bounced';
  attachments?: EmailAttachment[];
}

export interface EmailAttachment {
  filename: string;
  content: string;
  contentType: string;
}

export interface SMSNotification {
  id: string;
  userId: string;
  to: string;
  message: string;
  scheduledAt?: Date;
  sentAt?: Date;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  provider: 'twilio' | 'africastalking' | 'sms_ng';
}

export interface RealTimeEvent {
  id: string;
  type: string;
  userId?: string;
  data: Record<string, any>;
  timestamp: Date;
  ttl?: number; // Time to live in seconds
}

export interface NotificationPreferences {
  userId: string;
  push: {
    enabled: boolean;
    challenges: boolean;
    tournaments: boolean;
    bookings: boolean;
    payments: boolean;
    social: boolean;
    system: boolean;
  };
  email: {
    enabled: boolean;
    challenges: boolean;
    tournaments: boolean;
    bookings: boolean;
    payments: boolean;
    social: boolean;
    system: boolean;
    frequency: 'immediate' | 'daily' | 'weekly';
  };
  sms: {
    enabled: boolean;
    payments: boolean;
    security: boolean;
    urgent: boolean;
  };
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string; // HH:MM format
    timezone: string;
  };
}

export class NotificationService {
  private static instance: NotificationService;
  private readonly MAX_NOTIFICATIONS_PER_USER = 1000;
  private readonly NOTIFICATION_EXPIRY_DAYS = 30;
  private readonly PUSH_RETRY_ATTEMPTS = 3;
  private readonly EMAIL_RETRY_ATTEMPTS = 3;
  private readonly SMS_RETRY_ATTEMPTS = 2;

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Send a notification to a user
   */
  public async sendNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    options: {
      data?: Record<string, any>;
      priority?: Notification['priority'];
      isImportant?: boolean;
      actions?: NotificationAction[];
      expiresAt?: Date;
      channels?: ('push' | 'email' | 'sms')[];
    } = {}
  ): Promise<Notification> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      userId,
      type,
      title,
      message,
      data: options.data,
      isRead: false,
      isImportant: options.isImportant || false,
      priority: options.priority || 'medium',
      createdAt: new Date(),
      actions: options.actions,
      expiresAt: options.expiresAt || new Date(Date.now() + (this.NOTIFICATION_EXPIRY_DAYS * 24 * 60 * 60 * 1000))
    };

    // Save notification to database
    await this.saveNotification(notification);

    // Send through specified channels
    const channels = options.channels || ['push'];
    const preferences = await this.getNotificationPreferences(userId);

    for (const channel of channels) {
      switch (channel) {
        case 'push':
          if (preferences.push.enabled && this.shouldSendPushNotification(type, preferences)) {
            await this.sendPushNotification(userId, notification);
          }
          break;
        case 'email':
          if (preferences.email.enabled && this.shouldSendEmailNotification(type, preferences)) {
            await this.sendEmailNotification(userId, notification);
          }
          break;
        case 'sms':
          if (preferences.sms.enabled && this.shouldSendSMSNotification(type, preferences)) {
            await this.sendSMSNotification(userId, notification);
          }
          break;
      }
    }

    return notification;
  }

  /**
   * Send challenge notification
   */
  public async sendChallengeNotification(
    challengerId: string,
    opponentId: string,
    challengeId: string,
    type: 'received' | 'accepted' | 'declined' | 'completed' | 'expired'
  ): Promise<void> {
    const challenger = await this.getUserById(challengerId);
    const opponent = await this.getUserById(opponentId);
    
    if (!challenger || !opponent) return;

    const notifications = {
      received: {
        title: 'New Challenge!',
        message: `${challenger.nickname} has challenged you to a match!`,
        priority: 'high' as const,
        actions: [
          {
            id: 'accept',
            label: 'Accept',
            action: 'accept_challenge',
            data: { challengeId },
            style: 'success' as const
          },
          {
            id: 'decline',
            label: 'Decline',
            action: 'decline_challenge',
            data: { challengeId },
            style: 'danger' as const
          }
        ]
      },
      accepted: {
        title: 'Challenge Accepted!',
        message: `${opponent.nickname} has accepted your challenge!`,
        priority: 'medium' as const
      },
      declined: {
        title: 'Challenge Declined',
        message: `${opponent.nickname} has declined your challenge.`,
        priority: 'low' as const
      },
      completed: {
        title: 'Challenge Complete!',
        message: `Your challenge against ${opponent.nickname} has been completed.`,
        priority: 'medium' as const
      },
      expired: {
        title: 'Challenge Expired',
        message: `Your challenge against ${opponent.nickname} has expired.`,
        priority: 'low' as const
      }
    };

    const notification = notifications[type];
    const targetUserId = type === 'received' ? opponentId : challengerId;

    await this.sendNotification(
      targetUserId,
      `challenge_${type}` as NotificationType,
      notification.title,
      notification.message,
      {
        data: { challengeId, challengerId, opponentId },
        priority: notification.priority,
        actions: (notification as any).actions,
        channels: ['push', 'email']
      }
    );
  }

  /**
   * Send tournament notification
   */
  public async sendTournamentNotification(
    userId: string,
    tournamentId: string,
    type: 'started' | 'ended' | 'registration' | 'reminder'
  ): Promise<void> {
    const tournament = await this.getTournamentById(tournamentId);
    if (!tournament) return;

    const notifications = {
      started: {
        title: 'Tournament Started!',
        message: `${tournament.name} has begun. Good luck!`,
        priority: 'high' as const
      },
      ended: {
        title: 'Tournament Complete!',
        message: `${tournament.name} has ended. Check the results!`,
        priority: 'medium' as const
      },
      registration: {
        title: 'Tournament Registration',
        message: `Registration is now open for ${tournament.name}!`,
        priority: 'medium' as const
      },
      reminder: {
        title: 'Tournament Reminder',
        message: `${tournament.name} starts in 1 hour!`,
        priority: 'high' as const
      }
    };

    const notification = notifications[type];

    await this.sendNotification(
      userId,
      `tournament_${type}` as NotificationType,
      notification.title,
      notification.message,
      {
        data: { tournamentId },
        priority: notification.priority,
        channels: ['push', 'email']
      }
    );
  }

  /**
   * Send booking notification
   */
  public async sendBookingNotification(
    userId: string,
    bookingId: string,
    type: 'confirmed' | 'reminder' | 'cancelled'
  ): Promise<void> {
    const booking = await this.getBookingById(bookingId);
    if (!booking) return;

    const venue = await this.getVenueById(booking.venueId);
    if (!venue) return;

    const notifications = {
      confirmed: {
        title: 'Booking Confirmed!',
        message: `Your table at ${venue.name} is confirmed for ${this.formatDateTime(booking.startTime)}`,
        priority: 'medium' as const
      },
      reminder: {
        title: 'Booking Reminder',
        message: `Your table at ${venue.name} starts in 1 hour!`,
        priority: 'high' as const
      },
      cancelled: {
        title: 'Booking Cancelled',
        message: `Your booking at ${venue.name} has been cancelled.`,
        priority: 'medium' as const
      }
    };

    const notification = notifications[type];

    await this.sendNotification(
      userId,
      `booking_${type}` as NotificationType,
      notification.title,
      notification.message,
      {
        data: { bookingId, venueId: booking.venueId },
        priority: notification.priority,
        channels: ['push', 'email']
      }
    );
  }

  /**
   * Send payment notification
   */
  public async sendPaymentNotification(
    userId: string,
    transactionId: string,
    type: 'received' | 'failed' | 'refunded'
  ): Promise<void> {
    const transaction = await this.getTransactionById(transactionId);
    if (!transaction) return;

    const notifications = {
      received: {
        title: 'Payment Received!',
        message: `₦${transaction.amount.toLocaleString()} has been added to your wallet.`,
        priority: 'medium' as const
      },
      failed: {
        title: 'Payment Failed',
        message: `Your payment of ₦${transaction.amount.toLocaleString()} could not be processed.`,
        priority: 'high' as const
      },
      refunded: {
        title: 'Refund Processed',
        message: `₦${transaction.amount.toLocaleString()} has been refunded to your account.`,
        priority: 'medium' as const
      }
    };

    const notification = notifications[type];

    await this.sendNotification(
      userId,
      `payment_${type}` as NotificationType,
      notification.title,
      notification.message,
      {
        data: { transactionId, amount: transaction.amount },
        priority: notification.priority,
        channels: ['push', 'email', 'sms']
      }
    );
  }

  /**
   * Send gamification notification
   */
  public async sendGamificationNotification(
    userId: string,
    type: 'level_up' | 'achievement_unlocked' | 'badge_earned' | 'quest_completed',
    data: Record<string, any>
  ): Promise<void> {
    const notifications = {
      level_up: {
        title: 'Level Up!',
        message: `Congratulations! You've reached level ${data.level}!`,
        priority: 'medium' as const
      },
      achievement_unlocked: {
        title: 'Achievement Unlocked!',
        message: `You've unlocked the "${data.achievementName}" achievement!`,
        priority: 'medium' as const
      },
      badge_earned: {
        title: 'Badge Earned!',
        message: `You've earned the "${data.badgeName}" badge!`,
        priority: 'low' as const
      },
      quest_completed: {
        title: 'Quest Complete!',
        message: `You've completed the "${data.questName}" quest!`,
        priority: 'low' as const
      }
    };

    const notification = notifications[type];

    await this.sendNotification(
      userId,
      type as NotificationType,
      notification.title,
      notification.message,
      {
        data,
        priority: notification.priority,
        channels: ['push']
      }
    );
  }

  /**
   * Send push notification
   */
  private async sendPushNotification(userId: string, notification: Notification): Promise<void> {
    const user = await this.getUserById(userId);
    if (!user || !user.pushToken) return;

    const pushNotification: PushNotification = {
      id: this.generatePushNotificationId(),
      userId,
      title: notification.title,
      body: notification.message,
      data: notification.data,
      actions: notification.actions,
      status: 'pending',
      platform: 'web',
      token: user.pushToken
    };

    try {
      // Send push notification via FCM or similar service
      await this.sendToPushService(pushNotification);
      pushNotification.status = 'sent';
      pushNotification.sentAt = new Date();
    } catch (error) {
      pushNotification.status = 'failed';
      console.error('Failed to send push notification:', error);
    }

    await this.savePushNotification(pushNotification);
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(userId: string, notification: Notification): Promise<void> {
    const user = await this.getUserById(userId);
    if (!user || !user.email) return;

    const emailNotification: EmailNotification = {
      id: this.generateEmailNotificationId(),
      userId,
      to: user.email,
      subject: notification.title,
      template: this.getEmailTemplate(notification.type),
      data: notification.data,
      status: 'pending'
    };

    try {
      // Send email via email service
      await this.sendToEmailService(emailNotification);
      emailNotification.status = 'sent';
      emailNotification.sentAt = new Date();
    } catch (error) {
      emailNotification.status = 'failed';
      console.error('Failed to send email notification:', error);
    }

    await this.saveEmailNotification(emailNotification);
  }

  /**
   * Send SMS notification
   */
  private async sendSMSNotification(userId: string, notification: Notification): Promise<void> {
    const user = await this.getUserById(userId);
    if (!user || !user.phone) return;

    const smsNotification: SMSNotification = {
      id: this.generateSMSNotificationId(),
      userId,
      to: user.phone,
      message: `${notification.title}: ${notification.message}`,
      status: 'pending',
      provider: 'twilio'
    };

    try {
      // Send SMS via SMS service
      await this.sendToSMSService(smsNotification);
      smsNotification.status = 'sent';
      smsNotification.sentAt = new Date();
    } catch (error) {
      smsNotification.status = 'failed';
      console.error('Failed to send SMS notification:', error);
    }

    await this.saveSMSNotification(smsNotification);
  }

  /**
   * Get user notifications
   */
  public async getUserNotifications(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      unreadOnly?: boolean;
      type?: NotificationType;
    } = {}
  ): Promise<Notification[]> {
    const {
      limit = 50,
      offset = 0,
      unreadOnly = false,
      type
    } = options;

    // In real implementation, this would query the database
    return [];
  }

  /**
   * Mark notification as read
   */
  public async markNotificationAsRead(notificationId: string, userId: string): Promise<void> {
    const notification = await this.getNotificationById(notificationId);
    if (!notification || notification.userId !== userId) {
      throw new Error('Notification not found');
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await this.saveNotification(notification);
  }

  /**
   * Mark all notifications as read
   */
  public async markAllNotificationsAsRead(userId: string): Promise<void> {
    // In real implementation, this would update all notifications for the user
    console.log(`Marking all notifications as read for user ${userId}`);
  }

  /**
   * Delete notification
   */
  public async deleteNotification(notificationId: string, userId: string): Promise<void> {
    const notification = await this.getNotificationById(notificationId);
    if (!notification || notification.userId !== userId) {
      throw new Error('Notification not found');
    }

    await this.deleteNotificationFromDatabase(notificationId);
  }

  /**
   * Get notification preferences
   */
  public async getNotificationPreferences(userId: string): Promise<NotificationPreferences> {
    // In real implementation, this would fetch from database
    return {
      userId,
      push: {
        enabled: true,
        challenges: true,
        tournaments: true,
        bookings: true,
        payments: true,
        social: true,
        system: true
      },
      email: {
        enabled: true,
        challenges: true,
        tournaments: true,
        bookings: true,
        payments: true,
        social: false,
        system: true,
        frequency: 'immediate'
      },
      sms: {
        enabled: true,
        payments: true,
        security: true,
        urgent: true
      },
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00',
        timezone: 'Africa/Lagos'
      }
    };
  }

  /**
   * Update notification preferences
   */
  public async updateNotificationPreferences(
    userId: string,
    preferences: Partial<NotificationPreferences>
  ): Promise<void> {
    // In real implementation, this would update the database
    console.log(`Updating notification preferences for user ${userId}:`, preferences);
  }

  /**
   * Send real-time event
   */
  public async sendRealTimeEvent(
    userId: string,
    type: string,
    data: Record<string, any>
  ): Promise<void> {
    const event: RealTimeEvent = {
      id: this.generateRealTimeEventId(),
      type,
      userId,
      data,
      timestamp: new Date(),
      ttl: 300 // 5 minutes
    };

    // Send via WebSocket or similar real-time service
    await this.sendToRealTimeService(event);
  }

  /**
   * Check if should send push notification based on preferences
   */
  private shouldSendPushNotification(type: NotificationType, preferences: NotificationPreferences): boolean {
    if (!preferences.push.enabled) return false;

    switch (type) {
      case 'challenge_received':
      case 'challenge_accepted':
      case 'challenge_declined':
      case 'challenge_completed':
        return preferences.push.challenges;
      case 'tournament_started':
      case 'tournament_ended':
      case 'tournament_registration':
        return preferences.push.tournaments;
      case 'booking_confirmed':
      case 'booking_reminder':
      case 'booking_cancelled':
        return preferences.push.bookings;
      case 'payment_received':
      case 'payment_failed':
        return preferences.push.payments;
      case 'friend_request':
      case 'friend_accepted':
      case 'crew_invite':
      case 'crew_joined':
        return preferences.push.social;
      case 'system_announcement':
      case 'security_alert':
        return preferences.push.system;
      default:
        return true;
    }
  }

  /**
   * Check if should send email notification based on preferences
   */
  private shouldSendEmailNotification(type: NotificationType, preferences: NotificationPreferences): boolean {
    if (!preferences.email.enabled) return false;

    switch (type) {
      case 'challenge_received':
      case 'challenge_accepted':
      case 'challenge_declined':
      case 'challenge_completed':
        return preferences.email.challenges;
      case 'tournament_started':
      case 'tournament_ended':
      case 'tournament_registration':
        return preferences.email.tournaments;
      case 'booking_confirmed':
      case 'booking_reminder':
      case 'booking_cancelled':
        return preferences.email.bookings;
      case 'payment_received':
      case 'payment_failed':
        return preferences.email.payments;
      case 'friend_request':
      case 'friend_accepted':
      case 'crew_invite':
      case 'crew_joined':
        return preferences.email.social;
      case 'system_announcement':
      case 'security_alert':
        return preferences.email.system;
      default:
        return true;
    }
  }

  /**
   * Check if should send SMS notification based on preferences
   */
  private shouldSendSMSNotification(type: NotificationType, preferences: NotificationPreferences): boolean {
    if (!preferences.sms.enabled) return false;

    switch (type) {
      case 'payment_received':
      case 'payment_failed':
        return preferences.sms.payments;
      case 'security_alert':
        return preferences.sms.security;
      default:
        return preferences.sms.urgent && this.isUrgentNotification(type);
    }
  }

  /**
   * Check if notification is urgent
   */
  private isUrgentNotification(type: NotificationType): boolean {
    const urgentTypes = [
      'security_alert',
      'payment_failed',
      'dispute_created'
    ];
    return urgentTypes.includes(type);
  }

  /**
   * Get email template for notification type
   */
  private getEmailTemplate(type: NotificationType): string {
    const templates = {
      challenge_received: 'challenge-received',
      challenge_accepted: 'challenge-accepted',
      tournament_started: 'tournament-started',
      booking_confirmed: 'booking-confirmed',
      payment_received: 'payment-received',
      level_up: 'level-up',
      achievement_unlocked: 'achievement-unlocked'
    };
    return (templates as any)[type] || 'default';
  }

  /**
   * Format date and time for display
   */
  private formatDateTime(date: Date): string {
    return date.toLocaleString('en-NG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Africa/Lagos'
    });
  }

  /**
   * Generate unique IDs
   */
  private generateNotificationId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generatePushNotificationId(): string {
    return `push_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateEmailNotificationId(): string {
    return `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateSMSNotificationId(): string {
    return `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateRealTimeEventId(): string {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Mock methods - in real implementation, these would interact with actual services
   */
  private async saveNotification(notification: Notification): Promise<void> {
    // Mock implementation
  }

  private async getNotificationById(id: string): Promise<Notification | null> {
    // Mock implementation
    return null;
  }

  private async deleteNotificationFromDatabase(id: string): Promise<void> {
    // Mock implementation
  }

  private async getUserById(id: string): Promise<any> {
    // Mock implementation
    return null;
  }

  private async getTournamentById(id: string): Promise<any> {
    // Mock implementation
    return null;
  }

  private async getBookingById(id: string): Promise<any> {
    // Mock implementation
    return null;
  }

  private async getVenueById(id: string): Promise<any> {
    // Mock implementation
    return null;
  }

  private async getTransactionById(id: string): Promise<any> {
    // Mock implementation
    return null;
  }

  private async sendToPushService(notification: PushNotification): Promise<void> {
    // Mock implementation
  }

  private async savePushNotification(notification: PushNotification): Promise<void> {
    // Mock implementation
  }

  private async sendToEmailService(notification: EmailNotification): Promise<void> {
    // Mock implementation
  }

  private async saveEmailNotification(notification: EmailNotification): Promise<void> {
    // Mock implementation
  }

  private async sendToSMSService(notification: SMSNotification): Promise<void> {
    // Mock implementation
  }

  private async saveSMSNotification(notification: SMSNotification): Promise<void> {
    // Mock implementation
  }

  private async sendToRealTimeService(event: RealTimeEvent): Promise<void> {
    // Mock implementation
  }
}

export default NotificationService;
