import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Activity, ArrowClockwise, ChartBar, CheckCircle, Trash, Warning, XCircle, Question, Info, Clock, Users, Cpu, HardDrive, Database, Lightning } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  response_time: number;
  error_rate: number;
  active_users: number;
  total_requests: number;
  memory_usage: number;
  cpu_usage: number;
  disk_usage: number;
  database_connections: number;
  cache_hit_rate: number;
  queue_size: number;
  last_updated: string;
}

interface ServiceStatus {
  name: string;
  status: 'online' | 'offline' | 'degraded';
  response_time: number;
  last_check: string;
  uptime: number;
  error_count: number;
}

interface SystemAlert {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  timestamp: string;
  resolved: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface PerformanceMetrics {
  requests_per_minute: number;
  average_response_time: number;
  error_rate: number;
  active_sessions: number;
  memory_usage: number;
  cpu_usage: number;
  database_queries: number;
  cache_performance: number;
}

const SystemHealthMonitor: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'alerts' | 'performance'>('overview');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds
  const queryClient = useQueryClient();

  // Fetch system health
  const { data: systemHealth, isLoading: healthLoading, refetch: refetchHealth } = useQuery({
    queryKey: ['system-health'],
    queryFn: () => apiService.get('/admin/system/health'),
    select: (response) => response.data?.health,
    refetchInterval: autoRefresh ? refreshInterval * 1000 : false
  });

  // Fetch service status
  const { data: services, isLoading: servicesLoading } = useQuery({
    queryKey: ['system-services'],
    queryFn: () => apiService.get('/admin/system/services'),
    select: (response) => response.data?.services || []
  });

  // Fetch system alerts
  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['system-alerts'],
    queryFn: () => apiService.get('/admin/system/alerts'),
    select: (response) => response.data?.alerts || []
  });

  // Fetch performance metrics
  const { data: performance, isLoading: performanceLoading } = useQuery({
    queryKey: ['system-performance'],
    queryFn: () => apiService.get('/admin/system/performance'),
    select: (response) => response.data?.metrics
  });

  // Resolve alert
  const resolveAlertMutation = useMutation({
    mutationFn: (alertId: string) => apiService.post(`/admin/system/alerts/${alertId}/resolve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-alerts'] });
    }
  });

  // Restart service
  const restartServiceMutation = useMutation({
    mutationFn: (serviceName: string) => apiService.post(`/admin/system/services/${serviceName}/restart`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-services'] });
      queryClient.invalidateQueries({ queryKey: ['system-health'] });
    }
  });

  // Clear cache
  const clearCacheMutation = useMutation({
    mutationFn: () => apiService.post('/admin/system/cache/clear'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-health'] });
      queryClient.invalidateQueries({ queryKey: ['system-performance'] });
    }
  });

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  const formatBytes = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online': return 'text-green-400';
      case 'warning':
      case 'degraded': return 'text-yellow-400';
      case 'critical':
      case 'offline': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online': return CheckCircle;
      case 'warning':
      case 'degraded': return Warning;
      case 'critical':
      case 'offline': return XCircle;
      default: return Question;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return XCircle;
      case 'warning': return Warning;
      case 'info': return Info;
      default: return Warning;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-blue-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-orange-400';
      case 'critical': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const renderHealthCard = (title: string, value: string | number, icon: React.ComponentType<any>, color: string = 'text-white', subtitle?: string) => (
    <GlassCard className="p-6 text-center">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
        {React.createElement(icon, { className: "w-6 h-6 text-white" })}
      </div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-oneshot-text-muted">{title}</div>
      {subtitle && <div className="text-xs text-oneshot-text-muted mt-1">{subtitle}</div>}
    </GlassCard>
  );

  const renderServiceCard = (service: ServiceStatus) => {
    const StatusIcon = getStatusIcon(service.status);
    const statusColor = getStatusColor(service.status);
    
    return (
      <GlassCard key={service.name} className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-6 h-6 ${statusColor}`} />
            <div>
              <h4 className="font-semibold text-white">{service.name}</h4>
              <p className="text-sm text-oneshot-text-muted">
                {service.response_time}ms • {formatUptime(service.uptime)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={service.status === 'online' ? 'success' : service.status === 'degraded' ? 'warning' : 'danger'}
              className="text-xs"
            >
              {service.status}
            </PremiumBadge>
            
            <AnimatedButton
              variant="secondary"
              onClick={() => restartServiceMutation.mutate(service.name)}
              className="px-2 py-1 text-xs"
              disabled={restartServiceMutation.isPending}
            >
              <ArrowClockwise className="w-3 h-3" />
            </AnimatedButton>
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderAlertCard = (alert: SystemAlert) => {
    const AlertIcon = getAlertIcon(alert.type);
    const alertColor = getAlertColor(alert.severity);
    
    return (
      <GlassCard key={alert.id} className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertIcon className={`w-6 h-6 ${alertColor}`} />
            <div>
              <h4 className="font-semibold text-white">{alert.message}</h4>
              <p className="text-sm text-oneshot-text-muted">
                {new Date(alert.timestamp).toLocaleString()} • {alert.severity}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={alert.severity === 'critical' ? 'danger' : alert.severity === 'high' ? 'warning' : 'neutral'}
              className="text-xs"
            >
              {alert.severity}
            </PremiumBadge>
            
            {!alert.resolved && (
              <AnimatedButton
                variant="primary"
                onClick={() => resolveAlertMutation.mutate(alert.id)}
                className="px-2 py-1 text-xs"
                disabled={resolveAlertMutation.isPending}
              >
                <CheckCircle className="w-3 h-3" />
              </AnimatedButton>
            )}
          </div>
        </div>
      </GlassCard>
    );
  };

  if (healthLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">System Health Monitor</h1>
              <p className="text-oneshot-text-muted">Real-time system monitoring and health status</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className={`text-2xl font-bold ${getStatusColor(systemHealth?.status || 'unknown')}`}>
                  {systemHealth?.status || 'Unknown'}
                </div>
                <div className="text-sm text-oneshot-text-muted">System Status</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{formatUptime(systemHealth?.uptime || 0)}</div>
                <div className="text-sm text-oneshot-text-muted">Uptime</div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="w-4 h-4 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
              />
              <span className="text-white text-sm">Auto Refresh</span>
            </label>
            
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
              className="px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-white text-sm"
            >
              <option value={10}>10 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={60}>1 minute</option>
              <option value={300}>5 minutes</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <AnimatedButton
              variant="secondary"
              onClick={() => refetchHealth()}
              className="px-3 py-1 text-sm"
            >
              <ArrowClockwise className="w-4 h-4 mr-1" />
              Refresh
            </AnimatedButton>
            
            <AnimatedButton
              variant="secondary"
              onClick={() => clearCacheMutation.mutate()}
              className="px-3 py-1 text-sm"
              disabled={clearCacheMutation.isPending}
            >
              <Trash className="w-4 h-4 mr-1" />
              Clear Cache
            </AnimatedButton>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'overview', label: 'Overview', icon: Activity },
            { key: 'services', label: 'Services', icon: Activity },
            { key: 'alerts', label: 'Alerts', icon: Warning },
            { key: 'performance', label: 'Performance', icon: ChartBar }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">System Overview</h3>
              {systemHealth ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {renderHealthCard(
                    'Response Time',
                    `${systemHealth.response_time}ms`,
                    Clock,
                    systemHealth.response_time < 100 ? 'text-green-400' : systemHealth.response_time < 500 ? 'text-yellow-400' : 'text-red-400'
                  )}
                  
                  {renderHealthCard(
                    'Error Rate',
                    `${systemHealth.error_rate}%`,
                    Warning,
                    systemHealth.error_rate < 1 ? 'text-green-400' : systemHealth.error_rate < 5 ? 'text-yellow-400' : 'text-red-400'
                  )}
                  
                  {renderHealthCard(
                    'Active Users',
                    systemHealth.active_users,
                    Users,
                    'text-blue-400'
                  )}
                  
                  {renderHealthCard(
                    'Total Requests',
                    systemHealth.total_requests.toLocaleString(),
                    Activity,
                    'text-purple-400'
                  )}
                  
                  {renderHealthCard(
                    'Memory Usage',
                    `${systemHealth.memory_usage}%`,
                    Database,
                    systemHealth.memory_usage < 70 ? 'text-green-400' : systemHealth.memory_usage < 90 ? 'text-yellow-400' : 'text-red-400'
                  )}
                  
                  {renderHealthCard(
                    'CPU Usage',
                    `${systemHealth.cpu_usage}%`,
                    Cpu,
                    systemHealth.cpu_usage < 70 ? 'text-green-400' : systemHealth.cpu_usage < 90 ? 'text-yellow-400' : 'text-red-400'
                  )}
                  
                  {renderHealthCard(
                    'Disk Usage',
                    `${systemHealth.disk_usage}%`,
                    HardDrive,
                    systemHealth.disk_usage < 70 ? 'text-green-400' : systemHealth.disk_usage < 90 ? 'text-yellow-400' : 'text-red-400'
                  )}
                  
                  {renderHealthCard(
                    'Cache Hit Rate',
                    `${systemHealth.cache_hit_rate}%`,
                    Lightning,
                    systemHealth.cache_hit_rate > 80 ? 'text-green-400' : systemHealth.cache_hit_rate > 60 ? 'text-yellow-400' : 'text-red-400'
                  )}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Activity className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Health Data</h4>
                  <p className="text-oneshot-text-muted">System health information will appear here once monitoring is enabled.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'services' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Service Status</h3>
              {servicesLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : services && services.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {services.map(renderServiceCard)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Activity className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Services Found</h4>
                  <p className="text-oneshot-text-muted">Service monitoring will appear here once services are configured.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'alerts' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">System Alerts</h3>
              {alertsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : alerts && alerts.length > 0 ? (
                <div className="space-y-4">
                  {alerts.map(renderAlertCard)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Warning className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Alerts</h4>
                  <p className="text-oneshot-text-muted">All systems are running smoothly!</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'performance' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
              {performanceLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : performance ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {renderHealthCard(
                    'Requests/min',
                    performance.requests_per_minute,
                    Activity,
                    'text-blue-400'
                  )}
                  
                  {renderHealthCard(
                    'Avg Response',
                    `${performance.average_response_time}ms`,
                    Clock,
                    performance.average_response_time < 100 ? 'text-green-400' : 'text-yellow-400'
                  )}
                  
                  {renderHealthCard(
                    'Error Rate',
                    `${performance.error_rate}%`,
                    Warning,
                    performance.error_rate < 1 ? 'text-green-400' : 'text-red-400'
                  )}
                  
                  {renderHealthCard(
                    'Active Sessions',
                    performance.active_sessions,
                    Users,
                    'text-purple-400'
                  )}
                  
                  {renderHealthCard(
                    'Memory Usage',
                    `${performance.memory_usage}%`,
                    Database,
                    performance.memory_usage < 70 ? 'text-green-400' : 'text-yellow-400'
                  )}
                  
                  {renderHealthCard(
                    'CPU Usage',
                    `${performance.cpu_usage}%`,
                    Cpu,
                    performance.cpu_usage < 70 ? 'text-green-400' : 'text-yellow-400'
                  )}
                  
                  {renderHealthCard(
                    'DB Queries',
                    performance.database_queries,
                    Database,
                    'text-orange-400'
                  )}
                  
                  {renderHealthCard(
                    'Cache Performance',
                    `${performance.cache_performance}%`,
                    Lightning,
                    performance.cache_performance > 80 ? 'text-green-400' : 'text-yellow-400'
                  )}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Performance Data</h4>
                  <p className="text-oneshot-text-muted">Performance metrics will appear here once monitoring is enabled.</p>
                </GlassCard>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SystemHealthMonitor;

