<?php

namespace App\Http\Controllers;

use App\Models\Tournament;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class TournamentController extends Controller
{
    /**
     * Get tournaments
     */
    public function index(Request $request): JsonResponse
    {
        $query = Tournament::with(['venue', 'creator', 'participants'])
            ->where('is_public', true);

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $tournaments = $query->orderBy('start_date', 'asc')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $tournaments
        ]);
    }

    /**
     * Get tournament details
     */
    public function show(Request $request, $id): JsonResponse
    {
        $tournament = Tournament::with(['venue', 'creator', 'participants', 'matches'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $tournament
        ]);
    }

    /**
     * Create tournament
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'venue_id' => 'required|exists:venues,id',
            'start_date' => 'required|date|after:tomorrow',
            'end_date' => 'required|date|after:start_date',
            'registration_deadline' => 'required|date|before:start_date',
            'entry_fee' => 'required|numeric|min:0',
            'max_participants' => 'required|integer|min:2|max:128',
            'format' => 'required|string|in:single_elimination,double_elimination,round_robin',
            'rules' => 'sometimes|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        // Calculate prize pool (entry fee * max participants * 0.8)
        $prizePool = $request->entry_fee * $request->max_participants * 0.8;

        $tournament = Tournament::create([
            'name' => $request->name,
            'description' => $request->description,
            'venue_id' => $request->venue_id,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'registration_deadline' => $request->registration_deadline,
            'entry_fee' => $request->entry_fee,
            'prize_pool' => $prizePool,
            'max_participants' => $request->max_participants,
            'current_participants' => 0,
            'format' => $request->format,
            'status' => 'upcoming',
            'rules' => $request->rules ?? [],
            'is_public' => true,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tournament created successfully',
            'data' => $tournament->load(['venue', 'creator'])
        ]);
    }

    /**
     * Register for tournament
     */
    public function register(Request $request, $id): JsonResponse
    {
        $tournament = Tournament::findOrFail($id);
        $user = $request->user();

        // Check if user can register
        if (!$tournament->canUserRegister($user->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot register for this tournament'
            ], 400);
        }

        // Check wallet balance
        $wallet = $user->wallet;
        if (!$wallet || $wallet->cash_balance < $tournament->entry_fee) {
            return response()->json([
                'success' => false,
                'message' => 'Insufficient wallet balance for entry fee'
            ], 400);
        }

        DB::beginTransaction();

        try {
            // Register user for tournament
            $tournament->participants()->attach($user->id, [
                'registration_date' => now(),
                'status' => 'registered',
                'seed' => $tournament->current_participants + 1,
            ]);

            // Update participant count
            $tournament->increment('current_participants');

            // Deduct entry fee from wallet
            $wallet->decrement('cash_balance', $tournament->entry_fee);

            // Create transaction record
            \App\Models\Transaction::create([
                'user_id' => $user->id,
                'type' => 'tournament_entry',
                'amount' => $tournament->entry_fee,
                'reference' => 'TNT' . $tournament->id . time(),
                'status' => 'completed',
                'description' => 'Tournament entry fee: ' . $tournament->name,
                'metadata' => json_encode(['tournament_id' => $tournament->id]),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Successfully registered for tournament',
                'data' => [
                    'tournament' => $tournament->fresh(),
                    'user' => $user
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Failed to register for tournament',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get tournament participants
     */
    public function participants(Request $request, $id): JsonResponse
    {
        $tournament = Tournament::findOrFail($id);

        $participants = $tournament->participants()
            ->with(['profile'])
            ->orderBy('tournament_participants.seed')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $participants
        ]);
    }

    /**
     * Get user's tournament history
     */
    public function userHistory(Request $request): JsonResponse
    {
        $user = $request->user();

        $tournaments = Tournament::whereHas('participants', function($query) use ($user) {
            $query->where('user_id', $user->id);
        })
        ->with(['venue', 'creator'])
        ->orderBy('start_date', 'desc')
        ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $tournaments
        ]);
    }

    /**
     * Start tournament (admin only)
     */
    public function start(Request $request, $id): JsonResponse
    {
        $tournament = Tournament::findOrFail($id);
        $user = $request->user();

        // Check if user is tournament creator or admin
        if ($tournament->created_by !== $user->id && !$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        if ($tournament->status !== 'upcoming') {
            return response()->json([
                'success' => false,
                'message' => 'Tournament is not in upcoming status'
            ], 400);
        }

        if ($tournament->current_participants < 2) {
            return response()->json([
                'success' => false,
                'message' => 'Tournament needs at least 2 participants'
            ], 400);
        }

        $tournament->update(['status' => 'active']);

        // Generate bracket based on format
        $this->generateBracket($tournament);

        return response()->json([
            'success' => true,
            'message' => 'Tournament started successfully',
            'data' => $tournament->fresh()
        ]);
    }

    /**
     * Generate tournament bracket
     */
    private function generateBracket(Tournament $tournament)
    {
        $participants = $tournament->participants()->orderBy('tournament_participants.seed')->get();
        
        $bracketData = [
            'format' => $tournament->format,
            'participants' => $participants->pluck('id')->toArray(),
            'rounds' => [],
            'matches' => []
        ];

        // Simple bracket generation logic
        if ($tournament->format === 'single_elimination') {
            $this->generateSingleEliminationBracket($bracketData, $participants);
        }

        $tournament->update(['bracket_data' => $bracketData]);
    }

    /**
     * Generate single elimination bracket
     */
    private function generateSingleEliminationBracket(&$bracketData, $participants)
    {
        $participantCount = $participants->count();
        $rounds = ceil(log($participantCount, 2));
        
        for ($round = 1; $round <= $rounds; $round++) {
            $bracketData['rounds'][$round] = [
                'name' => $round === $rounds ? 'Final' : ($round === $rounds - 1 ? 'Semi-Final' : "Round $round"),
                'matches' => []
            ];
        }
    }
}
