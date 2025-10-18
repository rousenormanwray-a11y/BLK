import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChartBar, 
  TrendUp, 
  TrendDown, 
  Users, 
  Eye, 
  Cursor, 
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Funnel,
  Download,
  ArrowClockwise
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner
} from '../ui';
import { useNotificationManagement } from '../../contexts/NotificationManagementContext';
import { NotificationAnalytics } from '../../types/notification';

const NotificationAnalyticsDashboard: React.FC = () => {
  const { getCampaignAnalytics, getTemplateAnalytics, campaigns, templates } = useNotificationManagement();
  
  const [selectedCampaign, setSelectedCampaign] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [analytics, setAnalytics] = useState<NotificationAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Mock analytics data for demonstration
  const mockAnalytics: NotificationAnalytics = {
    campaign_id: selectedCampaign,
    template_id: selectedTemplate,
    metrics: {
      sent: 15420,
      delivered: 14850,
      opened: 8920,
      clicked: 2340,
      converted: 156,
      bounced: 570,
      unsubscribed: 23
    },
    rates: {
      delivery_rate: 96.3,
      open_rate: 60.1,
      click_rate: 15.8,
      conversion_rate: 1.0,
      bounce_rate: 3.7,
      unsubscribe_rate: 0.15
    },
    timeline: [
      { date: '2024-01-01', sent: 1200, delivered: 1150, opened: 690, clicked: 180, converted: 12 },
      { date: '2024-01-02', sent: 1350, delivered: 1300, opened: 780, clicked: 200, converted: 15 },
      { date: '2024-01-03', sent: 1100, delivered: 1050, opened: 630, clicked: 160, converted: 10 },
      { date: '2024-01-04', sent: 1400, delivered: 1350, opened: 810, clicked: 210, converted: 18 },
      { date: '2024-01-05', sent: 1600, delivered: 1550, opened: 930, clicked: 240, converted: 20 },
      { date: '2024-01-06', sent: 1200, delivered: 1150, opened: 690, clicked: 180, converted: 12 },
      { date: '2024-01-07', sent: 1300, delivered: 1250, opened: 750, clicked: 195, converted: 14 }
    ],
    device_breakdown: {
      mobile: 65,
      tablet: 20,
      desktop: 15
    },
    location_breakdown: {
      'Lagos': 35,
      'Abuja': 25,
      'Kano': 15,
      'Port Harcourt': 10,
      'Ibadan': 8,
      'Others': 7
    },
    user_segment_breakdown: {
      'Premium Users': 40,
      'Regular Users': 35,
      'New Users': 15,
      'Inactive Users': 10
    }
  };

  useEffect(() => {
    if (selectedCampaign || selectedTemplate) {
      loadAnalytics();
    }
  }, [selectedCampaign, selectedTemplate, dateRange]);

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      // In a real app, this would fetch actual analytics data
      // const data = selectedCampaign 
      //   ? await getCampaignAnalytics(selectedCampaign)
      //   : await getTemplateAnalytics(selectedTemplate);
      
      // For now, use mock data
      setTimeout(() => {
        setAnalytics(mockAnalytics);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Failed to load analytics:', error);
      setIsLoading(false);
    }
  };

  const getRateColor = (rate: number, type: 'positive' | 'negative') => {
    if (type === 'positive') {
      if (rate >= 80) return 'text-green-500';
      if (rate >= 60) return 'text-blue-500';
      if (rate >= 40) return 'text-yellow-500';
      return 'text-red-500';
    } else {
      if (rate <= 5) return 'text-green-500';
      if (rate <= 10) return 'text-yellow-500';
      return 'text-red-500';
    }
  };

  const getRateIcon = (rate: number, type: 'positive' | 'negative') => {
    if (type === 'positive') {
      return rate >= 60 ? <TrendUp className="w-4 h-4" /> : <TrendDown className="w-4 h-4" />;
    } else {
      return rate <= 10 ? <TrendDown className="w-4 h-4" /> : <TrendUp className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-oneshot-text">Notification Analytics</h1>
          <p className="text-oneshot-text-muted mt-2">
            Track performance and engagement metrics for your notifications
          </p>
        </div>
        <div className="flex gap-3">
          <AnimatedButton
            onClick={loadAnalytics}
            variant="secondary"
            className="flex items-center gap-2"
          >
            <ArrowClockwise className="w-4 h-4" />
            Refresh
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </AnimatedButton>
        </div>
      </div>

      {/* Filters */}
      <GlassCard className="p-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-2">Campaign</label>
            <select
              value={selectedCampaign}
              onChange={(e) => setSelectedCampaign(e.target.value)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="">Select Campaign</option>
              {campaigns.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-2">Template</label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="">Select Template</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-2">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {analytics && (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-oneshot-text-muted">Sent</p>
                  <p className="text-2xl font-bold text-oneshot-text">
                    {analytics.metrics.sent.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-oneshot-text-muted">Delivered</p>
                  <p className="text-2xl font-bold text-oneshot-text">
                    {analytics.metrics.delivered.toLocaleString()}
                  </p>
                  <p className={`text-xs flex items-center gap-1 ${getRateColor(analytics.rates.delivery_rate, 'positive')}`}>
                    {getRateIcon(analytics.rates.delivery_rate, 'positive')}
                    {analytics.rates.delivery_rate}%
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-oneshot-text-muted">Opened</p>
                  <p className="text-2xl font-bold text-oneshot-text">
                    {analytics.metrics.opened.toLocaleString()}
                  </p>
                  <p className={`text-xs flex items-center gap-1 ${getRateColor(analytics.rates.open_rate, 'positive')}`}>
                    {getRateIcon(analytics.rates.open_rate, 'positive')}
                    {analytics.rates.open_rate}%
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                  <Eye className="w-6 h-6 text-purple-500" />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-oneshot-text-muted">Clicked</p>
                  <p className="text-2xl font-bold text-oneshot-text">
                    {analytics.metrics.clicked.toLocaleString()}
                  </p>
                  <p className={`text-xs flex items-center gap-1 ${getRateColor(analytics.rates.click_rate, 'positive')}`}>
                    {getRateIcon(analytics.rates.click_rate, 'positive')}
                    {analytics.rates.click_rate}%
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center">
                  <Cursor className="w-6 h-6 text-orange-500" />
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Performance Rates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GlassCard className="p-6">
              <div className="text-center">
                <div className={`text-3xl font-bold mb-2 ${getRateColor(analytics.rates.delivery_rate, 'positive')}`}>
                  {analytics.rates.delivery_rate}%
                </div>
                <div className="text-sm text-oneshot-text-muted mb-2">Delivery Rate</div>
                <div className="text-xs text-oneshot-text-muted">
                  {analytics.metrics.delivered.toLocaleString()} of {analytics.metrics.sent.toLocaleString()} delivered
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="text-center">
                <div className={`text-3xl font-bold mb-2 ${getRateColor(analytics.rates.open_rate, 'positive')}`}>
                  {analytics.rates.open_rate}%
                </div>
                <div className="text-sm text-oneshot-text-muted mb-2">Open Rate</div>
                <div className="text-xs text-oneshot-text-muted">
                  {analytics.metrics.opened.toLocaleString()} of {analytics.metrics.delivered.toLocaleString()} opened
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="text-center">
                <div className={`text-3xl font-bold mb-2 ${getRateColor(analytics.rates.click_rate, 'positive')}`}>
                  {analytics.rates.click_rate}%
                </div>
                <div className="text-sm text-oneshot-text-muted mb-2">Click Rate</div>
                <div className="text-xs text-oneshot-text-muted">
                  {analytics.metrics.clicked.toLocaleString()} of {analytics.metrics.delivered.toLocaleString()} clicked
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Breakdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Device Breakdown */}
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold text-oneshot-text mb-4">Device Breakdown</h3>
              <div className="space-y-3">
                {Object.entries(analytics.device_breakdown).map(([device, percentage]) => (
                  <div key={device} className="flex items-center justify-between">
                    <span className="text-sm text-oneshot-text capitalize">{device}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-oneshot-bg rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-oneshot-primary transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-oneshot-text w-8 text-right">
                        {percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Location Breakdown */}
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold text-oneshot-text mb-4">Location Breakdown</h3>
              <div className="space-y-3">
                {Object.entries(analytics.location_breakdown).map(([location, percentage]) => (
                  <div key={location} className="flex items-center justify-between">
                    <span className="text-sm text-oneshot-text">{location}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-oneshot-bg rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-oneshot-text w-8 text-right">
                        {percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* User Segment Breakdown */}
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold text-oneshot-text mb-4">User Segment Breakdown</h3>
              <div className="space-y-3">
                {Object.entries(analytics.user_segment_breakdown).map(([segment, percentage]) => (
                  <div key={segment} className="flex items-center justify-between">
                    <span className="text-sm text-oneshot-text">{segment}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-oneshot-bg rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-purple-500 transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-oneshot-text w-8 text-right">
                        {percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Timeline Chart */}
          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-oneshot-text mb-4">Performance Timeline</h3>
            <div className="h-64 flex items-end justify-between gap-2">
              {analytics.timeline.map((day, index) => {
                const maxValue = Math.max(...analytics.timeline.map(d => d.sent));
                const sentHeight = (day.sent / maxValue) * 200;
                const openedHeight = (day.opened / maxValue) * 200;
                const clickedHeight = (day.clicked / maxValue) * 200;
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-1">
                    <div className="flex flex-col items-center gap-1 h-48">
                      <div 
                        className="w-full bg-blue-500 rounded-t"
                        style={{ height: `${sentHeight}px` }}
                        title={`Sent: ${day.sent}`}
                      />
                      <div 
                        className="w-full bg-green-500"
                        style={{ height: `${openedHeight}px` }}
                        title={`Opened: ${day.opened}`}
                      />
                      <div 
                        className="w-full bg-orange-500 rounded-b"
                        style={{ height: `${clickedHeight}px` }}
                        title={`Clicked: ${day.clicked}`}
                      />
                    </div>
                    <span className="text-xs text-oneshot-text-muted">
                      {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-sm text-oneshot-text-muted">Sent</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-sm text-oneshot-text-muted">Opened</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded"></div>
                <span className="text-sm text-oneshot-text-muted">Clicked</span>
              </div>
            </div>
          </GlassCard>
        </>
      )}

      {!analytics && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold text-oneshot-text mb-2">No Analytics Data</h3>
          <p className="text-oneshot-text-muted mb-6">
            Select a campaign or template to view analytics data.
          </p>
        </div>
      )}
    </div>
  );
};

export default NotificationAnalyticsDashboard;
