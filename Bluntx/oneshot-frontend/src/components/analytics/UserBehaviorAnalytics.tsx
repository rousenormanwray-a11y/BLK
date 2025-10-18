import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, ChartBar, ChatCircle, Clock, Download, Heart, Share, Target, TrendDown, TrendUp, Users, Compass, Mouse, DeviceMobile } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface UserBehaviorData {
  user_journey: {
    total_sessions: number;
    average_session_duration: number;
    bounce_rate: number;
    pages_per_session: number;
    conversion_rate: number;
    drop_off_points: Array<{
      page: string;
      drop_off_rate: number;
      users_lost: number;
    }>;
  };
  feature_usage: {
    most_used_features: Array<{
      feature: string;
      usage_count: number;
      unique_users: number;
      usage_rate: number;
    }>;
    least_used_features: Array<{
      feature: string;
      usage_count: number;
      unique_users: number;
      usage_rate: number;
    }>;
    feature_adoption: Array<{
      feature: string;
      new_users: number;
      returning_users: number;
      adoption_rate: number;
    }>;
  };
  engagement_patterns: {
    peak_usage_hours: Array<{
      hour: number;
      active_users: number;
      engagement_score: number;
    }>;
    daily_activity: Array<{
      day: string;
      active_users: number;
      sessions: number;
      average_duration: number;
    }>;
    user_segments: Array<{
      segment: string;
      user_count: number;
      engagement_rate: number;
      retention_rate: number;
      avg_session_duration: number;
    }>;
  };
  interaction_metrics: {
    click_through_rates: Array<{
      element: string;
      clicks: number;
      impressions: number;
      ctr: number;
    }>;
    scroll_depth: Array<{
      page: string;
      avg_scroll_depth: number;
      users_reaching_100: number;
    }>;
    time_on_page: Array<{
      page: string;
      avg_time: number;
      bounce_rate: number;
    }>;
    social_interactions: {
      likes: number;
      comments: number;
      shares: number;
      bookmarks: number;
      follows: number;
    };
  };
  device_behavior: {
    device_usage: Array<{
      device_type: string;
      users: number;
      avg_session_duration: number;
      bounce_rate: number;
    }>;
    browser_behavior: Array<{
      browser: string;
      users: number;
      avg_session_duration: number;
      conversion_rate: number;
    }>;
    os_behavior: Array<{
      os: string;
      users: number;
      avg_session_duration: number;
      engagement_rate: number;
    }>;
  };
  retention_analysis: {
    cohort_analysis: Array<{
      cohort: string;
      week_1: number;
      week_2: number;
      week_3: number;
      week_4: number;
      month_2: number;
      month_3: number;
    }>;
    churn_analysis: {
      churn_rate: number;
      churn_reasons: Array<{
        reason: string;
        percentage: number;
        user_count: number;
      }>;
      retention_curve: Array<{
        day: number;
        retention_rate: number;
      }>;
    };
  };
  conversion_funnel: {
    steps: Array<{
      step: string;
      users: number;
      conversion_rate: number;
      drop_off_rate: number;
    }>;
    optimization_opportunities: Array<{
      step: string;
      current_rate: number;
      potential_rate: number;
      improvement: number;
    }>;
  };
}

const UserBehaviorAnalytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'journey' | 'features' | 'engagement' | 'interactions' | 'devices' | 'retention' | 'conversion'>('journey');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  // Fetch user behavior data
  const { data: behaviorData, isLoading } = useQuery({
    queryKey: ['user-behavior', timeRange],
    queryFn: async () => {
      const response = await apiService.get('/analytics/user-behavior', {
        params: { time_range: timeRange }
      });
      return response.data;
    }
  });

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${Math.round(minutes)}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const getEngagementColor = (rate: number) => {
    if (rate >= 80) return 'text-green-400';
    if (rate >= 60) return 'text-yellow-400';
    if (rate >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getTrendIcon = (value: number, threshold: number = 0) => {
    if (value > threshold) {
      return <TrendUp className="w-4 h-4 text-green-400" />;
    } else if (value < threshold) {
      return <TrendDown className="w-4 h-4 text-red-400" />;
    }
    return <TrendUp className="w-4 h-4 text-gray-400" />;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  if (!behaviorData) {
    return (
      <GlassCard className="p-8 text-center">
        <ChartBar className="w-16 h-16 text-gray-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">No Behavior Data</h3>
        <p className="text-gray-400">User behavior analytics will appear here once available.</p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">User Behavior Analytics</h2>
          <p className="text-gray-400">Deep insights into how users interact with the platform</p>
        </div>
        
        <div className="flex space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="p-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          
          <AnimatedButton variant="secondary" className="flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </AnimatedButton>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-800/30 p-1 rounded-lg overflow-x-auto">
        {[
          { id: 'journey', label: 'User Journey', icon: Compass },
          { id: 'features', label: 'Feature Usage', icon: Target },
          { id: 'engagement', label: 'Engagement', icon: Heart },
          { id: 'interactions', label: 'Interactions', icon: Mouse },
          { id: 'devices', label: 'Devices', icon: DeviceMobile },
          { id: 'retention', label: 'Retention', icon: Clock },
          { id: 'conversion', label: 'Conversion', icon: TrendUp }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 py-2 px-4 rounded-md transition-colors whitespace-nowrap ${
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

      {/* User Journey Tab */}
      {activeTab === 'journey' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Total Sessions</h3>
                  <p className="text-gray-400 text-sm">All users</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{formatNumber(behaviorData.user_journey.total_sessions)}</p>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <Clock className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Avg Session</h3>
                  <p className="text-gray-400 text-sm">Duration</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{formatDuration(behaviorData.user_journey.average_session_duration)}</p>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <TrendDown className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Bounce Rate</h3>
                  <p className="text-gray-400 text-sm">Single page</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{formatPercentage(behaviorData.user_journey.bounce_rate)}</p>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Target className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Conversion</h3>
                  <p className="text-gray-400 text-sm">Rate</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{formatPercentage(behaviorData.user_journey.conversion_rate)}</p>
            </GlassCard>
          </div>

          {/* Drop-off Analysis */}
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">Drop-off Analysis</h3>
            <div className="space-y-3">
              {behaviorData.user_journey.drop_off_points.map((point: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center">
                      <span className="text-red-400 font-bold text-sm">{index + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-medium text-white">{point.page}</h4>
                      <p className="text-sm text-gray-400">{formatNumber(point.users_lost)} users lost</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-red-400 font-semibold">{formatPercentage(point.drop_off_rate)}</p>
                    <p className="text-xs text-gray-400">drop-off rate</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* Feature Usage Tab */}
      {activeTab === 'features' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Most Used Features */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">Most Used Features</h3>
              <div className="space-y-3">
                {behaviorData.feature_usage.most_used_features.map((feature: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                        <span className="text-green-400 font-bold text-sm">{index + 1}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{feature.feature}</h4>
                        <p className="text-sm text-gray-400">{formatNumber(feature.unique_users)} unique users</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">{formatNumber(feature.usage_count)}</p>
                      <p className="text-xs text-gray-400">uses</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Least Used Features */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">Least Used Features</h3>
              <div className="space-y-3">
                {behaviorData.feature_usage.least_used_features.map((feature: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center">
                        <span className="text-orange-400 font-bold text-sm">{index + 1}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{feature.feature}</h4>
                        <p className="text-sm text-gray-400">{formatNumber(feature.unique_users)} unique users</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">{formatNumber(feature.usage_count)}</p>
                      <p className="text-xs text-gray-400">uses</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Feature Adoption */}
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">Feature Adoption</h3>
            <div className="space-y-3">
              {behaviorData.feature_usage.feature_adoption.map((feature: any, index: number) => (
                <div key={index} className="p-4 bg-gray-800/30 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-white">{feature.feature}</h4>
                    <PremiumBadge className="bg-blue-500/20 text-blue-400">
                      {formatPercentage(feature.adoption_rate)} adoption
                    </PremiumBadge>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-400">New Users</p>
                      <p className="text-white font-semibold">{formatNumber(feature.new_users)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Returning Users</p>
                      <p className="text-white font-semibold">{formatNumber(feature.returning_users)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* Engagement Tab */}
      {activeTab === 'engagement' && (
        <div className="space-y-6">
          {/* Peak Usage Hours */}
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">Peak Usage Hours</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {behaviorData.engagement_patterns.peak_usage_hours.map((hour: any, index: number) => (
                <div key={index} className="p-3 bg-gray-800/30 rounded-lg text-center">
                  <p className="text-white font-semibold">{hour.hour}:00</p>
                  <p className="text-sm text-gray-400">{formatNumber(hour.active_users)} users</p>
                  <div className="mt-2">
                    <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-oneshot-primary rounded-full"
                        style={{ width: `${(hour.engagement_score / 100) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* User Segments */}
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">User Segments</h3>
            <div className="space-y-3">
              {behaviorData.engagement_patterns.user_segments.map((segment: any, index: number) => (
                <div key={index} className="p-4 bg-gray-800/30 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-white">{segment.segment}</h4>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <p className="text-white font-semibold">{formatNumber(segment.user_count)}</p>
                        <p className="text-xs text-gray-400">users</p>
                      </div>
                      <div className="text-center">
                        <p className={`font-semibold ${getEngagementColor(segment.engagement_rate)}`}>
                          {formatPercentage(segment.engagement_rate)}
                        </p>
                        <p className="text-xs text-gray-400">engagement</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-400">Retention Rate</p>
                      <p className="text-white font-semibold">{formatPercentage(segment.retention_rate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Avg Session</p>
                      <p className="text-white font-semibold">{formatDuration(segment.avg_session_duration)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* Interactions Tab */}
      {activeTab === 'interactions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Click Through Rates */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">Click Through Rates</h3>
              <div className="space-y-3">
                {behaviorData.interaction_metrics.click_through_rates.map((ctr: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <div>
                      <h4 className="font-medium text-white">{ctr.element}</h4>
                      <p className="text-sm text-gray-400">{formatNumber(ctr.impressions)} impressions</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">{formatPercentage(ctr.ctr)}</p>
                      <p className="text-xs text-gray-400">CTR</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Social Interactions */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">Social Interactions</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-800/30 rounded-lg text-center">
                  <Heart className="w-6 h-6 text-red-400 mx-auto mb-2" />
                  <p className="text-white font-semibold">{formatNumber(behaviorData.interaction_metrics.social_interactions.likes)}</p>
                  <p className="text-xs text-gray-400">Likes</p>
                </div>
                <div className="p-3 bg-gray-800/30 rounded-lg text-center">
                  <ChatCircle className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                  <p className="text-white font-semibold">{formatNumber(behaviorData.interaction_metrics.social_interactions.comments)}</p>
                  <p className="text-xs text-gray-400">Comments</p>
                </div>
                <div className="p-3 bg-gray-800/30 rounded-lg text-center">
                  <Share className="w-6 h-6 text-green-400 mx-auto mb-2" />
                  <p className="text-white font-semibold">{formatNumber(behaviorData.interaction_metrics.social_interactions.shares)}</p>
                  <p className="text-xs text-gray-400">Shares</p>
                </div>
                <div className="p-3 bg-gray-800/30 rounded-lg text-center">
                  <Bookmark className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                  <p className="text-white font-semibold">{formatNumber(behaviorData.interaction_metrics.social_interactions.bookmarks)}</p>
                  <p className="text-xs text-gray-400">Bookmarks</p>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* Devices Tab */}
      {activeTab === 'devices' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Device Usage */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">Device Usage</h3>
              <div className="space-y-3">
                {behaviorData.device_behavior.device_usage.map((device: any, index: number) => (
                  <div key={index} className="p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white">{device.device_type}</h4>
                      <span className="text-white font-semibold">{formatNumber(device.users)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-400">Avg Session</p>
                        <p className="text-white">{formatDuration(device.avg_session_duration)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Bounce Rate</p>
                        <p className="text-white">{formatPercentage(device.bounce_rate)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Browser Behavior */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">Browser Behavior</h3>
              <div className="space-y-3">
                {behaviorData.device_behavior.browser_behavior.map((browser: any, index: number) => (
                  <div key={index} className="p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white">{browser.browser}</h4>
                      <span className="text-white font-semibold">{formatNumber(browser.users)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-400">Avg Session</p>
                        <p className="text-white">{formatDuration(browser.avg_session_duration)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Conversion</p>
                        <p className="text-white">{formatPercentage(browser.conversion_rate)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* OS Behavior */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">OS Behavior</h3>
              <div className="space-y-3">
                {behaviorData.device_behavior.os_behavior.map((os: any, index: number) => (
                  <div key={index} className="p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white">{os.os}</h4>
                      <span className="text-white font-semibold">{formatNumber(os.users)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-400">Avg Session</p>
                        <p className="text-white">{formatDuration(os.avg_session_duration)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Engagement</p>
                        <p className="text-white">{formatPercentage(os.engagement_rate)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* Retention Tab */}
      {activeTab === 'retention' && (
        <div className="space-y-6">
          {/* Churn Analysis */}
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">Churn Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-white mb-3">Churn Rate</h4>
                <div className="text-center p-6 bg-gray-800/30 rounded-lg">
                  <p className="text-3xl font-bold text-red-400 mb-2">
                    {formatPercentage(behaviorData.retention_analysis.churn_analysis.churn_rate)}
                  </p>
                  <p className="text-gray-400">Overall churn rate</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-3">Top Churn Reasons</h4>
                <div className="space-y-2">
                  {behaviorData.retention_analysis.churn_analysis.churn_reasons.map((reason: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-800/30 rounded">
                      <span className="text-gray-300 text-sm">{reason.reason}</span>
                      <span className="text-white font-semibold text-sm">{formatPercentage(reason.percentage)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Conversion Tab */}
      {activeTab === 'conversion' && (
        <div className="space-y-6">
          {/* Conversion Funnel */}
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">Conversion Funnel</h3>
            <div className="space-y-4">
              {behaviorData.conversion_funnel.steps.map((step: any, index: number) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <span className="text-oneshot-primary font-bold text-sm">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white">{step.step}</h4>
                      <div className="flex items-center space-x-4">
                        <span className="text-white font-semibold">{formatNumber(step.users)}</span>
                        <span className="text-green-400 font-semibold">{formatPercentage(step.conversion_rate)}</span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-oneshot-primary rounded-full"
                        style={{ width: `${step.conversion_rate}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatPercentage(step.drop_off_rate)} drop-off rate
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Optimization Opportunities */}
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">Optimization Opportunities</h3>
            <div className="space-y-3">
              {behaviorData.conversion_funnel.optimization_opportunities.map((opportunity: any, index: number) => (
                <div key={index} className="p-4 bg-gray-800/30 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-white">{opportunity.step}</h4>
                    <PremiumBadge className="bg-green-500/20 text-green-400">
                      +{formatPercentage(opportunity.improvement)} potential
                    </PremiumBadge>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-400">Current Rate</p>
                      <p className="text-white font-semibold">{formatPercentage(opportunity.current_rate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Potential Rate</p>
                      <p className="text-green-400 font-semibold">{formatPercentage(opportunity.potential_rate)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default UserBehaviorAnalytics;
