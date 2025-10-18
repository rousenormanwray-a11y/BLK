import { apiService } from './api';

export interface ShotData {
  id: string;
  matchId: string;
  playerId: string;
  shotType: 'break' | 'pot' | 'safety' | 'jump' | 'spin' | 'power' | 'finesse';
  position: {
    x: number; // 0-100 percentage of table width
    y: number; // 0-100 percentage of table length
  };
  target: {
    x: number;
    y: number;
  };
  result: 'success' | 'miss' | 'foul' | 'safety';
  power: number; // 0-100
  spin: {
    top: number; // 0-100
    side: number; // -100 to 100
    back: number; // 0-100
  };
  angle: number; // degrees
  distance: number; // cm
  timestamp: string;
  ballNumber?: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  pressure: 'low' | 'medium' | 'high' | 'critical';
}

export interface HeatmapData {
  position: {
    x: number;
    y: number;
  };
  intensity: number; // 0-100
  successRate: number; // 0-100
  shotCount: number;
  shotType: string;
}

export interface ShotAnalysis {
  totalShots: number;
  successfulShots: number;
  successRate: number;
  averagePower: number;
  averageSpin: number;
  favoritePositions: Array<{
    position: { x: number; y: number };
    shotCount: number;
    successRate: number;
  }>;
  weakPositions: Array<{
    position: { x: number; y: number };
    shotCount: number;
    successRate: number;
  }>;
  shotTypeBreakdown: {
    [key: string]: {
      count: number;
      successRate: number;
      averagePower: number;
    };
  };
  difficultyBreakdown: {
    [key: string]: {
      count: number;
      successRate: number;
    };
  };
  pressureBreakdown: {
    [key: string]: {
      count: number;
      successRate: number;
    };
  };
  improvementAreas: string[];
  strengths: string[];
  recommendations: string[];
}

export interface OpponentAnalysis {
  opponentId: string;
  opponentName: string;
  matchCount: number;
  winRate: number;
  averageScore: number;
  headToHead: {
    wins: number;
    losses: number;
    draws: number;
  };
  shotAnalysis: {
    opponentStrengths: string[];
    opponentWeaknesses: string[];
    matchupAdvantages: string[];
    matchupDisadvantages: string[];
  };
  performanceTrend: Array<{
    date: string;
    score: number;
    result: 'win' | 'loss' | 'draw';
  }>;
  recommendations: string[];
}

export interface SkillMetrics {
  overallRating: number; // 0-100
  accuracy: number; // 0-100
  power: number; // 0-100
  control: number; // 0-100
  consistency: number; // 0-100
  pressureHandling: number; // 0-100
  shotVariety: number; // 0-100
  positioning: number; // 0-100
  tacticalAwareness: number; // 0-100
  improvementRate: number; // percentage change over time
  skillProgression: Array<{
    date: string;
    rating: number;
    category: string;
  }>;
}

export interface MatchAnalysis {
  matchId: string;
  opponentId: string;
  opponentName: string;
  date: string;
  result: 'win' | 'loss' | 'draw';
  score: {
    player: number;
    opponent: number;
  };
  duration: number; // minutes
  shotCount: number;
  successRate: number;
  keyMoments: Array<{
    timestamp: string;
    type: 'break' | 'pot' | 'miss' | 'foul' | 'safety';
    description: string;
    impact: 'positive' | 'negative' | 'neutral';
  }>;
  performanceRating: number; // 0-100
  areasOfExcellence: string[];
  areasForImprovement: string[];
  heatmapData: HeatmapData[];
}

export interface SkillAnalyticsSettings {
  heatmapResolution: number; // grid size for heatmap
  analysisDepth: 'basic' | 'intermediate' | 'advanced' | 'professional';
  dataRetentionDays: number;
  autoAnalysis: boolean;
  exportFormats: string[];
  privacySettings: {
    shareData: boolean;
    anonymousAnalytics: boolean;
    dataExport: boolean;
  };
  notificationSettings: {
    weeklyReport: boolean;
    improvementAlerts: boolean;
    achievementNotifications: boolean;
  };
}

export interface ExportOptions {
  format: 'pdf' | 'csv' | 'json' | 'excel';
  dateRange: {
    start: string;
    end: string;
  };
  includeHeatmaps: boolean;
  includeOpponentAnalysis: boolean;
  includeRecommendations: boolean;
  includeRawData: boolean;
}

class SkillAnalyticsService {
  private readonly DEFAULT_SETTINGS: SkillAnalyticsSettings = {
    heatmapResolution: 20, // 20x20 grid
    analysisDepth: 'intermediate',
    dataRetentionDays: 365,
    autoAnalysis: true,
    exportFormats: ['pdf', 'csv', 'json'],
    privacySettings: {
      shareData: false,
      anonymousAnalytics: true,
      dataExport: true
    },
    notificationSettings: {
      weeklyReport: true,
      improvementAlerts: true,
      achievementNotifications: true
    }
  };

  /**
   * Get shot data for analysis
   */
  async getShotData(
    filters?: {
      matchId?: string;
      opponentId?: string;
      startDate?: string;
      endDate?: string;
      shotType?: string;
      result?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    shots: ShotData[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.matchId) params.append('match_id', filters.matchId);
      if (filters?.opponentId) params.append('opponent_id', filters.opponentId);
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.shotType) params.append('shot_type', filters.shotType);
      if (filters?.result) params.append('result', filters.result);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/skill-analytics/shots?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch shot data');
      }
    } catch (error) {
      console.error('Error fetching shot data:', error);
      throw error;
    }
  }

  /**
   * Get shot analysis
   */
  async getShotAnalysis(
    filters?: {
      startDate?: string;
      endDate?: string;
      opponentId?: string;
      matchId?: string;
    }
  ): Promise<ShotAnalysis> {
    try {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.opponentId) params.append('opponent_id', filters.opponentId);
      if (filters?.matchId) params.append('match_id', filters.matchId);

      const response = await apiService.request(`/skill-analytics/analysis?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch shot analysis');
      }
    } catch (error) {
      console.error('Error fetching shot analysis:', error);
      throw error;
    }
  }

  /**
   * Get heatmap data
   */
  async getHeatmapData(
    filters?: {
      startDate?: string;
      endDate?: string;
      shotType?: string;
      opponentId?: string;
    }
  ): Promise<HeatmapData[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.shotType) params.append('shot_type', filters.shotType);
      if (filters?.opponentId) params.append('opponent_id', filters.opponentId);

      const response = await apiService.request(`/skill-analytics/heatmap?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch heatmap data');
      }
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
      throw error;
    }
  }

  /**
   * Get opponent analysis
   */
  async getOpponentAnalysis(opponentId: string): Promise<OpponentAnalysis> {
    try {
      const response = await apiService.request(`/skill-analytics/opponents/${opponentId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch opponent analysis');
      }
    } catch (error) {
      console.error('Error fetching opponent analysis:', error);
      throw error;
    }
  }

  /**
   * Get all opponents analysis
   */
  async getAllOpponentsAnalysis(): Promise<OpponentAnalysis[]> {
    try {
      const response = await apiService.request('/skill-analytics/opponents');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch opponents analysis');
      }
    } catch (error) {
      console.error('Error fetching opponents analysis:', error);
      throw error;
    }
  }

  /**
   * Get skill metrics
   */
  async getSkillMetrics(): Promise<SkillMetrics> {
    try {
      const response = await apiService.request('/skill-analytics/metrics');
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch skill metrics');
      }
    } catch (error) {
      console.error('Error fetching skill metrics:', error);
      throw error;
    }
  }

  /**
   * Get match analysis
   */
  async getMatchAnalysis(matchId: string): Promise<MatchAnalysis> {
    try {
      const response = await apiService.request(`/skill-analytics/matches/${matchId}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch match analysis');
      }
    } catch (error) {
      console.error('Error fetching match analysis:', error);
      throw error;
    }
  }

  /**
   * Get all matches analysis
   */
  async getAllMatchesAnalysis(
    filters?: {
      startDate?: string;
      endDate?: string;
      opponentId?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    matches: MatchAnalysis[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.opponentId) params.append('opponent_id', filters.opponentId);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await apiService.request(`/skill-analytics/matches?${params.toString()}`);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch matches analysis');
      }
    } catch (error) {
      console.error('Error fetching matches analysis:', error);
      throw error;
    }
  }

  /**
   * Export analytics data
   */
  async exportAnalytics(options: ExportOptions): Promise<{
    success: boolean;
    downloadUrl?: string;
    message?: string;
  }> {
    try {
      const response = await apiService.request('/skill-analytics/export', {
        method: 'POST',
        body: JSON.stringify(options)
      });

      return response;
    } catch (error) {
      console.error('Error exporting analytics:', error);
      throw error;
    }
  }

  /**
   * Get analytics settings
   */
  async getAnalyticsSettings(): Promise<SkillAnalyticsSettings> {
    try {
      const response = await apiService.request('/skill-analytics/settings');
      
      if (response.success) {
        return response.data;
      } else {
        return this.DEFAULT_SETTINGS;
      }
    } catch (error) {
      console.error('Error fetching analytics settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Update analytics settings
   */
  async updateAnalyticsSettings(settings: Partial<SkillAnalyticsSettings>): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      const response = await apiService.request('/skill-analytics/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });

      return response;
    } catch (error) {
      console.error('Error updating analytics settings:', error);
      throw error;
    }
  }

  /**
   * Generate heatmap color
   */
  getHeatmapColor(intensity: number): string {
    if (intensity === 0) return 'transparent';
    
    const colors = [
      '#000080', // Dark blue
      '#0000FF', // Blue
      '#0080FF', // Light blue
      '#00FF80', // Light green
      '#80FF00', // Yellow green
      '#FFFF00', // Yellow
      '#FF8000', // Orange
      '#FF0000', // Red
      '#800000'  // Dark red
    ];
    
    const index = Math.min(Math.floor(intensity / 11.11), colors.length - 1);
    return colors[index];
  }

  /**
   * Get shot type display name
   */
  getShotTypeDisplay(shotType: string): string {
    const types = {
      'break': 'Break Shot',
      'pot': 'Pot Shot',
      'safety': 'Safety Shot',
      'jump': 'Jump Shot',
      'spin': 'Spin Shot',
      'power': 'Power Shot',
      'finesse': 'Finesse Shot'
    };
    return types[shotType as keyof typeof types] || shotType;
  }

  /**
   * Get shot result display name
   */
  getShotResultDisplay(result: string): string {
    const results = {
      'success': 'Success',
      'miss': 'Miss',
      'foul': 'Foul',
      'safety': 'Safety'
    };
    return results[result as keyof typeof results] || result;
  }

  /**
   * Get difficulty display name
   */
  getDifficultyDisplay(difficulty: string): string {
    const difficulties = {
      'easy': 'Easy',
      'medium': 'Medium',
      'hard': 'Hard',
      'expert': 'Expert'
    };
    return difficulties[difficulty as keyof typeof difficulties] || difficulty;
  }

  /**
   * Get pressure display name
   */
  getPressureDisplay(pressure: string): string {
    const pressures = {
      'low': 'Low',
      'medium': 'Medium',
      'high': 'High',
      'critical': 'Critical'
    };
    return pressures[pressure as keyof typeof pressures] || pressure;
  }

  /**
   * Get skill rating color
   */
  getSkillRatingColor(rating: number): string {
    if (rating >= 90) return '#27AE60'; // Green
    if (rating >= 80) return '#2ECC71'; // Light green
    if (rating >= 70) return '#F39C12'; // Orange
    if (rating >= 60) return '#E67E22'; // Dark orange
    if (rating >= 50) return '#E74C3C'; // Red
    return '#C0392B'; // Dark red
  }

  /**
   * Get skill rating badge variant
   */
  getSkillRatingBadgeVariant(rating: number): 'default' | 'primary' | 'warning' | 'success' | 'danger' {
    if (rating >= 80) return 'success';
    if (rating >= 60) return 'warning';
    return 'danger';
  }

  /**
   * Format percentage
   */
  formatPercentage(value: number): string {
    return `${Math.round(value)}%`;
  }

  /**
   * Format duration
   */
  formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  }

  /**
   * Calculate improvement rate
   */
  calculateImprovementRate(current: number, previous: number): number {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  }

  /**
   * Get improvement trend
   */
  getImprovementTrend(improvementRate: number): {
    trend: 'improving' | 'declining' | 'stable';
    color: string;
    icon: string;
  } {
    if (improvementRate > 5) {
      return {
        trend: 'improving',
        color: '#27AE60',
        icon: '↗'
      };
    } else if (improvementRate < -5) {
      return {
        trend: 'declining',
        color: '#E74C3C',
        icon: '↘'
      };
    } else {
      return {
        trend: 'stable',
        color: '#95A5A6',
        icon: '→'
      };
    }
  }

  /**
   * Generate recommendations
   */
  generateRecommendations(analysis: ShotAnalysis): string[] {
    const recommendations: string[] = [];
    
    if (analysis.successRate < 60) {
      recommendations.push('Focus on improving shot accuracy through practice');
    }
    
    if (analysis.averagePower < 40) {
      recommendations.push('Work on increasing shot power for better control');
    }
    
    if (analysis.weakPositions.length > 0) {
      recommendations.push('Practice shots from your weak positions');
    }
    
    if (analysis.pressureBreakdown.critical?.successRate < 50) {
      recommendations.push('Practice high-pressure situations to improve performance');
    }
    
    return recommendations;
  }

  /**
   * Get available export formats
   */
  getAvailableExportFormats(): Array<{
    value: string;
    label: string;
    description: string;
  }> {
    return [
      {
        value: 'pdf',
        label: 'PDF Report',
        description: 'Comprehensive PDF report with charts and analysis'
      },
      {
        value: 'csv',
        label: 'CSV Data',
        description: 'Raw data in CSV format for spreadsheet analysis'
      },
      {
        value: 'json',
        label: 'JSON Data',
        description: 'Structured data in JSON format for developers'
      },
      {
        value: 'excel',
        label: 'Excel Workbook',
        description: 'Excel workbook with multiple sheets and charts'
      }
    ];
  }
}

export const skillAnalyticsService = new SkillAnalyticsService();
export default skillAnalyticsService;

