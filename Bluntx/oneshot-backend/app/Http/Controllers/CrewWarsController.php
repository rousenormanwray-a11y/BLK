<?php

namespace App\Http\Controllers;

use App\Models\CrewWar;
use App\Models\Crew;
use App\Models\User;
use App\Models\Venue;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CrewWarsController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Get crew wars
     */
    public function index(Request $request): JsonResponse
    {
        $query = CrewWar::with(['venue', 'participants.crew', 'participants.members', 'createdBy']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        // Filter by type
        if ($request->has('type') && $request->get('type') !== 'all') {
            $query->where('type', $request->get('type'));
        }

        // Filter by venue
        if ($request->has('venue_id')) {
            $query->where('venue_id', $request->get('venue_id'));
        }

        // Filter by game type
        if ($request->has('game_type')) {
            $query->where('game_type', $request->get('game_type'));
        }

        // Sort by start date
        $query->orderBy('start_date', 'asc');

        $crewWars = $query->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $crewWars
        ]);
    }

    /**
     * Get crew war details
     */
    public function show(string $id): JsonResponse
    {
        $crewWar = CrewWar::with([
            'venue',
            'participants.crew',
            'participants.members',
            'participants.captain',
            'brackets.matches.crew1.crew',
            'brackets.matches.crew2.crew',
            'brackets.matches.winner',
            'results.crew',
            'createdBy'
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $crewWar
        ]);
    }

    /**
     * Create crew war
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'type' => 'required|in:elimination,round_robin,bracket,crew_battle',
            'entry_fee' => 'required|integer|min:0',
            'prize_pool' => 'required|integer|min:0',
            'max_crews' => 'required|integer|min:2|max:32',
            'start_date' => 'required|date|after:now',
            'end_date' => 'required|date|after:start_date',
            'venue_id' => 'required|exists:venues,id',
            'game_type' => 'required|in:8-ball,9-ball,10-ball,snooker,carom',
            'rules' => 'required|array|min:1',
            'rules.*' => 'string|max:500',
            'requirements' => 'required|array',
            'requirements.min_members' => 'required|integer|min:1',
            'requirements.max_members' => 'required|integer|min:1|gte:requirements.min_members',
            'requirements.skill_level' => 'required|string',
            'requirements.verification_required' => 'required|boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        
        // Check if user is in a crew
        $userCrew = $user->crews()->where('role', 'captain')->first();
        if (!$userCrew) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a crew captain to create crew wars'
            ], 403);
        }

        try {
            DB::beginTransaction();

            $crewWar = CrewWar::create([
                'name' => $request->get('name'),
                'description' => $request->get('description'),
                'type' => $request->get('type'),
                'entry_fee' => $request->get('entry_fee'),
                'prize_pool' => $request->get('prize_pool'),
                'max_crews' => $request->get('max_crews'),
                'current_crews' => 0,
                'start_date' => $request->get('start_date'),
                'end_date' => $request->get('end_date'),
                'venue_id' => $request->get('venue_id'),
                'game_type' => $request->get('game_type'),
                'rules' => $request->get('rules'),
                'requirements' => $request->get('requirements'),
                'status' => 'upcoming',
                'created_by' => $user->id
            ]);

            // Auto-register creator's crew
            $this->registerCrew($crewWar->id, $userCrew->id, $user);

            DB::commit();

            Log::info('Crew war created', [
                'crew_war_id' => $crewWar->id,
                'created_by' => $user->id,
                'name' => $crewWar->name
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Crew war created successfully',
                'data' => $crewWar->load(['venue', 'participants.crew'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to create crew war', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to create crew war',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Register crew for war
     */
    public function register(Request $request, string $id): JsonResponse
    {
        $crewWar = CrewWar::findOrFail($id);
        $user = $request->user();

        // Check if war is still open for registration
        if ($crewWar->status !== 'upcoming') {
            return response()->json([
                'success' => false,
                'message' => 'Registration is closed for this crew war'
            ], 400);
        }

        // Check if war is full
        if ($crewWar->current_crews >= $crewWar->max_crews) {
            return response()->json([
                'success' => false,
                'message' => 'This crew war is full'
            ], 400);
        }

        // Get user's crew
        $userCrew = $user->crews()->where('role', 'captain')->first();
        if (!$userCrew) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a crew captain to register'
            ], 403);
        }

        // Check if crew is already registered
        $existingParticipant = $crewWar->participants()
            ->where('crew_id', $userCrew->id)
            ->first();

        if ($existingParticipant) {
            return response()->json([
                'success' => false,
                'message' => 'Your crew is already registered for this war'
            ], 400);
        }

        // Check crew requirements
        $crewMembers = $userCrew->members;
        if ($crewMembers->count() < $crewWar->requirements['min_members']) {
            return response()->json([
                'success' => false,
                'message' => "Your crew needs at least {$crewWar->requirements['min_members']} members"
            ], 400);
        }

        if ($crewMembers->count() > $crewWar->requirements['max_members']) {
            return response()->json([
                'success' => false,
                'message' => "Your crew can have at most {$crewWar->requirements['max_members']} members"
            ], 400);
        }

        try {
            $this->registerCrew($crewWar->id, $userCrew->id, $user);

            return response()->json([
                'success' => true,
                'message' => 'Successfully registered for crew war'
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to register crew for war', [
                'crew_war_id' => $crewWar->id,
                'crew_id' => $userCrew->id,
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to register for crew war',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Unregister crew from war
     */
    public function unregister(Request $request, string $id): JsonResponse
    {
        $crewWar = CrewWar::findOrFail($id);
        $user = $request->user();

        // Check if war is still open for registration
        if ($crewWar->status !== 'upcoming') {
            return response()->json([
                'success' => false,
                'message' => 'Cannot unregister from active or completed wars'
            ], 400);
        }

        // Get user's crew
        $userCrew = $user->crews()->where('role', 'captain')->first();
        if (!$userCrew) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a crew captain to unregister'
            ], 403);
        }

        // Find participant
        $participant = $crewWar->participants()
            ->where('crew_id', $userCrew->id)
            ->first();

        if (!$participant) {
            return response()->json([
                'success' => false,
                'message' => 'Your crew is not registered for this war'
            ], 400);
        }

        try {
            $participant->delete();
            $crewWar->decrement('current_crews');

            return response()->json([
                'success' => true,
                'message' => 'Successfully unregistered from crew war'
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to unregister crew from war', [
                'crew_war_id' => $crewWar->id,
                'crew_id' => $userCrew->id,
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to unregister from crew war',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Start crew war
     */
    public function start(Request $request, string $id): JsonResponse
    {
        $crewWar = CrewWar::findOrFail($id);
        $user = $request->user();

        // Check if user is the creator
        if ($crewWar->created_by !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Only the creator can start the crew war'
            ], 403);
        }

        // Check if war can be started
        if ($crewWar->status !== 'upcoming') {
            return response()->json([
                'success' => false,
                'message' => 'War cannot be started in its current status'
            ], 400);
        }

        if ($crewWar->current_crews < 2) {
            return response()->json([
                'success' => false,
                'message' => 'Need at least 2 crews to start the war'
            ], 400);
        }

        try {
            DB::beginTransaction();

            $crewWar->update(['status' => 'active']);

            // Generate brackets based on war type
            $this->generateBrackets($crewWar);

            // Notify all participants
            $this->notifyParticipants($crewWar, 'war_started');

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Crew war started successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to start crew war', [
                'crew_war_id' => $crewWar->id,
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to start crew war',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Complete crew war
     */
    public function complete(Request $request, string $id): JsonResponse
    {
        $crewWar = CrewWar::findOrFail($id);
        $user = $request->user();

        // Check if user is the creator
        if ($crewWar->created_by !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Only the creator can complete the crew war'
            ], 403);
        }

        // Check if war can be completed
        if ($crewWar->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'War cannot be completed in its current status'
            ], 400);
        }

        try {
            DB::beginTransaction();

            $crewWar->update(['status' => 'completed']);

            // Calculate final results
            $this->calculateResults($crewWar);

            // Distribute prizes
            $this->distributePrizes($crewWar);

            // Notify all participants
            $this->notifyParticipants($crewWar, 'war_completed');

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Crew war completed successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to complete crew war', [
                'crew_war_id' => $crewWar->id,
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to complete crew war',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get crew war statistics
     */
    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $stats = [
            'total_wars' => CrewWar::count(),
            'active_wars' => CrewWar::where('status', 'active')->count(),
            'upcoming_wars' => CrewWar::where('status', 'upcoming')->count(),
            'completed_wars' => CrewWar::where('status', 'completed')->count(),
            'total_prize_pool' => CrewWar::sum('prize_pool'),
            'user_participations' => $user->crews()
                ->join('crew_war_participants', 'crews.id', '=', 'crew_war_participants.crew_id')
                ->count(),
            'user_wins' => $user->crews()
                ->join('crew_war_participants', 'crews.id', '=', 'crew_war_participants.crew_id')
                ->join('crew_war_results', 'crew_war_participants.id', '=', 'crew_war_results.participant_id')
                ->where('crew_war_results.position', 1)
                ->count(),
            'user_earnings' => $user->crews()
                ->join('crew_war_participants', 'crews.id', '=', 'crew_war_participants.crew_id')
                ->join('crew_war_results', 'crew_war_participants.id', '=', 'crew_war_results.participant_id')
                ->sum('crew_war_results.prize')
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Register crew for war
     */
    private function registerCrew(string $crewWarId, string $crewId, User $user): void
    {
        $crew = Crew::findOrFail($crewId);
        $crewMembers = $crew->members;

        $participant = $crewWar->participants()->create([
            'crew_id' => $crewId,
            'crew_name' => $crew->name,
            'crew_avatar' => $crew->avatar,
            'captain_id' => $crew->captain_id,
            'registered_at' => now(),
            'status' => 'registered',
            'wins' => 0,
            'losses' => 0,
            'points' => 0
        ]);

        // Add crew members
        foreach ($crewMembers as $member) {
            $participant->members()->create([
                'user_id' => $member->id,
                'nickname' => $member->nickname,
                'avatar' => $member->avatar,
                'skill_level' => $member->skill_level,
                'role' => $member->id === $crew->captain_id ? 'captain' : 'member',
                'is_active' => true
            ]);
        }

        // Update crew count
        $crewWar->increment('current_crews');
    }

    /**
     * Generate brackets for crew war
     */
    private function generateBrackets(CrewWar $crewWar): void
    {
        $participants = $crewWar->participants;
        $participantCount = $participants->count();

        switch ($crewWar->type) {
            case 'elimination':
                $this->generateEliminationBrackets($crewWar, $participants);
                break;
            case 'round_robin':
                $this->generateRoundRobinBrackets($crewWar, $participants);
                break;
            case 'bracket':
                $this->generateBracketTournament($crewWar, $participants);
                break;
            case 'crew_battle':
                $this->generateCrewBattleBrackets($crewWar, $participants);
                break;
        }
    }

    /**
     * Generate elimination brackets
     */
    private function generateEliminationBrackets(CrewWar $crewWar, $participants): void
    {
        $rounds = ceil(log($participants->count(), 2));
        
        for ($round = 1; $round <= $rounds; $round++) {
            $bracket = $crewWar->brackets()->create([
                'round' => $round,
                'status' => 'upcoming'
            ]);

            // Generate matches for this round
            $this->generateMatchesForRound($bracket, $participants, $round);
        }
    }

    /**
     * Generate round robin brackets
     */
    private function generateRoundRobinBrackets(CrewWar $crewWar, $participants): void
    {
        $bracket = $crewWar->brackets()->create([
            'round' => 1,
            'status' => 'upcoming'
        ]);

        // Generate all possible match combinations
        $participantArray = $participants->toArray();
        for ($i = 0; $i < count($participantArray); $i++) {
            for ($j = $i + 1; $j < count($participantArray); $j++) {
                $bracket->matches()->create([
                    'crew1_id' => $participantArray[$i]['id'],
                    'crew2_id' => $participantArray[$j]['id'],
                    'status' => 'upcoming',
                    'scheduled_at' => $crewWar->start_date
                ]);
            }
        }
    }

    /**
     * Generate bracket tournament
     */
    private function generateBracketTournament(CrewWar $crewWar, $participants): void
    {
        // Similar to elimination but with different seeding
        $this->generateEliminationBrackets($crewWar, $participants);
    }

    /**
     * Generate crew battle brackets
     */
    private function generateCrewBattleBrackets(CrewWar $crewWar, $participants): void
    {
        // Crew battle is a single match between two crews
        if ($participants->count() === 2) {
            $bracket = $crewWar->brackets()->create([
                'round' => 1,
                'status' => 'upcoming'
            ]);

            $bracket->matches()->create([
                'crew1_id' => $participants[0]->id,
                'crew2_id' => $participants[1]->id,
                'status' => 'upcoming',
                'scheduled_at' => $crewWar->start_date
            ]);
        }
    }

    /**
     * Generate matches for a round
     */
    private function generateMatchesForRound($bracket, $participants, int $round): void
    {
        // Implementation depends on the specific bracket type
        // This is a simplified version
    }

    /**
     * Calculate final results
     */
    private function calculateResults(CrewWar $crewWar): void
    {
        $participants = $crewWar->participants()
            ->orderBy('points', 'desc')
            ->orderBy('wins', 'desc')
            ->get();

        $position = 1;
        foreach ($participants as $participant) {
            $crewWar->results()->create([
                'participant_id' => $participant->id,
                'position' => $position,
                'prize' => $this->calculatePrize($crewWar, $position),
                'points' => $participant->points
            ]);
            $position++;
        }
    }

    /**
     * Calculate prize for position
     */
    private function calculatePrize(CrewWar $crewWar, int $position): int
    {
        $totalPrize = $crewWar->prize_pool;
        
        switch ($position) {
            case 1:
                return (int) ($totalPrize * 0.5); // 50% to winner
            case 2:
                return (int) ($totalPrize * 0.3); // 30% to second
            case 3:
                return (int) ($totalPrize * 0.2); // 20% to third
            default:
                return 0;
        }
    }

    /**
     * Distribute prizes to winners
     */
    private function distributePrizes(CrewWar $crewWar): void
    {
        $results = $crewWar->results()->where('prize', '>', 0)->get();
        
        foreach ($results as $result) {
            $participant = $result->participant;
            $crew = $participant->crew;
            
            // Distribute prize to crew members
            $this->distributePrizeToCrew($crew, $result->prize);
        }
    }

    /**
     * Distribute prize to crew members
     */
    private function distributePrizeToCrew(Crew $crew, int $prize): void
    {
        $members = $crew->members;
        $memberCount = $members->count();
        $prizePerMember = $prize / $memberCount;
        
        foreach ($members as $member) {
            // Add prize to member's wallet
            $member->wallet()->increment('balance', $prizePerMember);
            
            // Create transaction record
            $member->transactions()->create([
                'type' => 'crew_war_prize',
                'amount' => $prizePerMember,
                'description' => "Crew war prize from {$crew->name}",
                'status' => 'completed'
            ]);
        }
    }

    /**
     * Notify participants
     */
    private function notifyParticipants(CrewWar $crewWar, string $event): void
    {
        foreach ($crewWar->participants as $participant) {
            foreach ($participant->members as $member) {
                $this->notificationService->notifyUser($member->user, $event, [
                    'crew_war_id' => $crewWar->id,
                    'crew_war_name' => $crewWar->name,
                    'crew_name' => $participant->crew_name
                ]);
            }
        }
    }
}
