import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PageTransition,
  PremiumVenueIcon,
  PremiumAvatarIcon
} from '../ui';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Clock } from 'phosphor-react';

interface Booking {
  id: string;
  user_id: string;
  venue_id: string;
  table_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration: number;
  player_count: number;
  total_amount: number;
  status: 'confirmed' | 'cancelled' | 'checked_in' | 'completed';
  qr_code: string;
  checkin_time?: string;
  checkout_time?: string;
  venue_name: string;
  venue_address: string;
  table_number: string;
  user_nickname: string;
  created_at: string;
  updated_at: string;
}

const Bookings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  // Fetch bookings from API
  const { data: bookingsData, isLoading, error } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => apiService.getBookings(),
  });

  const bookings: Booking[] = bookingsData?.data || [];

  // Filter bookings based on active tab
  const filteredBookings = bookings.filter(booking => {
    const bookingDate = new Date(booking.booking_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (activeTab === 'upcoming') {
      return bookingDate >= today && booking.status !== 'cancelled' && booking.status !== 'completed';
    } else {
      return bookingDate < today || booking.status === 'cancelled' || booking.status === 'completed';
    }
  });

  // Cancel booking mutation
  const cancelBookingMutation = useMutation({
    mutationFn: (bookingId: string) => apiService.cancelBooking(bookingId),
    onSuccess: () => {
      showSuccess('Booking cancelled successfully!');
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to cancel booking');
    }
  });

  // Check in mutation
  const checkinMutation = useMutation({
    mutationFn: (bookingId: string) => apiService.checkinBooking(bookingId),
    onSuccess: () => {
      showSuccess('Checked in successfully!');
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to check in');
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      case 'checked_in': return 'bg-blue-500';
      case 'completed': return 'bg-oneshot-text-muted';
      default: return 'bg-oneshot-text-muted';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return '✅';
      case 'cancelled': return '❌';
      case 'checked_in': return '🎯';
      case 'completed': return '🏆';
      default: return '❓';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeString: string) => {
    return timeString.slice(0, 5); // Remove seconds
  };

  const handleCancelBooking = (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      cancelBookingMutation.mutate(bookingId);
    }
  };

  const handleCheckin = (bookingId: string) => {
    checkinMutation.mutate(bookingId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-oneshot-primary"></div>
            <span className="ml-3">Loading bookings...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
        <div className="max-w-md mx-auto">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">❌</div>
            <h3 className="text-xl font-bold mb-2">Error Loading Bookings</h3>
            <p className="text-oneshot-text-muted">Please try again later</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Enhanced Header */}
          <motion.div 
            className="mb-6 lg:mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center space-x-4 mb-4 lg:mb-0">
                <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
                  <PremiumVenueIcon size={24} variant="premium" />
                </div>
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold font-headline text-gradient">
                    My Bookings
                  </h1>
                  <p className="text-oneshot-text-muted lg:text-lg font-body">Manage your table reservations</p>
                </div>
              </div>
            {/* Desktop Quick Book Button */}
            <div className="mt-4 lg:mt-0">
              <AnimatedButton 
                onClick={() => setShowCreateModal(true)}
                variant="primary"
                size="lg"
                className="w-full lg:w-auto"
              >
                🎯 Book a Table Now
              </AnimatedButton>
            </div>
          </div>
        </motion.div>

        {/* Mobile Quick Book Button */}
        <div className="mb-6 lg:hidden">
          <AnimatedButton 
            onClick={() => setShowCreateModal(true)}
            variant="primary"
            size="lg"
            className="w-full"
          >
            🎯 Book a Table Now
          </AnimatedButton>
        </div>

        {/* Tab Navigation */}
        <GlassCard className="flex p-1 mb-6 lg:mb-8">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex-1 py-2 px-4 lg:py-3 lg:px-6 rounded-md font-bold transition-colors ${
              activeTab === 'upcoming'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            <span className="block lg:inline">Upcoming</span>
            <span className="ml-1 lg:ml-2 text-sm lg:text-base">
              ({bookings.filter(b => {
                const bookingDate = new Date(b.booking_date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return bookingDate >= today && b.status !== 'cancelled' && b.status !== 'completed';
              }).length})
            </span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 px-4 lg:py-3 lg:px-6 rounded-md font-bold transition-colors ${
              activeTab === 'history'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'text-oneshot-text-muted hover:text-oneshot-text'
            }`}
          >
            <span className="block lg:inline">History</span>
            <span className="ml-1 lg:ml-2 text-sm lg:text-base">
              ({bookings.filter(b => {
                const bookingDate = new Date(b.booking_date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return bookingDate < today || b.status === 'cancelled' || b.status === 'completed';
              }).length})
            </span>
          </button>
        </GlassCard>

        {/* Enhanced Bookings List */}
        <motion.div 
          className="space-y-4 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-6 lg:space-y-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {filteredBookings.map((booking, index) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <GlassCard className="p-4 lg:p-6 hover:shadow-glass-hover transition-all duration-300 hover:-translate-y-1 group">
                <div className="flex items-start justify-between mb-3 lg:mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <PremiumVenueIcon size={16} variant="pool-hall" />
                      <h3 className="font-bold text-lg lg:text-xl font-display">{booking.venue_name}</h3>
                    </div>
                    <div className="flex items-center space-x-2 mb-1">
                      <Calendar className="w-4 h-4 text-oneshot-text-muted" />
                      <p className="text-oneshot-text-muted lg:text-base font-body">
                        {formatDate(booking.booking_date)} at {formatTime(booking.start_time)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <PremiumAvatarIcon size={16} variant="gradient" />
                      <p className="text-oneshot-text-muted text-sm lg:text-base font-body">
                        Table {booking.table_number} • {booking.venue_address}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <span className="text-lg lg:text-xl">{getStatusIcon(booking.status)}</span>
                    <span className={`px-2 py-1 rounded-full text-xs lg:text-sm font-bold text-white ${getStatusColor(booking.status)}`}>
                      {booking.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 lg:grid-cols-4 lg:gap-6">
                  <div className="text-center p-3 bg-oneshot-bg/50 rounded-lg group-hover:bg-oneshot-primary/10 transition-colors">
                    <Clock className="w-5 h-5 text-oneshot-primary mx-auto mb-1" />
                    <div className="text-xl lg:text-2xl font-bold text-oneshot-primary font-mono">{booking.duration}h</div>
                    <div className="text-xs lg:text-sm text-oneshot-text-muted font-body">Duration</div>
                  </div>
                  <div className="text-center p-3 bg-oneshot-bg/50 rounded-lg group-hover:bg-oneshot-accent/10 transition-colors">
                    <PremiumAvatarIcon size={20} variant="ankara" />
                    <div className="text-xl lg:text-2xl font-bold text-oneshot-accent font-mono">{booking.player_count}</div>
                    <div className="text-xs lg:text-sm text-oneshot-text-muted font-body">Players</div>
                  </div>
                  <div className="text-center p-3 bg-oneshot-bg/50 rounded-lg group-hover:bg-green-400/10 transition-colors lg:block hidden">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 mx-auto mb-1 font-bold text-lg sm:text-xl">₦</div>
                    <div className="text-xl lg:text-2xl font-bold text-green-400 font-mono">{booking.total_amount.toLocaleString()}</div>
                    <div className="text-xs lg:text-sm text-oneshot-text-muted font-body">Total Cost</div>
                  </div>
                  <div className="text-center p-3 bg-oneshot-bg/50 rounded-lg group-hover:bg-blue-400/10 transition-colors lg:block hidden">
                    <div className="w-5 h-5 text-blue-400 mx-auto mb-1 font-bold">#</div>
                    <div className="text-xl lg:text-2xl font-bold text-blue-400 font-mono">{booking.table_number}</div>
                    <div className="text-xs lg:text-sm text-oneshot-text-muted font-body">Table</div>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4 lg:hidden">
                  <div className="text-lg font-bold text-oneshot-primary font-mono">
                    ₦{booking.total_amount.toLocaleString()}
                  </div>
                  {activeTab === 'upcoming' && booking.status === 'confirmed' && (
                    <div className="flex space-x-2">
                      <AnimatedButton
                        onClick={() => handleCheckin(booking.id)}
                        disabled={checkinMutation.isPending}
                        variant="success"
                        size="sm"
                        icon="check"
                        loading={checkinMutation.isPending}
                      >
                        Check In
                      </AnimatedButton>
                      <AnimatedButton
                        onClick={() => handleCancelBooking(booking.id)}
                        disabled={cancelBookingMutation.isPending}
                        variant="danger"
                        size="sm"
                        icon="x"
                        loading={cancelBookingMutation.isPending}
                      >
                        Cancel
                      </AnimatedButton>
                    </div>
                  )}
                </div>

                {/* Enhanced Desktop Action Buttons */}
                {activeTab === 'upcoming' && booking.status === 'confirmed' && (
                  <div className="hidden lg:flex lg:space-x-3 lg:mt-4">
                    <AnimatedButton
                      onClick={() => handleCheckin(booking.id)}
                      disabled={checkinMutation.isPending}
                      variant="success"
                      size="md"
                      icon="check"
                      loading={checkinMutation.isPending}
                      className="flex-1"
                    >
                      Check In
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleCancelBooking(booking.id)}
                      disabled={cancelBookingMutation.isPending}
                      variant="danger"
                      size="md"
                      icon="x"
                      loading={cancelBookingMutation.isPending}
                      className="flex-1"
                    >
                      Cancel
                    </AnimatedButton>
                  </div>
                )}

                {activeTab === 'upcoming' && booking.status === 'confirmed' && (
                  <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 mt-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-sm font-medium text-green-400 font-body">
                        Ready to play! Check in at the table when you arrive.
                      </span>
                    </div>
                  </div>
                )}

                {booking.status === 'checked_in' && (
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 mt-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-blue-400" />
                      <span className="text-sm font-medium text-blue-400 font-body">
                        You're checked in! Enjoy your game.
                      </span>
                    </div>
                  </div>
                )}

                {booking.qr_code && (
                  <div className="mt-3 p-3 bg-oneshot-bg rounded-lg">
                    <div className="text-center">
                      <div className="text-xs text-oneshot-text-muted mb-1 font-body">QR Code</div>
                      <div className="font-mono text-sm">{booking.qr_code}</div>
                    </div>
                  </div>
                )}
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>

        {/* Empty State */}
        {filteredBookings.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-bold mb-2">No {activeTab} bookings</h3>
            <p className="text-oneshot-text-muted mb-6">
              {activeTab === 'upcoming' 
                ? "You don't have any upcoming bookings. Book a table to get started!"
                : "Your booking history will appear here."
              }
            </p>
            {activeTab === 'upcoming' && (
              <button 
                onClick={() => setShowCreateModal(true)}
                className="bg-oneshot-primary text-oneshot-bg px-6 py-3 rounded font-bold"
              >
                Book Your First Table
              </button>
            )}
          </div>
        )}

        {/* Help Section */}
        <div className="mt-8 p-4 bg-oneshot-accent/10 rounded-lg">
          <h4 className="font-bold mb-2">💡 Booking Tips</h4>
          <ul className="text-sm text-oneshot-text-muted space-y-1">
            <li>• Book tables at least 1 hour in advance</li>
            <li>• Cancellations are free up to 30 minutes before</li>
            <li>• Bring your phone for check-in at the table</li>
            <li>• Late arrivals may forfeit your booking</li>
          </ul>
        </div>

        {/* Create Booking Modal */}
        {showCreateModal && (
          <CreateBookingModal 
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              setShowCreateModal(false);
              queryClient.invalidateQueries({ queryKey: ['bookings'] });
            }}
          />
        )}
      </div>
    </div>
    </PageTransition>
  );
};

// Create Booking Modal Component
interface CreateBookingModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CreateBookingModal: React.FC<CreateBookingModalProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    venue_id: '',
    table_id: '',
    booking_date: '',
    start_time: '',
    duration: '1',
    player_count: '1'
  });
  const [venues, setVenues] = useState([]);
  const [tables, setTables] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { showSuccess, showError } = useFeedback();

  // Fetch venues
  React.useEffect(() => {
    const fetchVenues = async () => {
      try {
        const response = await apiService.getVenues();
        setVenues(response.data);
      } catch (error) {
        console.error('Failed to fetch venues:', error);
      }
    };
    fetchVenues();
  }, []);

  // Fetch tables when venue and date are selected
  React.useEffect(() => {
    if (formData.venue_id && formData.booking_date) {
      const fetchTables = async () => {
        try {
          const response = await apiService.getVenueTables(formData.venue_id);
          setTables(response.data);
        } catch (error) {
          console.error('Failed to fetch tables:', error);
        }
      };
      fetchTables();
    }
  }, [formData.venue_id, formData.booking_date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await apiService.createBooking({
        venue_id: formData.venue_id,
        table_id: formData.table_id,
        booking_date: formData.booking_date,
        start_time: formData.start_time,
        duration: parseInt(formData.duration),
        player_count: parseInt(formData.player_count)
      });

      showSuccess('Booking created successfully!');
      onSuccess();
    } catch (error: any) {
      showError(error instanceof Error ? error.message : 'Failed to create booking');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <GlassCard className="p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">Book a Table</h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 bg-oneshot-bg rounded-full flex items-center justify-center hover:bg-oneshot-primary/20 transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Venue</label>
            <select
              value={formData.venue_id}
              onChange={(e) => setFormData({...formData, venue_id: e.target.value, table_id: ''})}
              className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg focus:border-oneshot-primary focus:outline-none"
              required
            >
              <option value="">Select a venue</option>
              {venues.map((venue: any) => (
                <option key={venue.id} value={venue.id}>
                  {venue.name} - ₦{venue.hourly_rate}/hour
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Date</label>
            <input
              type="date"
              value={formData.booking_date}
              onChange={(e) => setFormData({...formData, booking_date: e.target.value, table_id: ''})}
              min={new Date().toISOString().split('T')[0]}
              className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg focus:border-oneshot-primary focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Table</label>
            <select
              value={formData.table_id}
              onChange={(e) => setFormData({...formData, table_id: e.target.value})}
              className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg focus:border-oneshot-primary focus:outline-none"
              required
              disabled={!formData.venue_id || !formData.booking_date}
            >
              <option value="">Select a table</option>
              {tables.map((table: any) => (
                <option key={table.id} value={table.id} disabled={!table.is_available}>
                  Table {table.table_number} {!table.is_available ? '(Unavailable)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Start Time</label>
            <input
              type="time"
              value={formData.start_time}
              onChange={(e) => setFormData({...formData, start_time: e.target.value})}
              className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg focus:border-oneshot-primary focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Duration (hours)</label>
            <select
              value={formData.duration}
              onChange={(e) => setFormData({...formData, duration: e.target.value})}
              className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg focus:border-oneshot-primary focus:outline-none"
              required
            >
              <option value="1">1 hour</option>
              <option value="2">2 hours</option>
              <option value="3">3 hours</option>
              <option value="4">4 hours</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Number of Players</label>
            <select
              value={formData.player_count}
              onChange={(e) => setFormData({...formData, player_count: e.target.value})}
              className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg focus:border-oneshot-primary focus:outline-none"
              required
            >
              <option value="1">1 player</option>
              <option value="2">2 players</option>
              <option value="3">3 players</option>
              <option value="4">4 players</option>
            </select>
          </div>

          <div className="flex space-x-3 pt-4">
            <AnimatedButton
              type="button"
              onClick={onClose}
              variant="secondary"
              size="md"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton
              type="submit"
              disabled={isLoading}
              variant="primary"
              size="md"
              className="flex-1"
            >
              {isLoading ? 'Booking...' : 'Book Table'}
            </AnimatedButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
};

export default Bookings;