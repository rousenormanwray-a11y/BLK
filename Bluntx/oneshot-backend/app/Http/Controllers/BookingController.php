<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Venue;
use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class BookingController extends Controller
{
    /**
     * Get venues
     */
    public function venues(Request $request): JsonResponse
    {
        $venues = Venue::where('is_active', true)
            ->with(['tables' => function($query) {
                $query->where('is_active', true);
            }])
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $venues
        ]);
    }

    /**
     * Get venue tables
     */
    public function venueTables(Request $request, $venueId): JsonResponse
    {
        $venue = Venue::findOrFail($venueId);
        
        $tables = $venue->tables()
            ->where('is_active', true)
            ->with(['bookings' => function($query) {
                $query->where('status', 'confirmed')
                    ->whereDate('booking_date', '>=', now()->toDateString());
            }])
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => [
                'venue' => $venue,
                'tables' => $tables
            ]
        ]);
    }

    /**
     * Create booking
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'venue_id' => 'required|exists:venues,id',
            'table_id' => 'required|exists:tables,id',
            'booking_date' => 'required|date|after:today',
            'start_time' => 'required|date_format:H:i',
            'duration' => 'required|integer|min:30|max:480', // 30 minutes to 8 hours
            'player_count' => 'required|integer|min:1|max:8',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $table = Table::findOrFail($request->table_id);
        
        // Check if table is available
        $conflictingBooking = Booking::where('table_id', $request->table_id)
            ->where('booking_date', $request->booking_date)
            ->where('status', 'confirmed')
            ->where(function($query) use ($request) {
                $query->whereBetween('start_time', [
                    $request->start_time,
                    date('H:i', strtotime($request->start_time . ' +' . $request->duration . ' minutes'))
                ])
                ->orWhereBetween('end_time', [
                    $request->start_time,
                    date('H:i', strtotime($request->start_time . ' +' . $request->duration . ' minutes'))
                ]);
            })
            ->first();
        
        if ($conflictingBooking) {
            return response()->json([
                'success' => false,
                'message' => 'Table is not available at the selected time'
            ], 400);
        }

        // Calculate pricing
        $hourlyRate = $table->hourly_rate;
        $totalHours = $request->duration / 60;
        $totalAmount = $hourlyRate * $totalHours;
        
        // Check wallet balance
        $wallet = $user->wallet;
        if (!$wallet || $wallet->cash_balance < $totalAmount) {
            return response()->json([
                'success' => false,
                'message' => 'Insufficient wallet balance'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            // Create booking
            $booking = Booking::create([
                'user_id' => $user->id,
                'venue_id' => $request->venue_id,
                'table_id' => $request->table_id,
                'booking_date' => $request->booking_date,
                'start_time' => $request->start_time,
                'end_time' => date('H:i', strtotime($request->start_time . ' +' . $request->duration . ' minutes')),
                'duration' => $request->duration,
                'player_count' => $request->player_count,
                'total_amount' => $totalAmount,
                'status' => 'confirmed',
                'qr_code' => 'QR' . time() . rand(1000, 9999),
            ]);
            
            // Deduct from wallet
            $wallet->decrement('cash_balance', $totalAmount);
            
            // Create transaction record
            \App\Models\Transaction::create([
                'user_id' => $user->id,
                'type' => 'booking',
                'amount' => $totalAmount,
                'reference' => $booking->qr_code,
                'status' => 'completed',
                'description' => 'Table booking at ' . $table->venue->name,
                'metadata' => json_encode(['booking_id' => $booking->id]),
            ]);
            
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Booking created successfully',
                'data' => $booking->load(['venue', 'table'])
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get user bookings
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $bookings = Booking::where('user_id', $user->id)
            ->with(['venue', 'table'])
            ->orderBy('booking_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->paginate(20);
        
        return response()->json([
            'success' => true,
            'data' => $bookings
        ]);
    }

    /**
     * Get booking details
     */
    public function show(Request $request, $id): JsonResponse
    {
        $booking = Booking::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->with(['venue', 'table'])
            ->firstOrFail();
        
        return response()->json([
            'success' => true,
            'data' => $booking
        ]);
    }

    /**
     * Cancel booking
     */
    public function cancel(Request $request, $id): JsonResponse
    {
        $booking = Booking::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();
        
        if ($booking->status !== 'confirmed') {
            return response()->json([
                'success' => false,
                'message' => 'Only confirmed bookings can be cancelled'
            ], 400);
        }
        
        // Check if booking is in the future
        $bookingDateTime = $booking->booking_date . ' ' . $booking->start_time;
        if (strtotime($bookingDateTime) <= time()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot cancel past or current bookings'
            ], 400);
        }
        
        DB::beginTransaction();
        
        try {
            // Update booking status
            $booking->update(['status' => 'cancelled']);
            
            // Refund to wallet
            $user = $request->user();
            $user->wallet->increment('cash_balance', $booking->total_amount);
            
            // Create refund transaction
            \App\Models\Transaction::create([
                'user_id' => $user->id,
                'type' => 'refund',
                'amount' => $booking->total_amount,
                'reference' => 'REF' . $booking->qr_code,
                'status' => 'completed',
                'description' => 'Booking cancellation refund',
                'metadata' => json_encode(['booking_id' => $booking->id]),
            ]);
            
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Booking cancelled successfully',
                'data' => $booking->fresh()
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to cancel booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Check in to booking
     */
    public function checkin(Request $request, $id): JsonResponse
    {
        $booking = Booking::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();
        
        if ($booking->status !== 'confirmed') {
            return response()->json([
                'success' => false,
                'message' => 'Only confirmed bookings can be checked in'
            ], 400);
        }
        
        $bookingDateTime = $booking->booking_date . ' ' . $booking->start_time;
        $checkinTime = strtotime($bookingDateTime) - 1800; // 30 minutes before
        
        if (time() < $checkinTime) {
            return response()->json([
                'success' => false,
                'message' => 'Check-in is only available 30 minutes before booking time'
            ], 400);
        }
        
        $booking->update([
            'status' => 'checked_in',
            'checkin_time' => now(),
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Checked in successfully',
            'data' => $booking->fresh()
        ]);
    }
}
