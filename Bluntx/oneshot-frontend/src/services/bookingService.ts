// ONESHOT Booking & Availability Service
// Handles all booking logic, availability calculations, and table management

export interface Venue {
  id: string;
  name: string;
  address: string;
  location: {
    lat: number;
    lng: number;
  };
  phone: string;
  email: string;
  tables: Table[];
  operatingHours: OperatingHours;
  amenities: string[];
  rating: number;
  isActive: boolean;
  surgePricing: SurgePricingConfig;
  upsells: UpsellItem[];
}

export interface Table {
  id: string;
  venueId: string;
  number: string;
  type: 'standard' | 'premium' | 'vip';
  capacity: number;
  hourlyRate: number;
  isActive: boolean;
  features: string[];
  location: string; // e.g., "Near window", "Corner table"
}

export interface OperatingHours {
  monday: TimeSlot[];
  tuesday: TimeSlot[];
  wednesday: TimeSlot[];
  thursday: TimeSlot[];
  friday: TimeSlot[];
  saturday: TimeSlot[];
  sunday: TimeSlot[];
}

export interface TimeSlot {
  start: string; // HH:MM format
  end: string; // HH:MM format
  isAvailable: boolean;
}

export interface Booking {
  id: string;
  userId: string;
  venueId: string;
  tableId: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  duration: number; // in minutes
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no_show';
  totalCost: number;
  baseCost: number;
  surgeMultiplier: number;
  surgeCost: number;
  upsells: BookingUpsell[];
  upsellCost: number;
  qrCode: string;
  checkInTime?: Date;
  checkOutTime?: Date;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, any>;
}

export interface BookingUpsell {
  id: string;
  name: string;
  type: 'cue' | 'chalk' | 'gloves' | 'drinks' | 'snacks' | 'other';
  price: number;
  quantity: number;
  totalPrice: number;
}

export interface SurgePricingConfig {
  isEnabled: boolean;
  baseMultiplier: number;
  peakHours: PeakHour[];
  demandThreshold: number;
  maxMultiplier: number;
}

export interface PeakHour {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  multiplier: number;
}

export interface UpsellItem {
  id: string;
  name: string;
  description: string;
  type: 'cue' | 'chalk' | 'gloves' | 'drinks' | 'snacks' | 'other';
  price: number;
  isAvailable: boolean;
  stock: number;
  image?: string;
}

export interface AvailabilitySlot {
  tableId: string;
  tableNumber: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  basePrice: number;
  surgeMultiplier: number;
  totalPrice: number;
  isAvailable: boolean;
  isPeakHour: boolean;
  features: string[];
}

export interface WaitlistEntry {
  id: string;
  userId: string;
  venueId: string;
  tableId: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  duration: number;
  position: number;
  status: 'waiting' | 'notified' | 'expired' | 'cancelled';
  createdAt: Date;
  expiresAt: Date;
}

export class BookingService {
  private static instance: BookingService;
  private readonly DEFAULT_BOOKING_DURATION = 60; // minutes
  private readonly MAX_BOOKING_DURATION = 240; // 4 hours
  private readonly MIN_BOOKING_DURATION = 30; // 30 minutes
  private readonly ADVANCE_BOOKING_DAYS = 7; // Can book up to 7 days in advance
  private readonly CANCELLATION_HOURS = 2; // Can cancel up to 2 hours before

  public static getInstance(): BookingService {
    if (!BookingService.instance) {
      BookingService.instance = new BookingService();
    }
    return BookingService.instance;
  }

  /**
   * Get available time slots for a venue on a specific date
   */
  public getAvailableSlots(
    venueId: string,
    date: Date,
    duration: number = this.DEFAULT_BOOKING_DURATION
  ): AvailabilitySlot[] {
    const venue = this.getVenueById(venueId);
    if (!venue) {
      throw new Error('Venue not found');
    }

    const existingBookings = this.getBookingsForDate(venueId, date);
    const dayOfWeek = date.getDay();
    const operatingHours = this.getOperatingHoursForDay(venue.operatingHours, dayOfWeek);
    
    const availableSlots: AvailabilitySlot[] = [];

    venue.tables.forEach(table => {
      if (!table.isActive) return;

      const tableSlots = this.generateTimeSlotsForTable(
        table,
        date,
        duration,
        operatingHours,
        existingBookings
      );
      
      availableSlots.push(...tableSlots);
    });

    return availableSlots.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }

  /**
   * Generate time slots for a specific table
   */
  private generateTimeSlotsForTable(
    table: Table,
    date: Date,
    duration: number,
    operatingHours: TimeSlot[],
    existingBookings: Booking[]
  ): AvailabilitySlot[] {
    const slots: AvailabilitySlot[] = [];
    const slotInterval = 30; // 30-minute intervals

    operatingHours.forEach(timeSlot => {
      if (!timeSlot.isAvailable) return;

      const startTime = this.parseTimeString(timeSlot.start);
      const endTime = this.parseTimeString(timeSlot.end);
      
      const slotStart = new Date(date);
      slotStart.setHours(startTime.hours, startTime.minutes, 0, 0);
      
      const slotEnd = new Date(date);
      slotEnd.setHours(endTime.hours, endTime.minutes, 0, 0);

      // Generate slots within operating hours
      let currentTime = new Date(slotStart);
      while (currentTime.getTime() + (duration * 60 * 1000) <= slotEnd.getTime()) {
        const slotEndTime = new Date(currentTime.getTime() + (duration * 60 * 1000));
        
        // Check if slot is available
        const isAvailable = this.isSlotAvailable(
          table.id,
          currentTime,
          slotEndTime,
          existingBookings
        );

        if (isAvailable) {
          const surgeMultiplier = this.calculateSurgeMultiplier(currentTime, date);
          const basePrice = this.calculateBasePrice(table, duration);
          const totalPrice = basePrice * surgeMultiplier;

          slots.push({
            tableId: table.id,
            tableNumber: table.number,
            startTime: new Date(currentTime),
            endTime: new Date(slotEndTime),
            duration,
            basePrice,
            surgeMultiplier,
            totalPrice,
            isAvailable: true,
            isPeakHour: surgeMultiplier > 1,
            features: table.features
          });
        }

        // Move to next slot
        currentTime.setMinutes(currentTime.getMinutes() + slotInterval);
      }
    });

    return slots;
  }

  /**
   * Check if a time slot is available
   */
  private isSlotAvailable(
    tableId: string,
    startTime: Date,
    endTime: Date,
    existingBookings: Booking[]
  ): boolean {
    return !existingBookings.some(booking => 
      booking.tableId === tableId &&
      booking.status === 'confirmed' &&
      this.isTimeOverlapping(
        startTime,
        endTime,
        booking.startTime,
        booking.endTime
      )
    );
  }

  /**
   * Check if two time ranges overlap
   */
  private isTimeOverlapping(
    start1: Date,
    end1: Date,
    start2: Date,
    end2: Date
  ): boolean {
    return start1 < end2 && start2 < end1;
  }

  /**
   * Create a new booking
   */
  public createBooking(
    userId: string,
    venueId: string,
    tableId: string,
    date: Date,
    startTime: Date,
    duration: number,
    upsells: BookingUpsell[] = []
  ): Booking {
    const venue = this.getVenueById(venueId);
    if (!venue) {
      throw new Error('Venue not found');
    }

    const table = venue.tables.find(t => t.id === tableId);
    if (!table) {
      throw new Error('Table not found');
    }

    // Validate booking
    this.validateBooking(date, startTime, duration, table);

    // Check availability
    const endTime = new Date(startTime.getTime() + (duration * 60 * 1000));
    const isAvailable = this.isSlotAvailable(
      tableId,
      startTime,
      endTime,
      this.getBookingsForDate(venueId, date)
    );

    if (!isAvailable) {
      throw new Error('Time slot is not available');
    }

    // Calculate costs
    const surgeMultiplier = this.calculateSurgeMultiplier(startTime, date);
    const baseCost = this.calculateBasePrice(table, duration);
    const surgeCost = baseCost * (surgeMultiplier - 1);
    const upsellCost = upsells.reduce((sum, upsell) => sum + upsell.totalPrice, 0);
    const totalCost = baseCost + surgeCost + upsellCost;

    const booking: Booking = {
      id: this.generateBookingId(),
      userId,
      venueId,
      tableId,
      date,
      startTime,
      endTime,
      duration,
      status: 'confirmed',
      totalCost,
      baseCost,
      surgeMultiplier,
      surgeCost,
      upsells,
      upsellCost,
      qrCode: this.generateQRCode(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return booking;
  }

  /**
   * Calculate surge pricing multiplier
   */
  public calculateSurgeMultiplier(startTime: Date, date: Date): number {
    const venue = this.getVenueById('default'); // In real implementation, get from booking context
    if (!venue || !venue.surgePricing.isEnabled) {
      return 1;
    }

    const dayOfWeek = date.getDay();
    const timeString = this.formatTimeString(startTime);
    
    // Check peak hours
    const peakHour = venue.surgePricing.peakHours.find(ph => 
      ph.dayOfWeek === dayOfWeek &&
      timeString >= ph.startTime &&
      timeString <= ph.endTime
    );

    if (peakHour) {
      return Math.min(peakHour.multiplier, venue.surgePricing.maxMultiplier);
    }

    // Check demand-based surge pricing
    const demand = this.calculateDemand(venue.id, date, startTime);
    if (demand > venue.surgePricing.demandThreshold) {
      const demandMultiplier = 1 + ((demand - venue.surgePricing.demandThreshold) / 100);
      return Math.min(demandMultiplier, venue.surgePricing.maxMultiplier);
    }

    return venue.surgePricing.baseMultiplier;
  }

  /**
   * Calculate demand for a time slot
   */
  private calculateDemand(venueId: string, date: Date, startTime: Date): number {
    const bookings = this.getBookingsForDate(venueId, date);
    const venue = this.getVenueById(venueId);
    if (!venue) return 0;

    const totalTables = venue.tables.filter(t => t.isActive).length;
    const bookedTables = bookings.filter(b => 
      b.status === 'confirmed' &&
      this.isTimeOverlapping(
        startTime,
        new Date(startTime.getTime() + 60 * 60 * 1000), // 1 hour window
        b.startTime,
        b.endTime
      )
    ).length;

    return (bookedTables / totalTables) * 100;
  }

  /**
   * Calculate base price for a booking
   */
  private calculateBasePrice(table: Table, duration: number): number {
    const hourlyRate = table.hourlyRate;
    const hours = duration / 60;
    return Math.ceil(hourlyRate * hours);
  }

  /**
   * Validate booking parameters
   */
  private validateBooking(date: Date, startTime: Date, duration: number, table: Table): void {
    const now = new Date();
    const bookingTime = new Date(date);
    bookingTime.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0);

    // Check if booking is in the future
    if (bookingTime <= now) {
      throw new Error('Booking time must be in the future');
    }

    // Check advance booking limit
    const maxBookingDate = new Date(now.getTime() + (this.ADVANCE_BOOKING_DAYS * 24 * 60 * 60 * 1000));
    if (date > maxBookingDate) {
      throw new Error(`Cannot book more than ${this.ADVANCE_BOOKING_DAYS} days in advance`);
    }

    // Check duration limits
    if (duration < this.MIN_BOOKING_DURATION) {
      throw new Error(`Minimum booking duration is ${this.MIN_BOOKING_DURATION} minutes`);
    }

    if (duration > this.MAX_BOOKING_DURATION) {
      throw new Error(`Maximum booking duration is ${this.MAX_BOOKING_DURATION} minutes`);
    }

    // Check if table is active
    if (!table.isActive) {
      throw new Error('Table is not available for booking');
    }
  }

  /**
   * Cancel a booking
   */
  public cancelBooking(bookingId: string, userId: string, reason?: string): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new Error('Only the booking owner can cancel the booking');
    }

    if (booking.status !== 'confirmed') {
      throw new Error('Only confirmed bookings can be cancelled');
    }

    const now = new Date();
    const timeUntilBooking = booking.startTime.getTime() - now.getTime();
    const hoursUntilBooking = timeUntilBooking / (1000 * 60 * 60);

    if (hoursUntilBooking < this.CANCELLATION_HOURS) {
      throw new Error(`Cannot cancel booking less than ${this.CANCELLATION_HOURS} hours before start time`);
    }

    booking.status = 'cancelled';
    booking.updatedAt = new Date();
    booking.metadata = { ...booking.metadata, cancellationReason: reason };

    // Process refund
    this.processRefund(booking);

    return booking;
  }

  /**
   * Check in to a booking
   */
  public checkIn(bookingId: string, qrCode: string): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.qrCode !== qrCode) {
      throw new Error('Invalid QR code');
    }

    if (booking.status !== 'confirmed') {
      throw new Error('Booking is not confirmed');
    }

    const now = new Date();
    const timeDiff = Math.abs(now.getTime() - booking.startTime.getTime());
    const minutesDiff = timeDiff / (1000 * 60);

    // Allow check-in 15 minutes before or after start time
    if (minutesDiff > 15) {
      throw new Error('Check-in is only allowed 15 minutes before or after start time');
    }

    booking.checkInTime = now;
    booking.status = 'completed';
    booking.updatedAt = now;

    return booking;
  }

  /**
   * Check out from a booking
   */
  public checkOut(bookingId: string): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status !== 'completed') {
      throw new Error('Booking is not in progress');
    }

    booking.checkOutTime = new Date();
    booking.updatedAt = new Date();

    return booking;
  }

  /**
   * Add to waitlist
   */
  public addToWaitlist(
    userId: string,
    venueId: string,
    tableId: string,
    date: Date,
    startTime: Date,
    duration: number
  ): WaitlistEntry {
    const venue = this.getVenueById(venueId);
    if (!venue) {
      throw new Error('Venue not found');
    }

    const table = venue.tables.find(t => t.id === tableId);
    if (!table) {
      throw new Error('Table not found');
    }

    // Check if user is already on waitlist for this time slot
    const existingEntry = this.getWaitlistEntry(userId, venueId, tableId, date, startTime);
    if (existingEntry) {
      throw new Error('You are already on the waitlist for this time slot');
    }

    const waitlist = this.getWaitlistForSlot(venueId, tableId, date, startTime);
    const position = waitlist.length + 1;

    const waitlistEntry: WaitlistEntry = {
      id: this.generateWaitlistId(),
      userId,
      venueId,
      tableId,
      date,
      startTime,
      endTime: new Date(startTime.getTime() + (duration * 60 * 1000)),
      duration,
      position,
      status: 'waiting',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + (2 * 60 * 60 * 1000)) // 2 hours
    };

    return waitlistEntry;
  }

  /**
   * Get nearby venues
   */
  public getNearbyVenues(
    latitude: number,
    longitude: number,
    radius: number = 5000 // meters
  ): Venue[] {
    const venues = this.getAllVenues();
    
    return venues.filter(venue => {
      const distance = this.calculateDistance(
        latitude,
        longitude,
        venue.location.lat,
        venue.location.lng
      );
      return distance <= radius && venue.isActive;
    }).sort((a, b) => {
      const distanceA = this.calculateDistance(latitude, longitude, a.location.lat, a.location.lng);
      const distanceB = this.calculateDistance(latitude, longitude, b.location.lat, b.location.lng);
      return distanceA - distanceB;
    });
  }

  /**
   * Calculate distance between two coordinates
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }

  /**
   * Get operating hours for a specific day
   */
  private getOperatingHoursForDay(operatingHours: OperatingHours, dayOfWeek: number): TimeSlot[] {
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dayOfWeek];
    return (operatingHours as any)[dayName] || [];
  }

  /**
   * Parse time string to hours and minutes
   */
  private parseTimeString(timeString: string): { hours: number; minutes: number } {
    const [hours, minutes] = timeString.split(':').map(Number);
    return { hours, minutes };
  }

  /**
   * Format time to string
   */
  private formatTimeString(date: Date): string {
    return date.toTimeString().slice(0, 5);
  }

  /**
   * Process refund for cancelled booking
   */
  private processRefund(booking: Booking): void {
    // In real implementation, this would integrate with payment service
    console.log(`Processing refund of ₦${booking.totalCost} for booking ${booking.id}`);
  }

  /**
   * Generate unique IDs
   */
  private generateBookingId(): string {
    return `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateWaitlistId(): string {
    return `waitlist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateQRCode(): string {
    return `QR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Mock methods - in real implementation, these would query the database
   */
  private getVenueById(id: string): Venue | null {
    // Mock implementation
    return null;
  }

  private getBookingById(id: string): Booking | null {
    // Mock implementation
    return null;
  }

  private getBookingsForDate(venueId: string, date: Date): Booking[] {
    // Mock implementation
    return [];
  }

  private getWaitlistEntry(userId: string, venueId: string, tableId: string, date: Date, startTime: Date): WaitlistEntry | null {
    // Mock implementation
    return null;
  }

  private getWaitlistForSlot(venueId: string, tableId: string, date: Date, startTime: Date): WaitlistEntry[] {
    // Mock implementation
    return [];
  }

  private getAllVenues(): Venue[] {
    // Mock implementation
    return [];
  }
}

export default BookingService;
