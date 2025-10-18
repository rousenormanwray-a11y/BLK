import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Warning, XCircle, Info, TrendUp, TrendDown, Activity, ChartLine, EyeSlash, Eye, Cpu, Gear } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

interface PerformanceMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  threshold: {
    warning: number;
    critical: number;
  };
  timestamp: number;
}

interface IconUsageMetric {
  iconType: string;
  variant: string;
  usageCount: number;
  loadTime: number;
  errorCount: number;
  lastUsed: number;
}

interface PerformanceContextType {
  metrics: PerformanceMetric[];
  iconUsage: IconUsageMetric[];
  isMonitoring: boolean;
  startMonitoring: () => void;
  stopMonitoring: () => void;
  addMetric: (metric: Omit<PerformanceMetric, 'id' | 'timestamp'>) => void;
  trackIconUsage: (iconType: string, variant: string, loadTime: number, error?: boolean) => void;
  getPerformanceReport: () => any;
}

const PerformanceContext = createContext<PerformanceContextType | undefined>(undefined);

export const PerformanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [iconUsage, setIconUsage] = useState<IconUsageMetric[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [monitoringInterval, setMonitoringInterval] = useState<NodeJS.Timeout | null>(null);

  const startMonitoring = useCallback(() => {
    if (isMonitoring) return;
    
    setIsMonitoring(true);
    
    const interval = setInterval(() => {
      // Simulate performance metrics collection
      const newMetrics: PerformanceMetric[] = [
        {
          id: `memory-${Date.now()}`,
          name: 'Cpu Usage',
          value: Math.random() * 100,
          unit: 'MB',
          trend: Math.random() > 0.5 ? 'up' : 'down',
          threshold: { warning: 80, critical: 95 },
          timestamp: Date.now()
        },
        {
          id: `cpu-${Date.now()}`,
          name: 'CPU Usage',
          value: Math.random() * 100,
          unit: '%',
          trend: Math.random() > 0.5 ? 'up' : 'down',
          threshold: { warning: 70, critical: 90 },
          timestamp: Date.now()
        },
        {
          id: `load-${Date.now()}`,
          name: 'Load Time',
          value: Math.random() * 2000,
          unit: 'ms',
          trend: Math.random() > 0.5 ? 'up' : 'down',
          threshold: { warning: 1000, critical: 2000 },
          timestamp: Date.now()
        }
      ];

      setMetrics(prev => [...prev.slice(-50), ...newMetrics]);
    }, 5000);

    setMonitoringInterval(interval);
  }, [isMonitoring]);

  const stopMonitoring = useCallback(() => {
    if (monitoringInterval) {
      clearInterval(monitoringInterval);
      setMonitoringInterval(null);
    }
    setIsMonitoring(false);
  }, [monitoringInterval]);

  const addMetric = useCallback((metric: Omit<PerformanceMetric, 'id' | 'timestamp'>) => {
    const newMetric: PerformanceMetric = {
      ...metric,
      id: `${metric.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      timestamp: Date.now()
    };
    setMetrics(prev => [...prev.slice(-50), newMetric]);
  }, []);

  const trackIconUsage = useCallback((iconType: string, variant: string, loadTime: number, error = false) => {
    setIconUsage(prev => {
      const existing = prev.find(usage => usage.iconType === iconType && usage.variant === variant);
      if (existing) {
        return prev.map(usage => 
          usage.iconType === iconType && usage.variant === variant
            ? {
                ...usage,
                usageCount: usage.usageCount + 1,
                loadTime: (usage.loadTime + loadTime) / 2, // Average load time
                errorCount: error ? usage.errorCount + 1 : usage.errorCount,
                lastUsed: Date.now()
              }
            : usage
        );
      } else {
        return [...prev, {
          iconType,
          variant,
          usageCount: 1,
          loadTime,
          errorCount: error ? 1 : 0,
          lastUsed: Date.now()
        }];
      }
    });
  }, []);

  const getPerformanceReport = useCallback(() => {
    const totalIcons = iconUsage.reduce((sum, usage) => sum + usage.usageCount, 0);
    const averageLoadTime = iconUsage.reduce((sum, usage) => sum + usage.loadTime, 0) / iconUsage.length || 0;
    const totalErrors = iconUsage.reduce((sum, usage) => sum + usage.errorCount, 0);
    const errorRate = totalIcons > 0 ? (totalErrors / totalIcons) * 100 : 0;

    return {
      totalIcons,
      averageLoadTime,
      totalErrors,
      errorRate,
      mostUsedIcon: iconUsage.reduce((max, usage) => 
        usage.usageCount > max.usageCount ? usage : max, 
        { usageCount: 0, iconType: '', variant: '' }
      ),
      performanceScore: Math.max(0, 100 - errorRate - (averageLoadTime / 100))
    };
  }, [iconUsage]);

  useEffect(() => {
    return () => {
      if (monitoringInterval) {
        clearInterval(monitoringInterval);
      }
    };
  }, [monitoringInterval]);

  return (
    <PerformanceContext.Provider value={{
      metrics,
      iconUsage,
      isMonitoring,
      startMonitoring,
      stopMonitoring,
      addMetric,
      trackIconUsage,
      getPerformanceReport
    }}>
      {children}
    </PerformanceContext.Provider>
  );
};

export const usePerformanceMonitoring = () => {
  const context = useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformanceMonitoring must be used within a PerformanceProvider');
  }
  return context;
};

// Performance Dashboard Component
export const PerformanceDashboard: React.FC = () => {
  const { 
    metrics, 
    iconUsage, 
    isMonitoring, 
    startMonitoring, 
    stopMonitoring, 
    getPerformanceReport 
  } = usePerformanceMonitoring();

  const report = getPerformanceReport();

  const getMetricStatus = (metric: PerformanceMetric) => {
    if (metric.value >= metric.threshold.critical) return 'critical';
    if (metric.value >= metric.threshold.warning) return 'warning';
    return 'good';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good': return <CheckCircle size={16} className="text-green-400" />;
      case 'warning': return <Warning size={16} className="text-yellow-400" />;
      case 'critical': return <XCircle size={16} className="text-red-400" />;
      default: return <Info size={16} className="text-blue-400" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendUp size={16} className="text-red-400" />;
      case 'down': return <TrendDown size={16} className="text-green-400" />;
      default: return <Activity size={16} className="text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold font-display flex items-center gap-2">
            <ChartLine size={24} className="text-oneshot-primary" />
            Performance Monitoring
          </h3>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              isMonitoring ? 'bg-green-400/20 text-green-400' : 'bg-gray-400/20 text-gray-400'
            }`}>
              {isMonitoring ? 'Monitoring' : 'Stopped'}
            </span>
            <AnimatedButton
              variant={isMonitoring ? 'danger' : 'primary'}
              onClick={isMonitoring ? stopMonitoring : startMonitoring}
              className="flex items-center gap-2"
            >
              {isMonitoring ? <EyeSlash size={16} /> : <Eye size={16} />}
              {isMonitoring ? 'Stop' : 'Start'} Monitoring
            </AnimatedButton>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{report.totalIcons}</h4>
            <p className="text-sm text-oneshot-text-muted">Total Icons</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-accent">{report.averageLoadTime.toFixed(0)}ms</h4>
            <p className="text-sm text-oneshot-text-muted">Avg Load Time</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{report.totalErrors}</h4>
            <p className="text-sm text-oneshot-text-muted">Total Errors</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-accent">{report.performanceScore.toFixed(1)}</h4>
            <p className="text-sm text-oneshot-text-muted">Performance Score</p>
          </div>
        </div>
      </GlassCard>

      {/* Real-time Metrics */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Activity size={24} className="text-oneshot-accent" />
          Real-time Metrics
        </h3>
        <div className="space-y-3">
          {metrics.slice(-10).map((metric) => {
            const status = getMetricStatus(metric);
            return (
              <motion.div
                key={metric.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-3 rounded-lg border ${
                  status === 'critical' ? 'border-red-400/30 bg-red-400/10' :
                  status === 'warning' ? 'border-yellow-400/30 bg-yellow-400/10' :
                  'border-green-400/30 bg-green-400/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(status)}
                    <span className="font-medium text-oneshot-text">{metric.name}</span>
                    {getTrendIcon(metric.trend)}
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-oneshot-text">
                      {metric.value.toFixed(1)}{metric.unit}
                    </span>
                    <p className="text-xs text-oneshot-text-muted">
                      {new Date(metric.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </GlassCard>

      {/* Icon Usage Statistics */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Cpu size={24} className="text-oneshot-primary" />
          Icon Usage Statistics
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-oneshot-border-light">
                <th className="text-left p-2 font-medium">Icon Type</th>
                <th className="text-left p-2 font-medium">Variant</th>
                <th className="text-left p-2 font-medium">Usage Count</th>
                <th className="text-left p-2 font-medium">Avg Load Time</th>
                <th className="text-left p-2 font-medium">Errors</th>
                <th className="text-left p-2 font-medium">Last Used</th>
              </tr>
            </thead>
            <tbody>
              {iconUsage.map((usage, index) => (
                <tr key={index} className="border-b border-oneshot-border-light/50">
                  <td className="p-2 font-mono text-oneshot-primary">{usage.iconType}</td>
                  <td className="p-2 font-mono text-oneshot-accent">{usage.variant}</td>
                  <td className="p-2 text-oneshot-text">{usage.usageCount}</td>
                  <td className="p-2 text-oneshot-text">{usage.loadTime.toFixed(0)}ms</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      usage.errorCount > 0 ? 'bg-red-400/20 text-red-400' : 'bg-green-400/20 text-green-400'
                    }`}>
                      {usage.errorCount}
                    </span>
                  </td>
                  <td className="p-2 text-oneshot-text-muted">
                    {new Date(usage.lastUsed).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Performance Recommendations */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Gear size={24} className="text-oneshot-accent" />
          Performance Recommendations
        </h3>
        <div className="space-y-3">
          {[
            {
              condition: report.errorRate > 5,
              message: 'High error rate detected. Consider implementing better error handling.',
              severity: 'high'
            },
            {
              condition: report.averageLoadTime > 1000,
              message: 'Slow load times detected. Consider implementing lazy loading.',
              severity: 'medium'
            },
            {
              condition: report.performanceScore < 80,
              message: 'Performance score is below optimal. Review and optimize icon usage.',
              severity: 'medium'
            },
            {
              condition: iconUsage.length > 50,
              message: 'Many icon variants in use. Consider consolidating similar variants.',
              severity: 'low'
            }
          ].map((recommendation, index) => (
            recommendation.condition && (
              <div key={index} className={`p-3 rounded-lg border ${
                recommendation.severity === 'high' ? 'border-red-400/30 bg-red-400/10' :
                recommendation.severity === 'medium' ? 'border-yellow-400/30 bg-yellow-400/10' :
                'border-blue-400/30 bg-blue-400/10'
              }`}>
                <div className="flex items-center gap-2">
                  {recommendation.severity === 'high' ? (
                    <XCircle size={16} className="text-red-400" />
                  ) : recommendation.severity === 'medium' ? (
                    <Warning size={16} className="text-yellow-400" />
                  ) : (
                    <Info size={16} className="text-blue-400" />
                  )}
                  <span className="text-sm text-oneshot-text">{recommendation.message}</span>
                </div>
              </div>
            )
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

// Performance Hook for Components
export const usePerformanceTracking = () => {
  const { trackIconUsage } = usePerformanceMonitoring();

  const trackIconLoad = useCallback((iconType: string, variant: string, loadTime: number, error = false) => {
    trackIconUsage(iconType, variant, loadTime, error);
  }, [trackIconUsage]);

  return { trackIconLoad };
};

export default PerformanceDashboard;
