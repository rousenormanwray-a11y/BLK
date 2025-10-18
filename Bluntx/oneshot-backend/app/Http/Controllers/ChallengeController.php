<?php

namespace App\Http\Controllers;

use App\Models\Challenge;
use App\Models\User;
use App\Models\ChallengeCounterOffer;
use App\Models\ChallengeDispute;
use App\Models\ChallengeVerification;
use App\Models\ChallengeTemplate;
use App\Models\ChallengeFeedback;
use App\Models\PlayerTrustRank;
use App\Services\ChallengeService;
use App\Services\EnhancedChallengeService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class ChallengeController extends Controller
{
    protected ChallengeService $challengeService;
    protected EnhancedChallengeService $enhancedChallengeService;

    public function __construct(ChallengeService $challengeService, EnhancedChallengeService $enhancedChallengeService)
    {
        $this->challengeService = $challengeService;
        $this->enhancedChallengeService = $enhancedChallengeService;
    }

    /**
     * Create a new challenge
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'opponent_phone' => 'required|string|regex:/^0[789][01]\d{8}$/',
            'stake_amount' => 'required|numeric|min:1000|max:100000',
            'venue_id' => 'required|exists:venues,id',
            'table_id' => 'required|exists:tables,id',
            'challenge_date' => 'required|date|after:today',
            'start_time' => 'required|date_format:H:i',
            'description' => 'sometimes|string|max:500',
            'insurance_enabled' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $challenge = $this->challengeService->createChallenge($request->all(), $request->user());
            
            return response()->json([
                'success' => true,
                'message' => 'Challenge sent successfully',
                'data' => $challenge
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Accept a challenge
     */
    public function accept(Request $request, $id): JsonResponse
    {
        try {
            $challenge = Challenge::findOrFail($id);
            $acceptedChallenge = $this->challengeService->acceptChallenge($challenge, $request->user());
            
            return response()->json([
                'success' => true,
                'message' => 'Challenge accepted successfully',
                'data' => $acceptedChallenge
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Decline a challenge
     */
    public function decline(Request $request, $id): JsonResponse
    {
        try {
            $challenge = Challenge::findOrFail($id);
            $declinedChallenge = $this->challengeService->declineChallenge($challenge, $request->user());
            
            return response()->json([
                'success' => true,
                'message' => 'Challenge declined successfully',
                'data' => $declinedChallenge
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Submit challenge result
     */
    public function submitResult(Request $request, $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'winner_id' => 'required|exists:users,id',
            'challenger_score' => 'required|integer|min:0',
            'opponent_score' => 'required|integer|min:0',
            'notes' => 'sometimes|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $challenge = Challenge::findOrFail($id);
            $completedChallenge = $this->challengeService->submitResult($challenge, $request->all(), $request->user());
            
            return response()->json([
                'success' => true,
                'message' => 'Challenge result submitted successfully',
                'data' => $completedChallenge
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Get user's challenges
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $challenges = Challenge::where('challenger_id', $user->id)
            ->orWhere('opponent_id', $user->id)
            ->with(['challenger', 'opponent', 'venue', 'table'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);
        
        return response()->json([
            'success' => true,
            'data' => $challenges
        ]);
    }

    /**
     * Get challenge details
     */
    public function show(Request $request, $id): JsonResponse
    {
        $challenge = Challenge::where('id', $id)
            ->where(function($query) use ($request) {
                $query->where('challenger_id', $request->user()->id)
                      ->orWhere('opponent_id', $request->user()->id);
            })
            ->with(['challenger', 'opponent', 'venue', 'table', 'counterOffers', 'disputes'])
            ->firstOrFail();
        
        return response()->json([
            'success' => true,
            'data' => $challenge
        ]);
    }

    /**
     * Create a counter offer
     */
    public function createCounterOffer(Request $request, $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'counter_stake_amount' => 'required|numeric|min:1000|max:100000',
            'counter_message' => 'sometimes|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $challenge = Challenge::findOrFail($id);
            $counterOffer = $this->challengeService->createCounterOffer($challenge, $request->user(), $request->all());
            
            return response()->json([
                'success' => true,
                'message' => 'Counter offer created successfully',
                'data' => $counterOffer
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Accept a counter offer
     */
    public function acceptCounterOffer(Request $request, $id): JsonResponse
    {
        try {
            $counterOffer = ChallengeCounterOffer::findOrFail($id);
            $challenge = $this->challengeService->acceptCounterOffer($counterOffer, $request->user());
            
            return response()->json([
                'success' => true,
                'message' => 'Counter offer accepted successfully',
                'data' => $challenge
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Decline a counter offer
     */
    public function declineCounterOffer(Request $request, $id): JsonResponse
    {
        try {
            $counterOffer = ChallengeCounterOffer::findOrFail($id);
            
            if ($counterOffer->challenge->challenger_id !== $request->user()->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized to decline this counter offer'
                ], 403);
            }
            
            $counterOffer->update(['status' => 'declined']);
            
            return response()->json([
                'success' => true,
                'message' => 'Counter offer declined successfully',
                'data' => $counterOffer->fresh()
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Create a dispute
     */
    public function createDispute(Request $request, $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'dispute_reason' => 'required|string|max:1000',
            'evidence' => 'sometimes|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $challenge = Challenge::findOrFail($id);
            $dispute = $this->challengeService->createDispute($challenge, $request->user(), $request->all());
            
            return response()->json([
                'success' => true,
                'message' => 'Dispute created successfully',
                'data' => $dispute
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Get challenge eligibility
     */
    public function checkEligibility(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'opponent_phone' => 'required|string|regex:/^0[789][01]\d{8}$/',
            'stake_amount' => 'required|numeric|min:1000|max:100000',
            'insurance_enabled' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $opponent = User::where('phone', $request->opponent_phone)->firstOrFail();
            $eligibility = $this->challengeService->canChallenge($request->user(), $opponent);
            $fees = $this->challengeService->calculateChallengeFees(
                $request->user(), 
                $opponent, 
                $request->stake_amount, 
                $request->insurance_enabled ?? false
            );
            
            return response()->json([
                'success' => true,
                'data' => [
                    'eligibility' => $eligibility,
                    'fees' => $fees,
                    'opponent' => [
                        'id' => $opponent->id,
                        'nickname' => $opponent->nickname,
                        'avatar' => $opponent->avatar,
                        'rank' => $opponent->profile?->rank ?? 999,
                    ]
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Process expired challenges (admin endpoint)
     */
    public function processExpired(Request $request): JsonResponse
    {
        try {
            $processed = $this->challengeService->processExpiredChallenges();
            
            return response()->json([
                'success' => true,
                'message' => "Processed {$processed} expired challenges",
                'data' => ['processed_count' => $processed]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    // v2.4.0 Enhanced Challenge System Endpoints

    /**
     * Submit verification for a challenge
     */
    public function submitVerification(Request $request, $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'method' => 'required|in:attendant,photo,agreement',
            'metadata' => 'sometimes|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $challenge = Challenge::findOrFail($id);
            $verification = $this->enhancedChallengeService->submitVerification(
                $challenge,
                $request->method,
                $request->user(),
                $request->metadata ?? []
            );
            
            return response()->json([
                'success' => true,
                'message' => 'Verification submitted successfully',
                'data' => $verification
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Get verification status for a challenge
     */
    public function getVerificationStatus(Request $request, $id): JsonResponse
    {
        try {
            $challenge = Challenge::findOrFail($id);
            $status = $challenge->getVerificationStatusSummary();
            
            return response()->json([
                'success' => true,
                'data' => $status
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Request attendant verification
     */
    public function requestAttendantVerification(Request $request, $id): JsonResponse
    {
        try {
            $challenge = Challenge::findOrFail($id);
            
            // TODO: Notify venue attendant
            // This would typically send a notification to the venue's attendant
            
            return response()->json([
                'success' => true,
                'message' => 'Attendant verification requested',
                'data' => ['challenge_id' => $challenge->id]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Complete challenge with enhanced verification
     */
    public function completeWithVerification(Request $request, $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'winner_id' => 'required|exists:users,id',
            'challenger_score' => 'required|integer|min:0',
            'opponent_score' => 'required|integer|min:0',
            'notes' => 'sometimes|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $challenge = Challenge::findOrFail($id);
            $completedChallenge = $this->enhancedChallengeService->completeChallenge($challenge, $request->all());
            
            return response()->json([
                'success' => true,
                'message' => 'Challenge completed successfully',
                'data' => $completedChallenge
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Submit post-match feedback
     */
    public function submitFeedback(Request $request, $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'to_user_id' => 'required|exists:users,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'sometimes|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $challenge = Challenge::findOrFail($id);
            $toUser = User::findOrFail($request->to_user_id);
            
            $feedback = $this->enhancedChallengeService->submitFeedback(
                $challenge,
                $request->user(),
                $toUser,
                $request->rating,
                $request->comment
            );
            
            return response()->json([
                'success' => true,
                'message' => 'Feedback submitted successfully',
                'data' => $feedback
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Get live challenge feed
     */
    public function getLiveFeed(Request $request): JsonResponse
    {
        try {
            $limit = $request->get('limit', 20);
            $challenges = $this->enhancedChallengeService->getLiveChallengeFeed($limit);
            
            return response()->json([
                'success' => true,
                'data' => $challenges
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Get challenge templates
     */
    public function getTemplates(Request $request): JsonResponse
    {
        try {
            $templates = $this->enhancedChallengeService->getUserTemplates($request->user());
            
            return response()->json([
                'success' => true,
                'data' => $templates
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Save challenge template
     */
    public function saveTemplate(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:100',
            'stake_amount' => 'required|numeric|min:100|max:100000',
            'game_type' => 'required|string|in:8-ball,9-ball,10-ball,straight_pool',
            'best_of' => 'required|integer|min:1|max:5',
            'is_default' => 'sometimes|boolean',
            'settings' => 'sometimes|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $template = $this->enhancedChallengeService->saveTemplate($request->user(), $request->all());
            
            return response()->json([
                'success' => true,
                'message' => 'Template saved successfully',
                'data' => $template
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Get player trust rank
     */
    public function getTrustRank(Request $request, $userId): JsonResponse
    {
        try {
            $user = User::findOrFail($userId);
            $trustRank = $user->trustRank ?? PlayerTrustRank::create([
                'user_id' => $user->id,
                'score' => 50,
                'last_updated' => now(),
            ]);
            
            return response()->json([
                'success' => true,
                'data' => [
                    'user_id' => $user->id,
                    'score' => $trustRank->score,
                    'trust_level' => $trustRank->trust_level,
                    'trust_level_color' => $trustRank->trust_level_color,
                    'last_updated' => $trustRank->last_updated,
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Get stake limits for skill levels
     */
    public function getStakeLimits(Request $request): JsonResponse
    {
        try {
            $limits = $this->enhancedChallengeService->getStakeLimits();
            
            return response()->json([
                'success' => true,
                'data' => $limits
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Enable MatchGuard insurance
     */
    public function enableMatchGuard(Request $request, $id): JsonResponse
    {
        try {
            $challenge = Challenge::findOrFail($id);
            
            if (!$challenge->isEligibleForMatchGuard()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Challenge is not eligible for MatchGuard insurance'
                ], 400);
            }
            
            $fee = $challenge->calculateMatchGuardFee();
            $challenge->update([
                'matchguard_enabled' => true,
                'matchguard_fee' => $fee,
            ]);
            
            return response()->json([
                'success' => true,
                'message' => 'MatchGuard insurance enabled',
                'data' => [
                    'challenge_id' => $challenge->id,
                    'matchguard_fee' => $fee,
                    'total_amount' => $challenge->total_amount,
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }
}
