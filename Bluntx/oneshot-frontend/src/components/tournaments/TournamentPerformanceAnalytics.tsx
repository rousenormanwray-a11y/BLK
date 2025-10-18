// @ts-nocheck
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Download, Eye, Funnel, Heart, Money, Target, TrendDown, TrendUp, Users, Lightbulb, Scales } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface TournamentAnalytics {
  id: string;
  tournament_name: string;
  total_participants: number;
  total_matches: number;
  completed_matches: number;
  average_match_duration: number;
  total_prize_pool: number;
  total_entry_fees: number;
  revenue: number;
  profit_margin: number;
  completion_rate: number;
  average_rating: number;
  total_views: number;
  peak_concurrent_viewers: number;
  social_shares: number;
  engagement_score: number;
  player_retention_rate: number;
  venue_satisfaction: number;
  technical_issues: number;
  dispute_count: number;
  refund_rate: number;
  demographics: {
    age_groups: Array<{ range: string; count: number; percentage: number }>;
    skill_levels: Array<{ level: string; count: number; percentage: number }>;
    locations: Array<{ city: string; count: number; percentage: number }>;
  };
  performance_metrics: {
    registration_conversion: number;
    attendance_rate: number;
    match_completion_rate: number;
    viewer_retention: number;
    social_engagement: number;
    revenue_per_participant: number;
    cost_per_acquisition: number;
    lifetime_value: number;
  };
  trends: {
    participant_growth: Array<{ date: string; count: number }>;
    revenue_trend: Array<{ date: string; amount: number }>;
    viewer_trend: Array<{ date: string; count: number }>;
    satisfaction_trend: Array<{ date: string; rating: number }>;
  };
  comparisons: {
    vs_previous_tournament: {
      participant_change: number;
      revenue_change: number;
      satisfaction_change: number;
      completion_rate_change: number;
    };
    vs_industry_average: {
      participant_vs_avg: number;
      revenue_vs_avg: number;
      satisfaction_vs_avg: number;
      completion_rate_vs_avg: number;
    };
  };
  insights: Array<{
    type: 'positive' | 'negative' | 'neutral';
    category: string;
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    recommendation?: string;
  }>;
  generated_at: string;
}

interface AnalyticsFilters {
  date_range: '7d' | '30d' | '90d' | '1y' | 'all';
  tournament_type: string;
  venue_id: string;
  min_participants: number;
  max_participants: number;
  min_prize_pool: number;
  max_prize_pool: number;
}

const TournamentPerformanceAnalytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'demographics' | 'performance' | 'trends' | 'insights' | 'comparisons'>('overview');
  const [selectedTournament, setSelectedTournament] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<AnalyticsFilters>({
    date_range: '30d',
    tournament_type: 'all',
    venue_id: 'all',
    min_participants: 0,
    max_participants: 1000,
    min_prize_pool: 0,
    max_prize_pool: 100000
  });
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf' | 'excel'>('csv');
  const queryClient = useQueryClient();

  // Fetch tournament analytics
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['tournament-analytics', selectedTournament, filters],
    queryFn: async () => {
      const response = await apiService.get('/tournaments/analytics', {
        params: { tournament_id: selectedTournament, ...filters }
      });
      return response.data || [];
    }
  });

  // Fetch tournament list for selection
  const { data: tournaments } = useQuery({
    queryKey: ['tournaments-list'],
    queryFn: async () => {
      const response = await apiService.get('/tournaments');
      return response.data || [];
    }
  });

  // Export analytics mutation
  const exportAnalyticsMutation = useMutation({
    mutationFn: ({ format, filters }: { format: string, filters: AnalyticsFilters }) => 
      apiService.post('/tournaments/analytics/export', { format, filters }),
    onSuccess: (response) => {
      // Handle file download
      const blob = new Blob([response.data], { type: 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tournament-analytics-${Date.now()}.${exportFormat}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setShowExportModal(false);
    }
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toString();
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'positive': return <TrendUp className="w-5 h-5 text-green-400" />;
      case 'negative': return <TrendDown className="w-5 h-5 text-red-400" />;
      default: return <Target className="w-5 h-5 text-blue-400" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'positive': return 'border-green-500/20 bg-green-500/10';
      case 'negative': return 'border-red-500/20 bg-red-500/10';
      default: return 'border-blue-500/20 bg-blue-500/10';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Participants</p>
              <p className="text-2xl font-bold text-white">{formatNumber(analytics?.total_participants || 0)}</p>
            </div>
            <Users className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(analytics?.revenue || 0)}</p>
            </div>
            <Money className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Completion Rate</p>
              <p className="text-2xl font-bold text-white">{formatPercentage(analytics?.completion_rate || 0)}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Engagement Score</p>
              <p className="text-2xl font-bold text-white">{analytics?.engagement_score || 0}/100</p>
            </div>
            <Heart className="w-8 h-8 text-red-400" />
          </div>
        </GlassCard>
      </div>

      {/* Performance Metrics */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Registration Conversion</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.performance_metrics.registration_conversion || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Attendance Rate</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.performance_metrics.attendance_rate || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Match Completion</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.performance_metrics.match_completion_rate || 0)}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Viewer Retention</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.performance_metrics.viewer_retention || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Social Engagement</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.performance_metrics.social_engagement || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Player Retention</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.player_retention_rate || 0)}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Revenue per Participant</span>
              <span className="text-white font-semibold">{formatCurrency(analytics?.performance_metrics.revenue_per_participant || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Cost per Acquisition</span>
              <span className="text-white font-semibold">{formatCurrency(analytics?.performance_metrics.cost_per_acquisition || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Lifetime Value</span>
              <span className="text-white font-semibold">{formatCurrency(analytics?.performance_metrics.lifetime_value || 0)}</span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Financial Overview */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Financial Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">{formatCurrency(analytics?.total_prize_pool || 0)}</p>
            <p className="text-gray-400">Total Prize Pool</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">{formatCurrency(analytics?.total_entry_fees || 0)}</p>
            <p className="text-gray-400">Total Entry Fees</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">{formatPercentage(analytics?.profit_margin || 0)}</p>
            <p className="text-gray-400">Profit Margin</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderDemographics = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Participant Demographics</h3>
      
      {/* Age Groups */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Age Distribution</h4>
        <div className="space-y-3">
          {analytics?.demographics.age_groups.map((group: any) => (
            <div key={group.range} className="flex items-center justify-between">
              <span className="text-gray-400">{group.range}</span>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-oneshot-primary h-2 rounded-full" 
                    style={{ width: `${group.percentage}%` }}
                  />
                </div>
                <span className="text-white font-semibold w-12 text-right">
                  {group.count} ({formatPercentage(group.percentage)})
                </span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Skill Levels */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Skill Level Distribution</h4>
        <div className="space-y-3">
          {analytics?.demographics.skill_levels.map((level: any) => (
            <div key={level.level} className="flex items-center justify-between">
              <span className="text-gray-400 capitalize">{level.level}</span>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full" 
                    style={{ width: `${level.percentage}%` }}
                  />
                </div>
                <span className="text-white font-semibold w-12 text-right">
                  {level.count} ({formatPercentage(level.percentage)})
                </span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Locations */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Geographic Distribution</h4>
        <div className="space-y-3">
          {analytics?.demographics.locations.map((location: any) => (
            <div key={location.city} className="flex items-center justify-between">
              <span className="text-gray-400">{location.city}</span>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${location.percentage}%` }}
                  />
                </div>
                <span className="text-white font-semibold w-12 text-right">
                  {location.count} ({formatPercentage(location.percentage)})
                </span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderTrends = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Trends & Patterns</h3>
      
      {/* Participant Growth */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Participant Growth Trend</h4>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <TrendUp className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400">Chart visualization would appear here</p>
            <p className="text-gray-500 text-sm">Showing {analytics?.trends.participant_growth.length || 0} data points</p>
          </div>
        </div>
      </GlassCard>

      {/* Revenue Trend */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Revenue Trend</h4>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <Money className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400">Chart visualization would appear here</p>
            <p className="text-gray-500 text-sm">Showing {analytics?.trends.revenue_trend.length || 0} data points</p>
          </div>
        </div>
      </GlassCard>

      {/* Viewer Trend */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Viewer Engagement Trend</h4>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <Eye className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400">Chart visualization would appear here</p>
            <p className="text-gray-500 text-sm">Showing {analytics?.trends.viewer_trend.length || 0} data points</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderInsights = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">AI-Generated Insights</h3>
      
      <div className="space-y-4">
        {analytics?.insights.map((insight: any, index: number) => (
          <GlassCard key={index} className={`p-6 border ${getInsightColor(insight.type)}`}>
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                {getInsightIcon(insight.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h4 className="text-white font-medium">{insight.title}</h4>
                  <PremiumBadge className={`text-xs ${
                    insight.impact === 'high' ? 'bg-red-500/20 text-red-400' :
                    insight.impact === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {insight.impact} impact
                  </PremiumBadge>
                </div>
                <p className="text-gray-300 mb-3">{insight.description}</p>
                {insight.recommendation && (
                  <div className="bg-gray-800/50 p-3 rounded-lg">
                    <p className="text-gray-400 text-sm mb-1">Recommendation:</p>
                    <p className="text-white text-sm">{insight.recommendation}</p>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderComparisons = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Performance Comparisons</h3>
      
      {/* vs Previous Tournament */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">vs Previous Tournament</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {analytics?.comparisons.vs_previous_tournament.participant_change > 0 ? '+' : ''}
              {formatPercentage(analytics?.comparisons.vs_previous_tournament.participant_change || 0)}
            </p>
            <p className="text-gray-400 text-sm">Participants</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {analytics?.comparisons.vs_previous_tournament.revenue_change > 0 ? '+' : ''}
              {formatPercentage(analytics?.comparisons.vs_previous_tournament.revenue_change || 0)}
            </p>
            <p className="text-gray-400 text-sm">Revenue</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {analytics?.comparisons.vs_previous_tournament.satisfaction_change > 0 ? '+' : ''}
              {formatPercentage(analytics?.comparisons.vs_previous_tournament.satisfaction_change || 0)}
            </p>
            <p className="text-gray-400 text-sm">Satisfaction</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {analytics?.comparisons.vs_previous_tournament.completion_rate_change > 0 ? '+' : ''}
              {formatPercentage(analytics?.comparisons.vs_previous_tournament.completion_rate_change || 0)}
            </p>
            <p className="text-gray-400 text-sm">Completion Rate</p>
          </div>
        </div>
      </GlassCard>

      {/* vs Industry Average */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">vs Industry Average</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {analytics?.comparisons.vs_industry_average.participant_vs_avg > 0 ? '+' : ''}
              {formatPercentage(analytics?.comparisons.vs_industry_average.participant_vs_avg || 0)}
            </p>
            <p className="text-gray-400 text-sm">Participants</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {analytics?.comparisons.vs_industry_average.revenue_vs_avg > 0 ? '+' : ''}
              {formatPercentage(analytics?.comparisons.vs_industry_average.revenue_vs_avg || 0)}
            </p>
            <p className="text-gray-400 text-sm">Revenue</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {analytics?.comparisons.vs_industry_average.satisfaction_vs_avg > 0 ? '+' : ''}
              {formatPercentage(analytics?.comparisons.vs_industry_average.satisfaction_vs_avg || 0)}
            </p>
            <p className="text-gray-400 text-sm">Satisfaction</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {analytics?.comparisons.vs_industry_average.completion_rate_vs_avg > 0 ? '+' : ''}
              {formatPercentage(analytics?.comparisons.vs_industry_average.completion_rate_vs_avg || 0)}
            </p>
            <p className="text-gray-400 text-sm">Completion Rate</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center py-12">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Tournament Performance Analytics</h1>
            <p className="text-gray-400">Comprehensive insights and performance metrics</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowFilters(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Funnel className="w-5 h-5" />
              <span>Filters</span>
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowExportModal(true)}
              className="flex items-center space-x-2"
            >
              <Download className="w-5 h-5" />
              <span>Export</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tournament Selection */}
        <GlassCard className="p-4 mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-white font-medium">Select Tournament:</label>
            <select
              value={selectedTournament || ''}
              onChange={(e) => setSelectedTournament(e.target.value || null)}
              className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
            >
              <option value="">All Tournaments</option>
              {tournaments?.map((tournament: any) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.name}
                </option>
              ))}
            </select>
          </div>
        </GlassCard>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'demographics', label: 'Demographics', icon: Users },
            { id: 'performance', label: 'Performance', icon: Target },
            { id: 'trends', label: 'Trends', icon: TrendUp },
            { id: 'insights', label: 'Insights', icon: Lightbulb },
            { id: 'comparisons', label: 'Comparisons', icon: Scales }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-black font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'demographics' && renderDemographics()}
          {activeTab === 'performance' && renderOverview()}
          {activeTab === 'trends' && renderTrends()}
          {activeTab === 'insights' && renderInsights()}
          {activeTab === 'comparisons' && renderComparisons()}
        </div>

        {/* Export Modal */}
        {showExportModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-white mb-4">Export Analytics</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Export Format</label>
                  <select
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as any)}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="csv">CSV</option>
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                  </select>
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowExportModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => exportAnalyticsMutation.mutate({ format: exportFormat, filters })}
                    disabled={exportAnalyticsMutation.isPending}
                    className="flex-1"
                  >
                    {exportAnalyticsMutation.isPending ? 'Exporting...' : 'Export'}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default TournamentPerformanceAnalytics;
