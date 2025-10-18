// ONESHOT Challenge & Escrow Service
// Handles all challenge logic, escrow management, and dispute resolution

export interface Challenge {
  id: string;
  challengerId: string;
  opponentId: string;
  stake: number;
  challengeFee: number;
  insuranceFee: number;
  totalAmount: number;
  status: 'pending' | 'accepted' | 'declined' | 'countered' | 'expired' | 'in_progress' | 'completed' | 'disputed' | 'cancelled';
  type: 'pvp' | 'crew' | 'friendly';
  createdAt: Date;
  expiresAt: Date;
  acceptedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  winnerId?: string;
  loserId?: string;
  result?: ChallengeResult;
  counterOffer?: CounterOffer;
  dispute?: Dispute;
  escrowId?: string;
  metadata?: Record<string, any>;
}

export interface ChallengeResult {
  winnerScore: number;
  loserScore: number;
  frames: FrameResult[];
  duration: number; // in minutes
  submittedBy: string;
  submittedAt: Date;
  verifiedBy?: string;
  verifiedAt?: Date;
}

export interface FrameResult {
  frameNumber: number;
  winnerId: string;
  winnerScore: number;
  loserScore: number;
  duration: number;
  break: number; // highest break in frame
}

export interface CounterOffer {
  id: string;
  challengerId: string;
  opponentId: string;
  originalChallengeId: string;
  newStake: number;
  newChallengeFee: number;
  newInsuranceFee: number;
  newTotalAmount: number;
  message: string;
  createdAt: Date;
  expiresAt: Date;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
}

export interface Dispute {
  id: string;
  challengeId: string;
  reportedBy: string;
  reason: 'incorrect_result' | 'cheating' | 'no_show' | 'other';
  description: string;
  evidence: string[]; // URLs to evidence files
  status: 'open' | 'under_review' | 'resolved' | 'dismissed';
  createdAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  resolution?: string;
  adminNotes?: string;
}

export interface Escrow {
  id: string;
  challengeId: string;
  amount: number;
  participants: string[];
  status: 'locked' | 'released' | 'disputed' | 'refunded';
  lockedAt: Date;
  releasedAt?: Date;
  winnerId?: string;
  disputeId?: string;
  refundReason?: string;
}

export interface CrewChallenge extends Challenge {
  crewId: string;
  crewMembers: string[];
  crewStake: number;
  crewEscrow: Escrow;
}

export class ChallengeService {
  private static instance: ChallengeService;
  private readonly CHALLENGE_EXPIRY_HOURS = 24;
  private readonly COUNTER_OFFER_EXPIRY_HOURS = 12;
  private readonly DISPUTE_RESOLUTION_HOURS = 48;

  public static getInstance(): ChallengeService {
    if (!ChallengeService.instance) {
      ChallengeService.instance = new ChallengeService();
    }
    return ChallengeService.instance;
  }

  /**
   * Create a new challenge
   */
  public createChallenge(
    challengerId: string,
    opponentId: string,
    stake: number,
    type: 'pvp' | 'crew' | 'friendly' = 'pvp'
  ): Challenge {
    const challengeFee = this.calculateChallengeFee(challengerId, opponentId);
    const insuranceFee = this.calculateInsuranceFee(stake);
    const totalAmount = stake + challengeFee + insuranceFee;
    
    const challenge: Challenge = {
      id: this.generateChallengeId(),
      challengerId,
      opponentId,
      stake,
      challengeFee,
      insuranceFee,
      totalAmount,
      status: 'pending',
      type,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.CHALLENGE_EXPIRY_HOURS * 60 * 60 * 1000)
    };

    return challenge;
  }

  /**
   * Create a crew challenge
   */
  public createCrewChallenge(
    challengerCrewId: string,
    opponentCrewId: string,
    crewStake: number,
    crewMembers: string[]
  ): CrewChallenge {
    const baseChallenge = this.createChallenge(
      challengerCrewId,
      opponentCrewId,
      crewStake,
      'crew'
    );

    const crewChallenge: CrewChallenge = {
      ...baseChallenge,
      crewId: challengerCrewId,
      crewMembers,
      crewStake,
      crewEscrow: {
        id: this.generateEscrowId(),
        challengeId: baseChallenge.id,
        amount: crewStake * crewMembers.length,
        participants: crewMembers,
        status: 'locked',
        lockedAt: new Date()
      }
    };

    return crewChallenge;
  }

  /**
   * Accept a challenge
   */
  public acceptChallenge(challengeId: string, acceptorId: string): Challenge {
    // In real implementation, this would fetch from database
    const challenge = this.getChallengeById(challengeId);
    
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    if (challenge.opponentId !== acceptorId) {
      throw new Error('Only the opponent can accept this challenge');
    }

    if (challenge.status !== 'pending') {
      throw new Error('Challenge is not in pending status');
    }

    if (new Date() > challenge.expiresAt) {
      throw new Error('Challenge has expired');
    }

    challenge.status = 'accepted';
    challenge.acceptedAt = new Date();
    challenge.escrowId = this.generateEscrowId();

    return challenge;
  }

  /**
   * Decline a challenge
   */
  public declineChallenge(challengeId: string, declinerId: string, reason?: string): Challenge {
    const challenge = this.getChallengeById(challengeId);
    
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    if (challenge.opponentId !== declinerId) {
      throw new Error('Only the opponent can decline this challenge');
    }

    challenge.status = 'declined';
    challenge.metadata = { ...challenge.metadata, declineReason: reason };

    return challenge;
  }

  /**
   * Create a counter offer
   */
  public createCounterOffer(
    challengeId: string,
    countererId: string,
    newStake: number,
    message: string
  ): CounterOffer {
    const challenge = this.getChallengeById(challengeId);
    
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    if (challenge.opponentId !== countererId) {
      throw new Error('Only the opponent can make a counter offer');
    }

    if (challenge.status !== 'pending') {
      throw new Error('Challenge is not in pending status');
    }

    const counterOffer: CounterOffer = {
      id: this.generateCounterOfferId(),
      challengerId: challenge.challengerId,
      opponentId: challenge.opponentId,
      originalChallengeId: challengeId,
      newStake,
      newChallengeFee: this.calculateChallengeFee(challenge.challengerId, challenge.opponentId),
      newInsuranceFee: this.calculateInsuranceFee(newStake),
      newTotalAmount: newStake + this.calculateChallengeFee(challenge.challengerId, challenge.opponentId) + this.calculateInsuranceFee(newStake),
      message,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.COUNTER_OFFER_EXPIRY_HOURS * 60 * 60 * 1000),
      status: 'pending'
    };

    challenge.status = 'countered';
    challenge.counterOffer = counterOffer;

    return counterOffer;
  }

  /**
   * Accept a counter offer
   */
  public acceptCounterOffer(counterOfferId: string, acceptorId: string): Challenge {
    const counterOffer = this.getCounterOfferById(counterOfferId);
    
    if (!counterOffer) {
      throw new Error('Counter offer not found');
    }

    if (counterOffer.challengerId !== acceptorId) {
      throw new Error('Only the challenger can accept this counter offer');
    }

    if (counterOffer.status !== 'pending') {
      throw new Error('Counter offer is not in pending status');
    }

    if (new Date() > counterOffer.expiresAt) {
      throw new Error('Counter offer has expired');
    }

    const challenge = this.getChallengeById(counterOffer.originalChallengeId);
    if (!challenge) {
      throw new Error('Original challenge not found');
    }

    // Update challenge with counter offer terms
    challenge.stake = counterOffer.newStake;
    challenge.challengeFee = counterOffer.newChallengeFee;
    challenge.insuranceFee = counterOffer.newInsuranceFee;
    challenge.totalAmount = counterOffer.newTotalAmount;
    challenge.status = 'accepted';
    challenge.acceptedAt = new Date();
    challenge.escrowId = this.generateEscrowId();

    counterOffer.status = 'accepted';

    return challenge;
  }

  /**
   * Start a challenge
   */
  public startChallenge(challengeId: string, starterId: string): Challenge {
    const challenge = this.getChallengeById(challengeId);
    
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    if (challenge.status !== 'accepted') {
      throw new Error('Challenge must be accepted before starting');
    }

    if (![challenge.challengerId, challenge.opponentId].includes(starterId)) {
      throw new Error('Only challenge participants can start the challenge');
    }

    challenge.status = 'in_progress';
    challenge.startedAt = new Date();

    return challenge;
  }

  /**
   * Submit challenge result
   */
  public submitResult(
    challengeId: string,
    submitterId: string,
    result: ChallengeResult
  ): Challenge {
    const challenge = this.getChallengeById(challengeId);
    
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    if (challenge.status !== 'in_progress') {
      throw new Error('Challenge is not in progress');
    }

    if (![challenge.challengerId, challenge.opponentId].includes(submitterId)) {
      throw new Error('Only challenge participants can submit results');
    }

    challenge.result = result;
    challenge.winnerId = result.winnerScore > result.loserScore ? submitterId : 
                       (submitterId === challenge.challengerId ? challenge.opponentId : challenge.challengerId);
    challenge.loserId = challenge.winnerId === challenge.challengerId ? challenge.opponentId : challenge.challengerId;
    challenge.status = 'completed';
    challenge.completedAt = new Date();

    return challenge;
  }

  /**
   * Create a dispute
   */
  public createDispute(
    challengeId: string,
    reporterId: string,
    reason: Dispute['reason'],
    description: string,
    evidence: string[] = []
  ): Dispute {
    const challenge = this.getChallengeById(challengeId);
    
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    if (![challenge.challengerId, challenge.opponentId].includes(reporterId)) {
      throw new Error('Only challenge participants can create disputes');
    }

    if (challenge.status !== 'completed') {
      throw new Error('Challenge must be completed before creating a dispute');
    }

    const dispute: Dispute = {
      id: this.generateDisputeId(),
      challengeId,
      reportedBy: reporterId,
      reason,
      description,
      evidence,
      status: 'open',
      createdAt: new Date()
    };

    challenge.dispute = dispute;
    challenge.status = 'disputed';

    return dispute;
  }

  /**
   * Resolve a dispute
   */
  public resolveDispute(
    disputeId: string,
    resolverId: string,
    resolution: string,
    adminNotes?: string
  ): Dispute {
    const dispute = this.getDisputeById(disputeId);
    
    if (!dispute) {
      throw new Error('Dispute not found');
    }

    dispute.status = 'resolved';
    dispute.resolvedAt = new Date();
    dispute.resolvedBy = resolverId;
    dispute.resolution = resolution;
    dispute.adminNotes = adminNotes;

    return dispute;
  }

  /**
   * Calculate challenge fee
   */
  private calculateChallengeFee(challengerId: string, opponentId: string): number {
    // This would integrate with the ranking service to determine fees
    // For now, return a base fee
    return 500;
  }

  /**
   * Calculate insurance fee
   */
  private calculateInsuranceFee(stake: number): number {
    return Math.floor(stake * 0.05); // 5% insurance fee
  }

  /**
   * Calculate challenge expiry time
   */
  public calculateExpiryTime(hours: number = this.CHALLENGE_EXPIRY_HOURS): Date {
    return new Date(Date.now() + hours * 60 * 60 * 1000);
  }

  /**
   * Check if challenge is expired
   */
  public isChallengeExpired(challenge: Challenge): boolean {
    return new Date() > challenge.expiresAt;
  }

  /**
   * Get expired challenges
   */
  public getExpiredChallenges(challenges: Challenge[]): Challenge[] {
    return challenges.filter(challenge => this.isChallengeExpired(challenge));
  }

  /**
   * Calculate challenge statistics
   */
  public calculateChallengeStats(challenges: Challenge[]): {
    totalChallenges: number;
    completedChallenges: number;
    winRate: number;
    totalWinnings: number;
    totalLosses: number;
    averageStake: number;
  } {
    const completedChallenges = challenges.filter(c => c.status === 'completed');
    const wonChallenges = completedChallenges.filter(c => c.winnerId);
    const lostChallenges = completedChallenges.filter(c => c.loserId);

    const totalWinnings = wonChallenges.reduce((sum, c) => sum + c.stake, 0);
    const totalLosses = lostChallenges.reduce((sum, c) => sum + c.stake, 0);
    const averageStake = completedChallenges.length > 0 ? 
      completedChallenges.reduce((sum, c) => sum + c.stake, 0) / completedChallenges.length : 0;

    return {
      totalChallenges: challenges.length,
      completedChallenges: completedChallenges.length,
      winRate: completedChallenges.length > 0 ? (wonChallenges.length / completedChallenges.length) * 100 : 0,
      totalWinnings,
      totalLosses,
      averageStake
    };
  }

  /**
   * Generate unique challenge ID
   */
  private generateChallengeId(): string {
    return `challenge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate unique counter offer ID
   */
  private generateCounterOfferId(): string {
    return `counter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate unique dispute ID
   */
  private generateDisputeId(): string {
    return `dispute_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate unique escrow ID
   */
  private generateEscrowId(): string {
    return `escrow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Mock methods for getting entities by ID
   * In real implementation, these would query the database
   */
  private getChallengeById(id: string): Challenge | null {
    // Mock implementation
    return null;
  }

  private getCounterOfferById(id: string): CounterOffer | null {
    // Mock implementation
    return null;
  }

  private getDisputeById(id: string): Dispute | null {
    // Mock implementation
    return null;
  }
}

export default ChallengeService;
