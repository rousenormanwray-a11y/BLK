import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChartBar, Clock, Download, MagnifyingGlass, UserCircle, XCircle, CheckCircle, Warning, Question, User, Target, Trophy, Calendar, Money, Database, Activity, Globe, Sun, Users, WarningCircle } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface ActivityLog {
  id: string;
  user_id?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details: string;
  ip_address: string;
  user_agent: string;
  status: 'success' | 'error' | 'warning';
  created_at: string;
  user?: {
    id: string;
    nickname: string;
    avatar?: string;
    role: string;
  };
  metadata?: {
    [key: string]: any;
  };
}

interface ActivityStats {
  total_activities: number;
  activities_today: number;
  unique_users: number;
  error_count: number;
  top_actions: Array<{
    action: string;
    count: number;
  }>;
  activities_by_hour: Array<{
    hour: number;
    count: number;
  }>;
  activities_by_status: Array<{
    status: string;
    count: number;
  }>;
}

const ActivityLogs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'logs' | 'stats' | 'export'>('logs');
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'success' | 'error' | 'warning'>('all');
  const [filterResource, setFilterResource] = useState<'all' | 'user' | 'challenge' | 'tournament' | 'booking' | 'wallet' | 'system'>('all');
  const [filterUser, setFilterUser] = useState('');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  // Fetch activity logs
  const { data: activityLogs, isLoading: logsLoading, refetch: refetchLogs } = useQuery({
    queryKey: ['activity-logs', filterStatus, filterResource, filterUser, dateRange, searchQuery],
    queryFn: () => apiService.get(`/admin/activity-logs?status=${filterStatus}&resource=${filterResource}&user=${filterUser}&date_range=${dateRange}&search=${searchQuery}`),
    select: (response) => response.data?.logs || []
  });

  // Fetch activity statistics
  const { data: activityStats, isLoading: statsLoading } = useQuery({
    queryKey: ['activity-stats', dateRange],
    queryFn: () => apiService.get(`/admin/activity-logs/stats?date_range=${dateRange}`),
    select: (response) => response.data?.stats
  });

  // Export activity logs
  const exportLogsMutation = useMutation({
    mutationFn: (format: 'json' | 'csv') => apiService.get(`/admin/activity-logs/export?format=${format}&status=${filterStatus}&resource=${filterResource}&user=${filterUser}&date_range=${dateRange}&search=${searchQuery}`),
    onSuccess: (response, format) => {
      const blob = new Blob([response.data], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `activity-logs-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  });

  // Clear old logs
  const clearOldLogsMutation = useMutation({
    mutationFn: (days: number) => apiService.delete(`/admin/activity-logs/clear?days=${days}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-logs'] });
      queryClient.invalidateQueries({ queryKey: ['activity-stats'] });
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-400';
      case 'error': return 'text-red-400';
      case 'warning': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return CheckCircle;
      case 'error': return XCircle;
      case 'warning': return Warning;
      default: return Question;
    }
  };

  const getResourceIcon = (resourceType: string) => {
    switch (resourceType) {
      case 'user': return User;
      case 'challenge': return Target;
      case 'tournament': return Trophy;
      case 'booking': return Calendar;
      case 'wallet': return Money;
      case 'system': return Database;
      default: return Activity;
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes('create') || action.includes('add')) return 'text-green-400';
    if (action.includes('update') || action.includes('edit')) return 'text-blue-400';
    if (action.includes('delete') || action.includes('remove')) return 'text-red-400';
    if (action.includes('login') || action.includes('auth')) return 'text-purple-400';
    return 'text-gray-400';
  };

  const renderLogCard = (log: ActivityLog) => {
    const StatusIcon = getStatusIcon(log.status);
    const ResourceIcon = getResourceIcon(log.resource_type);
    const statusColor = getStatusColor(log.status);
    const actionColor = getActionColor(log.action);
    
    return (
      <GlassCard key={log.id} className="p-4 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedLog(log)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-5 h-5 ${statusColor}`} />
            <ResourceIcon className="w-4 h-4 text-oneshot-text-muted" />
            <div>
              <h4 className="font-semibold text-white">{log.action}</h4>
              <p className="text-sm text-oneshot-text-muted">{log.details}</p>
              <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                <span>{formatDate(log.created_at)}</span>
                <span>{formatTime(log.created_at)}</span>
                {log.user && <span>@{log.user.nickname}</span>}
                <span className={actionColor}>{log.resource_type}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={log.status === 'success' ? 'success' : log.status === 'error' ? 'danger' : 'warning'}
              className="text-xs"
            >
              {log.status}
            </PremiumBadge>
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderStatsCard = (title: string, value: string | number, icon: React.ComponentType<any>, color: string = 'text-white') => (
    <GlassCard className="p-6 text-center">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
        {React.createElement(icon, { className: "w-6 h-6 text-white" })}
      </div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-oneshot-text-muted">{title}</div>
    </GlassCard>
  );

  const renderLogDetailModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <GlassCard className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Activity Log Details</h3>
            <AnimatedButton
              variant="secondary"
              onClick={() => setSelectedLog(null)}
            >
              <XCircle className="w-4 h-4" />
            </AnimatedButton>
          </div>
          
          {selectedLog && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Activity Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Action:</span>
                      <span className="text-white">{selectedLog.action}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Resource:</span>
                      <span className="text-white">{selectedLog.resource_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Status:</span>
                      <span className={`${getStatusColor(selectedLog.status)}`}>
                        {selectedLog.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Timestamp:</span>
                      <span className="text-white">{formatDate(selectedLog.created_at)} {formatTime(selectedLog.created_at)}</span>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">User Information</h4>
                  {selectedLog.user ? (
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                        {selectedLog.user.avatar ? (
                          <img 
                            src={selectedLog.user.avatar} 
                            alt={selectedLog.user.nickname}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <UserCircle className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div>
                        <h5 className="font-semibold text-white">{selectedLog.user.nickname}</h5>
                        <p className="text-sm text-oneshot-text-muted">{selectedLog.user.role}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-oneshot-text-muted">System Activity</p>
                  )}
                </GlassCard>
              </div>

              {/* Details */}
              <GlassCard className="p-4">
                <h4 className="font-semibold text-white mb-3">Activity Details</h4>
                <p className="text-white bg-oneshot-card p-3 rounded-lg">
                  {selectedLog.details}
                </p>
              </GlassCard>

              {/* Technical Details */}
              <GlassCard className="p-4">
                <h4 className="font-semibold text-white mb-3">Technical Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">IP Address:</span>
                    <span className="text-white">{selectedLog.ip_address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-oneshot-text-muted">User Agent:</span>
                    <span className="text-white text-xs break-all">{selectedLog.user_agent}</span>
                  </div>
                  {selectedLog.resource_id && (
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Resource ID:</span>
                      <span className="text-white">{selectedLog.resource_id}</span>
                    </div>
                  )}
                </div>
              </GlassCard>

              {/* Metadata */}
              {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Additional Metadata</h4>
                  <pre className="text-sm text-oneshot-text-muted bg-oneshot-card p-3 rounded-lg overflow-x-auto">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </GlassCard>
              )}
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );

  if (logsLoading) {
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
              <h1 className="text-3xl font-bold text-white mb-2">Activity Logs</h1>
              <p className="text-oneshot-text-muted">Monitor system activities and user actions</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{activityLogs?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Total Logs</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{activityStats?.activities_today || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Today</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'logs', label: 'Activity Logs', icon: Clock },
            { key: 'stats', label: 'Statistics', icon: ChartBar },
            { key: 'export', label: 'Export', icon: Download }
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
          {activeTab === 'logs' && (
            <div>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                {/* Status Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'all', label: 'All', icon: Globe },
                    { key: 'success', label: 'Success', icon: CheckCircle },
                    { key: 'error', label: 'Error', icon: XCircle },
                    { key: 'warning', label: 'Warning', icon: Warning }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setFilterStatus(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        filterStatus === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>

                {/* Resource Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'all', label: 'All Resources', icon: Globe },
                    { key: 'user', label: 'Users', icon: User },
                    { key: 'challenge', label: 'Challenges', icon: Target },
                    { key: 'tournament', label: 'Tournaments', icon: Trophy },
                    { key: 'booking', label: 'Bookings', icon: Calendar },
                    { key: 'wallet', label: 'Wallet', icon: Money },
                    { key: 'system', label: 'System', icon: Database }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setFilterResource(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        filterResource === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>

                {/* Date Range Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'today', label: 'Today', icon: Sun },
                    { key: 'week', label: 'Week', icon: Calendar },
                    { key: 'month', label: 'Month', icon: Calendar },
                    { key: 'all', label: 'All Time', icon: Clock }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setDateRange(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        dateRange === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-oneshot-text-muted" />
                  <input
                    type="text"
                    placeholder="Search activity logs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  />
                </div>
              </div>

              {/* Logs List */}
              <div className="space-y-4">
                {activityLogs && activityLogs.length > 0 ? (
                  activityLogs.map(renderLogCard)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <Clock className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Activity Logs</h4>
                    <p className="text-oneshot-text-muted">No activity logs match your current filters.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Activity Statistics</h3>
              {statsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : activityStats ? (
                <div className="space-y-6">
                  {/* Overview Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {renderStatsCard('Total Activities', activityStats.total_activities, Activity)}
                    {renderStatsCard('Today', activityStats.activities_today, Calendar)}
                    {renderStatsCard('Unique Users', activityStats.unique_users, Users)}
                    {renderStatsCard('Errors', activityStats.error_count, Warning, 'text-red-400')}
                  </div>

                  {/* Top Actions */}
                  <GlassCard className="p-6">
                    <h4 className="text-lg font-semibold text-white mb-4">Top Actions</h4>
                    <div className="space-y-3">
                      {activityStats.top_actions.map((action: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-oneshot-text-muted">{action.action}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 bg-oneshot-card rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full"
                                style={{ width: `${(action.count / Math.max(...activityStats.top_actions.map((a: any) => a.count))) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-white font-semibold w-8 text-right">{action.count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Statistics Available</h4>
                  <p className="text-oneshot-text-muted">Activity statistics will appear here once logs are generated.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'export' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Export Activity Logs</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-6">
                  <div className="text-center">
                    <Download className="w-12 h-12 text-oneshot-primary mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">Export as JSON</h4>
                    <p className="text-oneshot-text-muted mb-4">Download activity logs in JSON format for technical analysis.</p>
                    <AnimatedButton
                      variant="primary"
                      onClick={() => exportLogsMutation.mutate('json')}
                      disabled={exportLogsMutation.isPending}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export JSON
                    </AnimatedButton>
                  </div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="text-center">
                    <Download className="w-12 h-12 text-oneshot-accent mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">Export as CSV</h4>
                    <p className="text-oneshot-text-muted mb-4">Download activity logs in CSV format for spreadsheet analysis.</p>
                    <AnimatedButton
                      variant="secondary"
                      onClick={() => exportLogsMutation.mutate('csv')}
                      disabled={exportLogsMutation.isPending}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export CSV
                    </AnimatedButton>
                  </div>
                </GlassCard>
              </div>
            </div>
          )}
        </div>

        {/* Log Detail Modal */}
        {selectedLog && renderLogDetailModal()}
      </div>
    </div>
  );
};

export default ActivityLogs;
