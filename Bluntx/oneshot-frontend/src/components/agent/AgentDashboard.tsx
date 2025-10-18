import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';

interface Booking {
  id: string;
  user: string;
  venue: string;
  table: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  amount: number;
  paymentStatus: 'paid' | 'pending' | 'failed';
}

interface Payment {
  id: string;
  user: string;
  amount: number;
  type: 'booking' | 'challenge' | 'withdrawal';
  status: 'completed' | 'pending' | 'failed';
  timestamp: string;
  method: string;
}

interface VenueStats {
  totalBookings: number;
  todayBookings: number;
  totalRevenue: number;
  todayRevenue: number;
  activeTables: number;
  totalTables: number;
  commissionEarned: number;
  pendingPayments: number;
}

const AgentDashboard: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'payments' | 'venues' | 'reports'>('dashboard');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showBulkBooking, setShowBulkBooking] = useState(false);

  // Fetch agent bookings
  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['agentBookings', selectedDate],
    queryFn: () => apiService.getBookings(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch agent payments
  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ['agentPayments'],
    queryFn: () => apiService.getAgentPayments(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch venue stats
  const { data: venueStats, isLoading: statsLoading } = useQuery({
    queryKey: ['agentVenueStats'],
    queryFn: () => apiService.getAgentVenueStats(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Handle booking actions
  const updateBookingMutation = useMutation({
    mutationFn: ({ bookingId, action }: { bookingId: string; action: string }) => 
      apiService.updateBooking(bookingId, { status: action }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agentBookings'] });
    },
  });

  const handleBookingAction = (bookingId: string, action: string) => {
    updateBookingMutation.mutate({ bookingId, action });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-NG');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'completed':
      case 'paid':
        return 'bg-green-500/20 text-green-400';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'cancelled':
      case 'failed':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const handleBulkBooking = () => {
    setShowBulkBooking(true);
  };

  const handlePaymentAction = (paymentId: string, action: string) => {
    console.log(`Payment action: ${action} on payment ${paymentId}`);
    // Implement payment actions (approve, reject, etc.)
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      {/* Header */}
      <div className="bg-oneshot-card border-b border-oneshot-primary/20 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-oneshot-accent">🎯 Agent Dashboard</h1>
            <p className="text-oneshot-text-muted">Venue Management & Operations</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-oneshot-text-muted">Agent</div>
              <div className="font-bold">{user?.nickname || 'Agent'}</div>
            </div>
            <div className="w-10 h-10 bg-oneshot-accent rounded-full flex items-center justify-center">
              <span className="text-oneshot-bg font-bold">🎯</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Navigation Tabs */}
        <div className="flex bg-oneshot-card rounded-lg p-1 mb-6 overflow-x-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'bookings', label: 'Bookings', icon: '📅' },
            { id: 'payments', label: 'Payments', icon: '💳' },
            { id: 'venues', label: 'Venues', icon: '🏢' },
            { id: 'reports', label: 'Reports', icon: '📈' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md font-bold text-sm transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-oneshot-accent text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-accent/10'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-accent/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-oneshot-accent">{venueStats.todayBookings}</div>
                    <div className="text-sm text-oneshot-text-muted">Today's Bookings</div>
                  </div>
                  <div className="text-3xl">📅</div>
                </div>
                <div className="mt-2 text-xs text-green-400">+{venueStats.totalBookings} total</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-accent/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-green-400">{formatCurrency(venueStats.todayRevenue)}</div>
                    <div className="text-sm text-oneshot-text-muted">Today's Revenue</div>
                  </div>
                  <div className="text-3xl">💰</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">+{formatCurrency(venueStats.totalRevenue)} total</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-accent/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-blue-400">{venueStats.activeTables}/{venueStats.totalTables}</div>
                    <div className="text-sm text-oneshot-text-muted">Active Tables</div>
                  </div>
                  <div className="text-3xl">🎱</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">{Math.round((venueStats.activeTables/venueStats.totalTables)*100)}% utilization</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-accent/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-purple-400">{formatCurrency(venueStats.commissionEarned)}</div>
                    <div className="text-sm text-oneshot-text-muted">Commission Earned</div>
                  </div>
                  <div className="text-3xl">💎</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">{venueStats.pendingPayments} pending</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-accent/20">
                <h3 className="text-lg font-bold mb-4">🚀 Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleBulkBooking}
                    className="p-3 bg-oneshot-accent/10 border border-oneshot-accent/20 rounded-lg hover:bg-oneshot-accent/20 transition-colors"
                  >
                    <div className="text-2xl mb-2">📅</div>
                    <div className="text-sm font-medium">Bulk Booking</div>
                  </button>
                  <button className="p-3 bg-oneshot-accent/10 border border-oneshot-accent/20 rounded-lg hover:bg-oneshot-accent/20 transition-colors">
                    <div className="text-2xl mb-2">💰</div>
                    <div className="text-sm font-medium">Process Payment</div>
                  </button>
                  <button className="p-3 bg-oneshot-accent/10 border border-oneshot-accent/20 rounded-lg hover:bg-oneshot-accent/20 transition-colors">
                    <div className="text-2xl mb-2">📊</div>
                    <div className="text-sm font-medium">View Reports</div>
                  </button>
                  <button className="p-3 bg-oneshot-accent/10 border border-oneshot-accent/20 rounded-lg hover:bg-oneshot-accent/20 transition-colors">
                    <div className="text-2xl mb-2">🏢</div>
                    <div className="text-sm font-medium">Manage Venues</div>
                  </button>
                </div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-accent/20">
                <h3 className="text-lg font-bold mb-4">📈 Today's Performance</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Booking Conversion Rate</span>
                    <span className="font-bold text-green-400">85%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Average Booking Value</span>
                    <span className="font-bold text-oneshot-accent">{formatCurrency(7500)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Customer Satisfaction</span>
                    <span className="font-bold text-blue-400">4.8/5</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Revenue per Table</span>
                    <span className="font-bold text-purple-400">{formatCurrency(5625)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-oneshot-card p-4 rounded-lg border border-oneshot-accent/20">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-accent focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <select className="p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-accent focus:outline-none">
                    <option>All Status</option>
                    <option>Confirmed</option>
                    <option>Pending</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                  <button
                    onClick={handleBulkBooking}
                    className="px-4 py-3 bg-oneshot-accent text-oneshot-bg rounded-lg font-bold hover:bg-orange-400 transition-colors"
                  >
                    Bulk Booking
                  </button>
                </div>
              </div>
            </div>

            {/* Bookings List */}
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div key={booking.id} className="bg-oneshot-card p-4 rounded-lg border border-oneshot-accent/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-oneshot-accent/20 rounded-full flex items-center justify-center">
                        <span className="text-oneshot-accent font-bold">🎱</span>
                      </div>
                      <div>
                        <div className="font-medium">{booking.user}</div>
                        <div className="text-sm text-oneshot-text-muted">{booking.venue} - {booking.table}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-oneshot-accent">{formatCurrency(booking.amount)}</div>
                      <div className="text-sm text-oneshot-text-muted">{booking.startTime} - {booking.endTime}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(booking.status)}`}>
                        {booking.status.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(booking.paymentStatus)}`}>
                        {booking.paymentStatus.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 bg-oneshot-accent/10 text-oneshot-accent rounded text-sm font-medium hover:bg-oneshot-accent/20 transition-colors">
                        View Details
                      </button>
                      {booking.status === 'pending' && (
                        <button className="px-3 py-1 bg-green-500/10 text-green-400 rounded text-sm font-medium hover:bg-green-500/20 transition-colors">
                          Confirm
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            {/* Payment Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-oneshot-card p-4 rounded-lg border border-oneshot-accent/20 text-center">
                <div className="text-2xl font-bold text-green-400">{formatCurrency(45000)}</div>
                <div className="text-sm text-oneshot-text-muted">Completed Today</div>
              </div>
              <div className="bg-oneshot-card p-4 rounded-lg border border-oneshot-accent/20 text-center">
                <div className="text-2xl font-bold text-yellow-400">{formatCurrency(15000)}</div>
                <div className="text-sm text-oneshot-text-muted">Pending</div>
              </div>
              <div className="bg-oneshot-card p-4 rounded-lg border border-oneshot-accent/20 text-center">
                <div className="text-2xl font-bold text-red-400">{formatCurrency(5000)}</div>
                <div className="text-sm text-oneshot-text-muted">Failed</div>
              </div>
            </div>

            {/* Payments List */}
            <div className="space-y-4">
              {payments.map((payment) => (
                <div key={payment.id} className="bg-oneshot-card p-4 rounded-lg border border-oneshot-accent/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-oneshot-accent/20 rounded-full flex items-center justify-center">
                        <span className="text-oneshot-accent font-bold">💳</span>
                      </div>
                      <div>
                        <div className="font-medium">{payment.user}</div>
                        <div className="text-sm text-oneshot-text-muted">{payment.type} via {payment.method}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-oneshot-accent">{formatCurrency(payment.amount)}</div>
                      <div className="text-sm text-oneshot-text-muted">{formatDate(payment.timestamp)}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(payment.status)}`}>
                      {payment.status.toUpperCase()}
                    </span>
                    <div className="flex space-x-2">
                      {payment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handlePaymentAction(payment.id, 'approve')}
                            className="px-3 py-1 bg-green-500/10 text-green-400 rounded text-sm font-medium hover:bg-green-500/20 transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handlePaymentAction(payment.id, 'reject')}
                            className="px-3 py-1 bg-red-500/10 text-red-400 rounded text-sm font-medium hover:bg-red-500/20 transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button className="px-3 py-1 bg-oneshot-accent/10 text-oneshot-accent rounded text-sm font-medium hover:bg-oneshot-accent/20 transition-colors">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Other tabs placeholder */}
        {activeTab === 'venues' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-accent/20 text-center">
            <div className="text-6xl mb-4">🏢</div>
            <h3 className="text-xl font-bold mb-2">Venue Management</h3>
            <p className="text-oneshot-text-muted">Manage venue details, tables, and settings</p>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-accent/20 text-center">
            <div className="text-6xl mb-4">📈</div>
            <h3 className="text-xl font-bold mb-2">Reports & Analytics</h3>
            <p className="text-oneshot-text-muted">Generate detailed reports and analytics</p>
          </div>
        )}
      </div>

      {/* Bulk Booking Modal */}
      {showBulkBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-oneshot-card rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Bulk Booking</h3>
              <button
                onClick={() => setShowBulkBooking(false)}
                className="text-oneshot-text-muted hover:text-oneshot-text"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Select Venue</label>
                <select className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-accent focus:outline-none">
                  <option>Lagos Pool Hall</option>
                  <option>Abuja Billiards Center</option>
                  <option>Port Harcourt Pool Club</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Number of Tables</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-accent focus:outline-none"
                  placeholder="Enter number of tables"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Duration (hours)</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-accent focus:outline-none"
                  placeholder="Enter duration"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowBulkBooking(false)}
                className="flex-1 bg-oneshot-text-muted/20 text-oneshot-text-muted py-2 rounded font-bold hover:bg-oneshot-text-muted/30 transition-colors"
              >
                Cancel
              </button>
              <button className="flex-1 bg-oneshot-accent text-oneshot-bg py-2 rounded font-bold hover:bg-orange-400 transition-colors">
                Create Bookings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;