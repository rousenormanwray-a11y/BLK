import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, ChartBar, CheckCircle, Gear, Play, Trophy, UserCircle, XCircle, Clock, Question, Buildings, Money, Timer, Globe, Sun } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  website?: string;
  description: string;
  total_tables: number;
  hourly_rate: number;
  amenities: string[];
  images: string[];
  operating_hours: {
    [key: string]: {
      open: string;
      close: string;
      is_closed: boolean;
    };
  };
  status: 'active' | 'inactive' | 'pending_approval';
  created_at: string;
  updated_at: string;
}

interface VenueStats {
  total_bookings: number;
  total_revenue: number;
  active_bookings: number;
  pending_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  average_booking_duration: number;
  peak_hours: Array<{
    hour: number;
    booking_count: number;
  }>;
  popular_days: Array<{
    day: string;
    booking_count: number;
  }>;
  revenue_by_month: Array<{
    month: string;
    revenue: number;
  }>;
  table_utilization: Array<{
    table_number: number;
    utilization_percentage: number;
  }>;
}

interface Booking {
  id: string;
  user_id: string;
  venue_id: string;
  table_number: number;
  booking_date: string;
  start_time: string;
  end_time: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  created_at: string;
  user: {
    id: string;
    nickname: string;
    avatar?: string;
    phone: string;
  };
}

const VenueOwnerDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'analytics' | 'settings'>('overview');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'>('all');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('today');
  const queryClient = useQueryClient();

  // Fetch venue information
  const { data: venue, isLoading: venueLoading } = useQuery({
    queryKey: ['venue-owner-venue'],
    queryFn: () => apiService.get('/venue-owner/venue'),
    select: (response) => response.data?.venue
  });

  // Fetch venue statistics
  const { data: venueStats, isLoading: statsLoading } = useQuery({
    queryKey: ['venue-owner-stats', dateRange],
    queryFn: () => apiService.get(`/venue-owner/stats?date_range=${dateRange}`),
    select: (response) => response.data?.stats
  });

  // Fetch bookings
  const { data: bookings, isLoading: bookingsLoading, refetch: refetchBookings } = useQuery({
    queryKey: ['venue-owner-bookings', filterStatus, dateRange],
    queryFn: () => apiService.get(`/venue-owner/bookings?status=${filterStatus}&date_range=${dateRange}`),
    select: (response) => response.data?.bookings || []
  });

  // Update booking status
  const updateBookingStatusMutation = useMutation({
    mutationFn: (data: { bookingId: string; status: string; reason?: string }) => 
      apiService.put(`/venue-owner/bookings/${data.bookingId}/status`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-owner-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['venue-owner-stats'] });
      setSelectedBooking(null);
    }
  });

  // Update venue information
  const updateVenueMutation = useMutation({
    mutationFn: (venueData: Partial<Venue>) => apiService.put('/venue-owner/venue', venueData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-owner-venue'] });
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-400';
      case 'confirmed': return 'text-blue-400';
      case 'in_progress': return 'text-purple-400';
      case 'completed': return 'text-green-400';
      case 'cancelled': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return Clock;
      case 'confirmed': return CheckCircle;
      case 'in_progress': return Play;
      case 'completed': return Trophy;
      case 'cancelled': return XCircle;
      default: return Question;
    }
  };

  const renderStatsCard = (title: string, value: string | number, icon: React.ComponentType<any>, color: string = 'text-white', subtitle?: string) => (
    <GlassCard className="p-6 text-center">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
        {React.createElement(icon, { className: "w-6 h-6 text-white" })}
      </div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-oneshot-text-muted">{title}</div>
      {subtitle && <div className="text-xs text-oneshot-text-muted mt-1">{subtitle}</div>}
    </GlassCard>
  );

  const renderBookingCard = (booking: Booking) => {
    const StatusIcon = getStatusIcon(booking.status);
    const statusColor = getStatusColor(booking.status);
    
    return (
      <GlassCard key={booking.id} className="p-4 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedBooking(booking)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-6 h-6 ${statusColor}`} />
            <div>
              <h4 className="font-semibold text-white">
                Table {booking.table_number} - {booking.user.nickname}
              </h4>
              <p className="text-sm text-oneshot-text-muted">
                {formatDate(booking.booking_date)} • {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
              </p>
              <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                <span>{formatCurrency(booking.total_amount)}</span>
                <span>{booking.user.phone}</span>
                <span>{formatDate(booking.created_at)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={booking.status === 'completed' ? 'success' : booking.status === 'cancelled' ? 'danger' : 'neutral'}
              className="text-xs"
            >
              {booking.status}
            </PremiumBadge>
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderBookingDetailModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <GlassCard className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Booking Details</h3>
            <AnimatedButton
              variant="secondary"
              onClick={() => setSelectedBooking(null)}
            >
              <XCircle className="w-4 h-4" />
            </AnimatedButton>
          </div>
          
          {selectedBooking && (
            <div className="space-y-6">
              {/* Booking Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Booking Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Table:</span>
                      <span className="text-white">#{selectedBooking.table_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Date:</span>
                      <span className="text-white">{formatDate(selectedBooking.booking_date)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Time:</span>
                      <span className="text-white">{formatTime(selectedBooking.start_time)} - {formatTime(selectedBooking.end_time)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Amount:</span>
                      <span className="text-white">{formatCurrency(selectedBooking.total_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Status:</span>
                      <span className={`${getStatusColor(selectedBooking.status)}`}>
                        {selectedBooking.status}
                      </span>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Customer Information</h4>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                      {selectedBooking.user.avatar ? (
                        <img 
                          src={selectedBooking.user.avatar} 
                          alt={selectedBooking.user.nickname}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <UserCircle className="w-8 h-8 text-white" />
                      )}
                    </div>
                    <div>
                      <h5 className="font-semibold text-white">{selectedBooking.user.nickname}</h5>
                      <p className="text-sm text-oneshot-text-muted">{selectedBooking.user.phone}</p>
                    </div>
                  </div>
                </GlassCard>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3">
                {selectedBooking.status === 'pending' && (
                  <>
                    <AnimatedButton
                      variant="success"
                      onClick={() => updateBookingStatusMutation.mutate({
                        bookingId: selectedBooking.id,
                        status: 'confirmed'
                      })}
                      disabled={updateBookingStatusMutation.isPending}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Confirm Booking
                    </AnimatedButton>
                    
                    <AnimatedButton
                      variant="danger"
                      onClick={() => updateBookingStatusMutation.mutate({
                        bookingId: selectedBooking.id,
                        status: 'cancelled',
                        reason: 'Cancelled by venue'
                      })}
                      disabled={updateBookingStatusMutation.isPending}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Cancel Booking
                    </AnimatedButton>
                  </>
                )}
                
                {selectedBooking.status === 'confirmed' && (
                  <AnimatedButton
                    variant="primary"
                    onClick={() => updateBookingStatusMutation.mutate({
                      bookingId: selectedBooking.id,
                      status: 'in_progress'
                    })}
                    disabled={updateBookingStatusMutation.isPending}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start Session
                  </AnimatedButton>
                )}
                
                {selectedBooking.status === 'in_progress' && (
                  <AnimatedButton
                    variant="success"
                    onClick={() => updateBookingStatusMutation.mutate({
                      bookingId: selectedBooking.id,
                      status: 'completed'
                    })}
                    disabled={updateBookingStatusMutation.isPending}
                  >
                    <Trophy className="w-4 h-4 mr-2" />
                    Complete Session
                  </AnimatedButton>
                )}
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );

  if (venueLoading) {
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
              <h1 className="text-3xl font-bold text-white mb-2">Venue Owner Dashboard</h1>
              <p className="text-oneshot-text-muted">Manage your venue and track performance</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{venue?.name || 'Your Venue'}</div>
                <div className="text-sm text-oneshot-text-muted">Venue Name</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{venue?.total_tables || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Total Tables</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'overview', label: 'Overview', icon: Buildings },
            { key: 'bookings', label: 'Bookings', icon: Calendar },
            { key: 'analytics', label: 'Analytics', icon: ChartBar },
            { key: 'settings', label: 'Gear', icon: Gear }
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
              <h3 className="text-lg font-semibold text-white mb-4">Venue Overview</h3>
              {venueStats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {renderStatsCard(
                    'Total Bookings',
                    venueStats.total_bookings,
                    Calendar,
                    'text-blue-400'
                  )}
                  
                  {renderStatsCard(
                    'Total Revenue',
                    formatCurrency(venueStats.total_revenue),
                    Money,
                    'text-green-400'
                  )}
                  
                  {renderStatsCard(
                    'Active Bookings',
                    venueStats.active_bookings,
                    Play,
                    'text-purple-400'
                  )}
                  
                  {renderStatsCard(
                    'Pending Bookings',
                    venueStats.pending_bookings,
                    Clock,
                    'text-yellow-400'
                  )}
                  
                  {renderStatsCard(
                    'Completed Bookings',
                    venueStats.completed_bookings,
                    Trophy,
                    'text-green-400'
                  )}
                  
                  {renderStatsCard(
                    'Cancelled Bookings',
                    venueStats.cancelled_bookings,
                    XCircle,
                    'text-red-400'
                  )}
                  
                  {renderStatsCard(
                    'Avg Duration',
                    `${venueStats.average_booking_duration}h`,
                    Timer,
                    'text-orange-400'
                  )}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Buildings className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Statistics Available</h4>
                  <p className="text-oneshot-text-muted">Venue statistics will appear here once bookings are made.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'bookings' && (
            <div>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                {/* Status Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'all', label: 'All', icon: Globe },
                    { key: 'pending', label: 'Pending', icon: Clock },
                    { key: 'confirmed', label: 'Confirmed', icon: CheckCircle },
                    { key: 'in_progress', label: 'In Progress', icon: Play },
                    { key: 'completed', label: 'Completed', icon: Trophy },
                    { key: 'cancelled', label: 'Cancelled', icon: XCircle }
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

              {/* Bookings List */}
              <div className="space-y-4">
                {bookings && bookings.length > 0 ? (
                  bookings.map(renderBookingCard)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <Calendar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Bookings Found</h4>
                    <p className="text-oneshot-text-muted">No bookings match your current filters.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Venue Analytics</h3>
              {statsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : venueStats ? (
                <div className="space-y-6">
                  {/* Peak Hours */}
                  <GlassCard className="p-6">
                    <h4 className="text-lg font-semibold text-white mb-4">Peak Hours</h4>
                    <div className="space-y-3">
                      {venueStats.peak_hours.map((hour: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-oneshot-text-muted">{hour.hour}:00</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-32 bg-oneshot-card rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full"
                                style={{ width: `${(hour.booking_count / Math.max(...venueStats.peak_hours.map((h: any) => h.booking_count))) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-white font-semibold w-8 text-right">{hour.booking_count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>

                  {/* Popular Days */}
                  <GlassCard className="p-6">
                    <h4 className="text-lg font-semibold text-white mb-4">Popular Days</h4>
                    <div className="space-y-3">
                      {venueStats.popular_days.map((day: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-oneshot-text-muted capitalize">{day.day}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-32 bg-oneshot-card rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full"
                                style={{ width: `${(day.booking_count / Math.max(...venueStats.popular_days.map((d: any) => d.booking_count))) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-white font-semibold w-8 text-right">{day.booking_count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>

                  {/* Table Utilization */}
                  <GlassCard className="p-6">
                    <h4 className="text-lg font-semibold text-white mb-4">Table Utilization</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {venueStats.table_utilization.map((table: any, index: number) => (
                        <div key={index} className="text-center">
                          <div className="text-lg font-semibold text-white">Table {table.table_number}</div>
                          <div className="text-sm text-oneshot-text-muted">{table.utilization_percentage}% utilized</div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Analytics Available</h4>
                  <p className="text-oneshot-text-muted">Analytics will appear here once you have booking data.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Venue Gear</h3>
              <GlassCard className="p-8 text-center">
                <Gear className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-white mb-2">Gear Coming Soon</h4>
                <p className="text-oneshot-text-muted">Venue settings and configuration will be available in a future update.</p>
              </GlassCard>
            </div>
          )}
        </div>

        {/* Booking Detail Modal */}
        {selectedBooking && renderBookingDetailModal()}
      </div>
    </div>
  );
};

export default VenueOwnerDashboard;

