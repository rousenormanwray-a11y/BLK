// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Money, Plus, Receipt, TrendUp, Eye, Lightbulb, Target } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface RevenueStream {
  id: string;
  name: string;
  type: 'table_booking' | 'tournament_fees' | 'food_beverage' | 'equipment_rental' | 'membership' | 'events' | 'merchandise';
  current_revenue: number;
  target_revenue: number;
  growth_rate: number;
  contribution_percentage: number;
  trends: Array<{ period: string; revenue: number; growth: number }>;
}

interface RevenueForecast {
  id: string;
  venue_id: string;
  forecast_period: '7d' | '30d' | '90d' | '1y';
  total_forecasted_revenue: number;
  confidence_level: number;
  scenarios: {
    optimistic: number;
    realistic: number;
    pessimistic: number;
  };
  revenue_streams: Array<{
    stream_id: string;
    stream_name: string;
    forecasted_revenue: number;
    growth_rate: number;
  }>;
  factors: Array<{
    factor: string;
    impact: 'positive' | 'negative' | 'neutral';
    magnitude: number;
    description: string;
  }>;
  generated_at: string;
}

interface RevenueTarget {
  id: string;
  venue_id: string;
  period: 'monthly' | 'quarterly' | 'yearly';
  target_amount: number;
  current_amount: number;
  progress_percentage: number;
  deadline: string;
  status: 'on_track' | 'behind' | 'ahead' | 'at_risk';
  breakdown: Array<{
    stream: string;
    target: number;
    current: number;
    progress: number;
  }>;
}

interface CostAnalysis {
  id: string;
  venue_id: string;
  period: string;
  total_costs: number;
  cost_breakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
    trend: 'increasing' | 'decreasing' | 'stable';
  }>;
  profitability_metrics: {
    gross_profit_margin: number;
    net_profit_margin: number;
    operating_margin: number;
    return_on_investment: number;
  };
  cost_optimization: Array<{
    category: string;
    current_cost: number;
    optimized_cost: number;
    savings_potential: number;
    implementation_effort: 'low' | 'medium' | 'high';
  }>;
}

interface RevenueManagement {
  id: string;
  venue_id: string;
  venue_name: string;
  current_period: {
    total_revenue: number;
    total_costs: number;
    net_profit: number;
    profit_margin: number;
  };
  revenue_streams: RevenueStream[];
  forecasts: RevenueForecast[];
  targets: RevenueTarget[];
  cost_analysis: CostAnalysis;
  performance_metrics: {
    revenue_growth_rate: number;
    cost_growth_rate: number;
    profit_growth_rate: number;
    customer_lifetime_value: number;
    average_revenue_per_user: number;
    revenue_per_table: number;
    revenue_per_hour: number;
  };
  insights: Array<{
    type: 'revenue' | 'cost' | 'profit' | 'efficiency';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    recommendation: string;
    potential_benefit: number;
  }>;
  generated_at: string;
}

const VenueRevenueManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'streams' | 'forecasts' | 'targets' | 'costs' | 'insights'>('overview');
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [showForecastModal, setShowForecastModal] = useState(false);
  const [selectedRevenue, setSelectedRevenue] = useState<RevenueManagement | null>(null);
  const [newTarget, setNewTarget] = useState({
    period: 'monthly' as 'monthly' | 'quarterly' | 'yearly',
    target_amount: 0,
    deadline: ''
  });
  const [forecastPeriod, setForecastPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const queryClient = useQueryClient();

  // Fetch revenue management data
  const { data: revenueData, isLoading } = useQuery({
    queryKey: ['venue-revenue-management', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/revenue-management', {
        params: { venue_id: selectedVenue }
      });
      return response.data || [];
    }
  });

  // Fetch venues for selection
  const { data: venues } = useQuery({
    queryKey: ['venues-list'],
    queryFn: async () => {
      const response = await apiService.get('/venues');
      return response.data || [];
    }
  });

  // Create revenue target mutation
  const createTargetMutation = useMutation({
    mutationFn: ({ venueId, target }: { venueId: string, target: any }) => 
      apiService.post(`/venues/${venueId}/revenue-targets`, target),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-revenue-management'] });
      setShowTargetModal(false);
      setNewTarget({ period: 'monthly', target_amount: 0, deadline: '' });
    }
  });

  // Generate forecast mutation
  const generateForecastMutation = useMutation({
    mutationFn: ({ venueId, period }: { venueId: string, period: string }) => 
      apiService.post(`/venues/${venueId}/generate-forecast`, { period }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-revenue-management'] });
      setShowForecastModal(false);
    }
  });

  const handleCreateTarget = () => {
    if (selectedVenue) {
      createTargetMutation.mutate({ venueId: selectedVenue, target: newTarget });
    }
  };

  const handleGenerateForecast = () => {
    if (selectedVenue) {
      generateForecastMutation.mutate({ venueId: selectedVenue, period: forecastPeriod });
    }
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

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on_track': return 'bg-green-500/20 text-green-400';
      case 'behind': return 'bg-red-500/20 text-red-400';
      case 'ahead': return 'bg-blue-500/20 text-blue-400';
      case 'at_risk': return 'bg-yellow-500/20 text-yellow-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(selectedRevenue?.current_period.total_revenue || 0)}
              </p>
            </div>
            <Money className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Net Profit</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(selectedRevenue?.current_period.net_profit || 0)}
              </p>
            </div>
            <TrendUp className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Profit Margin</p>
              <p className="text-2xl font-bold text-white">
                {formatPercentage(selectedRevenue?.current_period.profit_margin || 0)}
              </p>
            </div>
            <Target className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Revenue Growth</p>
              <p className="text-2xl font-bold text-white">
                {formatPercentage(selectedRevenue?.performance_metrics.revenue_growth_rate || 0)}
              </p>
            </div>
            <TrendUp className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>
      </div>

      {/* Performance Metrics */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Customer Lifetime Value</span>
              <span className="text-white font-semibold">
                {formatCurrency(selectedRevenue?.performance_metrics.customer_lifetime_value || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Avg Revenue per User</span>
              <span className="text-white font-semibold">
                {formatCurrency(selectedRevenue?.performance_metrics.average_revenue_per_user || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Revenue per Table</span>
              <span className="text-white font-semibold">
                {formatCurrency(selectedRevenue?.performance_metrics.revenue_per_table || 0)}
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Revenue per Hour</span>
              <span className="text-white font-semibold">
                {formatCurrency(selectedRevenue?.performance_metrics.revenue_per_hour || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Cost Growth Rate</span>
              <span className="text-white font-semibold">
                {formatPercentage(selectedRevenue?.performance_metrics.cost_growth_rate || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Profit Growth Rate</span>
              <span className="text-white font-semibold">
                {formatPercentage(selectedRevenue?.performance_metrics.profit_growth_rate || 0)}
              </span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <AnimatedButton
            onClick={() => setShowTargetModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Set Revenue Target</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setShowForecastModal(true)}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <TrendUp className="w-4 h-4" />
            <span>Generate Forecast</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('streams')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Money className="w-4 h-4" />
            <span>Revenue Streams</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('costs')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Receipt className="w-4 h-4" />
            <span>Cost Analysis</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderStreams = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Revenue Streams</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {selectedRevenue?.revenue_streams.map((stream) => (
          <GlassCard key={stream.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">{stream.name}</h4>
              <PremiumBadge className="bg-blue-500/20 text-blue-400">
                {stream.type.replace('_', ' ')}
              </PremiumBadge>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Current Revenue</span>
                <span className="text-white font-semibold">{formatCurrency(stream.current_revenue)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Target Revenue</span>
                <span className="text-white font-semibold">{formatCurrency(stream.target_revenue)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Growth Rate</span>
                <span className="text-green-400 font-semibold">{formatPercentage(stream.growth_rate)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Contribution</span>
                <span className="text-white font-semibold">{formatPercentage(stream.contribution_percentage)}</span>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-oneshot-primary h-2 rounded-full" 
                  style={{ width: `${(stream.current_revenue / stream.target_revenue) * 100}%` }}
                />
              </div>
              <p className="text-gray-400 text-sm mt-1">
                {formatPercentage((stream.current_revenue / stream.target_revenue) * 100)} of target
              </p>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderForecasts = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Revenue Forecasts</h3>
      
      {selectedRevenue?.forecasts.map((forecast) => (
        <GlassCard key={forecast.id} className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-medium">
              {forecast.forecast_period} Forecast
            </h4>
            <div className="flex items-center space-x-2">
              <PremiumBadge className="bg-green-500/20 text-green-400">
                {formatPercentage(forecast.confidence_level)} confidence
              </PremiumBadge>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-800/50 rounded-lg">
              <p className="text-2xl font-bold text-white mb-1">
                {formatCurrency(forecast.scenarios.optimistic)}
              </p>
              <p className="text-gray-400 text-sm">Optimistic</p>
            </div>
            <div className="text-center p-4 bg-gray-800/50 rounded-lg">
              <p className="text-2xl font-bold text-white mb-1">
                {formatCurrency(forecast.scenarios.realistic)}
              </p>
              <p className="text-gray-400 text-sm">Realistic</p>
            </div>
            <div className="text-center p-4 bg-gray-800/50 rounded-lg">
              <p className="text-2xl font-bold text-white mb-1">
                {formatCurrency(forecast.scenarios.pessimistic)}
              </p>
              <p className="text-gray-400 text-sm">Pessimistic</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <h5 className="text-white font-medium">Revenue Stream Forecasts</h5>
            {forecast.revenue_streams.map((stream) => (
              <div key={stream.stream_id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div>
                  <p className="text-white font-medium">{stream.stream_name}</p>
                  <p className="text-gray-400 text-sm">Growth: {formatPercentage(stream.growth_rate)}</p>
                </div>
                <span className="text-white font-semibold">{formatCurrency(stream.forecasted_revenue)}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );

  const renderTargets = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Revenue Targets</h3>
      
      {selectedRevenue?.targets.map((target) => (
        <GlassCard key={target.id} className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-medium">
              {target.period.charAt(0).toUpperCase() + target.period.slice(1)} Target
            </h4>
            <div className="flex items-center space-x-2">
              <PremiumBadge className={getStatusColor(target.status)}>
                {target.status.replace('_', ' ')}
              </PremiumBadge>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-white mb-1">{formatCurrency(target.target_amount)}</p>
              <p className="text-gray-400 text-sm">Target</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white mb-1">{formatCurrency(target.current_amount)}</p>
              <p className="text-gray-400 text-sm">Current</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white mb-1">{formatPercentage(target.progress_percentage)}</p>
              <p className="text-gray-400 text-sm">Progress</p>
            </div>
          </div>
          
          <div className="mb-4">
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div 
                className="bg-oneshot-primary h-3 rounded-full" 
                style={{ width: `${target.progress_percentage}%` }}
              />
            </div>
          </div>
          
          <div className="space-y-3">
            <h5 className="text-white font-medium">Target Breakdown</h5>
            {target.breakdown.map((item) => (
              <div key={item.stream} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div>
                  <p className="text-white font-medium">{item.stream}</p>
                  <p className="text-gray-400 text-sm">
                    {formatCurrency(item.current)} / {formatCurrency(item.target)}
                  </p>
                </div>
                <span className="text-white font-semibold">{formatPercentage(item.progress)}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );

  const renderCosts = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Cost Analysis</h3>
      
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Cost Breakdown</h4>
        <div className="space-y-3">
          {selectedRevenue?.cost_analysis.cost_breakdown.map((cost) => (
            <div key={cost.category} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {cost.category.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{cost.category}</p>
                  <p className="text-gray-400 text-sm">Trend: {cost.trend}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{formatCurrency(cost.amount)}</p>
                <p className="text-gray-400 text-sm">{formatPercentage(cost.percentage)}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Profitability Metrics</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {formatPercentage(selectedRevenue?.cost_analysis.profitability_metrics.gross_profit_margin || 0)}
            </p>
            <p className="text-gray-400 text-sm">Gross Profit Margin</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {formatPercentage(selectedRevenue?.cost_analysis.profitability_metrics.net_profit_margin || 0)}
            </p>
            <p className="text-gray-400 text-sm">Net Profit Margin</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {formatPercentage(selectedRevenue?.cost_analysis.profitability_metrics.operating_margin || 0)}
            </p>
            <p className="text-gray-400 text-sm">Operating Margin</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-1">
              {formatPercentage(selectedRevenue?.cost_analysis.profitability_metrics.return_on_investment || 0)}
            </p>
            <p className="text-gray-400 text-sm">ROI</p>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Cost Optimization Opportunities</h4>
        <div className="space-y-3">
          {selectedRevenue?.cost_analysis.cost_optimization.map((optimization) => (
            <div key={optimization.category} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {optimization.category.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{optimization.category}</p>
                  <p className="text-gray-400 text-sm">
                    Current: {formatCurrency(optimization.current_cost)} → 
                    Optimized: {formatCurrency(optimization.optimized_cost)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-green-400 font-semibold">
                  {formatCurrency(optimization.savings_potential)}
                </p>
                <p className="text-gray-400 text-sm">Savings Potential</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderInsights = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Revenue Insights</h3>
      
      <div className="space-y-4">
        {selectedRevenue?.insights.map((insight, index) => (
          <GlassCard key={index} className="p-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-oneshot-primary rounded-lg flex items-center justify-center">
                  <span className="text-black font-semibold text-sm">
                    {insight.type.charAt(0).toUpperCase()}
                  </span>
                </div>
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
                <div className="bg-gray-800/50 p-3 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Recommendation:</p>
                  <p className="text-white text-sm mb-2">{insight.recommendation}</p>
                  <p className="text-green-400 text-sm">
                    Potential Benefit: {formatCurrency(insight.potential_benefit)}
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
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
            <h1 className="text-3xl font-bold text-white mb-2">Venue Revenue Management</h1>
            <p className="text-gray-400">Comprehensive revenue tracking and optimization</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowTargetModal(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Set Target</span>
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowForecastModal(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <TrendUp className="w-5 h-5" />
              <span>Generate Forecast</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Venue Selection */}
        <GlassCard className="p-4 mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-white font-medium">Select Venue:</label>
            <select
              value={selectedVenue || ''}
              onChange={(e) => setSelectedVenue(e.target.value || null)}
              className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
            >
              <option value="">Select Venue</option>
              {venues?.map((venue: any) => (
                <option key={venue.id} value={venue.id}>
                  {venue.name}
                </option>
              ))}
            </select>
          </div>
        </GlassCard>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'streams', label: 'Streams', icon: Money },
            { id: 'forecasts', label: 'Forecasts', icon: TrendUp },
            { id: 'targets', label: 'Targets', icon: Target },
            { id: 'costs', label: 'Costs', icon: Receipt },
            { id: 'insights', label: 'Insights', icon: Lightbulb }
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
          {activeTab === 'streams' && renderStreams()}
          {activeTab === 'forecasts' && renderForecasts()}
          {activeTab === 'targets' && renderTargets()}
          {activeTab === 'costs' && renderCosts()}
          {activeTab === 'insights' && renderInsights()}
        </div>

        {/* Set Target Modal */}
        {showTargetModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-white mb-4">Set Revenue Target</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Period</label>
                  <select
                    value={newTarget.period}
                    onChange={(e) => setNewTarget({...newTarget, period: e.target.value as any})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Target Amount</label>
                  <input
                    type="number"
                    min="0"
                    value={newTarget.target_amount}
                    onChange={(e) => setNewTarget({...newTarget, target_amount: parseInt(e.target.value)})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Deadline</label>
                  <input
                    type="date"
                    value={newTarget.deadline}
                    onChange={(e) => setNewTarget({...newTarget, deadline: e.target.value})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowTargetModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleCreateTarget}
                    disabled={createTargetMutation.isPending || !newTarget.target_amount || !newTarget.deadline}
                    className="flex-1"
                  >
                    {createTargetMutation.isPending ? 'Creating...' : 'Create Target'}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Generate Forecast Modal */}
        {showForecastModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-white mb-4">Generate Revenue Forecast</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Forecast Period</label>
                  <select
                    value={forecastPeriod}
                    onChange={(e) => setForecastPeriod(e.target.value as any)}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="7d">7 Days</option>
                    <option value="30d">30 Days</option>
                    <option value="90d">90 Days</option>
                    <option value="1y">1 Year</option>
                  </select>
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowForecastModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleGenerateForecast}
                    disabled={generateForecastMutation.isPending}
                    className="flex-1"
                  >
                    {generateForecastMutation.isPending ? 'Generating...' : 'Generate Forecast'}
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

export default VenueRevenueManagement;
