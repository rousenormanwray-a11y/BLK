import { apiService } from './api';

export interface Tournament {
  id: string;
  name: string;
  description: string;
  status: 'upcoming' | 'registration' | 'active' | 'completed' | 'cancelled';
  startTime: string;
  endTime: string;
  entryFee: number;
  prizePool: number;
  maxParticipants: number;
  currentParticipants: number;
  format: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
  rules: string[];
  venue?: {
    id: string;
    name: string;
    address: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  organizer: {
    id: string;
    name: string;
    reputation: number;
  };
  participants: TournamentParticipant[];
  matches: TournamentMatch[];
  brackets?: TournamentBracket;
  betting: {
    enabled: boolean;
    totalBets: number;
    totalVolume: number;
    platformCut: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface TournamentParticipant {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  reputation: number;
  skillLevel: string;
  registrationTime: string;
  status: 'registered' | 'active' | 'eliminated' | 'disqualified';
  seed?: number;
  stats: {
    matchesPlayed: number;
    matchesWon: number;
    winRate: number;
    averageScore: number;
  };
}

export interface TournamentMatch {
  id: string;
  tournamentId: string;
  round: number;
  matchNumber: number;
  player1: TournamentParticipant;
  player2: TournamentParticipant;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  startTime: string;
  endTime?: string;
  score: {
    player1: number;
    player2: number;
  };
  winner?: string;
  venue?: {
    id: string;
    name: string;
    table: string;
  };
  betting: {
    player1Odds: number;
    player2Odds: number;
    totalBets: number;
    totalVolume: number;
  };
  streamUrl?: string;
  commentary?: string;
}

export interface TournamentBracket {
  rounds: TournamentRound[];
  currentRound: number;
  totalRounds: number;
}

export interface TournamentRound {
  roundNumber: number;
  name: string;
  matches: TournamentMatch[];
  isComplete: boolean;
}

export interface Bet {
  id: string;
  userId: string;
  matchId: string;
  tournamentId: string;
  playerId: string;
  amount: number;
  odds: number;
  potentialWinnings: number;
  status: 'pending' | 'won' | 'lost' | 'cancelled';
  placedAt: string;
  settledAt?: string;
}

export interface TournamentStats {
  totalTournaments: number;
  totalParticipants: number;
  totalPrizePool: number;
  totalBets: number;
  totalVolume: number;
  averageParticipants: number;
  averagePrizePool: number;
  topPerformers: Array<{
    userId: string;
    username: string;
    tournamentsWon: number;
    totalWinnings: number;
    winRate: number;
  }>;
  recentTournaments: Tournament[];
  upcomingTournaments: Tournament[];
}

export interface TournamentRegistration {
  tournamentId: string;
  userId: string;
  paymentMethod: string;
  paymentReference: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  registeredAt: string;
}

class KingsArenaService {
  private baseUrl = '/api/kings-arena';

  // Get all tournaments
  async getTournaments(filters?: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    tournaments: Tournament[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/tournaments`, {
        params: filters
      });
      return response.data;
    } catch (error) {
      console.error('Get tournaments error:', error);
      throw error;
    }
  }

  // Get tournament details
  async getTournament(tournamentId: string): Promise<Tournament> {
    try {
      const response = await apiService.get(`${this.baseUrl}/tournaments/${tournamentId}`);
      return response.data;
    } catch (error) {
      console.error('Get tournament error:', error);
      throw error;
    }
  }

  // Register for tournament
  async registerForTournament(tournamentId: string, paymentData: {
    paymentMethod: string;
    paymentReference: string;
  }): Promise<{
    success: boolean;
    message: string;
    registrationId: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/tournaments/${tournamentId}/register`, paymentData);
      return response.data;
    } catch (error) {
      console.error('Register for tournament error:', error);
      throw error;
    }
  }

  // Cancel tournament registration
  async cancelRegistration(tournamentId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.delete(`${this.baseUrl}/tournaments/${tournamentId}/register`);
      return response.data;
    } catch (error) {
      console.error('Cancel registration error:', error);
      throw error;
    }
  }

  // Get tournament matches
  async getTournamentMatches(tournamentId: string): Promise<TournamentMatch[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/tournaments/${tournamentId}/matches`);
      return response.data;
    } catch (error) {
      console.error('Get tournament matches error:', error);
      throw error;
    }
  }

  // Get tournament bracket
  async getTournamentBracket(tournamentId: string): Promise<TournamentBracket> {
    try {
      const response = await apiService.get(`${this.baseUrl}/tournaments/${tournamentId}/bracket`);
      return response.data;
    } catch (error) {
      console.error('Get tournament bracket error:', error);
      throw error;
    }
  }

  // Place a bet on match
  async placeBet(betData: {
    matchId: string;
    playerId: string;
    amount: number;
  }): Promise<{
    success: boolean;
    message: string;
    betId: string;
    potentialWinnings: number;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/bets`, betData);
      return response.data;
    } catch (error) {
      console.error('Place bet error:', error);
      throw error;
    }
  }

  // Get user's bets
  async getUserBets(filters?: {
    status?: string;
    tournamentId?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    bets: Bet[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/bets`, {
        params: filters
      });
      return response.data;
    } catch (error) {
      console.error('Get user bets error:', error);
      throw error;
    }
  }

  // Get match betting odds
  async getMatchOdds(matchId: string): Promise<{
    player1Odds: number;
    player2Odds: number;
    totalBets: number;
    totalVolume: number;
    lastUpdated: string;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/matches/${matchId}/odds`);
      return response.data;
    } catch (error) {
      console.error('Get match odds error:', error);
      throw error;
    }
  }

  // Get tournament statistics
  async getTournamentStats(): Promise<TournamentStats> {
    try {
      const response = await apiService.get(`${this.baseUrl}/stats`);
      return response.data;
    } catch (error) {
      console.error('Get tournament stats error:', error);
      throw error;
    }
  }

  // Get user's tournament history
  async getUserTournamentHistory(userId: string, limit = 20): Promise<{
    tournaments: Tournament[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/users/${userId}/tournaments`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get user tournament history error:', error);
      throw error;
    }
  }

  // Get user's betting history
  async getUserBettingHistory(userId: string, limit = 20): Promise<{
    bets: Bet[];
    total: number;
    hasMore: boolean;
    totalWagered: number;
    totalWon: number;
    netProfit: number;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/users/${userId}/betting-history`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get user betting history error:', error);
      throw error;
    }
  }

  // Create tournament (admin/organizer)
  async createTournament(tournamentData: {
    name: string;
    description: string;
    startTime: string;
    endTime: string;
    entryFee: number;
    maxParticipants: number;
    format: string;
    rules: string[];
    venueId?: string;
  }): Promise<{
    success: boolean;
    message: string;
    tournamentId: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/tournaments`, tournamentData);
      return response.data;
    } catch (error) {
      console.error('Create tournament error:', error);
      throw error;
    }
  }

  // Update tournament (admin/organizer)
  async updateTournament(tournamentId: string, updates: Partial<Tournament>): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.put(`${this.baseUrl}/tournaments/${tournamentId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Update tournament error:', error);
      throw error;
    }
  }

  // Cancel tournament (admin/organizer)
  async cancelTournament(tournamentId: string, reason: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/tournaments/${tournamentId}/cancel`, {
        reason
      });
      return response.data;
    } catch (error) {
      console.error('Cancel tournament error:', error);
      throw error;
    }
  }

  // Start tournament (admin/organizer)
  async startTournament(tournamentId: string): Promise<{
    success: boolean;
    message: string;
    bracket: TournamentBracket;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/tournaments/${tournamentId}/start`);
      return response.data;
    } catch (error) {
      console.error('Start tournament error:', error);
      throw error;
    }
  }

  // Update match result (admin/organizer)
  async updateMatchResult(matchId: string, result: {
    winner: string;
    score: {
      player1: number;
      player2: number;
    };
  }): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/matches/${matchId}/result`, result);
      return response.data;
    } catch (error) {
      console.error('Update match result error:', error);
      throw error;
    }
  }

  // Get live tournaments
  async getLiveTournaments(): Promise<Tournament[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/tournaments/live`);
      return response.data;
    } catch (error) {
      console.error('Get live tournaments error:', error);
      throw error;
    }
  }

  // Get upcoming tournaments
  async getUpcomingTournaments(limit = 10): Promise<Tournament[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/tournaments/upcoming`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get upcoming tournaments error:', error);
      throw error;
    }
  }

  // Get tournament leaderboard
  async getTournamentLeaderboard(limit = 50): Promise<Array<{
    rank: number;
    userId: string;
    username: string;
    tournamentsWon: number;
    totalWinnings: number;
    winRate: number;
    reputation: number;
  }>> {
    try {
      const response = await apiService.get(`${this.baseUrl}/leaderboard`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get tournament leaderboard error:', error);
      throw error;
    }
  }

  // Utility functions
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  }

  formatDateTime(dateTime: string): string {
    return new Date(dateTime).toLocaleString('en-NG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatTime(dateTime: string): string {
    return new Date(dateTime).toLocaleTimeString('en-NG', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDate(dateTime: string): string {
    return new Date(dateTime).toLocaleDateString('en-NG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  getTournamentStatusColor(status: string): string {
    switch (status) {
      case 'upcoming': return 'text-blue-500';
      case 'registration': return 'text-green-500';
      case 'active': return 'text-yellow-500';
      case 'completed': return 'text-gray-500';
      case 'cancelled': return 'text-red-500';
      default: return 'text-gray-500';
    }
  }

  getTournamentStatusBadge(status: string): string {
    switch (status) {
      case 'upcoming': return '⏰';
      case 'registration': return '📝';
      case 'active': return '🔥';
      case 'completed': return '🏆';
      case 'cancelled': return '❌';
      default: return '❓';
    }
  }

  calculatePotentialWinnings(amount: number, odds: number): number {
    return amount * odds;
  }

  calculateOdds(probability: number): number {
    return 1 / probability;
  }

  isTournamentActive(tournament: Tournament): boolean {
    const now = new Date();
    const startTime = new Date(tournament.startTime);
    const endTime = new Date(tournament.endTime);
    return now >= startTime && now <= endTime;
  }

  isRegistrationOpen(tournament: Tournament): boolean {
    const now = new Date();
    const startTime = new Date(tournament.startTime);
    const registrationDeadline = new Date(startTime.getTime() - 2 * 60 * 60 * 1000); // 2 hours before start
    return now <= registrationDeadline && tournament.currentParticipants < tournament.maxParticipants;
  }

  getTimeUntilStart(tournament: Tournament): string {
    const now = new Date();
    const startTime = new Date(tournament.startTime);
    const diff = startTime.getTime() - now.getTime();

    if (diff <= 0) return 'Started';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }

  getTimeUntilEnd(tournament: Tournament): string {
    const now = new Date();
    const endTime = new Date(tournament.endTime);
    const diff = endTime.getTime() - now.getTime();

    if (diff <= 0) return 'Ended';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }
}

export const kingsArenaService = new KingsArenaService();

