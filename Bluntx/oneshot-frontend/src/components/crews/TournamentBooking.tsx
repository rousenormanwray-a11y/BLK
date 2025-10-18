import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
// import { PoolIcons } from '../icons/PoolIcons';

interface TournamentBookingProps {
  tournamentId: number;
  tournament: {
    id: number;
    title: string;
    status: string;
    selected_venue_id?: string;
    selected_table_id?: string;
    selected_date?: string;
    start_time?: string;
    end_time?: string;
  };
}

interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  tables: Table[];
}

interface Table {
  id: string;
  name: string;
  type: string;
  capacity: number;
  hourly_rate: number;
  is_available: boolean;
}

interface BookingSlot {
  venue_id: string;
  table_id: string;
  date: string;
  start_time: string;
  end_time: string;
  duration: number;
  total_cost: number;
  is_available: boolean;
}

const TournamentBooking: React.FC<TournamentBookingProps> = ({ tournamentId, tournament }) => {
  const [selectedDate, setSelectedDate] = useState(tournament.selected_date || '');
  const [selectedVenue, setSelectedVenue] = useState(tournament.selected_venue_id || '');
  const [selectedTable, setSelectedTable] = useState(tournament.selected_table_id || '');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<BookingSlot | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch venues
  const { data: venuesData, isLoading: venuesLoading } = useQuery({
    queryKey: ['venues'],
    queryFn: () => apiService.getVenues(),
  });

  // Fetch available time slots for selected venue and date
  const { data: availabilityData, isLoading: availabilityLoading } = useQuery({
    queryKey: ['tournament-availability', selectedVenue, selectedDate],
    queryFn: () => apiService.getTournamentAvailability(selectedVenue, selectedDate),
    enabled: !!selectedVenue && !!selectedDate,
  });

  // Fetch tables for selected venue
  const { data: tablesData, isLoading: tablesLoading } = useQuery({
    queryKey: ['venue-tables', selectedVenue],
    queryFn: () => apiService.getVenueTables(selectedVenue),
    enabled: !!selectedVenue,
  });

  const venues: Venue[] = venuesData?.data || [];
  const tables: Table[] = tablesData?.data || [];
  const availableSlots: BookingSlot[] = availabilityData?.data || [];

  // Book tournament venue mutation
  const bookTournamentVenueMutation = useMutation({
    mutationFn: (bookingData: {
      tournament_id: number;
      venue_id: string;
      table_id: string;
      booking_date: string;
      start_time: string;
      end_time: string;
      duration: number;
      total_cost: number;
    }) => apiService.bookTournamentVenue(bookingData),
    onSuccess: () => {
      showSuccess('Tournament venue booked successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-tournaments'] });
      queryClient.invalidateQueries({ queryKey: ['tournament-availability'] });
      setShowBookingModal(false);
      setSelectedTimeSlot(null);
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to book tournament venue');
    }
  });

  // Cancel tournament booking mutation
  const cancelTournamentBookingMutation = useMutation({
    mutationFn: (bookingId: string) => apiService.cancelTournamentBooking(bookingId),
    onSuccess: () => {
      showSuccess('Tournament booking cancelled successfully!');
      queryClient.invalidateQueries({ queryKey: ['crew-tournaments'] });
      queryClient.invalidateQueries({ queryKey: ['tournament-availability'] });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to cancel tournament booking');
    }
  });

  const handleBookVenue = () => {
    if (!selectedTimeSlot) {
      showError('Please select a time slot');
      return;
    }

    const bookingData = {
      tournament_id: tournamentId,
      venue_id: selectedTimeSlot.venue_id,
      table_id: selectedTimeSlot.table_id,
      booking_date: selectedTimeSlot.date,
      start_time: selectedTimeSlot.start_time,
      end_time: selectedTimeSlot.end_time,
      duration: selectedTimeSlot.duration,
      total_cost: selectedTimeSlot.total_cost,
    };

    bookTournamentVenueMutation.mutate(bookingData);
  };

  const handleCancelBooking = () => {
    if (window.confirm('Are you sure you want to cancel this tournament booking?')) {
      // In a real implementation, you would need to get the booking ID
      // For now, we'll use a placeholder
      cancelTournamentBookingMutation.mutate('booking-id');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'booked': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (timeString: string) => {
    const date = new Date(`2000-01-01T${timeString}`);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tournament Venue Booking</h2>
          <p className="text-gray-600">{tournament.title}</p>
        </div>
        <div className="flex space-x-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            tournament.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
          </span>
        </div>
      </div>

      {/* Current Booking Status */}
      {tournament.selected_venue_id && tournament.selected_date ? (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Current Booking</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Venue Details</h4>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Venue:</span> {venues.find(v => v.id === tournament.selected_venue_id)?.name || 'Unknown'}</p>
                <p><span className="font-medium">Table:</span> {tables.find(t => t.id === tournament.selected_table_id)?.name || 'Unknown'}</p>
                <p><span className="font-medium">Date:</span> {tournament.selected_date ? formatDate(tournament.selected_date) : 'Not set'}</p>
                <p><span className="font-medium">Time:</span> {tournament.start_time ? formatTime(tournament.start_time) : 'Not set'} - {tournament.end_time ? formatTime(tournament.end_time) : 'Not set'}</p>
              </div>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleCancelBooking}
                disabled={cancelTournamentBookingMutation.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {cancelTournamentBookingMutation.isPending ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Book Tournament Venue</h3>
          
          {/* Date Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Venue Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Venue
            </label>
            {venuesLoading ? (
              <div className="animate-pulse bg-gray-200 h-10 rounded-md"></div>
            ) : (
              <select
                value={selectedVenue}
                onChange={(e) => {
                  setSelectedVenue(e.target.value);
                  setSelectedTable('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a venue</option>
                {venues.map((venue) => (
                  <option key={venue.id} value={venue.id}>
                    {venue.name} - {venue.address}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Table Selection */}
          {selectedVenue && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Table
              </label>
              {tablesLoading ? (
                <div className="animate-pulse bg-gray-200 h-10 rounded-md"></div>
              ) : (
                <select
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Choose a table</option>
                  {tables.map((table) => (
                    <option key={table.id} value={table.id}>
                      {table.name} - {table.type} (₦{table.hourly_rate}/hour)
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Available Time Slots */}
          {selectedVenue && selectedDate && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Time Slots
              </label>
              {availabilityLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse bg-gray-200 h-12 rounded-md"></div>
                  ))}
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-8">
                  <div className="mx-auto h-12 w-12 text-gray-400 text-4xl flex items-center justify-center">⏰</div>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No available slots</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    No time slots are available for the selected date and venue.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availableSlots.map((slot, index) => (
                    <div
                      key={index}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedTimeSlot === slot
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedTimeSlot(slot)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">
                          {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor('available')}`}>
                          Available
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p>Duration: {slot.duration} minutes</p>
                        <p className="font-medium text-green-600">₦{slot.total_cost.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Book Button */}
          {selectedTimeSlot && (
            <div className="flex justify-end">
              <button
                onClick={() => setShowBookingModal(true)}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Book This Slot
              </button>
            </div>
          )}
        </div>
      )}

      {/* Booking Confirmation Modal */}
      {showBookingModal && selectedTimeSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Confirm Tournament Booking</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Venue:</span>
                  <span className="font-medium">{venues.find(v => v.id === selectedTimeSlot.venue_id)?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Table:</span>
                  <span className="font-medium">{tables.find(t => t.id === selectedTimeSlot.table_id)?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-medium">{formatDate(selectedTimeSlot.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time:</span>
                  <span className="font-medium">{formatTime(selectedTimeSlot.start_time)} - {formatTime(selectedTimeSlot.end_time)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">{selectedTimeSlot.duration} minutes</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-600">Total Cost:</span>
                  <span className="font-bold text-lg text-green-600">₦{selectedTimeSlot.total_cost.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBookVenue}
                  disabled={bookTournamentVenueMutation.isPending}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {bookTournamentVenueMutation.isPending ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TournamentBooking;
