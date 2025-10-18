import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowClockwise, ChartBar, Clock, Download, Funnel, GameController, Heart, MapPin, Star, Timer, TrendDown, TrendUp, Users, Wallet, XCircle, DeviceMobile } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface AnalyticsData {
  overview: {
    total_users: number;
    active_users: number;
    total_venues: number;
    active_venues: number;
    total_games: number;
    total_revenue: number;
    user_growth: number;
    revenue_growth: number;
  };
  user_metrics: {
    new_users_today: number;
    new_users_this_week: number;
    new_users_this_month: number;
    user_retention_rate: number;
    average_session_duration: number;
    top_user_locations: Array<{
      location: string;
      user_count: number;
      growth: number;
    }>;
    user_engagement: {
      daily_active_users: number;
      weekly_active_users: number;
      monthly_active_users: number;
      engagement_rate: number;
    };
  };
  venue_metrics: {
    total_check_ins: number;
    average_rating: number;
    top_performing_venues: Array<{
      venue_id: string;
      name: string;
      check_ins: number;
      revenue: number;
      rating: number;
    }>;
    venue_utilization: {
      peak_hours: string[];
      average_occupancy: number;
      table_utilization_rate: number;
    };
  };
  game_metrics: {
    total_games_played: number;
    games_today: number;
    games_this_week: number;
    games_this_month: number;
    popular_game_types: Array<{
      game_type: string;
      count: number;
      percentage: number;
    }>;
    average_game_duration: number;
    completion_rate: number;
  };
  revenue_metrics: {
    total_revenue: number;
    revenue_today: number;
    revenue_this_week: number;
    revenue_this_month: number;
    revenue_sources: Array<{
      source: string;
      amount: number;
      percentage: number;
    }>;
    average_transaction_value: number;
    conversion_rate: number;
  };
  engagement_metrics: {
    total_challenges: number;
    challenges_completed: number;
    total_duels: number;
    duels_completed: number;
    total_tournaments: number;
    tournaments_completed: number;
    social_interactions: {
      likes: number;
      comments: number;
      shares: number;
      follows: number;
    };
  };
  device_metrics: {
    mobile_users: number;
    desktop_users: number;
    tablet_users: number;
    browser_breakdown: Array<{
      browser: string;
      users: number;
      percentage: number;
    }>;
    os_breakdown: Array<{
      os: string;
      users: number;
      percentage: number;
    }>;
  };
  time_series_data: {
    daily_users: Array<{
      date: string;
      users: number;
      revenue: number;
      games: number;
    }>;
    hourly_activity: Array<{
      hour: number;
      users: number;
      games: number;
    }>;
  };
}

interface AnalyticsFunnels {
  date_range: 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
  start_date?: string;
  end_date?: string;
  venue_id?: string;
  user_segment?: 'all' | 'new' | 'returning' | 'premium';
  game_type?: string;
  location?: string;
}

const AnalyticsDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'venues' | 'games' | 'revenue' | 'engagement' | 'devices'>('overview');
  const [showFunnels, setShowFunnels] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [filters, setFunnels] = useState<AnalyticsFunnels>({
    date_range: 'month',
    user_segment: 'all'
  });
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [refreshKey, setArrowClockwiseKey] = useState(0);
  const queryClient = useQueryClient();

  // Fetch analytics data
  const { data: analyticsData, isLoading, error } = useQuery({
    queryKey: ['analytics', filters, refreshKey],
    queryFn: async () => {
      const response = await apiService.get('/analytics/dashboard', {
        params: filters
      });
      return response.data;
    },
    refetchInterval: 30000, // ArrowClockwise every 30 seconds
  });

  // Export data mutation
  const exportDataMutation = useMutation({
    mutationFn: ({ format, filters }: { format: 'csv' | 'pdf' | 'excel', filters: AnalyticsFunnels }) => 
      apiService.post('/analytics/export', { format, filters }),
    onSuccess: (response) => {
      // Handle file download
      const blob = new Blob([response.data], { type: 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-${new Date().toISOString().split('T')[0]}.${filters.date_range}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setShowExportModal(false);
    }
  });

  const handleArrowClockwise = () => {
    setArrowClockwiseKey(prev => prev + 1);
  };

  const handleExport = (format: 'csv' | 'pdf' | 'excel') => {
    exportDataMutation.mutate({ format, filters });
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getGrowthIcon = (growth: number) => {
    if (growth > 0) {
      return <TrendUp className="w-4 h-4 text-green-400" />;
    } else if (growth < 0) {
      return <TrendDown className="w-4 h-4 text-red-400" />;
    }
    return <TrendUp className="w-4 h-4 text-gray-400" />;
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 0) return 'text-green-400';
    if (growth < 0) return 'text-red-400';
    return 'text-gray-400';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <GlassCard className="p-8 text-center">
          <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Error Loading Analytics</h2>
          <p className="text-gray-400 mb-4">Unable to load analytics data. Please try again.</p>
          <AnimatedButton onClick={handleArrowClockwise}>
            <ArrowClockwise className="w-4 h-4 mr-2" />
            Retry
          </AnimatedButton>
        </GlassCard>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <GlassCard className="p-8 text-center">
          <ChartBar className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">No Analytics Data</h2>
          <p className="text-gray-400">Analytics data will appear here once available.</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Analytics Dashboard</h1>
            <p className="text-gray-400">Comprehensive insights into platform performance</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowFunnels(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Funnel className="w-5 h-5" />
              <span>Funnels</span>
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowExportModal(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Download className="w-5 h-5" />
              <span>Export</span>
            </AnimatedButton>
            
            <AnimatedButton
              onClick={handleArrowClockwise}
              className="flex items-center space-x-2"
            >
              <ArrowClockwise className="w-5 h-5" />
              <span>ArrowClockwise</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: ChartBar },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'venues', label: 'Venues', icon: MapPin },
            { id: 'games', label: 'Games', icon: GameController },
            { id: 'revenue', label: 'Revenue', icon: Wallet },
            { id: 'engagement', label: 'Engagement', icon: Heart },
            { id: 'devices', label: 'Devices', icon: DeviceMobile }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 py-3 px-4 rounded-md transition-colors whitespace-nowrap ${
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

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-500/20 rounded-lg">
                    <Users className="w-6 h-6 text-blue-400" />
                  </div>
                  <div className="flex items-center space-x-1">
                    {getGrowthIcon(analyticsData.overview.user_growth)}
                    <span className={`text-sm font-medium ${getGrowthColor(analyticsData.overview.user_growth)}`}>
                      {formatPercentage(analyticsData.overview.user_growth)}
                    </span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">
                  {formatNumber(analyticsData.overview.total_users)}
                </h3>
                <p className="text-gray-400 text-sm">Total Users</p>
                <p className="text-green-400 text-xs mt-1">
                  {formatNumber(analyticsData.overview.active_users)} active
                </p>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-green-500/20 rounded-lg">
                    <MapPin className="w-6 h-6 text-green-400" />
                  </div>
                  <div className="flex items-center space-x-1">
                    <TrendUp className="w-4 h-4 text-green-400" />
                    <span className="text-sm font-medium text-green-400">+12.5%</span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">
                  {formatNumber(analyticsData.overview.total_venues)}
                </h3>
                <p className="text-gray-400 text-sm">Total Venues</p>
                <p className="text-green-400 text-xs mt-1">
                  {formatNumber(analyticsData.overview.active_venues)} active
                </p>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-purple-500/20 rounded-lg">
                    <GameController className="w-6 h-6 text-purple-400" />
                  </div>
                  <div className="flex items-center space-x-1">
                    <TrendUp className="w-4 h-4 text-green-400" />
                    <span className="text-sm font-medium text-green-400">+8.3%</span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">
                  {formatNumber(analyticsData.overview.total_games)}
                </h3>
                <p className="text-gray-400 text-sm">Total Games</p>
                <p className="text-blue-400 text-xs mt-1">
                  {formatNumber(analyticsData.user_metrics.new_users_today)} today
                </p>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-yellow-500/20 rounded-lg">
                    <Wallet className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div className="flex items-center space-x-1">
                    {getGrowthIcon(analyticsData.overview.revenue_growth)}
                    <span className={`text-sm font-medium ${getGrowthColor(analyticsData.overview.revenue_growth)}`}>
                      {formatPercentage(analyticsData.overview.revenue_growth)}
                    </span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">
                  {formatCurrency(analyticsData.overview.total_revenue)}
                </h3>
                <p className="text-gray-400 text-sm">Total Revenue</p>
                <p className="text-green-400 text-xs mt-1">
                  {formatCurrency(analyticsData.revenue_metrics.revenue_today)} today
                </p>
              </GlassCard>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlassCard className="p-6">
                <h3 className="text-xl font-bold text-white mb-4">User Growth</h3>
                <div className="h-64 flex items-center justify-center">
                  <div className="text-center">
                    <ChartBar className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">Chart visualization would appear here</p>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-xl font-bold text-white mb-4">Revenue Trends</h3>
                <div className="h-64 flex items-center justify-center">
                  <div className="text-center">
                    <TrendUp className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">Chart visualization would appear here</p>
                  </div>
                </div>
              </GlassCard>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Top Game Types</h3>
                <div className="space-y-3">
                  {analyticsData.game_metrics.popular_game_types.slice(0, 3).map((game: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-gray-300">{game.game_type}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-oneshot-primary rounded-full"
                            style={{ width: `${game.percentage}%` }}
                          />
                        </div>
                        <span className="text-white text-sm font-medium">{game.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Top Venues</h3>
                <div className="space-y-3">
                  {analyticsData.venue_metrics.top_performing_venues.slice(0, 3).map((venue: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-medium">{venue.name}</p>
                        <p className="text-gray-400 text-sm">{venue.check_ins} check-ins</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-semibold">{formatCurrency(venue.revenue)}</p>
                        <div className="flex items-center space-x-1">
                          <Star className="w-3 h-3 text-yellow-400 fill-current" />
                          <span className="text-gray-400 text-sm">{venue.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Engagement</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Challenges</span>
                    <span className="text-white font-medium">{formatNumber(analyticsData.engagement_metrics.total_challenges)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Duels</span>
                    <span className="text-white font-medium">{formatNumber(analyticsData.engagement_metrics.total_duels)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Tournaments</span>
                    <span className="text-white font-medium">{formatNumber(analyticsData.engagement_metrics.total_tournaments)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Social Interactions</span>
                    <span className="text-white font-medium">{formatNumber(analyticsData.engagement_metrics.social_interactions.likes + analyticsData.engagement_metrics.social_interactions.comments + analyticsData.engagement_metrics.social_interactions.shares)}</span>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <GlassCard className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-green-500/20 rounded-lg">
                    <Users className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">New Users</h3>
                    <p className="text-gray-400 text-sm">Today</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-white">{formatNumber(analyticsData.user_metrics.new_users_today)}</p>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Retention Rate</h3>
                    <p className="text-gray-400 text-sm">7-day</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-white">{formatPercentage(analyticsData.user_metrics.user_retention_rate)}</p>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <Timer className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Avg Session</h3>
                    <p className="text-gray-400 text-sm">Duration</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-white">{Math.round(analyticsData.user_metrics.average_session_duration)}m</p>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-orange-500/20 rounded-lg">
                    <Heart className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Engagement</h3>
                    <p className="text-gray-400 text-sm">Rate</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-white">{formatPercentage(analyticsData.user_metrics.user_engagement.engagement_rate)}</p>
              </GlassCard>
            </div>

            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">Top User Locations</h3>
              <div className="space-y-3">
                {analyticsData.user_metrics.top_user_locations.map((location: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-white font-medium">{location.location}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-gray-300">{formatNumber(location.user_count)} users</span>
                      <div className="flex items-center space-x-1">
                        {getGrowthIcon(location.growth)}
                        <span className={`text-sm ${getGrowthColor(location.growth)}`}>
                          {formatPercentage(location.growth)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        )}

        {/* Export Modal */}
        {showExportModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Export Analytics</h2>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Export Format</label>
                  <div className="grid grid-cols-3 gap-2">
                    <AnimatedButton
                      onClick={() => handleExport('csv')}
                      disabled={exportDataMutation.isPending}
                      variant="secondary"
                      className="text-sm"
                    >
                      CSV
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleExport('pdf')}
                      disabled={exportDataMutation.isPending}
                      variant="secondary"
                      className="text-sm"
                    >
                      PDF
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleExport('excel')}
                      disabled={exportDataMutation.isPending}
                      variant="secondary"
                      className="text-sm"
                    >
                      Excel
                    </AnimatedButton>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Date Range</label>
                  <select
                    value={filters.date_range}
                    onChange={(e) => setFunnels({...filters, date_range: e.target.value as any})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="quarter">This Quarter</option>
                    <option value="year">This Year</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <AnimatedButton
                  variant="secondary"
                  onClick={() => setShowExportModal(false)}
                  className="flex-1"
                >
                  Cancel
                </AnimatedButton>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
