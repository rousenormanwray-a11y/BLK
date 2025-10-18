// @ts-nocheck
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowClockwise, Calendar, ChartBar, Clock, Download, Eye, MapPin, Target, Trash, Trophy, XCircle, Sun, Globe, Buildings } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface LocationHistoryEntry {
  id: string;
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
  country: string;
  venue_name?: string;
  venue_id?: string;
  activity_type: 'checkin' | 'booking' | 'challenge' | 'tournament' | 'visit' | 'passive';
  timestamp: string;
  duration_minutes?: number;
  is_shared: boolean;
  shared_with: string[];
  accuracy: number;
  battery_level?: number;
  network_type?: string;
  metadata?: {
    challenge_id?: string;
    tournament_id?: string;
    booking_id?: string;
    opponent_id?: string;
    score?: number;
    result?: 'win' | 'loss' | 'draw';
  };
}

interface LocationHistoryStats {
  total_entries: number;
  total_time_spent: number;
  unique_locations: number;
  most_visited_venue: {
    name: string;
    visits: number;
    total_time: number;
  };
  activity_breakdown: {
    checkin: number;
    booking: number;
    challenge: number;
    tournament: number;
    visit: number;
    passive: number;
  };
  time_breakdown: {
    morning: number;
    afternoon: number;
    evening: number;
    night: number;
  };
  weekly_pattern: {
    monday: number;
    tuesday: number;
    wednesday: number;
    thursday: number;
    friday: number;
    saturday: number;
    sunday: number;
  };
}

const LocationHistory: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'map' | 'stats' | 'export'>('timeline');
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month' | 'all'>('week');
  const [activityFilter, setActivityFilter] = useState<'all' | 'checkin' | 'booking' | 'challenge' | 'tournament' | 'visit' | 'passive'>('all');
  const [selectedEntry, setSelectedEntry] = useState<LocationHistoryEntry | null>(null);
  const queryClient = useQueryClient();

  // Fetch location history
  const { data: locationHistory, isLoading: historyLoading, refetch: refetchHistory } = useQuery({
    queryKey: ['location-history', timeFilter, activityFilter],
    queryFn: () => apiService.get(`/location/history?period=${timeFilter}&activity=${activityFilter}`),
    select: (data: any) => data.data?.history || []
  });

  // Fetch location history statistics
  const { data: historyStats, isLoading: statsLoading } = useQuery({
    queryKey: ['location-history-stats', timeFilter],
    queryFn: () => apiService.get(`/location/history/stats?period=${timeFilter}`),
    select: (data: any) => data.data?.stats
  });

  // Delete location history entry
  const deleteEntryMutation = useMutation({
    mutationFn: (entryId: string) => apiService.delete(`/location/history/${entryId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['location-history'] });
      queryClient.invalidateQueries({ queryKey: ['location-history-stats'] });
    }
  });

  // Clear location history
  const clearHistoryMutation = useMutation({
    mutationFn: () => apiService.delete('/location/history/clear'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['location-history'] });
      queryClient.invalidateQueries({ queryKey: ['location-history-stats'] });
    }
  });

  // Export location history
  const exportHistoryMutation = useMutation({
    mutationFn: (format: 'json' | 'csv') => apiService.get(`/location/history/export?format=${format}`),
    onSuccess: (data, format) => {
      const blob = new Blob([data.data || data], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `location-history-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'checkin': return <MapPin className="w-4 h-4 text-blue-400" />;
      case 'booking': return <Calendar className="w-4 h-4 text-green-400" />;
      case 'challenge': return <Target className="w-4 h-4 text-purple-400" />;
      case 'tournament': return <Trophy className="w-4 h-4 text-yellow-400" />;
      case 'visit': return <Eye className="w-4 h-4 text-orange-400" />;
      case 'passive': return <Clock className="w-4 h-4 text-gray-400" />;
      default: return <MapPin className="w-4 h-4 text-gray-400" />;
    }
  };

  const getActivityColor = (activityType: string) => {
    switch (activityType) {
      case 'checkin': return 'bg-blue-500';
      case 'booking': return 'bg-green-500';
      case 'challenge': return 'bg-purple-500';
      case 'tournament': return 'bg-yellow-500';
      case 'visit': return 'bg-orange-500';
      case 'passive': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getTimeOfDay = (timestamp: string) => {
    const hour = new Date(timestamp).getHours();
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 18) return 'afternoon';
    if (hour >= 18 && hour < 22) return 'evening';
    return 'night';
  };

  const getDayOfWeek = (timestamp: string) => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date(timestamp).getDay()];
  };

  const renderTimelineEntry = (entry: LocationHistoryEntry, index: number) => (
    <div key={entry.id} className="relative">
      {/* Timeline line */}
      {index < (locationHistory?.length || 0) - 1 && (
        <div className="absolute left-6 top-12 w-0.5 h-16 bg-oneshot-border"></div>
      )}
      
      <GlassCard className="p-4 ml-12 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedEntry(entry)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-full ${getActivityColor(entry.activity_type)} flex items-center justify-center`}>
              {getActivityIcon(entry.activity_type)}
            </div>
            <div>
              <h4 className="font-semibold text-white">
                {entry.venue_name || entry.address}
              </h4>
              <p className="text-sm text-oneshot-text-muted">
                {entry.city}, {entry.state}
              </p>
              <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                <span>{formatDate(entry.timestamp)}</span>
                <span>{formatTime(entry.timestamp)}</span>
                {entry.duration_minutes && (
                  <span>Duration: {formatDuration(entry.duration_minutes)}</span>
                )}
                <span>Accuracy: {entry.accuracy}m</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {entry.is_shared && (
              <PremiumBadge variant="success" className="text-xs">
                Shared
              </PremiumBadge>
            )}
            
            <AnimatedButton
              variant="danger"
              onClick={() => {
                deleteEntryMutation.mutate(entry.id);
              }}
              className="px-2 py-1 text-xs"
              disabled={deleteEntryMutation.isPending}
            >
              <Trash className="w-3 h-3" />
            </AnimatedButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderStatsCard = (title: string, value: string | number, icon: React.ComponentType<any>, color: string = 'text-white') => (
    <GlassCard className="p-6 text-center">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
        {React.createElement(icon, { className: "w-6 h-6 text-white" })}
      </div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-oneshot-text-muted">{title}</div>
    </GlassCard>
  );

  if (historyLoading) {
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
              <h1 className="text-3xl font-bold text-white mb-2">Location History</h1>
              <p className="text-oneshot-text-muted">Track and manage your location history</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{locationHistory?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Total Entries</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{historyStats?.unique_locations || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Unique Locations</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          {/* Time Filter */}
          <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
            {[
              { key: 'today', label: 'Today', icon: Sun },
              { key: 'week', label: 'Week', icon: Calendar },
              { key: 'month', label: 'Month', icon: Calendar },
              { key: 'all', label: 'All Time', icon: Clock }
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setTimeFilter(filter.key as any)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                  timeFilter === filter.key
                    ? 'bg-oneshot-primary text-black font-semibold'
                    : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                }`}
              >
                <filter.icon className="w-4 h-4" />
                <span>{filter.label}</span>
              </button>
            ))}
          </div>

          {/* Activity Filter */}
          <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
            {[
              { key: 'all', label: 'All Activities', icon: Globe },
              { key: 'checkin', label: 'Check-ins', icon: MapPin },
              { key: 'booking', label: 'Bookings', icon: Calendar },
              { key: 'challenge', label: 'Challenges', icon: Target },
              { key: 'tournament', label: 'Tournaments', icon: Trophy },
              { key: 'visit', label: 'Visits', icon: Eye },
              { key: 'passive', label: 'Passive', icon: Clock }
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setActivityFilter(filter.key as any)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                  activityFilter === filter.key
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

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'timeline', label: 'Timeline', icon: Clock },
            { key: 'map', label: 'Map View', icon: MapPin },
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
          {activeTab === 'timeline' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Location Timeline</h3>
                <div className="flex items-center space-x-2">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => refetchHistory()}
                    className="px-3 py-1 text-sm"
                  >
                    <ArrowClockwise className="w-4 h-4 mr-1" />
                    Refresh
                  </AnimatedButton>
                  
                  <AnimatedButton
                    variant="danger"
                    onClick={() => clearHistoryMutation.mutate()}
                    className="px-3 py-1 text-sm"
                    disabled={clearHistoryMutation.isPending}
                  >
                    <Trash className="w-4 h-4 mr-1" />
                    Clear All
                  </AnimatedButton>
                </div>
              </div>
              
              {locationHistory && locationHistory.length > 0 ? (
                <div className="space-y-4">
                  {locationHistory.map((entry: any, index: number) => renderTimelineEntry(entry, index))}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Clock className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Location History</h4>
                  <p className="text-oneshot-text-muted">Your location history will appear here once you start using location features.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'map' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Map View</h3>
              <GlassCard className="p-8 text-center">
                <MapPin className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-white mb-2">Map View Coming Soon</h4>
                <p className="text-oneshot-text-muted">Interactive map view will be available in a future update.</p>
              </GlassCard>
            </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Location Statistics</h3>
              {statsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : historyStats ? (
                <div className="space-y-6">
                  {/* Overview Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {renderStatsCard('Total Entries', historyStats.total_entries, Clock)}
                    {renderStatsCard('Total Time', formatDuration(historyStats.total_time_spent), Clock)}
                    {renderStatsCard('Unique Locations', historyStats.unique_locations, MapPin)}
                    {renderStatsCard('Most Visited', historyStats.most_visited_venue.visits, Buildings)}
                  </div>

                  {/* Activity Breakdown */}
                  <GlassCard className="p-6">
                    <h4 className="text-lg font-semibold text-white mb-4">Activity Breakdown</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {Object.entries(historyStats.activity_breakdown).map(([activity, count]: [string, any]) => (
                        <div key={activity} className="flex items-center justify-between">
                          <span className="text-oneshot-text-muted capitalize">{activity}</span>
                          <span className="text-white font-semibold">{String(count)}</span>
                        </div>
                      ))}
                    </div>
                  </GlassCard>

                  {/* Time Patterns */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <GlassCard className="p-6">
                      <h4 className="text-lg font-semibold text-white mb-4">Time of Day</h4>
                      <div className="space-y-3">
                        {Object.entries(historyStats.time_breakdown).map(([time, count]: [string, any]) => (
                          <div key={time} className="flex items-center justify-between">
                            <span className="text-oneshot-text-muted capitalize">{time}</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-20 bg-oneshot-card rounded-full h-2">
                                <div 
                                  className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full"
                                  style={{ width: `${(Number(count) / Math.max(...Object.values(historyStats.time_breakdown).map(v => Number(v)))) * 100}%` }}
                                ></div>
                              </div>
                              <span className="text-white font-semibold w-8 text-right">{String(count)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </GlassCard>

                    <GlassCard className="p-6">
                      <h4 className="text-lg font-semibold text-white mb-4">Day of Week</h4>
                      <div className="space-y-3">
                        {Object.entries(historyStats.weekly_pattern).map(([day, count]: [string, any]) => (
                          <div key={day} className="flex items-center justify-between">
                            <span className="text-oneshot-text-muted capitalize">{day}</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-20 bg-oneshot-card rounded-full h-2">
                                <div 
                                  className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full"
                                  style={{ width: `${(Number(count) / Math.max(...Object.values(historyStats.weekly_pattern).map(v => Number(v)))) * 100}%` }}
                                ></div>
                              </div>
                              <span className="text-white font-semibold w-8 text-right">{String(count)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </GlassCard>
                  </div>
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Statistics Available</h4>
                  <p className="text-oneshot-text-muted">Location statistics will appear here once you start using location features.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'export' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Export Location Data</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-6">
                  <div className="text-center">
                    <Download className="w-12 h-12 text-oneshot-primary mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">Export as JSON</h4>
                    <p className="text-oneshot-text-muted mb-4">Download your location history in JSON format for technical analysis.</p>
                    <AnimatedButton
                      variant="primary"
                      onClick={() => exportHistoryMutation.mutate('json')}
                      disabled={exportHistoryMutation.isPending}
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
                    <p className="text-oneshot-text-muted mb-4">Download your location history in CSV format for spreadsheet analysis.</p>
                    <AnimatedButton
                      variant="secondary"
                      onClick={() => exportHistoryMutation.mutate('csv')}
                      disabled={exportHistoryMutation.isPending}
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

        {/* Entry Detail Modal */}
        {selectedEntry && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <GlassCard className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-white">Location Details</h3>
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setSelectedEntry(null)}
                  >
                    <XCircle className="w-4 h-4" />
                  </AnimatedButton>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-white mb-2">Location</h4>
                    <p className="text-oneshot-text-muted">{selectedEntry.address}</p>
                    <p className="text-oneshot-text-muted">{selectedEntry.city}, {selectedEntry.state}, {selectedEntry.country}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-white mb-2">Activity</h4>
                    <div className="flex items-center space-x-2">
                      {getActivityIcon(selectedEntry.activity_type)}
                      <span className="text-white capitalize">{selectedEntry.activity_type}</span>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-white mb-2">Time</h4>
                    <p className="text-oneshot-text-muted">{formatDate(selectedEntry.timestamp)} at {formatTime(selectedEntry.timestamp)}</p>
                    {selectedEntry.duration_minutes && (
                      <p className="text-oneshot-text-muted">Duration: {formatDuration(selectedEntry.duration_minutes)}</p>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-white mb-2">Technical Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-oneshot-text-muted">Accuracy:</span>
                        <span className="text-white ml-2">{selectedEntry.accuracy}m</span>
                      </div>
                      {selectedEntry.battery_level && (
                        <div>
                          <span className="text-oneshot-text-muted">Battery:</span>
                          <span className="text-white ml-2">{selectedEntry.battery_level}%</span>
                        </div>
                      )}
                      {selectedEntry.network_type && (
                        <div>
                          <span className="text-oneshot-text-muted">Network:</span>
                          <span className="text-white ml-2">{selectedEntry.network_type}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {selectedEntry.metadata && (
                    <div>
                      <h4 className="font-semibold text-white mb-2">Additional Info</h4>
                      <pre className="text-sm text-oneshot-text-muted bg-oneshot-card p-3 rounded-lg overflow-x-auto">
                        {JSON.stringify(selectedEntry.metadata, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationHistory;

