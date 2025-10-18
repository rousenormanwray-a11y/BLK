// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Download, Funnel, Money, Star, Target, TrendDown, TrendUp, Users } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface VenueAnalytics {
  id: string;
  venue_name: string;
  venue_address: string;
  total_tables: number;
  active_tables: number;
  total_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  no_show_bookings: number;
  total_revenue: number;
  average_booking_value: number;
  peak_hours: Array<{ hour: number; bookings: number; revenue: number }>;
  table_utilization: Array<{ table_id: string; utilization_percentage: number; revenue: number }>;
  customer_satisfaction: {
    average_rating: number;
    total_reviews: number;
    rating_distribution: Array<{ rating: number; count: number; percentage: number }>;
  };
  repeat_customers: {
    percentage: number;
    count: number;
    average_visits: number;
  };
  popular_time_slots: Array<{ time_slot: string; bookings: number; revenue: number }>;
  seasonal_trends: Array<{ month: string; bookings: number; revenue: number }>;
  equipment_usage: Array<{ equipment: string; usage_hours: number; maintenance_cost: number }>;
  staff_performance: Array<{ staff_id: string; name: string; efficiency_score: number; customer_rating: number }>;
  cost_analysis: {
    total_operating_cost: number;
    revenue_per_table: number;
    profit_margin: number;
    cost_per_booking: number;
  };
  competitive_analysis: {
    market_share: number;
    average_rating_vs_competitors: number;
    price_positioning: 'premium' | 'standard' | 'budget';
    unique_selling_points: string[];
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

interface VenueFilters {
  date_range: '7d' | '30d' | '90d' | '1y' | 'all';
  venue_id: string;
  table_id: string;
  booking_status: string;
  customer_segment: string;
}

const VenueAnalyticsDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'customers' | 'revenue' | 'equipment' | 'insights'>('overview');
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<VenueFilters>({
    date_range: '30d',
    venue_id: 'all',
    table_id: 'all',
    booking_status: 'all',
    customer_segment: 'all'
  });
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf' | 'excel'>('csv');
  const queryClient = useQueryClient();

  // Fetch venue analytics
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['venue-analytics', selectedVenue, filters],
    queryFn: async () => {
      const response = await apiService.get('/venues/analytics', {
        params: { venue_id: selectedVenue, ...filters }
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

  // Export analytics mutation
  const exportAnalyticsMutation = useMutation({
    mutationFn: ({ format, filters }: { format: string, filters: VenueFilters }) => 
      apiService.post('/venues/analytics/export', { format, filters }),
    onSuccess: (response) => {
      // Handle file download
      const blob = new Blob([response.data], { type: 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `venue-analytics-${Date.now()}.${exportFormat}`;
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
              <p className="text-gray-400 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(analytics?.total_revenue || 0)}</p>
            </div>
            <Money className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Bookings</p>
              <p className="text-2xl font-bold text-white">{formatNumber(analytics?.total_bookings || 0)}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Table Utilization</p>
              <p className="text-2xl font-bold text-white">
                {analytics?.table_utilization.length > 0 ? 
                  Math.round(analytics.table_utilization.reduce((sum: number, table: { table_id: string; utilization_percentage: number; revenue: number }) => sum + table.utilization_percentage, 0) / analytics.table_utilization.length) : 0}%
              </p>
            </div>
            <Target className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Customer Rating</p>
              <p className="text-2xl font-bold text-white">
                {analytics?.customer_satisfaction.average_rating.toFixed(1) || '0.0'}/5.0
              </p>
            </div>
            <Star className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>
      </div>

      {/* Performance Metrics */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Completion Rate</span>
              <span className="text-white font-semibold">
                {analytics?.total_bookings > 0 ? 
                  formatPercentage((analytics.completed_bookings / analytics.total_bookings) * 100) : '0%'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">No-Show Rate</span>
              <span className="text-white font-semibold">
                {analytics?.total_bookings > 0 ? 
                  formatPercentage((analytics.no_show_bookings / analytics.total_bookings) * 100) : '0%'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Cancellation Rate</span>
              <span className="text-white font-semibold">
                {analytics?.total_bookings > 0 ? 
                  formatPercentage((analytics.cancelled_bookings / analytics.total_bookings) * 100) : '0%'}
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Average Booking Value</span>
              <span className="text-white font-semibold">{formatCurrency(analytics?.average_booking_value || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Revenue per Table</span>
              <span className="text-white font-semibold">{formatCurrency(analytics?.cost_analysis.revenue_per_table || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Profit Margin</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.cost_analysis.profit_margin || 0)}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Repeat Customers</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.repeat_customers.percentage || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Market Share</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.competitive_analysis.market_share || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Cost per Booking</span>
              <span className="text-white font-semibold">{formatCurrency(analytics?.cost_analysis.cost_per_booking || 0)}</span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <AnimatedButton
            onClick={() => setActiveTab('performance')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Target className="w-4 h-4" />
            <span>View Performance</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('customers')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Users className="w-4 h-4" />
            <span>Customer Insights</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('revenue')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Money className="w-4 h-4" />
            <span>Revenue Analysis</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setShowExportModal(true)}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Data</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderPerformance = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Performance Analysis</h3>
      
      {/* Peak Hours */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Peak Hours Analysis</h4>
        <div className="space-y-3">
          {analytics?.peak_hours.map((hour: { hour: number; bookings: number; revenue: number }) => (
            <div key={hour.hour} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-oneshot-primary rounded-lg flex items-center justify-center">
                  <span className="text-black font-bold">{hour.hour}:00</span>
                </div>
                <div>
                  <p className="text-white font-medium">{hour.bookings} bookings</p>
                  <p className="text-gray-400 text-sm">{formatCurrency(hour.revenue)} revenue</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{formatCurrency(hour.revenue / hour.bookings)}</p>
                <p className="text-gray-400 text-sm">avg per booking</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Table Utilization */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Table Utilization</h4>
        <div className="space-y-3">
          {analytics?.table_utilization.map((table: { table_id: string; utilization_percentage: number; revenue: number }) => (
            <div key={table.table_id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">{table.table_id}</span>
                </div>
                <div>
                  <p className="text-white font-medium">Table {table.table_id}</p>
                  <p className="text-gray-400 text-sm">{formatCurrency(table.revenue)} revenue</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${table.utilization_percentage}%` }}
                  />
                </div>
                <span className="text-white font-semibold w-12 text-right">
                  {formatPercentage(table.utilization_percentage)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Popular Time Slots */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Popular Time Slots</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analytics?.popular_time_slots.map((slot: { time_slot: string; bookings: number; revenue: number }) => (
            <div key={slot.time_slot} className="p-4 bg-gray-800/50 rounded-lg">
              <h5 className="text-white font-medium mb-2">{slot.time_slot}</h5>
              <p className="text-gray-400 text-sm mb-1">{slot.bookings} bookings</p>
              <p className="text-gray-400 text-sm">{formatCurrency(slot.revenue)} revenue</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderCustomers = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Customer Insights</h3>
      
      {/* Customer Satisfaction */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Customer Satisfaction</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="text-center">
            <p className="text-4xl font-bold text-white mb-2">
              {analytics?.customer_satisfaction.average_rating.toFixed(1) || '0.0'}
            </p>
            <p className="text-gray-400">Average Rating</p>
            <div className="flex justify-center mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 ${
                    star <= (analytics?.customer_satisfaction.average_rating || 0)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {analytics?.customer_satisfaction.rating_distribution.map((rating: { rating: number; count: number; percentage: number }) => (
              <div key={rating.rating} className="flex items-center justify-between">
                <span className="text-gray-400">{rating.rating} stars</span>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ width: `${rating.percentage}%` }}
                    />
                  </div>
                  <span className="text-white font-semibold w-12 text-right">
                    {rating.count} ({formatPercentage(rating.percentage)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Repeat Customers */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Customer Loyalty</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">
              {formatPercentage(analytics?.repeat_customers.percentage || 0)}
            </p>
            <p className="text-gray-400">Repeat Customers</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">
              {analytics?.repeat_customers.count || 0}
            </p>
            <p className="text-gray-400">Total Repeat Customers</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">
              {analytics?.repeat_customers.average_visits.toFixed(1) || '0.0'}
            </p>
            <p className="text-gray-400">Average Visits</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderRevenue = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Revenue Analysis</h3>
      
      {/* Revenue Overview */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Revenue Overview</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-2">{formatCurrency(analytics?.total_revenue || 0)}</p>
            <p className="text-gray-400 text-sm">Total Revenue</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-2">{formatCurrency(analytics?.average_booking_value || 0)}</p>
            <p className="text-gray-400 text-sm">Avg Booking Value</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-2">{formatCurrency(analytics?.cost_analysis.revenue_per_table || 0)}</p>
            <p className="text-gray-400 text-sm">Revenue per Table</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white mb-2">{formatPercentage(analytics?.cost_analysis.profit_margin || 0)}</p>
            <p className="text-gray-400 text-sm">Profit Margin</p>
          </div>
        </div>
      </GlassCard>

      {/* Cost Analysis */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Cost Analysis</h4>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Total Operating Cost</span>
            <span className="text-white font-semibold">{formatCurrency(analytics?.cost_analysis.total_operating_cost || 0)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Cost per Booking</span>
            <span className="text-white font-semibold">{formatCurrency(analytics?.cost_analysis.cost_per_booking || 0)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Revenue per Table</span>
            <span className="text-white font-semibold">{formatCurrency(analytics?.cost_analysis.revenue_per_table || 0)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Profit Margin</span>
            <span className="text-white font-semibold">{formatPercentage(analytics?.cost_analysis.profit_margin || 0)}</span>
          </div>
        </div>
      </GlassCard>

      {/* Seasonal Trends */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Seasonal Revenue Trends</h4>
        <div className="space-y-3">
          {analytics?.seasonal_trends.map((trend: { month: string; bookings: number; revenue: number }) => (
            <div key={trend.month} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <span className="text-white font-medium">{trend.month}</span>
              <div className="flex items-center space-x-4">
                <span className="text-gray-400">{trend.bookings} bookings</span>
                <span className="text-white font-semibold">{formatCurrency(trend.revenue)}</span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderEquipment = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Equipment & Maintenance</h3>
      
      {/* Equipment Usage */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Equipment Usage</h4>
        <div className="space-y-3">
          {analytics?.equipment_usage.map((equipment: any) => (
            <div key={equipment.equipment} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {equipment.equipment.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{equipment.equipment}</p>
                  <p className="text-gray-400 text-sm">{equipment.usage_hours} hours used</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{formatCurrency(equipment.maintenance_cost)}</p>
                <p className="text-gray-400 text-sm">maintenance cost</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Staff Performance */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Staff Performance</h4>
        <div className="space-y-3">
          {analytics?.staff_performance.map((staff: any) => (
            <div key={staff.staff_id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {staff.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{staff.name}</p>
                  <p className="text-gray-400 text-sm">Staff ID: {staff.staff_id}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <p className="text-white font-semibold">{staff.efficiency_score}/100</p>
                  <p className="text-gray-400 text-xs">Efficiency</p>
                </div>
                <div className="text-center">
                  <p className="text-white font-semibold">{staff.customer_rating.toFixed(1)}/5.0</p>
                  <p className="text-gray-400 text-xs">Rating</p>
                </div>
              </div>
            </div>
          ))}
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
            <h1 className="text-3xl font-bold text-white mb-2">Venue Analytics Dashboard</h1>
            <p className="text-gray-400">Comprehensive venue performance and insights</p>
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

        {/* Venue Selection */}
        <GlassCard className="p-4 mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-white font-medium">Select Venue:</label>
            <select
              value={selectedVenue || ''}
              onChange={(e) => setSelectedVenue(e.target.value || null)}
              className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
            >
              <option value="">All Venues</option>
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
            { id: 'performance', label: 'Performance', icon: Target },
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'revenue', label: 'Revenue', icon: Money },
            { id: 'equipment', label: 'Equipment', icon: Gear },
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
          {activeTab === 'performance' && renderPerformance()}
          {activeTab === 'customers' && renderCustomers()}
          {activeTab === 'revenue' && renderRevenue()}
          {activeTab === 'equipment' && renderEquipment()}
          {activeTab === 'insights' && renderInsights()}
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

export default VenueAnalyticsDashboard;
