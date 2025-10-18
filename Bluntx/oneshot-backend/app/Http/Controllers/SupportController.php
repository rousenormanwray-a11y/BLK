<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Mail;

class SupportController extends Controller
{
    /**
     * Submit support ticket
     */
    public function submitTicket(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:2000',
            'category' => 'required|string|in:technical,billing,general,feature_request',
            'priority' => 'sometimes|string|in:low,medium,high,urgent',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        try {
            // Create support ticket record
            $ticket = \App\Models\SupportTicket::create([
                'user_id' => $user->id,
                'subject' => $request->subject,
                'message' => $request->message,
                'category' => $request->category,
                'priority' => $request->priority ?? 'medium',
                'status' => 'open',
                'ticket_number' => 'TKT' . time() . rand(100, 999),
            ]);

            // Send email notification (in production, this would send to support team)
            // Mail::to('support@oneshot.ng')->send(new SupportTicketNotification($ticket));

            return response()->json([
                'success' => true,
                'message' => 'Support ticket submitted successfully',
                'data' => [
                    'ticket' => $ticket,
                    'ticket_number' => $ticket->ticket_number
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to submit support ticket',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get user's support tickets
     */
    public function getTickets(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $tickets = \App\Models\SupportTicket::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(10);
        
        return response()->json([
            'success' => true,
            'data' => $tickets
        ]);
    }

    /**
     * Get FAQ
     */
    public function getFAQ(): JsonResponse
    {
        $faqs = [
            [
                'id' => 1,
                'question' => 'How do I fund my wallet?',
                'answer' => 'You can fund your wallet using Paystack, Flutterwave, or Monnify. Go to your wallet and click "Top Up" to choose your preferred payment method.',
                'category' => 'wallet'
            ],
            [
                'id' => 2,
                'question' => 'How do I withdraw money?',
                'answer' => 'You can withdraw money to your bank account or mobile money. Go to your wallet and click "Cash Out" to start the withdrawal process.',
                'category' => 'wallet'
            ],
            [
                'id' => 3,
                'question' => 'How do I create a crew?',
                'answer' => 'Go to the Crews section and click "Create Crew". Fill in the crew name, description, and maximum members, then invite your friends!',
                'category' => 'crews'
            ],
            [
                'id' => 4,
                'question' => 'How do I book a table?',
                'answer' => 'Go to Bookings and select your preferred venue. Choose a table and time slot, then confirm your booking.',
                'category' => 'bookings'
            ],
            [
                'id' => 5,
                'question' => 'What happens if I lose a challenge?',
                'answer' => 'If you lose a challenge, the stake amount is transferred to the winner. Make sure you have enough balance before accepting challenges.',
                'category' => 'challenges'
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $faqs
        ]);
    }
}
