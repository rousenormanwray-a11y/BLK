<?php

namespace App\Http\Controllers;

use App\Models\FriendlyDuel;
use App\Models\User;
use App\Models\UserLocation;
use App\Services\GamificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class FriendlyDuelController extends Controller
{
    protected GamificationService $gamificationService;

    public function __construct(GamificationService $gamificationService)
    {
        $this->gamificationService = $gamificationService;
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $status = $request->get('status', 'active');

        $query = FriendlyDuel::where(function ($q) use ($user) {
            $q->where('challenger_id', $user->id)
              ->orWhere('opponent_id', $user->id);
        });

        if ($status === 'active') {
            $query->active();
        } else {
            $query->where('status', $status);
        }

        $duels = $query->with(['challenger', 'opponent', 'winner'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($duel) use ($user) {
                $isChallenger = $duel->challenger_id === $user->id;
                $otherUser = $isChallenger ? $duel->opponent : $duel->challenger;

                return [
                    'id' => $duel->id,
                    'type' => $isChallenger ? 'challenger' : 'opponent',
                    'other_user' => [
                        'id' => $otherUser->id,
                        'nickname' => $otherUser->nickname,
                        'avatar' => $otherUser->avatar,
                        'rank' => $otherUser->rank ?? 0,
                    ],
                    'location' => [
                        'latitude' => $duel->latitude,
                        'longitude' => $duel->longitude,
                        'venue_name' => $duel->venue_name,
                    ],
                    'stake' => [
                        'type' => $duel->stake_type,
                        'value' => $duel->stake_value,
                    ],
                    'status' => $duel->status,
                    'message' => $duel->message,
                    'expires_at' => $duel->expires_at,
                    'accepted_at' => $duel->accepted_at,
                    'completed_at' => $duel->completed_at,
                    'winner' => $duel->winner ? [
                        'id' => $duel->winner->id,
                        'nickname' => $duel->winner->nickname,
                    ] : null,
                    'result' => $duel->result,
                    'created_at' => $duel->created_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $duels
        ]);
    }

    public function create(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'opponent_id' => 'required|exists:users,id|different:user_id',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'venue_name' => 'nullable|string|max:255',
            'stake_type' => 'required|in:none,points,bragging',
            'stake_value' => 'nullable|integer|min:0',
            'message' => 'nullable|string|max:500',
            'expires_in_hours' => 'nullable|integer|min:1|max:24',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $opponentId = $request->opponent_id;

        // Check if there's already a pending duel between these users
        $existingDuel = FriendlyDuel::where(function ($q) use ($user, $opponentId) {
            $q->where('challenger_id', $user->id)->where('opponent_id', $opponentId)
              ->orWhere('challenger_id', $opponentId)->where('opponent_id', $user->id);
        })->where('status', FriendlyDuel::STATUS_PENDING)->first();

        if ($existingDuel) {
            return response()->json([
                'success' => false,
                'message' => 'There is already a pending duel between you and this player'
            ], 400);
        }

        $expiresInHours = $request->get('expires_in_hours', 2);
        $expiresAt = now()->addHours($expiresInHours);

        $duel = FriendlyDuel::create([
            'challenger_id' => $user->id,
            'opponent_id' => $opponentId,
            'latitude' => $request->latitude,
            'longitude' => $request->longitude,
            'venue_name' => $request->venue_name,
            'stake_type' => $request->stake_type,
            'stake_value' => $request->stake_value ?? 0,
            'status' => FriendlyDuel::STATUS_PENDING,
            'message' => $request->message,
            'expires_at' => $expiresAt,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Friendly duel challenge sent',
            'data' => $duel
        ]);
    }

    public function accept(Request $request, int $duelId): JsonResponse
    {
        $user = $request->user();

        $duel = FriendlyDuel::where('id', $duelId)
            ->where('opponent_id', $user->id)
            ->where('status', FriendlyDuel::STATUS_PENDING)
            ->first();

        if (!$duel) {
            return response()->json([
                'success' => false,
                'message' => 'Duel not found or cannot be accepted'
            ], 404);
        }

        if ($duel->isExpired()) {
            $duel->update(['status' => FriendlyDuel::STATUS_EXPIRED]);
            return response()->json([
                'success' => false,
                'message' => 'Duel has expired'
            ], 400);
        }

        $duel->update([
            'status' => FriendlyDuel::STATUS_ACCEPTED,
            'accepted_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Duel accepted',
            'data' => $duel
        ]);
    }

    public function decline(Request $request, int $duelId): JsonResponse
    {
        $user = $request->user();

        $duel = FriendlyDuel::where('id', $duelId)
            ->where('opponent_id', $user->id)
            ->where('status', FriendlyDuel::STATUS_PENDING)
            ->first();

        if (!$duel) {
            return response()->json([
                'success' => false,
                'message' => 'Duel not found'
            ], 404);
        }

        $duel->update(['status' => FriendlyDuel::STATUS_DECLINED]);

        return response()->json([
            'success' => true,
            'message' => 'Duel declined',
            'data' => $duel
        ]);
    }

    public function complete(Request $request, int $duelId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'winner_id' => 'required|exists:users,id',
            'result' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $winnerId = $request->winner_id;

        $duel = FriendlyDuel::where('id', $duelId)
            ->where(function ($q) use ($user) {
                $q->where('challenger_id', $user->id)
                  ->orWhere('opponent_id', $user->id);
            })
            ->where('status', FriendlyDuel::STATUS_ACCEPTED)
            ->first();

        if (!$duel) {
            return response()->json([
                'success' => false,
                'message' => 'Duel not found or cannot be completed'
            ], 404);
        }

        // Verify winner is one of the duel participants
        if (!in_array($winnerId, [$duel->challenger_id, $duel->opponent_id])) {
            return response()->json([
                'success' => false,
                'message' => 'Winner must be one of the duel participants'
            ], 400);
        }

        DB::transaction(function () use ($duel, $winnerId, $request) {
            $duel->update([
                'status' => FriendlyDuel::STATUS_COMPLETED,
                'completed_at' => now(),
                'winner_id' => $winnerId,
                'result' => $request->result,
            ]);

            $winner = User::find($winnerId);
            $loser = $winnerId === $duel->challenger_id ? $duel->opponent : $duel->challenger;

            // Award XP and record wins/losses
            $this->gamificationService->recordWin($winner);
            $this->gamificationService->recordLoss($loser);

            // Handle stake rewards if applicable
            if ($duel->stake_type === FriendlyDuel::STAKE_TYPE_POINTS && $duel->stake_value > 0) {
                // Award points to winner (this would need to be implemented in the wallet system)
                // For now, we'll just record it in the gamification system
                $this->gamificationService->addXP($winner, $duel->stake_value, 'friendly_duel_win');
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Duel completed successfully',
            'data' => $duel->fresh(['challenger', 'opponent', 'winner'])
        ]);
    }

    public function cancel(Request $request, int $duelId): JsonResponse
    {
        $user = $request->user();

        $duel = FriendlyDuel::where('id', $duelId)
            ->where('challenger_id', $user->id)
            ->where('status', FriendlyDuel::STATUS_PENDING)
            ->first();

        if (!$duel) {
            return response()->json([
                'success' => false,
                'message' => 'Duel not found or cannot be cancelled'
            ], 404);
        }

        $duel->update(['status' => FriendlyDuel::STATUS_CANCELLED]);

        return response()->json([
            'success' => true,
            'message' => 'Duel cancelled',
            'data' => $duel
        ]);
    }

    public function getNearbyDuels(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'radius' => 'nullable|integer|min:1|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $latitude = $request->latitude;
        $longitude = $request->longitude;
        $radius = $request->get('radius', 5);

        $duels = FriendlyDuel::active()
            ->nearby($latitude, $longitude, $radius)
            ->with(['challenger', 'opponent'])
            ->limit(20)
            ->get()
            ->map(function ($duel) {
                return [
                    'id' => $duel->id,
                    'challenger' => [
                        'id' => $duel->challenger->id,
                        'nickname' => $duel->challenger->nickname,
                        'avatar' => $duel->challenger->avatar,
                        'rank' => $duel->challenger->rank ?? 0,
                    ],
                    'opponent' => [
                        'id' => $duel->opponent->id,
                        'nickname' => $duel->opponent->nickname,
                        'avatar' => $duel->opponent->avatar,
                        'rank' => $duel->opponent->rank ?? 0,
                    ],
                    'location' => [
                        'latitude' => $duel->latitude,
                        'longitude' => $duel->longitude,
                        'venue_name' => $duel->venue_name,
                        'distance' => round($duel->distance, 2),
                    ],
                    'stake' => [
                        'type' => $duel->stake_type,
                        'value' => $duel->stake_value,
                    ],
                    'status' => $duel->status,
                    'message' => $duel->message,
                    'expires_at' => $duel->expires_at,
                    'created_at' => $duel->created_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'duels' => $duels,
                'radius_km' => $radius,
                'center' => [
                    'latitude' => $latitude,
                    'longitude' => $longitude,
                ]
            ]
        ]);
    }
}
