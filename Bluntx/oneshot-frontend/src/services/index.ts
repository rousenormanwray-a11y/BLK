// ONESHOT Services - Centralized Export
// All business logic services and utilities

// Core Services
export { default as RankingService } from './rankingService';
export { default as WalletService } from './walletService';
export { default as ChallengeService } from './challengeService';
export { default as TournamentService } from './tournamentService';
export { default as GamificationService } from './gamificationService';
export { default as BookingService } from './bookingService';
export { default as NotificationService } from './notificationService';
export { default as ServiceManager } from './serviceManager';

// Test Account Service
export * from './testAccount';

// Type Exports
export type {
  Player,
  TierConfig,
  ChallengeEligibility
} from './rankingService';

export type {
  Wallet,
  Transaction,
  PaymentProvider,
  EscrowTransaction,
  AnomalyScore
} from './walletService';

export type {
  Challenge,
  ChallengeResult,
  FrameResult,
  CounterOffer,
  Dispute,
  Escrow,
  CrewChallenge
} from './challengeService';

export type {
  Tournament,
  TournamentRequirement,
  Prize,
  TournamentParticipant,
  Bracket,
  Round,
  Match,
  MatchResult,
  MatchDispute
} from './tournamentService';

export type {
  UserProgress,
  Badge,
  Achievement,
  Quest,
  QuestRequirement,
  QuestReward,
  SeasonPassProgress,
  SeasonPassReward,
  UserStats,
  LootBox,
  LootBoxItem,
  DropRate
} from './gamificationService';

export type {
  Venue,
  Table,
  OperatingHours,
  TimeSlot,
  Booking,
  BookingUpsell,
  SurgePricingConfig,
  PeakHour,
  UpsellItem,
  AvailabilitySlot,
  WaitlistEntry
} from './bookingService';

export type {
  Notification,
  NotificationType,
  NotificationAction,
  PushNotification,
  EmailNotification,
  SMSNotification,
  RealTimeEvent,
  NotificationPreferences
} from './notificationService';

export type {
  ServiceManagerConfig,
  BusinessEvent,
  ServiceHealth
} from './serviceManager';

// Utility Functions
export const ServiceUtils = {
  /**
   * Initialize all services with default configuration
   */
  initializeServices: (config?: any) => {
    // ServiceManager initialization - placeholder
    return null;
  },

  /**
   * Get service health status
   */
  getServiceHealth: () => {
    // Service health check - placeholder
    return { status: 'healthy', services: {} };
  },

  /**
   * Get system health status
   */
  getSystemHealth: () => {
    // System health check - placeholder
    return { status: 'healthy', uptime: Date.now() };
  }
};

// Service Constants
export const SERVICE_CONSTANTS = {
  // Ranking Constants
  MAX_LEVEL: 100,
  XP_PER_LEVEL_BASE: 1000,
  XP_MULTIPLIER: 1.2,
  
  // Challenge Constants
  CHALLENGE_EXPIRY_HOURS: 24,
  COUNTER_OFFER_EXPIRY_HOURS: 12,
  DISPUTE_RESOLUTION_HOURS: 48,
  
  // Booking Constants
  DEFAULT_BOOKING_DURATION: 60,
  MAX_BOOKING_DURATION: 240,
  MIN_BOOKING_DURATION: 30,
  ADVANCE_BOOKING_DAYS: 7,
  CANCELLATION_HOURS: 2,
  
  // Notification Constants
  MAX_NOTIFICATIONS_PER_USER: 1000,
  NOTIFICATION_EXPIRY_DAYS: 30,
  PUSH_RETRY_ATTEMPTS: 3,
  EMAIL_RETRY_ATTEMPTS: 3,
  SMS_RETRY_ATTEMPTS: 2,
  
  // Gamification Constants
  DAILY_QUEST_RESET_HOUR: 0,
  WEEKLY_QUEST_RESET_DAY: 1,
  
  // Payment Constants
  PLATFORM_FEE_PERCENTAGE: 0.1, // 10%
  INSURANCE_FEE_PERCENTAGE: 0.05, // 5%
  SURGE_PRICING_MAX_MULTIPLIER: 3,
  
  // Tier Constants
  TOP_10_RANK: 10,
  TOP_1_RANK: 1,
  GOLD_MEMBERSHIP_REQUIRED_RANK: 11
};

// Service Error Types
export class ServiceError extends Error {
  constructor(
    message: string,
    public service: string,
    public code: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'ServiceError';
  }
}

export class ValidationError extends ServiceError {
  constructor(message: string, service: string) {
    super(message, service, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends ServiceError {
  constructor(message: string, service: string) {
    super(message, service, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends ServiceError {
  constructor(message: string, service: string) {
    super(message, service, 'UNAUTHORIZED', 401);
    this.name = 'UnauthorizedError';
  }
}

export class InsufficientFundsError extends ServiceError {
  constructor(message: string, service: string) {
    super(message, service, 'INSUFFICIENT_FUNDS', 402);
    this.name = 'InsufficientFundsError';
  }
}

export class ConflictError extends ServiceError {
  constructor(message: string, service: string) {
    super(message, service, 'CONFLICT', 409);
    this.name = 'ConflictError';
  }
}

// Service Response Types
export interface ServiceResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: any;
  };
  metadata?: {
    timestamp: Date;
    requestId: string;
    processingTime: number;
  };
}

export interface PaginatedResponse<T = any> extends ServiceResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Service Helper Functions
export const ServiceHelpers = {
  /**
   * Create a successful service response
   */
  createSuccessResponse: <T>(data: T, metadata?: any): ServiceResponse<T> => ({
    success: true,
    data,
    metadata: {
      timestamp: new Date(),
      requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      processingTime: 0,
      ...metadata
    }
  }),

  /**
   * Create an error service response
   */
  createErrorResponse: (error: ServiceError, metadata?: any): ServiceResponse => ({
    success: false,
    error: {
      message: error.message,
      code: error.code,
      details: error.stack
    },
    metadata: {
      timestamp: new Date(),
      requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      processingTime: 0,
      ...metadata
    }
  }),

  /**
   * Create a paginated response
   */
  createPaginatedResponse: <T>(
    data: T[],
    page: number,
    limit: number,
    total: number,
    metadata?: any
  ): PaginatedResponse<T> => ({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1
    },
    metadata: {
      timestamp: new Date(),
      requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      processingTime: 0,
      ...metadata
    }
  }),

  /**
   * Validate required fields
   */
  validateRequired: (data: any, requiredFields: string[]): void => {
    const missingFields = requiredFields.filter(field => !data[field]);
    if (missingFields.length > 0) {
      throw new ValidationError(
        `Missing required fields: ${missingFields.join(', ')}`,
        'validation'
      );
    }
  },

  /**
   * Sanitize user input
   */
  sanitizeInput: (input: any): any => {
    if (typeof input === 'string') {
      return input.trim().replace(/[<>]/g, '');
    }
    if (typeof input === 'object' && input !== null) {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(input)) {
        sanitized[key] = ServiceHelpers.sanitizeInput(value);
      }
      return sanitized;
    }
    return input;
  },

  /**
   * Generate unique ID
   */
  generateId: (prefix: string = 'id'): string => {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Format currency
   */
  formatCurrency: (amount: number, currency: string = 'NGN'): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency
    }).format(amount);
  },

  /**
   * Format date
   */
  formatDate: (date: Date, locale: string = 'en-NG'): string => {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Africa/Lagos'
    }).format(date);
  },

  /**
   * Calculate time difference
   */
  getTimeDifference: (start: Date, end: Date): {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } => {
    const diff = end.getTime() - start.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return { days, hours, minutes, seconds };
  }
};

// Default export - removed problematic export
// Individual services are exported above
