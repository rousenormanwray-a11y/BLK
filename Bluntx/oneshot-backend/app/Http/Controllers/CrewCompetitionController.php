<?php

namespace App\Http\Controllers;

use App\Models\Crew;
use App\Models\CrewCompetition;
use App\Models\CrewCompetitionVote;
use App\Models\CrewCompetitionBooking;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class CrewCompetitionController extends Controller
{
    /**
     * Get crew competitions
     */
    public function index(Request $request): JsonResponse
    {
        $crewId = $request->query('crew_id');
        $status = $request->query('status');
        
        $query = CrewCompetition::with(['crew', 'creator', 'venue', 'table', 'votes']);

        if ($crewId) {
            $query->where('crew_id', $crewId);
        }

        if ($status) {
            $query->where('status', $status);
        }

        $competitions = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $competitions
        ]);
    }

    /**
     * Create crew competition
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'crew_id' => 'required|exists:crews,id',
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'competition_type' => 'required|in:8ball,9ball,10ball,snooker,carom,other',
            'format' => 'required|in:single_elimination,double_elimination,round_robin,swiss',
            'max_participants' => 'required|integer|min:2|max:64',
            'entry_fee' => 'required|numeric|min:0',
            'prize_pool' => 'required|numeric|min:0',
            'venue_id' => 'nullable|exists:venues,id',
            'table_id' => 'nullable|exists:tables,id',
            'competition_date' => 'required|date|after:now',
            'registration_deadline' => 'required|date|after:now|before:competition_date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $crew = Crew::findOrFail($request->crew_id);

        // Check if user is a member of the crew
        $userMembership = $crew->members()->where('user_id', $user->id)->first();
        if (!$userMembership) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a member of the crew to create competitions'
            ], 403);
        }

        DB::beginTransaction();
        
        try {
            $competition = CrewCompetition::create([
                'crew_id' => $crew->id,
                'created_by_user_id' => $user->id,
                'title' => $request->title,
                'description' => $request->description,
                'competition_type' => $request->competition_type,
                'format' => $request->format,
                'max_participants' => $request->max_participants,
                'entry_fee' => $request->entry_fee,
                'prize_pool' => $request->prize_pool,
                'venue_id' => $request->venue_id,
                'table_id' => $request->table_id,
                'competition_date' => $request->competition_date,
                'registration_deadline' => $request->registration_deadline,
                'status' => 'voting',
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Competition created successfully and is now open for voting',
                'data' => $competition->load(['crew', 'creator', 'venue', 'table'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create competition',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Vote on competition
     */
    public function vote(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'vote_type' => 'required|in:upvote,downvote'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $competition = CrewCompetition::findOrFail($id);

        // Check if user is a member of the crew
        $userMembership = $competition->crew->members()->where('user_id', $user->id)->first();
        if (!$userMembership) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a member of the crew to vote'
            ], 403);
        }

        // Check if voting is still open
        if (!$competition->isVotingOpen()) {
            return response()->json([
                'success' => false,
                'message' => 'Voting is no longer open for this competition'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            // Remove existing vote if any
            CrewCompetitionVote::where('competition_id', $competition->id)
                ->where('user_id', $user->id)
                ->delete();

            // Add new vote
            CrewCompetitionVote::create([
                'competition_id' => $competition->id,
                'user_id' => $user->id,
                'vote_type' => $request->vote_type,
            ]);

            // Update vote counts
            $upvotes = $competition->upvotes()->count();
            $downvotes = $competition->downvotes()->count();
            $competition->update([
                'votes_count' => $upvotes - $downvotes
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Vote recorded successfully',
                'data' => [
                    'competition' => $competition->fresh(['votes']),
                    'user_vote' => $request->vote_type
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to record vote',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Book venue for competition
     */
    public function bookVenue(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'venue_id' => 'required|exists:venues,id',
            'table_id' => 'required|exists:tables,id',
            'booking_date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'booking_fee' => 'required|numeric|min:0',
            'notes' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $competition = CrewCompetition::findOrFail($id);

        // Check if user can book (owner or admin)
        $userMembership = $competition->crew->members()->where('user_id', $user->id)->first();
        if (!$userMembership || !in_array($userMembership->role, ['owner', 'admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to book venues for this competition'
            ], 403);
        }

        // Check if competition can be booked
        if (!$competition->canBeBooked()) {
            return response()->json([
                'success' => false,
                'message' => 'This competition cannot be booked at this time'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            $booking = CrewCompetitionBooking::create([
                'competition_id' => $competition->id,
                'venue_id' => $request->venue_id,
                'table_id' => $request->table_id,
                'booking_date' => $request->booking_date,
                'start_time' => $request->start_time,
                'end_time' => $request->end_time,
                'booking_fee' => $request->booking_fee,
                'status' => 'pending',
                'notes' => $request->notes,
            ]);

            // Update competition with venue/table info
            $competition->update([
                'venue_id' => $request->venue_id,
                'table_id' => $request->table_id,
                'status' => 'confirmed'
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Venue booked successfully',
                'data' => $booking->load(['venue', 'table'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to book venue',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get competition details
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $competition = CrewCompetition::with([
            'crew', 'creator', 'venue', 'table', 'votes', 'bookings'
        ])->findOrFail($id);

        // Check if user is a member of the crew
        $userMembership = $competition->crew->members()->where('user_id', $user->id)->first();
        if (!$userMembership) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a member of the crew to view this competition'
            ], 403);
        }

        // Get user's vote if any
        $userVote = $competition->votes()->where('user_id', $user->id)->first();

        return response()->json([
            'success' => true,
            'data' => [
                'competition' => $competition,
                'user_vote' => $userVote,
                'can_vote' => $competition->isVotingOpen(),
                'can_book' => $competition->canBeBooked(),
            ]
        ]);
    }
}