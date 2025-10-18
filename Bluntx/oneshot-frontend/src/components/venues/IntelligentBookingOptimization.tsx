// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Calendar, Gear, Lightbulb, Money, Plus, Target, TrendUp } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface BookingOptimization {
  id: string;
  venue_id: string;
  venue_name: string;
  optimization_type: 'pricing' | 'scheduling' | 'capacity' | 'demand_forecasting';
  current_metrics: {
    utilization_rate: number;
    average_booking_value: number;
    no_show_rate: number;
    cancellation_rate: number;
    customer_satisfaction: number;
  };
  optimized_metrics: {
    utilization_rate: number;
    average_booking_value: number;
    no_show_rate: number;
    cancellation_rate: number;
    customer_satisfaction: number;
  };
  recommendations: Array<{
    id: string;
    type: 'pricing' | 'scheduling' | 'capacity' | 'promotion';
    title: string;
    description: string;
    impact_score: number;
    implementation_effort: 'low' | 'medium' | 'high';
    estimated_benefit: string;
    cost: number;
    roi: number;
    timeline: string;
  }>;
  pricing_strategy: {
    base_price: number;
    dynamic_pricing: boolean;
    peak_hour_multiplier: number;
    off_peak_discount: number;
    advance_booking_discount: number;
    last_minute_premium: number;
    group_discount: number;
    loyalty_discount: number;
  };
  scheduling_optimization: {
    optimal_time_slots: Array<{ time: string; demand_score: number; price_multiplier: number }>;
    buffer_times: Array<{ slot: string; buffer_minutes: number }>;
    maintenance_windows: Array<{ day: string; start_time: string; end_time: string }>;
    staff_scheduling: Array<{ staff_id: string; optimal_hours: number; efficiency_score: number }>;
  };
  demand_forecasting: {
    next_7_days: Array<{ date: string; predicted_demand: number; confidence: number }>;
    next_30_days: Array<{ week: string; predicted_demand: number; confidence: number }>;
    seasonal_patterns: Array<{ season: string; demand_multiplier: number; trend: 'increasing' | 'decreasing' | 'stable' }>;
    event_impact: Array<{ event: string; date: string; demand_impact: number; price_impact: number }>;
  };
  generated_at: string;
}

interface OptimizationGear {
  venue_id: string;
  optimization_goals: Array<'maximize_revenue' | 'maximize_utilization' | 'improve_satisfaction' | 'reduce_costs'>;
  pricing_sensitivity: 'low' | 'medium' | 'high';
  capacity_constraints: {
    max_utilization: number;
    min_utilization: number;
    buffer_time_minutes: number;
  };
  customer_preferences: {
    advance_booking_days: number;
    cancellation_policy: 'flexible' | 'moderate' | 'strict';
    group_booking_size: number;
  };
  competitive_analysis: {
    monitor_competitors: boolean;
    price_positioning: 'premium' | 'competitive' | 'budget';
    unique_value_props: string[];
  };
}

const IntelligentBookingOptimization: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'pricing' | 'scheduling' | 'forecasting' | 'recommendations' | 'settings'>('overview');
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);
  const [showGearModal, setShowGearModal] = useState(false);
  const [selectedOptimization, setSelectedOptimization] = useState<BookingOptimization | null>(null);
  const [settings, setGear] = useState<OptimizationGear>({
    venue_id: '',
    optimization_goals: ['maximize_revenue'],
    pricing_sensitivity: 'medium',
    capacity_constraints: {
      max_utilization: 90,
      min_utilization: 30,
      buffer_time_minutes: 15
    },
    customer_preferences: {
      advance_booking_days: 7,
      cancellation_policy: 'moderate',
      group_booking_size: 4
    },
    competitive_analysis: {
      monitor_competitors: true,
      price_positioning: 'competitive',
      unique_value_props: []
    }
  });
  const queryClient = useQueryClient();

  // Fetch booking optimizations
  const { data: optimizations, isLoading } = useQuery({
    queryKey: ['booking-optimizations', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/booking-optimizations', {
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

  // Generate optimization mutation
  const generateOptimizationMutation = useMutation({
    mutationFn: ({ venueId, settings }: { venueId: string, settings: OptimizationGear }) => 
      apiService.post(`/venues/${venueId}/generate-optimization`, settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-optimizations'] });
    }
  });

  // Apply recommendation mutation
  const applyRecommendationMutation = useMutation({
    mutationFn: ({ optimizationId, recommendationId }: { optimizationId: string, recommendationId: string }) => 
      apiService.post(`/venues/optimizations/${optimizationId}/recommendations/${recommendationId}/apply`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-optimizations'] });
    }
  });

  // Update settings mutation
  const updateGearMutation = useMutation({
    mutationFn: (settings: OptimizationGear) => 
      apiService.put('/venues/optimization-settings', settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['optimization-settings'] });
    }
  });

  const handleGenerateOptimization = () => {
    if (selectedVenue) {
      generateOptimizationMutation.mutate({ venueId: selectedVenue, settings });
    }
  };

  const handleApplyRecommendation = (optimizationId: string, recommendationId: string) => {
    applyRecommendationMutation.mutate({ optimizationId, recommendationId });
  };

  const handleUpdateGear = () => {
    updateGearMutation.mutate(settings);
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

  const getImpactColor = (impact: number) => {
    if (impact >= 80) return 'text-green-400';
    if (impact >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'low': return 'bg-green-500/20 text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'high': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Current Utilization</p>
              <p className="text-2xl font-bold text-white">
                {formatPercentage(selectedOptimization?.current_metrics.utilization_rate || 0)}
              </p>
            </div>
            <Target className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Optimized Utilization</p>
              <p className="text-2xl font-bold text-white">
                {formatPercentage(selectedOptimization?.optimized_metrics.utilization_rate || 0)}
              </p>
            </div>
            <TrendUp className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Current Revenue</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(selectedOptimization?.current_metrics.average_booking_value || 0)}
              </p>
            </div>
            <Money className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Optimized Revenue</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(selectedOptimization?.optimized_metrics.average_booking_value || 0)}
              </p>
            </div>
            <TrendUp className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>
      </div>

      {/* Performance Comparison */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Performance Comparison</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Utilization Rate</span>
            <div className="flex items-center space-x-4">
              <span className="text-white font-semibold">
                {formatPercentage(selectedOptimization?.current_metrics.utilization_rate || 0)}
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <span className="text-green-400 font-semibold">
                {formatPercentage(selectedOptimization?.optimized_metrics.utilization_rate || 0)}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Average Booking Value</span>
            <div className="flex items-center space-x-4">
              <span className="text-white font-semibold">
                {formatCurrency(selectedOptimization?.current_metrics.average_booking_value || 0)}
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <span className="text-green-400 font-semibold">
                {formatCurrency(selectedOptimization?.optimized_metrics.average_booking_value || 0)}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">No-Show Rate</span>
            <div className="flex items-center space-x-4">
              <span className="text-white font-semibold">
                {formatPercentage(selectedOptimization?.current_metrics.no_show_rate || 0)}
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <span className="text-green-400 font-semibold">
                {formatPercentage(selectedOptimization?.optimized_metrics.no_show_rate || 0)}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Customer Satisfaction</span>
            <div className="flex items-center space-x-4">
              <span className="text-white font-semibold">
                {selectedOptimization?.current_metrics.customer_satisfaction.toFixed(1) || '0.0'}/5.0
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <span className="text-green-400 font-semibold">
                {selectedOptimization?.optimized_metrics.customer_satisfaction.toFixed(1) || '0.0'}/5.0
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
            onClick={() => setActiveTab('pricing')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Money className="w-4 h-4" />
            <span>Pricing Strategy</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('scheduling')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Calendar className="w-4 h-4" />
            <span>Scheduling</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('forecasting')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <TrendUp className="w-4 h-4" />
            <span>Demand Forecasting</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('recommendations')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Lightbulb className="w-4 h-4" />
            <span>Recommendations</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderPricing = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Dynamic Pricing Strategy</h3>
      
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Current Pricing Configuration</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Base Price</span>
              <span className="text-white font-semibold">
                {formatCurrency(selectedOptimization?.pricing_strategy.base_price || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Peak Hour Multiplier</span>
              <span className="text-white font-semibold">
                {selectedOptimization?.pricing_strategy.peak_hour_multiplier || 1}x
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Off-Peak Discount</span>
              <span className="text-white font-semibold">
                {formatPercentage(selectedOptimization?.pricing_strategy.off_peak_discount || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Advance Booking Discount</span>
              <span className="text-white font-semibold">
                {formatPercentage(selectedOptimization?.pricing_strategy.advance_booking_discount || 0)}
              </span>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Last Minute Premium</span>
              <span className="text-white font-semibold">
                {formatPercentage(selectedOptimization?.pricing_strategy.last_minute_premium || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Group Discount</span>
              <span className="text-white font-semibold">
                {formatPercentage(selectedOptimization?.pricing_strategy.group_discount || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Loyalty Discount</span>
              <span className="text-white font-semibold">
                {formatPercentage(selectedOptimization?.pricing_strategy.loyalty_discount || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Dynamic Pricing</span>
              <PremiumBadge className={selectedOptimization?.pricing_strategy.dynamic_pricing ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                {selectedOptimization?.pricing_strategy.dynamic_pricing ? 'Enabled' : 'Disabled'}
              </PremiumBadge>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Optimal Time Slots */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Optimal Time Slots</h4>
        <div className="space-y-3">
          {selectedOptimization?.scheduling_optimization.optimal_time_slots.map((slot) => (
            <div key={slot.time} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-oneshot-primary rounded-lg flex items-center justify-center">
                  <span className="text-black font-bold">{slot.time}</span>
                </div>
                <div>
                  <p className="text-white font-medium">{slot.time}</p>
                  <p className="text-gray-400 text-sm">Demand Score: {slot.demand_score}/100</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{slot.price_multiplier}x</p>
                <p className="text-gray-400 text-sm">Price Multiplier</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderScheduling = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Scheduling Optimization</h3>
      
      {/* Buffer Times */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Buffer Time Configuration</h4>
        <div className="space-y-3">
          {selectedOptimization?.scheduling_optimization.buffer_times.map((buffer) => (
            <div key={buffer.slot} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <span className="text-white font-medium">{buffer.slot}</span>
              <span className="text-white font-semibold">{buffer.buffer_minutes} minutes</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Maintenance Windows */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Maintenance Windows</h4>
        <div className="space-y-3">
          {selectedOptimization?.scheduling_optimization.maintenance_windows.map((window) => (
            <div key={window.day} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div>
                <p className="text-white font-medium">{window.day}</p>
                <p className="text-gray-400 text-sm">{window.start_time} - {window.end_time}</p>
              </div>
              <PremiumBadge className="bg-blue-500/20 text-blue-400">
                Maintenance
              </PremiumBadge>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Staff Scheduling */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Staff Scheduling Optimization</h4>
        <div className="space-y-3">
          {selectedOptimization?.scheduling_optimization.staff_scheduling.map((staff) => (
            <div key={staff.staff_id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {staff.staff_id.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">Staff {staff.staff_id}</p>
                  <p className="text-gray-400 text-sm">{staff.optimal_hours} optimal hours</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{staff.efficiency_score}/100</p>
                <p className="text-gray-400 text-sm">Efficiency Score</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderForecasting = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Demand Forecasting</h3>
      
      {/* Next 7 Days */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Next 7 Days Forecast</h4>
        <div className="space-y-3">
          {selectedOptimization?.demand_forecasting.next_7_days.map((day) => (
            <div key={day.date} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-white font-medium">{day.date}</p>
                  <p className="text-gray-400 text-sm">Confidence: {formatPercentage(day.confidence)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{day.predicted_demand}/100</p>
                <p className="text-gray-400 text-sm">Predicted Demand</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Next 30 Days */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Next 30 Days Forecast</h4>
        <div className="space-y-3">
          {selectedOptimization?.demand_forecasting.next_30_days.map((week) => (
            <div key={week.week} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-white font-medium">{week.week}</p>
                  <p className="text-gray-400 text-sm">Confidence: {formatPercentage(week.confidence)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{week.predicted_demand}/100</p>
                <p className="text-gray-400 text-sm">Predicted Demand</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Seasonal Patterns */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Seasonal Patterns</h4>
        <div className="space-y-3">
          {selectedOptimization?.demand_forecasting.seasonal_patterns.map((season) => (
            <div key={season.season} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {season.season.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{season.season}</p>
                  <p className="text-gray-400 text-sm">Trend: {season.trend}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{season.demand_multiplier}x</p>
                <p className="text-gray-400 text-sm">Demand Multiplier</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderRecommendations = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">AI Recommendations</h3>
      
      <div className="space-y-4">
        {selectedOptimization?.recommendations.map((recommendation) => (
          <GlassCard key={recommendation.id} className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h4 className="text-white font-medium">{recommendation.title}</h4>
                  <PremiumBadge className={`text-xs ${getEffortColor(recommendation.implementation_effort)}`}>
                    {recommendation.implementation_effort} effort
                  </PremiumBadge>
                </div>
                <p className="text-gray-300 mb-3">{recommendation.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-gray-400 text-sm">Impact Score</p>
                    <p className={`text-lg font-semibold ${getImpactColor(recommendation.impact_score)}`}>
                      {recommendation.impact_score}/100
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Estimated Benefit</p>
                    <p className="text-white font-semibold">{recommendation.estimated_benefit}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">ROI</p>
                    <p className="text-white font-semibold">{formatPercentage(recommendation.roi)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-400">
                  <span>Cost: {formatCurrency(recommendation.cost)}</span>
                  <span>Timeline: {recommendation.timeline}</span>
                </div>
              </div>
              <div className="flex space-x-2">
                <AnimatedButton
                  onClick={() => handleApplyRecommendation(selectedOptimization!.id, recommendation.id)}
                  size="sm"
                >
                  Apply
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderGear = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Optimization Gear</h3>
      
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Optimization Goals</label>
            <div className="space-y-2">
              {['maximize_revenue', 'maximize_utilization', 'improve_satisfaction', 'reduce_costs'].map((goal) => (
                <label key={goal} className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={settings.optimization_goals.includes(goal as any)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setGear({...settings, optimization_goals: [...settings.optimization_goals, goal as any]});
                      } else {
                        setGear({...settings, optimization_goals: settings.optimization_goals.filter(g => g !== goal)});
                      }
                    }}
                    className="w-4 h-4 text-oneshot-primary bg-gray-800 border-gray-600 rounded focus:ring-oneshot-primary"
                  />
                  <span className="text-white capitalize">{goal.replace('_', ' ')}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Pricing Sensitivity</label>
            <select
              value={settings.pricing_sensitivity}
              onChange={(e) => setGear({...settings, pricing_sensitivity: e.target.value as any})}
              className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Max Utilization (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={settings.capacity_constraints.max_utilization}
                onChange={(e) => setGear({
                  ...settings,
                  capacity_constraints: {...settings.capacity_constraints, max_utilization: parseInt(e.target.value)}
                })}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Min Utilization (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={settings.capacity_constraints.min_utilization}
                onChange={(e) => setGear({
                  ...settings,
                  capacity_constraints: {...settings.capacity_constraints, min_utilization: parseInt(e.target.value)}
                })}
                className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
              />
            </div>
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleUpdateGear}
              disabled={updateGearMutation.isPending}
              className="flex-1"
            >
              {updateGearMutation.isPending ? 'Updating...' : 'Update Gear'}
            </AnimatedButton>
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
            <h1 className="text-3xl font-bold text-white mb-2">Intelligent Booking Optimization</h1>
            <p className="text-gray-400">AI-powered booking optimization and dynamic pricing</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowGearModal(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Gear className="w-5 h-5" />
              <span>Gear</span>
            </AnimatedButton>
            
            <AnimatedButton
              onClick={handleGenerateOptimization}
              disabled={generateOptimizationMutation.isPending || !selectedVenue}
              className="flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Generate Optimization</span>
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
            { id: 'pricing', label: 'Pricing', icon: Money },
            { id: 'scheduling', label: 'Scheduling', icon: Calendar },
            { id: 'forecasting', label: 'Forecasting', icon: TrendUp },
            { id: 'recommendations', label: 'Recommendations', icon: Lightbulb },
            { id: 'settings', label: 'Gear', icon: Gear }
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
          {activeTab === 'pricing' && renderPricing()}
          {activeTab === 'scheduling' && renderScheduling()}
          {activeTab === 'forecasting' && renderForecasting()}
          {activeTab === 'recommendations' && renderRecommendations()}
          {activeTab === 'settings' && renderGear()}
        </div>
      </div>
    </div>
  );
};

export default IntelligentBookingOptimization;
