<?php

namespace App\Http\Controllers;

use App\Models\CrewTournament;
use App\Models\CrewTournamentVote;
use App\Models\CrewTournamentParticipant;
use App\Models\Crew;
use App\Models\Venue;
use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class CrewTournamentController extends Controller
{
    /**
     * Get crew tournaments
     */
    public function index(Request $request): JsonResponse
    {
        $crewId = $request->query('crew_id');
        $status = $request->query('status');
        $type = $request->query('type');
        
        $query = CrewTournament::with([
            'organizingCrew', 
            'creator', 
            'selectedVenue', 
            'selectedTable', 
            'venueAttendant', 
            'admin',
            'participants.crew'
        ]);

        if ($crewId) {
            $query->where('organizing_crew_id', $crewId);
        }

        if ($status) {
            $query->where('status', $status);
        }

        if ($type) {
            $query->where('tournament_type', $type);
        }

        $tournaments = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $tournaments
        ]);
    }

    /**
     * Create crew tournament
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'tournament_type' => 'required|in:crew_war,trybe_war,crew_vs_crew,multi_crew',
            'format' => 'required|in:single_elimination,double_elimination,round_robin,swiss',
            'game_type' => 'required|in:8ball,9ball,10ball,snooker,carom,mixed',
            'organizing_crew_id' => 'required|exists:crews,id',
            'max_crews' => 'required|integer|min:2|max:16',
            'max_members_per_crew' => 'required|integer|min:1|max:10',
            'entry_fee' => 'required|numeric|min:0',
            'proposed_dates' => 'required|array|min:1|max:5',
            'proposed_dates.*' => 'required|date|after:now',
            'proposed_venues' => 'required|array|min:1|max:5',
            'proposed_venues.*' => 'required|exists:venues,id',
            'voting_deadline' => 'required|date|after:now',
            'registration_deadline' => 'required|date|after:voting_deadline',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $crew = Crew::findOrFail($request->organizing_crew_id);

        // Check if user is a member of the crew with permission to create tournaments
        $userMembership = $crew->members()->where('user_id', $user->id)->first();
        if (!$userMembership || !in_array($userMembership->role, ['owner', 'admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a crew owner or admin to create tournaments'
            ], 403);
        }

        DB::beginTransaction();
        
        try {
            // Calculate prize pool (entry fee * max crews * 0.8)
            $prizePool = $request->entry_fee * $request->max_crews * 0.8;

            $tournament = CrewTournament::create([
                'title' => $request->title,
                'description' => $request->description,
                'tournament_type' => $request->tournament_type,
                'format' => $request->format,
                'game_type' => $request->game_type,
                'organizing_crew_id' => $crew->id,
                'created_by_user_id' => $user->id,
                'max_crews' => $request->max_crews,
                'max_members_per_crew' => $request->max_members_per_crew,
                'entry_fee' => $request->entry_fee,
                'prize_pool' => $prizePool,
                'proposed_dates' => $request->proposed_dates,
                'proposed_venues' => $request->proposed_venues,
                'voting_deadline' => $request->voting_deadline,
                'registration_deadline' => $request->registration_deadline,
                'status' => 'voting',
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Tournament created successfully and is now open for voting',
                'data' => $tournament->load(['organizingCrew', 'creator'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create tournament',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Vote on tournament date and venue
     */
    public function vote(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'vote_type' => 'required|in:date,venue,both',
            'voted_date' => 'required_if:vote_type,date,both|nullable|date',
            'voted_time' => 'nullable|date_format:H:i',
            'voted_venue_id' => 'required_if:vote_type,venue,both|nullable|exists:venues,id',
            'voted_table_id' => 'nullable|exists:tables,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $tournament = CrewTournament::findOrFail($id);

        // Check if user can vote
        if (!$tournament->canUserVote($user->id)) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot vote on this tournament'
            ], 403);
        }

        // Validate proposed options
        if ($request->voted_date && !in_array($request->voted_date, $tournament->proposed_dates)) {
            return response()->json([
                'success' => false,
                'message' => 'Selected date is not in the proposed dates'
            ], 400);
        }

        if ($request->voted_venue_id && !in_array($request->voted_venue_id, $tournament->proposed_venues)) {
            return response()->json([
                'success' => false,
                'message' => 'Selected venue is not in the proposed venues'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            // Remove existing vote if any
            CrewTournamentVote::where('tournament_id', $tournament->id)
                ->where('user_id', $user->id)
                ->delete();

            // Create new vote
            $vote = CrewTournamentVote::create([
                'tournament_id' => $tournament->id,
                'user_id' => $user->id,
                'vote_type' => $request->vote_type,
                'voted_date' => $request->voted_date,
                'voted_time' => $request->voted_time,
                'voted_venue_id' => $request->voted_venue_id,
                'voted_table_id' => $request->voted_table_id,
                'vote_weight' => 1, // Will be calculated by the model
            ]);

            // Update vote weight based on user role
            $vote->vote_weight = $vote->getVoteWeight();
            $vote->save();

            // Update tournament vote count
            $tournament->increment('total_votes');

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Vote recorded successfully',
                'data' => [
                    'vote' => $vote->load(['votedVenue', 'votedTable']),
                    'voting_results' => $tournament->getVotingResults()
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
     * Register crew for tournament
     */
    public function register(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'crew_id' => 'required|exists:crews,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $tournament = CrewTournament::findOrFail($id);
        $crew = Crew::findOrFail($request->crew_id);

        // Check if user is a member of the crew with permission to register
        $userMembership = $crew->members()->where('user_id', $user->id)->first();
        if (!$userMembership || !in_array($userMembership->role, ['owner', 'admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a crew owner or admin to register for tournaments'
            ], 403);
        }

        // Check if crew can register
        if (!$tournament->canCrewRegister($crew->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot register this crew for the tournament'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            $participant = CrewTournamentParticipant::create([
                'tournament_id' => $tournament->id,
                'crew_id' => $crew->id,
                'registered_by_user_id' => $user->id,
                'registered_at' => now(),
                'status' => 'registered',
                'entry_fee_amount' => $tournament->entry_fee,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Crew registered successfully for tournament',
                'data' => $participant->load(['crew', 'registeredBy'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to register crew',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get tournament details
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $tournament = CrewTournament::with([
            'organizingCrew', 
            'creator', 
            'selectedVenue', 
            'selectedTable', 
            'venueAttendant', 
            'admin',
            'participants.crew',
            'votes.user'
        ])->findOrFail($id);

        // Check if user is a member of the organizing crew
        $userMembership = $tournament->organizingCrew->members()->where('user_id', $user->id)->first();
        if (!$userMembership) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a member of the organizing crew to view this tournament'
            ], 403);
        }

        // Get user's vote if any
        $userVote = $tournament->votes()->where('user_id', $user->id)->first();

        return response()->json([
            'success' => true,
            'data' => [
                'tournament' => $tournament,
                'user_vote' => $userVote,
                'voting_results' => $tournament->getVotingResults(),
                'can_vote' => $tournament->canUserVote($user->id),
                'can_manage' => $tournament->isManagedByUser($user->id),
            ]
        ]);
    }

    /**
     * Finalize voting and confirm tournament
     */
    public function finalizeVoting(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $tournament = CrewTournament::findOrFail($id);

        // Check if user can finalize voting (tournament creator, venue attendant, or admin)
        if (!$tournament->isManagedByUser($user->id)) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to finalize voting for this tournament'
            ], 403);
        }

        if ($tournament->status !== 'voting') {
            return response()->json([
                'success' => false,
                'message' => 'Tournament is not in voting status'
            ], 400);
        }

        if ($tournament->voting_deadline->isFuture()) {
            return response()->json([
                'success' => false,
                'message' => 'Voting deadline has not passed yet'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            $tournament->finalizeVoting();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Voting finalized and tournament confirmed',
                'data' => $tournament->fresh(['selectedVenue', 'selectedTable'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to finalize voting',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Assign venue attendant and admin
     */
    public function assignManagement(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'venue_attendant_id' => 'nullable|exists:users,id',
            'admin_id' => 'nullable|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $tournament = CrewTournament::findOrFail($id);

        // Check if user can assign management (tournament creator or system admin)
        if ($tournament->created_by_user_id !== $user->id && !$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to assign management for this tournament'
            ], 403);
        }

        $tournament->update([
            'venue_attendant_id' => $request->venue_attendant_id,
            'admin_id' => $request->admin_id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tournament management assigned successfully',
            'data' => $tournament->fresh(['venueAttendant', 'admin'])
        ]);
    }

    /**
     * Get tournament participants
     */
    public function participants(Request $request, int $id): JsonResponse
    {
        $tournament = CrewTournament::findOrFail($id);
        
        $participants = $tournament->participants()
            ->with(['crew.members.user', 'registeredBy'])
            ->orderBy('registered_at')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $participants
        ]);
    }

    /**
     * Get voting results
     */
    public function votingResults(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $tournament = CrewTournament::findOrFail($id);

        // Check if user is a member of the organizing crew
        $userMembership = $tournament->organizingCrew->members()->where('user_id', $user->id)->first();
        if (!$userMembership) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a member of the organizing crew to view voting results'
            ], 403);
        }

        $results = $tournament->getVotingResults();
        $votes = $tournament->votes()->with(['user', 'votedVenue'])->get();

        return response()->json([
            'success' => true,
            'data' => [
                'results' => $results,
                'votes' => $votes,
                'total_votes' => $tournament->total_votes,
                'voting_deadline' => $tournament->voting_deadline,
                'is_voting_open' => $tournament->isVotingOpen(),
            ]
        ]);
    }
}