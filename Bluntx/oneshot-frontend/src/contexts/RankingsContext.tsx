import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';

export interface CrewRanking {
  id: number;
  name: string;
  description: string;
  avatar: string;
  total_members: number;
  total_matches: number;
  wins: number;
  losses: number;
  win_rate: number;
  total_points: number;
  rank: number;
  previous_rank: number;
  rank_change: number;
  streak: number;
  streak_type: 'win' | 'loss' | 'none';
  last_activity: string;
  achievements_count: number;
  tournaments_won: number;
  competitions_won: number;
  average_skill_level: string;
  region: string;
  created_at: string;
}

export interface PlayerRanking {
  id: string;
  nickname: string;
  avatar: string;
  crew_id: number;
  crew_name: string;
  total_matches: number;
  wins: number;
  losses: number;
  win_rate: number;
  total_points: number;
  rank: number;
  previous_rank: number;
  rank_change: number;
  streak: number;
  streak_type: 'win' | 'loss' | 'none';
  skill_level: string;
  achievements_count: number;
  tournaments_won: number;
  competitions_won: number;
  last_activity: string;
  region: string;
}

export interface TournamentRanking {
  id: number;
  title: string;
  game_type: string;
  format: string;
  status: string;
  total_participants: number;
  total_matches: number;
  prize_pool: number;
  winner_crew_id: number;
  winner_crew_name: string;
  runner_up_crew_id: number;
  runner_up_crew_name: string;
  start_date: string;
  end_date: string;
  region: string;
  created_at: string;
}

export interface RankingPeriod {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  type: 'daily' | 'weekly' | 'monthly' | 'seasonal' | 'all_time';
}

interface RankingsContextType {
  // Crew Rankings
  crewRankings: CrewRanking[];
  crewRankingsLoading: boolean;
  crewRankingsError: string | null;
  
  // Player Rankings
  playerRankings: PlayerRanking[];
  playerRankingsLoading: boolean;
  playerRankingsError: string | null;
  
  // Tournament Rankings
  tournamentRankings: TournamentRanking[];
  tournamentRankingsLoading: boolean;
  tournamentRankingsError: string | null;
  
  // Ranking Periods
  rankingPeriods: RankingPeriod[];
  activePeriod: RankingPeriod | null;
  
  // Actions
  loadCrewRankings: (period?: string, region?: string) => Promise<void>;
  loadPlayerRankings: (period?: string, region?: string) => Promise<void>;
  loadTournamentRankings: (period?: string, region?: string) => Promise<void>;
  setActivePeriod: (period: RankingPeriod) => void;
  
  // Statistics
  totalCrews: number;
  totalPlayers: number;
  totalTournaments: number;
  averageWinRate: number;
  topPerformingRegion: string;
}

const RankingsContext = createContext<RankingsContextType | undefined>(undefined);

interface RankingsProviderProps {
  children: ReactNode;
}

export const RankingsProvider: React.FC<RankingsProviderProps> = ({ children }) => {
  const [crewRankings, setCrewRankings] = useState<CrewRanking[]>([]);
  const [crewRankingsLoading, setCrewRankingsLoading] = useState(false);
  const [crewRankingsError, setCrewRankingsError] = useState<string | null>(null);
  
  const [playerRankings, setPlayerRankings] = useState<PlayerRanking[]>([]);
  const [playerRankingsLoading, setPlayerRankingsLoading] = useState(false);
  const [playerRankingsError, setPlayerRankingsError] = useState<string | null>(null);
  
  const [tournamentRankings, setTournamentRankings] = useState<TournamentRanking[]>([]);
  const [tournamentRankingsLoading, setTournamentRankingsLoading] = useState(false);
  const [tournamentRankingsError, setTournamentRankingsError] = useState<string | null>(null);
  
  const [rankingPeriods, setRankingPeriods] = useState<RankingPeriod[]>([]);
  const [activePeriod, setActivePeriod] = useState<RankingPeriod | null>(null);

  // Calculate statistics
  const totalCrews = crewRankings.length;
  const totalPlayers = playerRankings.length;
  const totalTournaments = tournamentRankings.length;
  const averageWinRate = crewRankings.length > 0 
    ? crewRankings.reduce((sum, crew) => sum + crew.win_rate, 0) / crewRankings.length 
    : 0;
  const topPerformingRegion = crewRankings.length > 0 
    ? crewRankings.reduce((acc, crew) => {
        acc[crew.region] = (acc[crew.region] || 0) + crew.total_points;
        return acc;
      }, {} as Record<string, number>)
    : {};

  // Load ranking periods
  useEffect(() => {
    const loadRankingPeriods = async () => {
      try {
        const response = await apiService.getRankingPeriods();
        if (response.success && response.data) {
          setRankingPeriods(response.data);
          const active = response.data.find((p: RankingPeriod) => p.is_active);
          if (active) {
            setActivePeriod(active);
          }
        }
      } catch (error) {
        console.error('Failed to load ranking periods:', error);
      }
    };

    loadRankingPeriods();
  }, []);

  // Load crew rankings
  const loadCrewRankings = async (period?: string, region?: string) => {
    try {
      setCrewRankingsLoading(true);
      setCrewRankingsError(null);
      
      const response = await apiService.getCrewRankings(period, region);
      if (response.success && response.data) {
        setCrewRankings(response.data);
      } else {
        setCrewRankingsError('Failed to load crew rankings');
      }
    } catch (error) {
      console.error('Failed to load crew rankings:', error);
      setCrewRankingsError('Failed to load crew rankings');
    } finally {
      setCrewRankingsLoading(false);
    }
  };

  // Load player rankings
  const loadPlayerRankings = async (period?: string, region?: string) => {
    try {
      setPlayerRankingsLoading(true);
      setPlayerRankingsError(null);
      
      const response = await apiService.getPlayerRankings(period, region);
      if (response.success && response.data) {
        setPlayerRankings(response.data);
      } else {
        setPlayerRankingsError('Failed to load player rankings');
      }
    } catch (error) {
      console.error('Failed to load player rankings:', error);
      setPlayerRankingsError('Failed to load player rankings');
    } finally {
      setPlayerRankingsLoading(false);
    }
  };

  // Load tournament rankings
  const loadTournamentRankings = async (period?: string, region?: string) => {
    try {
      setTournamentRankingsLoading(true);
      setTournamentRankingsError(null);
      
      const response = await apiService.getTournamentRankings(period, region);
      if (response.success && response.data) {
        setTournamentRankings(response.data);
      } else {
        setTournamentRankingsError('Failed to load tournament rankings');
      }
    } catch (error) {
      console.error('Failed to load tournament rankings:', error);
      setTournamentRankingsError('Failed to load tournament rankings');
    } finally {
      setTournamentRankingsLoading(false);
    }
  };

  // Load initial data
  useEffect(() => {
    if (activePeriod) {
      loadCrewRankings(activePeriod.id);
      loadPlayerRankings(activePeriod.id);
      loadTournamentRankings(activePeriod.id);
    }
  }, [activePeriod]);

  // Simulate real-time ranking updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.1) { // 10% chance every 30 seconds
        // Simulate ranking changes
        setCrewRankings(prev => 
          prev.map(crew => ({
            ...crew,
            total_points: crew.total_points + Math.floor(Math.random() * 10),
            wins: crew.wins + (Math.random() < 0.1 ? 1 : 0),
            losses: crew.losses + (Math.random() < 0.05 ? 1 : 0),
            last_activity: new Date().toISOString()
          }))
        );
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const value: RankingsContextType = {
    crewRankings,
    crewRankingsLoading,
    crewRankingsError,
    playerRankings,
    playerRankingsLoading,
    playerRankingsError,
    tournamentRankings,
    tournamentRankingsLoading,
    tournamentRankingsError,
    rankingPeriods,
    activePeriod,
    loadCrewRankings,
    loadPlayerRankings,
    loadTournamentRankings,
    setActivePeriod,
    totalCrews,
    totalPlayers,
    totalTournaments,
    averageWinRate,
    topPerformingRegion: Object.keys(topPerformingRegion).length > 0 
      ? Object.entries(topPerformingRegion).sort(([,a], [,b]) => b - a)[0][0]
      : 'N/A'
  };

  return (
    <RankingsContext.Provider value={value}>
      {children}
    </RankingsContext.Provider>
  );
};

export const useRankings = () => {
  const context = useContext(RankingsContext);
  if (context === undefined) {
    throw new Error('useRankings must be used within a RankingsProvider');
  }
  return context;
};
