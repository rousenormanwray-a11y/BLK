// @ts-nocheck
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChartBar, Heart, Plus, Star, UserCircle, UserPlus, Users } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumCard, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface CustomerSegment {
  id: string;
  name: string;
  description: string;
  criteria: string[];
  customer_count: number;
  average_spend: number;
  visit_frequency: number;
  loyalty_score: number;
  satisfaction_rating: number;
  churn_risk: 'low' | 'medium' | 'high';
  growth_potential: 'low' | 'medium' | 'high';
  preferred_services: string[];
  peak_visit_times: string[];
  demographics: {
    age_range: string;
    gender_distribution: { male: number; female: number; other: number };
    income_level: string;
    location: string;
  };
}

interface CustomerBehavior {
  customer_id: string;
  customer_name: string;
  visit_pattern: {
    total_visits: number;
    average_visit_duration: number;
    preferred_days: string[];
    preferred_times: string[];
    seasonal_patterns: Array<{ season: string; visit_frequency: number }>;
  };
  spending_behavior: {
    total_spent: number;
    average_spend_per_visit: number;
    spending_trend: 'increasing' | 'decreasing' | 'stable';
    preferred_payment_method: string;
    price_sensitivity: 'low' | 'medium' | 'high';
  };
  engagement_metrics: {
    social_media_follows: boolean;
    newsletter_subscription: boolean;
    referral_count: number;
    review_count: number;
    average_rating_given: number;
    complaint_count: number;
  };
  preferences: {
    favorite_services: string[];
    preferred_staff: string[];
    dietary_restrictions: string[];
    accessibility_needs: string[];
    communication_preferences: string[];
  };
  lifetime_value: {
    clv: number;
    predicted_clv: number;
    retention_probability: number;
    churn_risk_score: number;
  };
}

interface CustomerSatisfaction {
  overall_satisfaction: number;
  satisfaction_breakdown: {
    service_quality: number;
    venue_ambiance: number;
    staff_friendliness: number;
    value_for_money: number;
    cleanliness: number;
    accessibility: number;
  };
  feedback_categories: Array<{
    category: string;
    positive_count: number;
    negative_count: number;
    neutral_count: number;
    sentiment_score: number;
  }>;
  common_complaints: Array<{
    complaint: string;
    frequency: number;
    severity: 'low' | 'medium' | 'high';
    resolution_rate: number;
  }>;
  improvement_suggestions: Array<{
    suggestion: string;
    priority: 'low' | 'medium' | 'high';
    impact_score: number;
    implementation_effort: 'low' | 'medium' | 'high';
  }>;
}

interface CustomerInsights {
  id: string;
  venue_id: string;
  venue_name: string;
  total_customers: number;
  active_customers: number;
  new_customers: number;
  returning_customers: number;
  customer_segments: CustomerSegment[];
  behavior_analytics: {
    average_visit_frequency: number;
    average_spend_per_visit: number;
    peak_visit_times: Array<{ time: string; customer_count: number }>;
    popular_services: Array<{ service: string; usage_count: number; revenue: number }>;
    customer_journey: Array<{ stage: string; conversion_rate: number; drop_off_rate: number }>;
  };
  satisfaction_metrics: CustomerSatisfaction;
  retention_analysis: {
    overall_retention_rate: number;
    retention_by_segment: Array<{ segment: string; retention_rate: number }>;
    churn_analysis: {
      churn_rate: number;
      churn_reasons: Array<{ reason: string; percentage: number }>;
      churn_prediction: Array<{ customer_id: string; churn_probability: number; risk_level: string }>;
    };
  };
  loyalty_program: {
    enrolled_customers: number;
    enrollment_rate: number;
    redemption_rate: number;
    average_points_earned: number;
    popular_rewards: Array<{ reward: string; redemption_count: number }>;
  };
  insights: Array<{
    type: 'opportunity' | 'risk' | 'trend' | 'recommendation';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    confidence: number;
    actionable: boolean;
    recommendation?: string;
  }>;
  generated_at: string;
}

const CustomerInsightsAnalytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'segments' | 'behavior' | 'satisfaction' | 'retention' | 'insights'>('overview');
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);
  const [showSegmentModal, setShowSegmentModal] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<CustomerSegment | null>(null);
  const [newSegment, setNewSegment] = useState({
    name: '',
    description: '',
    criteria: [] as string[],
    demographics: {
      age_range: '',
      gender_distribution: { male: 0, female: 0, other: 0 },
      income_level: '',
      location: ''
    }
  });
  const queryClient = useQueryClient();

  // Fetch customer insights data
  const { data: insights, isLoading } = useQuery({
    queryKey: ['customer-insights', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/customer-insights', {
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

  // Create customer segment mutation
  const createSegmentMutation = useMutation({
    mutationFn: ({ venueId, segment }: { venueId: string, segment: any }) => 
      apiService.post(`/venues/${venueId}/customer-segments`, segment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-insights'] });
      setShowSegmentModal(false);
      setNewSegment({
        name: '', description: '', criteria: [],
        demographics: { age_range: '', gender_distribution: { male: 0, female: 0, other: 0 }, income_level: '', location: '' }
      });
    }
  });

  const handleCreateSegment = () => {
    if (selectedVenue) {
      createSegmentMutation.mutate({ venueId: selectedVenue, segment: newSegment });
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

  const getChurnRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'bg-green-500/20 text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'high': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getGrowthPotentialColor = (potential: string) => {
    switch (potential) {
      case 'high': return 'bg-green-500/20 text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'low': return 'bg-gray-500/20 text-gray-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getInsightTypeColor = (type: string) => {
    switch (type) {
      case 'opportunity': return 'bg-green-500/20 text-green-400';
      case 'risk': return 'bg-red-500/20 text-red-400';
      case 'trend': return 'bg-blue-500/20 text-blue-400';
      case 'recommendation': return 'bg-purple-500/20 text-purple-400';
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
              <p className="text-gray-400 text-sm">Total Customers</p>
              <p className="text-2xl font-bold text-white">{formatNumber(insights?.total_customers || 0)}</p>
            </div>
            <Users className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Active Customers</p>
              <p className="text-2xl font-bold text-white">{formatNumber(insights?.active_customers || 0)}</p>
            </div>
            <UserCircle className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">New Customers</p>
              <p className="text-2xl font-bold text-white">{formatNumber(insights?.new_customers || 0)}</p>
            </div>
            <UserPlus className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Retention Rate</p>
              <p className="text-2xl font-bold text-white">{formatPercentage(insights?.retention_analysis.overall_retention_rate || 0)}</p>
            </div>
            <Heart className="w-8 h-8 text-red-400" />
          </div>
        </GlassCard>
      </div>

      {/* Customer Behavior Metrics */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Customer Behavior Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Avg Visit Frequency</span>
              <span className="text-white font-semibold">{insights?.behavior_analytics.average_visit_frequency.toFixed(1) || '0.0'}/month</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Avg Spend per Visit</span>
              <span className="text-white font-semibold">{formatCurrency(insights?.behavior_analytics.average_spend_per_visit || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Churn Rate</span>
              <span className="text-white font-semibold">{formatPercentage(insights?.retention_analysis.churn_analysis.churn_rate || 0)}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Loyalty Enrollment</span>
              <span className="text-white font-semibold">{formatPercentage(insights?.loyalty_program.enrollment_rate || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Redemption Rate</span>
              <span className="text-white font-semibold">{formatPercentage(insights?.loyalty_program.redemption_rate || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Avg Points Earned</span>
              <span className="text-white font-semibold">{insights?.loyalty_program.average_points_earned.toFixed(0) || '0'}</span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <AnimatedButton
            onClick={() => setShowSegmentModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Segment</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('segments')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Users className="w-4 h-4" />
            <span>View Segments</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('behavior')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <ChartBar className="w-4 h-4" />
            <span>Behavior Analysis</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('satisfaction')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Star className="w-4 h-4" />
            <span>Satisfaction</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderSegments = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Customer Segments</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {insights?.customer_segments.map((segment: CustomerSegment) => (
          <GlassCard key={segment.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">{segment.name}</h4>
              <div className="flex items-center space-x-2">
                <PremiumBadge className={getChurnRiskColor(segment.churn_risk)}>
                  {segment.churn_risk} risk
                </PremiumBadge>
                <PremiumBadge className={getGrowthPotentialColor(segment.growth_potential)}>
                  {segment.growth_potential} growth
                </PremiumBadge>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Customer Count</span>
                <span className="text-white font-semibold">{formatNumber(segment.customer_count)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Avg Spend</span>
                <span className="text-white font-semibold">{formatCurrency(segment.average_spend)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Visit Frequency</span>
                <span className="text-white font-semibold">{segment.visit_frequency.toFixed(1)}/month</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Loyalty Score</span>
                <span className="text-white font-semibold">{segment.loyalty_score}/100</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Satisfaction</span>
                <span className="text-white font-semibold">{segment.satisfaction_rating.toFixed(1)}/5.0</span>
              </div>
            </div>
            
            <div className="mt-4">
              <p className="text-gray-400 text-sm mb-2">Demographics</p>
              <div className="space-y-1">
                <p className="text-white text-sm">Age: {segment.demographics.age_range}</p>
                <p className="text-white text-sm">Income: {segment.demographics.income_level}</p>
                <p className="text-white text-sm">Location: {segment.demographics.location}</p>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderBehavior = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Customer Behavior Analysis</h3>
      
      {/* Peak Visit Times */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Peak Visit Times</h4>
        <div className="space-y-3">
          {insights?.behavior_analytics.peak_visit_times.map((time: any) => (
            <div key={time.time} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-oneshot-primary rounded-lg flex items-center justify-center">
                  <span className="text-black font-bold">{time.time}</span>
                </div>
                <div>
                  <p className="text-white font-medium">{time.time}</p>
                  <p className="text-gray-400 text-sm">{time.customer_count} customers</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Popular Services */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Popular Services</h4>
        <div className="space-y-3">
          {insights?.behavior_analytics.popular_services.map((service: any) => (
            <div key={service.service} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {service.service.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{service.service}</p>
                  <p className="text-gray-400 text-sm">{service.usage_count} uses</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{formatCurrency(service.revenue)}</p>
                <p className="text-gray-400 text-sm">revenue</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Customer Journey */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Customer Journey</h4>
        <div className="space-y-3">
          {insights?.behavior_analytics.customer_journey.map((stage: any) => (
            <div key={stage.stage} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {stage.stage.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{stage.stage}</p>
                  <p className="text-gray-400 text-sm">Conversion: {formatPercentage(stage.conversion_rate)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{formatPercentage(stage.drop_off_rate)}</p>
                <p className="text-gray-400 text-sm">drop-off</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderSatisfaction = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Customer Satisfaction</h3>
      
      {/* Overall Satisfaction */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Overall Satisfaction</h4>
        <div className="text-center">
          <p className="text-4xl font-bold text-white mb-2">
            {insights?.satisfaction_metrics.overall_satisfaction.toFixed(1) || '0.0'}/5.0
          </p>
          <p className="text-gray-400">Average Rating</p>
          <div className="flex justify-center mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-6 h-6 ${
                  star <= (insights?.satisfaction_metrics.overall_satisfaction || 0)
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-600'
                }`}
              />
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Satisfaction Breakdown */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Satisfaction Breakdown</h4>
        <div className="space-y-3">
          {Object.entries(insights?.satisfaction_metrics.satisfaction_breakdown || {}).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-gray-400 capitalize">{key.replace('_', ' ')}</span>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-yellow-500 h-2 rounded-full" 
                    style={{ width: `${((value as number) / 5) * 100}%` }}
                  />
                </div>
                <span className="text-white font-semibold w-12 text-right">
                  {(value as number).toFixed(1)}/5.0
                </span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Feedback Categories */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Feedback Categories</h4>
        <div className="space-y-3">
          {insights?.satisfaction_metrics.feedback_categories.map((category) => (
            <div key={category.category} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {category.category.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{category.category}</p>
                  <p className="text-gray-400 text-sm">
                    {category.positive_count} positive, {category.negative_count} negative
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{category.sentiment_score.toFixed(1)}</p>
                <p className="text-gray-400 text-sm">sentiment</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderRetention = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Retention Analysis</h3>
      
      {/* Retention by Segment */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Retention by Segment</h4>
        <div className="space-y-3">
          {insights?.retention_analysis.retention_by_segment.map((segment: any) => (
            <div key={segment.segment} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <span className="text-white font-medium">{segment.segment}</span>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${segment.retention_rate}%` }}
                  />
                </div>
                <span className="text-white font-semibold w-12 text-right">
                  {formatPercentage(segment.retention_rate)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Churn Analysis */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Churn Analysis</h4>
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">
              {formatPercentage(insights?.retention_analysis.churn_analysis.churn_rate || 0)}
            </p>
            <p className="text-gray-400">Overall Churn Rate</p>
          </div>
          
          <div className="space-y-3">
            <h5 className="text-white font-medium">Churn Reasons</h5>
            {insights?.retention_analysis.churn_analysis.churn_reasons.map((reason) => (
              <div key={reason.reason} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <span className="text-white font-medium">{reason.reason}</span>
                <span className="text-white font-semibold">{formatPercentage(reason.percentage)}</span>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderInsights = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">AI-Generated Insights</h3>
      
      <div className="space-y-4">
        {insights?.insights.map((insight, index) => (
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
                  <PremiumBadge className={`text-xs ${getInsightTypeColor(insight.type)}`}>
                    {insight.type}
                  </PremiumBadge>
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
                <div className="flex items-center space-x-4 mt-3 text-sm text-gray-400">
                  <span>Confidence: {formatPercentage(insight.confidence)}</span>
                  <span>Actionable: {insight.actionable ? 'Yes' : 'No'}</span>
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
            <h1 className="text-3xl font-bold text-white mb-2">Customer Insights & Analytics</h1>
            <p className="text-gray-400">Comprehensive customer behavior and satisfaction analysis</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowSegmentModal(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Create Segment</span>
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
            { id: 'segments', label: 'Segments', icon: Users },
            { id: 'behavior', label: 'Behavior', icon: ChartBar },
            { id: 'satisfaction', label: 'Satisfaction', icon: Star },
            { id: 'retention', label: 'Retention', icon: Heart },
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
          {activeTab === 'segments' && renderSegments()}
          {activeTab === 'behavior' && renderBehavior()}
          {activeTab === 'satisfaction' && renderSatisfaction()}
          {activeTab === 'retention' && renderRetention()}
          {activeTab === 'insights' && renderInsights()}
        </div>

        {/* Create Segment Modal */}
        {showSegmentModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-bold text-white mb-4">Create Customer Segment</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Segment Name</label>
                    <input
                      type="text"
                      value={newSegment.name}
                      onChange={(e) => setNewSegment({...newSegment, name: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Description</label>
                    <input
                      type="text"
                      value={newSegment.description}
                      onChange={(e) => setNewSegment({...newSegment, description: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Demographics</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Age Range</label>
                      <input
                        type="text"
                        value={newSegment.demographics.age_range}
                        onChange={(e) => setNewSegment({
                          ...newSegment,
                          demographics: {...newSegment.demographics, age_range: e.target.value}
                        })}
                        className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Income Level</label>
                      <input
                        type="text"
                        value={newSegment.demographics.income_level}
                        onChange={(e) => setNewSegment({
                          ...newSegment,
                          demographics: {...newSegment.demographics, income_level: e.target.value}
                        })}
                        className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Location</label>
                      <input
                        type="text"
                        value={newSegment.demographics.location}
                        onChange={(e) => setNewSegment({
                          ...newSegment,
                          demographics: {...newSegment.demographics, location: e.target.value}
                        })}
                        className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowSegmentModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleCreateSegment}
                    disabled={createSegmentMutation.isPending || !newSegment.name}
                    className="flex-1"
                  >
                    {createSegmentMutation.isPending ? 'Creating...' : 'Create Segment'}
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

export default CustomerInsightsAnalytics;
