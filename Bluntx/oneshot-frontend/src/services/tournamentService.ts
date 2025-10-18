// ONESHOT Tournament & Bracket Service
// Handles all tournament logic, bracket generation, and match management

export interface Tournament {
  id: string;
  name: string;
  description: string;
  type: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
  status: 'upcoming' | 'registration_open' | 'registration_closed' | 'in_progress' | 'completed' | 'cancelled';
  entryFee: number;
  prizePool: number;
  maxParticipants: number;
  currentParticipants: number;
  startDate: Date;
  endDate?: Date;
  registrationDeadline: Date;
  venue?: string;
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  rules: string[];
  requirements: TournamentRequirement[];
  prizes: Prize[];
  bracket?: Bracket;
  matches: Match[];
  participants: TournamentParticipant[];
  createdAt: Date;
  createdBy: string;
  metadata?: Record<string, any>;
}

export interface TournamentRequirement {
  type: 'min_level' | 'max_level' | 'min_rank' | 'max_rank' | 'min_games' | 'crew_membership' | 'gold_membership';
  value: number | string;
  description: string;
}

export interface Prize {
  position: number;
  amount: number;
  percentage: number;
  description: string;
  type: 'cash' | 'points' | 'merchandise' | 'badge';
}

export interface TournamentParticipant {
  id: string;
  userId: string;
  nickname: string;
  rank: number;
  level: number;
  avatar: string;
  registrationDate: Date;
  status: 'registered' | 'confirmed' | 'disqualified' | 'withdrawn';
  seed?: number;
  stats?: {
    wins: number;
    losses: number;
    framesWon: number;
    framesLost: number;
  };
}

export interface Bracket {
  id: string;
  tournamentId: string;
  type: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
  rounds: Round[];
  currentRound: number;
  isComplete: boolean;
  winner?: string;
  runnerUp?: string;
  thirdPlace?: string;
}

export interface Round {
  id: string;
  roundNumber: number;
  name: string;
  type: 'qualification' | 'elimination' | 'final' | 'consolation';
  matches: Match[];
  isComplete: boolean;
  startDate?: Date;
  endDate?: Date;
}

export interface Match {
  id: string;
  tournamentId: string;
  roundId: string;
  matchNumber: number;
  player1Id: string;
  player2Id: string;
  player1Name: string;
  player2Name: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'walkover' | 'disputed';
  scheduledTime?: Date;
  startedAt?: Date;
  completedAt?: Date;
  result?: MatchResult;
  table?: string;
  referee?: string;
  dispute?: MatchDispute;
}

export interface MatchResult {
  winnerId: string;
  loserId: string;
  player1Score: number;
  player2Score: number;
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
  player1Score: number;
  player2Score: number;
  duration: number;
  break: number; // highest break in frame
}

export interface MatchDispute {
  id: string;
  matchId: string;
  reportedBy: string;
  reason: 'incorrect_result' | 'cheating' | 'no_show' | 'referee_error' | 'other';
  description: string;
  evidence: string[];
  status: 'open' | 'under_review' | 'resolved' | 'dismissed';
  createdAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  resolution?: string;
}

export class TournamentService {
  private static instance: TournamentService;
  private readonly REGISTRATION_DEADLINE_HOURS = 24;
  private readonly MATCH_TIMEOUT_MINUTES = 30;

  public static getInstance(): TournamentService {
    if (!TournamentService.instance) {
      TournamentService.instance = new TournamentService();
    }
    return TournamentService.instance;
  }

  /**
   * Create a new tournament
   */
  public createTournament(
    name: string,
    description: string,
    type: Tournament['type'],
    entryFee: number,
    maxParticipants: number,
    startDate: Date,
    createdBy: string,
    options: {
      venue?: string;
      location?: Tournament['location'];
      rules?: string[];
      requirements?: TournamentRequirement[];
      prizes?: Prize[];
    } = {}
  ): Tournament {
    const tournament: Tournament = {
      id: this.generateTournamentId(),
      name,
      description,
      type,
      status: 'upcoming',
      entryFee,
      prizePool: this.calculatePrizePool(entryFee, maxParticipants),
      maxParticipants,
      currentParticipants: 0,
      startDate,
      registrationDeadline: new Date(startDate.getTime() - this.REGISTRATION_DEADLINE_HOURS * 60 * 60 * 1000),
      venue: options.venue,
      location: options.location,
      rules: options.rules || this.getDefaultRules(),
      requirements: options.requirements || [],
      prizes: options.prizes || this.generateDefaultPrizes(entryFee, maxParticipants),
      matches: [],
      participants: [],
      createdAt: new Date(),
      createdBy
    };

    return tournament;
  }

  /**
   * Register a participant for a tournament
   */
  public registerParticipant(
    tournamentId: string,
    userId: string,
    userData: {
      nickname: string;
      rank: number;
      level: number;
      avatar: string;
    }
  ): TournamentParticipant {
    const tournament = this.getTournamentById(tournamentId);
    
    if (!tournament) {
      throw new Error('Tournament not found');
    }

    if (tournament.status !== 'upcoming' && tournament.status !== 'registration_open') {
      throw new Error('Tournament registration is not open');
    }

    if (new Date() > tournament.registrationDeadline) {
      throw new Error('Registration deadline has passed');
    }

    if (tournament.currentParticipants >= tournament.maxParticipants) {
      throw new Error('Tournament is full');
    }

    if (tournament.participants.some(p => p.userId === userId)) {
      throw new Error('User is already registered for this tournament');
    }

    // Check requirements
    if (!this.checkRequirements(tournament.requirements, userData)) {
      throw new Error('User does not meet tournament requirements');
    }

    const participant: TournamentParticipant = {
      id: this.generateParticipantId(),
      userId,
      nickname: userData.nickname,
      rank: userData.rank,
      level: userData.level,
      avatar: userData.avatar,
      registrationDate: new Date(),
      status: 'registered',
      stats: {
        wins: 0,
        losses: 0,
        framesWon: 0,
        framesLost: 0
      }
    };

    tournament.participants.push(participant);
    tournament.currentParticipants++;

    if (tournament.currentParticipants >= tournament.maxParticipants) {
      tournament.status = 'registration_closed';
    }

    return participant;
  }

  /**
   * Generate tournament bracket
   */
  public generateBracket(tournamentId: string): Bracket {
    const tournament = this.getTournamentById(tournamentId);
    
    if (!tournament) {
      throw new Error('Tournament not found');
    }

    if (tournament.status !== 'registration_closed') {
      throw new Error('Tournament registration must be closed before generating bracket');
    }

    if (tournament.participants.length < 2) {
      throw new Error('Tournament must have at least 2 participants');
    }

    const bracket = this.createBracket(tournament);
    tournament.bracket = bracket;
    tournament.status = 'in_progress';

    return bracket;
  }

  /**
   * Create bracket based on tournament type
   */
  private createBracket(tournament: Tournament): Bracket {
    const bracket: Bracket = {
      id: this.generateBracketId(),
      tournamentId: tournament.id,
      type: tournament.type,
      rounds: [],
      currentRound: 0,
      isComplete: false
    };

    switch (tournament.type) {
      case 'single_elimination':
        bracket.rounds = this.createSingleEliminationRounds(tournament);
        break;
      case 'double_elimination':
        bracket.rounds = this.createDoubleEliminationRounds(tournament);
        break;
      case 'round_robin':
        bracket.rounds = this.createRoundRobinRounds(tournament);
        break;
      case 'swiss':
        bracket.rounds = this.createSwissRounds(tournament);
        break;
    }

    return bracket;
  }

  /**
   * Create single elimination rounds
   */
  private createSingleEliminationRounds(tournament: Tournament): Round[] {
    const participants = tournament.participants;
    const numParticipants = participants.length;
    const rounds: Round[] = [];

    // Calculate number of rounds needed
    const numRounds = Math.ceil(Math.log2(numParticipants));
    
    // Seed participants
    const seededParticipants = this.seedParticipants(participants);
    
    // Create rounds
    for (let i = 0; i < numRounds; i++) {
      const roundNumber = i + 1;
      const roundName = this.getRoundName(roundNumber, numRounds);
      const roundType = i === numRounds - 1 ? 'final' : 'elimination';
      
      const round: Round = {
        id: this.generateRoundId(),
        roundNumber,
        name: roundName,
        type: roundType,
        matches: [],
        isComplete: false
      };

      rounds.push(round);
    }

    // Create first round matches
    const firstRound = rounds[0];
    const matchesPerRound = Math.ceil(numParticipants / 2);
    
    for (let i = 0; i < matchesPerRound; i++) {
      const player1Index = i * 2;
      const player2Index = player1Index + 1;
      
      if (player2Index < seededParticipants.length) {
        const match = this.createMatch(
          tournament.id,
          firstRound.id,
          i + 1,
          seededParticipants[player1Index],
          seededParticipants[player2Index]
        );
        firstRound.matches.push(match);
      } else {
        // Bye for odd number of participants
        const match = this.createMatch(
          tournament.id,
          firstRound.id,
          i + 1,
          seededParticipants[player1Index],
          null // Bye
        );
        firstRound.matches.push(match);
      }
    }

    return rounds;
  }

  /**
   * Create double elimination rounds
   */
  private createDoubleEliminationRounds(tournament: Tournament): Round[] {
    // Simplified double elimination - in real implementation, this would be more complex
    const participants = tournament.participants;
    const rounds: Round[] = [];

    // Winners bracket
    const winnersRounds = this.createSingleEliminationRounds(tournament);
    winnersRounds.forEach(round => {
      round.name = `Winners ${round.name}`;
    });
    rounds.push(...winnersRounds);

    // Losers bracket (simplified)
    const losersRound: Round = {
      id: this.generateRoundId(),
      roundNumber: winnersRounds.length + 1,
      name: 'Losers Round 1',
      type: 'elimination',
      matches: [],
      isComplete: false
    };
    rounds.push(losersRound);

    return rounds;
  }

  /**
   * Create round robin rounds
   */
  private createRoundRobinRounds(tournament: Tournament): Round[] {
    const participants = tournament.participants;
    const rounds: Round[] = [];

    // Create all possible matches
    const matches: Match[] = [];
    for (let i = 0; i < participants.length; i++) {
      for (let j = i + 1; j < participants.length; j++) {
        const match = this.createMatch(
          tournament.id,
          '', // Will be set when creating rounds
          matches.length + 1,
          participants[i],
          participants[j]
        );
        matches.push(match);
      }
    }

    // Group matches into rounds
    const matchesPerRound = Math.ceil(participants.length / 2);
    const numRounds = Math.ceil(matches.length / matchesPerRound);

    for (let i = 0; i < numRounds; i++) {
      const round: Round = {
        id: this.generateRoundId(),
        roundNumber: i + 1,
        name: `Round ${i + 1}`,
        type: 'elimination',
        matches: matches.slice(i * matchesPerRound, (i + 1) * matchesPerRound),
        isComplete: false
      };
      rounds.push(round);
    }

    return rounds;
  }

  /**
   * Create Swiss system rounds
   */
  private createSwissRounds(tournament: Tournament): Round[] {
    const participants = tournament.participants;
    const numRounds = Math.ceil(Math.log2(participants.length));
    const rounds: Round[] = [];

    for (let i = 0; i < numRounds; i++) {
      const round: Round = {
        id: this.generateRoundId(),
        roundNumber: i + 1,
        name: `Swiss Round ${i + 1}`,
        type: 'elimination',
        matches: [],
        isComplete: false
      };
      rounds.push(round);
    }

    return rounds;
  }

  /**
   * Seed participants based on rank
   */
  private seedParticipants(participants: TournamentParticipant[]): TournamentParticipant[] {
    return [...participants].sort((a, b) => a.rank - b.rank);
  }

  /**
   * Get round name based on round number
   */
  private getRoundName(roundNumber: number, totalRounds: number): string {
    if (roundNumber === totalRounds) return 'Final';
    if (roundNumber === totalRounds - 1) return 'Semi-Final';
    if (roundNumber === totalRounds - 2) return 'Quarter-Final';
    return `Round ${roundNumber}`;
  }

  /**
   * Create a match
   */
  private createMatch(
    tournamentId: string,
    roundId: string,
    matchNumber: number,
    player1: TournamentParticipant,
    player2: TournamentParticipant | null
  ): Match {
    return {
      id: this.generateMatchId(),
      tournamentId,
      roundId,
      matchNumber,
      player1Id: player1.userId,
      player2Id: player2?.userId || '',
      player1Name: player1.nickname,
      player2Name: player2?.nickname || 'Bye',
      status: 'scheduled',
      result: undefined
    };
  }

  /**
   * Submit match result
   */
  public submitMatchResult(
    matchId: string,
    result: MatchResult,
    submitterId: string
  ): Match {
    const match = this.getMatchById(matchId);
    
    if (!match) {
      throw new Error('Match not found');
    }

    if (match.status !== 'in_progress') {
      throw new Error('Match is not in progress');
    }

    if (![match.player1Id, match.player2Id].includes(submitterId)) {
      throw new Error('Only match participants can submit results');
    }

    match.result = result;
    match.status = 'completed';
    match.completedAt = new Date();

    // Update participant stats
    this.updateParticipantStats(match, result);

    // Check if round is complete
    this.checkRoundCompletion(match.roundId);

    return match;
  }

  /**
   * Update participant statistics
   */
  private updateParticipantStats(match: Match, result: MatchResult): void {
    const tournament = this.getTournamentById(match.tournamentId);
    if (!tournament) return;

    const player1 = tournament.participants.find(p => p.userId === match.player1Id);
    const player2 = tournament.participants.find(p => p.userId === match.player2Id);

    if (player1 && player2) {
      if (result.winnerId === match.player1Id) {
        player1.stats!.wins++;
        player2.stats!.losses++;
        player1.stats!.framesWon += result.player1Score;
        player2.stats!.framesWon += result.player2Score;
        player1.stats!.framesLost += result.player2Score;
        player2.stats!.framesLost += result.player1Score;
      } else {
        player2.stats!.wins++;
        player1.stats!.losses++;
        player2.stats!.framesWon += result.player2Score;
        player1.stats!.framesWon += result.player1Score;
        player2.stats!.framesLost += result.player1Score;
        player1.stats!.framesLost += result.player2Score;
      }
    }
  }

  /**
   * Check if round is complete
   */
  private checkRoundCompletion(roundId: string): void {
    const round = this.getRoundById(roundId);
    if (!round) return;

    const allMatchesComplete = round.matches.every(match => match.status === 'completed');
    if (allMatchesComplete) {
      round.isComplete = true;
      round.endDate = new Date();
    }
  }

  /**
   * Calculate prize pool
   */
  private calculatePrizePool(entryFee: number, maxParticipants: number): number {
    const platformFeePercentage = 0.1; // 10% platform fee
    const totalEntryFees = entryFee * maxParticipants;
    return Math.floor(totalEntryFees * (1 - platformFeePercentage));
  }

  /**
   * Generate default prizes
   */
  private generateDefaultPrizes(entryFee: number, maxParticipants: number): Prize[] {
    const prizePool = this.calculatePrizePool(entryFee, maxParticipants);
    
    return [
      {
        position: 1,
        amount: Math.floor(prizePool * 0.5),
        percentage: 50,
        description: '1st Place',
        type: 'cash'
      },
      {
        position: 2,
        amount: Math.floor(prizePool * 0.3),
        percentage: 30,
        description: '2nd Place',
        type: 'cash'
      },
      {
        position: 3,
        amount: Math.floor(prizePool * 0.2),
        percentage: 20,
        description: '3rd Place',
        type: 'cash'
      }
    ];
  }

  /**
   * Get default tournament rules
   */
  private getDefaultRules(): string[] {
    return [
      'Standard snooker rules apply',
      'Best of 3 frames for early rounds',
      'Best of 5 frames for semi-finals',
      'Best of 7 frames for final',
      'No coaching during matches',
      'Mobile phones must be silenced',
      'Respect opponents and referees'
    ];
  }

  /**
   * Check if user meets tournament requirements
   */
  private checkRequirements(requirements: TournamentRequirement[], userData: any): boolean {
    return requirements.every(req => {
      switch (req.type) {
        case 'min_level':
          return userData.level >= req.value;
        case 'max_level':
          return userData.level <= req.value;
        case 'min_rank':
          return userData.rank <= req.value;
        case 'max_rank':
          return userData.rank >= req.value;
        case 'min_games':
          return userData.totalGames >= req.value;
        case 'crew_membership':
          return userData.crewId === req.value;
        case 'gold_membership':
          return userData.isGoldMember === true;
        default:
          return true;
      }
    });
  }

  /**
   * Generate unique IDs
   */
  private generateTournamentId(): string {
    return `tournament_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateParticipantId(): string {
    return `participant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateBracketId(): string {
    return `bracket_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateRoundId(): string {
    return `round_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateMatchId(): string {
    return `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Mock methods for getting entities by ID
   * In real implementation, these would query the database
   */
  private getTournamentById(id: string): Tournament | null {
    // Mock implementation
    return null;
  }

  private getMatchById(id: string): Match | null {
    // Mock implementation
    return null;
  }

  private getRoundById(id: string): Round | null {
    // Mock implementation
    return null;
  }
}

export default TournamentService;
