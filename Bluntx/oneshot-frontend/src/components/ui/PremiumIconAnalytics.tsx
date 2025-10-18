// @ts-nocheck
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Eye, Mouse, Share, Sparkle, Flag, ChartBar, Trophy, Users, MapPin, Target, Crown, ChartPie, Globe, DeviceMobile, Monitor } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

interface AnalyticsEvent {
  id: string;
  type: 'icon_view' | 'icon_click' | 'icon_hover' | 'icon_download' | 'icon_share' | 'theme_change' | 'celebration_trigger';
  iconType?: string;
  variant?: string;
  userId?: string;
  sessionId: string;
  timestamp: number;
  metadata?: {
    page?: string;
    device?: string;
    location?: string;
    userAgent?: string;
    referrer?: string;
  };
}

interface AnalyticsContextType {
  events: AnalyticsEvent[];
  isTracking: boolean;
  startTracking: () => void;
  stopTracking: () => void;
  trackEvent: (event: Omit<AnalyticsEvent, 'id' | 'timestamp' | 'sessionId'>) => void;
  getAnalyticsReport: () => any;
  getIconUsageStats: () => any;
  getUserEngagement: () => any;
  getGeographicData: () => any;
  getDeviceStats: () => any;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

export const AnalyticsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [sessionId] = useState(() => `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  const startTracking = useCallback(() => {
    setIsTracking(true);
    
    // Track page view
    trackEvent({
      type: 'icon_view',
      metadata: {
        page: window.location.pathname,
        device: /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 'mobile' : 'desktop',
        userAgent: navigator.userAgent,
        referrer: document.referrer
      }
    } as any);
  }, [sessionId]);

  const stopTracking = useCallback(() => {
    setIsTracking(false);
  }, []);

  const trackEvent = useCallback((event: Omit<AnalyticsEvent, 'id' | 'timestamp' | 'sessionId'>) => {
    if (!isTracking) return;

    const newEvent: AnalyticsEvent = {
      ...event,
      id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      sessionId
    };

    setEvents(prev => [...prev, newEvent]);

    // Send to analytics service (simulated)
    console.log('Analytics Event:', newEvent);
  }, [isTracking, sessionId]);

  const getAnalyticsReport = useCallback(() => {
    const totalEvents = events.length;
    const uniqueUsers = new Set(events.map(e => e.userId).filter(Boolean)).size;
    const totalSessions = new Set(events.map(e => e.sessionId)).size;
    const averageEventsPerSession = totalSessions > 0 ? totalEvents / totalSessions : 0;

    const eventTypes = events.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const topIcons = events
      .filter(e => e.iconType)
      .reduce((acc, event) => {
        const key = `${event.iconType}-${event.variant}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    return {
      totalEvents,
      uniqueUsers,
      totalSessions,
      averageEventsPerSession,
      eventTypes,
      topIcons: Object.entries(topIcons)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([icon, count]) => ({ icon, count }))
    };
  }, [events]);

  const getIconUsageStats = useCallback(() => {
    const iconStats = events
      .filter(e => e.iconType)
      .reduce((acc, event) => {
        if (!acc[event.iconType!]) {
          acc[event.iconType!] = {
            totalViews: 0,
            totalClicks: 0,
            totalHovers: 0,
            variants: {}
          };
        }
        
        acc[event.iconType!].totalViews++;
        
        if (event.type === 'icon_click') acc[event.iconType!].totalClicks++;
        if (event.type === 'icon_hover') acc[event.iconType!].totalHovers++;
        
        if (event.variant) {
          if (!acc[event.iconType!].variants[event.variant]) {
            acc[event.iconType!].variants[event.variant] = 0;
          }
          acc[event.iconType!].variants[event.variant]++;
        }
        
        return acc;
      }, {} as Record<string, any>);

    return iconStats;
  }, [events]);

  const getUserEngagement = useCallback(() => {
    const engagement = {
      totalInteractions: events.filter(e => ['icon_click', 'icon_hover', 'icon_share'].includes(e.type)).length,
      celebrationTriggers: events.filter(e => e.type === 'celebration_trigger').length,
      themeChanges: events.filter(e => e.type === 'theme_change').length,
      averageSessionDuration: 0, // This would be calculated from session data
      bounceRate: 0 // This would be calculated from session data
    };

    return engagement;
  }, [events]);

  const getGeographicData = useCallback(() => {
    // Simulated geographic data
    const geographicData = {
      'Nigeria': { users: 45, events: 1200 },
      'United States': { users: 23, events: 800 },
      'United Kingdom': { users: 12, events: 400 },
      'Canada': { users: 8, events: 250 },
      'Germany': { users: 6, events: 180 }
    };

    return geographicData;
  }, []);

  const getDeviceStats = useCallback(() => {
    const deviceStats = events.reduce((acc, event) => {
      const device = event.metadata?.device || 'unknown';
      acc[device] = (acc[device] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return deviceStats;
  }, [events]);

  return (
    <AnalyticsContext.Provider value={{
      events,
      isTracking,
      startTracking,
      stopTracking,
      trackEvent,
      getAnalyticsReport,
      getIconUsageStats,
      getUserEngagement,
      getGeographicData,
      getDeviceStats
    }}>
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

// Analytics Dashboard Component
export const AnalyticsDashboard: React.FC = () => {
  const { 
    isTracking, 
    startTracking, 
    stopTracking, 
    getAnalyticsReport, 
    getIconUsageStats, 
    getUserEngagement,
    getGeographicData,
    getDeviceStats
  } = useAnalytics();

  const report = getAnalyticsReport();
  const iconStats = getIconUsageStats();
  const engagement = getUserEngagement();
  const geographicData = getGeographicData();
  const deviceStats = getDeviceStats();

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'icon_view': return <Eye size={16} className="text-blue-400" />;
      case 'icon_click': return <Mouse size={16} className="text-green-400" />;
      case 'icon_hover': return <Mouse size={16} className="text-yellow-400" />;
      case 'icon_share': return <Share size={16} className="text-purple-400" />;
      case 'celebration_trigger': return <Sparkle size={16} className="text-oneshot-primary" />;
      case 'theme_change': return <Flag size={16} className="text-oneshot-accent" />;
      default: return <ChartBar size={16} className="text-gray-400" />;
    }
  };

  const getIconTypeIcon = (iconType: string) => {
    switch (iconType) {
      case 'trophy': return <Trophy size={16} className="text-oneshot-primary" />;
      case 'avatar': return <Users size={16} className="text-oneshot-accent" />;
      case 'venue': return <MapPin size={16} className="text-blue-400" />;
      case 'poolBall': return <Target size={16} className="text-green-400" />;
      case 'cueStick': return <Crown size={16} className="text-yellow-400" />;
      default: return <Sparkle size={16} className="text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold font-display flex items-center gap-2">
            <ChartBar size={24} className="text-oneshot-primary" />
            Premium Icons Analytics
          </h3>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              isTracking ? 'bg-green-400/20 text-green-400' : 'bg-gray-400/20 text-gray-400'
            }`}>
              {isTracking ? 'Tracking' : 'Stopped'}
            </span>
            <AnimatedButton
              variant={isTracking ? 'danger' : 'primary'}
              onClick={isTracking ? stopTracking : startTracking}
              className="flex items-center gap-2"
            >
              {isTracking ? <Eye size={16} /> : <Eye size={16} />}
              {isTracking ? 'Stop' : 'Start'} Tracking
            </AnimatedButton>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{report.totalEvents}</h4>
            <p className="text-sm text-oneshot-text-muted">Total Events</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-accent">{report.uniqueUsers}</h4>
            <p className="text-sm text-oneshot-text-muted">Unique Users</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{report.totalSessions}</h4>
            <p className="text-sm text-oneshot-text-muted">Sessions</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-accent">{report.averageEventsPerSession.toFixed(1)}</h4>
            <p className="text-sm text-oneshot-text-muted">Avg Events/Session</p>
          </div>
        </div>
      </GlassCard>

      {/* Event Types */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <ChartPie size={24} className="text-oneshot-accent" />
          Event Types
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* @ts-ignore */}
          {Object.entries(report.eventTypes).map(([type, count]) => (
            <div key={type} className="flex items-center gap-3 p-3 bg-oneshot-card/30 rounded-lg">
              {getEventTypeIcon(type)}
              <div className="flex-1">
                <div>
                  <p className="font-medium text-oneshot-text capitalize">
                    {type.replace('_', ' ')}
                  </p>
                  <p className="text-sm text-oneshot-text-muted">{count} events</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Top Icons */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Trophy size={24} className="text-oneshot-primary" />
          Most Popular Icons
        </h3>
        <div className="space-y-3">
          {report.topIcons.map(({ icon, count }: any, index: number) => {
            const [iconType, variant] = icon.split('-');
            return (
              <div key={index} className="flex items-center gap-3 p-3 bg-oneshot-card/30 rounded-lg">
                <span className="text-lg font-bold text-oneshot-primary w-6">#{index + 1}</span>
                {getIconTypeIcon(iconType)}
                <div className="flex-1">
                  <p className="font-medium text-oneshot-text capitalize">
                    {iconType} - {variant}
                  </p>
                  <p className="text-sm text-oneshot-text-muted">{count} interactions</p>
                </div>
                <div className="text-right">
                  <div className="w-20 bg-oneshot-bg rounded-full h-2">
                    <div 
                      className="bg-oneshot-primary h-2 rounded-full" 
                      style={{ width: `${(count / report.topIcons[0].count) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* User Engagement */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Users size={24} className="text-oneshot-accent" />
          User Engagement
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{engagement.totalInteractions}</h4>
            <p className="text-sm text-oneshot-text-muted">Total Interactions</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-accent">{engagement.celebrationTriggers}</h4>
            <p className="text-sm text-oneshot-text-muted">Celebrations</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{engagement.themeChanges}</h4>
            <p className="text-sm text-oneshot-text-muted">Theme Changes</p>
          </div>
        </div>
      </GlassCard>

      {/* Geographic Data */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Globe size={24} className="text-oneshot-primary" />
          Geographic Distribution
        </h3>
        <div className="space-y-3">
          {Object.entries(geographicData).map(([country, data]) => (
            <div key={country} className="flex items-center gap-3 p-3 bg-oneshot-card/30 rounded-lg">
              <Flag size={20} className="text-oneshot-accent" />
              <div className="flex-1">
                <p className="font-medium text-oneshot-text">{country}</p>
                <p className="text-sm text-oneshot-text-muted">
                  {(data as any).users} users, {(data as any).events} events
                </p>
              </div>
              <div className="text-right">
                <div className="w-20 bg-oneshot-bg rounded-full h-2">
                  <div 
                    className="bg-oneshot-accent h-2 rounded-full" 
                    style={{ width: `${((data as any).users / Math.max(...Object.values(geographicData).map((d: any) => d.users))) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Device Statistics */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <DeviceMobile size={24} className="text-oneshot-accent" />
          Device Statistics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(deviceStats).map(([device, count]: [string, any]) => {
            const total = Object.values(deviceStats).reduce((sum: any, c: any) => sum + c, 0);
            const percentage = (Number(count) / Number(total)) * 100;
            
            return (
              <div key={device} className="text-center p-4 bg-oneshot-card/30 rounded-lg">
                {device === 'mobile' ? (
                  <DeviceMobile size={32} className="text-oneshot-primary mx-auto mb-2" />
                ) : device === 'desktop' ? (
                  <Monitor size={32} className="text-oneshot-accent mx-auto mb-2" />
                ) : (
                  <DeviceMobile size={32} className="text-oneshot-primary mx-auto mb-2" />
                )}
                <h4 className="text-2xl font-bold text-oneshot-text">{String(count)}</h4>
                <p className="text-sm text-oneshot-text-muted capitalize">{device}</p>
                <p className="text-xs text-oneshot-text-muted">{percentage.toFixed(1)}%</p>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};

// Analytics Hook for Components
export const useAnalyticsTracking = () => {
  const { trackEvent } = useAnalytics();

  const trackIconView = useCallback((iconType: string, variant: string) => {
    trackEvent({
      type: 'icon_view',
      iconType,
      variant
    });
  }, [trackEvent]);

  const trackIconClick = useCallback((iconType: string, variant: string) => {
    trackEvent({
      type: 'icon_click',
      iconType,
      variant
    });
  }, [trackEvent]);

  const trackIconHover = useCallback((iconType: string, variant: string) => {
    trackEvent({
      type: 'icon_hover',
      iconType,
      variant
    });
  }, [trackEvent]);

  const trackCelebration = useCallback((type: string) => {
    trackEvent({
      type: 'celebration_trigger',
      metadata: { celebrationType: type } as any
    } as any);
  }, [trackEvent]);

  const trackThemeChange = useCallback((theme: string) => {
    trackEvent({
      type: 'theme_change',
      metadata: { theme } as any
    } as any);
  }, [trackEvent]);

  return {
    trackIconView,
    trackIconClick,
    trackIconHover,
    trackCelebration,
    trackThemeChange
  };
};

export default AnalyticsDashboard;
