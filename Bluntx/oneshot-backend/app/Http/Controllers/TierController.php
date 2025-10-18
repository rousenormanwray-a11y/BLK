<?php

namespace App\Http\Controllers;

use App\Models\UserTier;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class TierController extends Controller
{
    public function index(): JsonResponse
    {
        $tiers = UserTier::active()
            ->orderBy('tier_level')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $tiers
        ]);
    }

    public function getUserTier(Request $request): JsonResponse
    {
        $user = $request->user();
        $tier = UserTier::where('user_id', $user->id)
            ->active()
            ->first();

        if (!$tier) {
            // Create default tier for new users
            $tier = $this->createDefaultTier($user);
        }

        return response()->json([
            'success' => true,
            'data' => $tier
        ]);
    }

    public function checkChallengeEligibility(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'opponent_id' => 'required|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $opponent = User::findOrFail($request->opponent_id);

        $userTier = UserTier::where('user_id', $user->id)->active()->first();
        $opponentTier = UserTier::where('user_id', $opponent->id)->active()->first();

        if (!$userTier) {
            $userTier = $this->createDefaultTier($user);
        }

        if (!$opponentTier) {
            $opponentTier = $this->createDefaultTier($opponent);
        }

        $canChallenge = $userTier->canChallengeRank($opponentTier->tier_level);
        $challengeFee = $userTier->getChallengeFeeForRank($opponentTier->tier_level);

        return response()->json([
            'success' => true,
            'data' => [
                'can_challenge' => $canChallenge,
                'challenge_fee' => $challengeFee,
                'user_tier' => $userTier,
                'opponent_tier' => $opponentTier,
                'reason' => $this->getEligibilityReason($userTier, $opponentTier)
            ]
        ]);
    }

    public function upgradeTier(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'tier_name' => 'required|string|in:Bronze,Silver,Gold,Platinum',
            'duration_days' => 'nullable|integer|min:1|max:365',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $tierName = $request->tier_name;
        $durationDays = $request->duration_days ?? 30;

        // Deactivate current tier
        UserTier::where('user_id', $user->id)
            ->update(['is_active' => false]);

        // Create new tier
        $tier = UserTier::create([
            'user_id' => $user->id,
            'tier_name' => $tierName,
            'tier_level' => $this->getTierLevel($tierName),
            'challenge_fee' => $this->getTierChallengeFee($tierName),
            'min_stake' => $this->getTierMinStake($tierName),
            'max_stake' => $this->getTierMaxStake($tierName),
            'perks' => $this->getTierPerks($tierName),
            'is_active' => true,
            'expires_at' => now()->addDays($durationDays),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tier upgraded successfully',
            'data' => $tier
        ]);
    }

    private function createDefaultTier(User $user): UserTier
    {
        return UserTier::create([
            'user_id' => $user->id,
            'tier_name' => 'Bronze',
            'tier_level' => 50, // Default rank for new users
            'challenge_fee' => 0,
            'min_stake' => 100,
            'max_stake' => 10000,
            'perks' => ['basic_features'],
            'is_active' => true,
        ]);
    }

    private function getEligibilityReason(UserTier $userTier, UserTier $opponentTier): string
    {
        if ($userTier->tier_level <= 10 && $opponentTier->tier_level <= 10) {
            return 'Top 10 players can challenge each other for free';
        }

        if ($userTier->tier_level > 10 && $opponentTier->tier_level > 10) {
            return 'Players outside top 10 can challenge each other freely';
        }

        if ($userTier->tier_level > 10 && $opponentTier->tier_level <= 10) {
            if ($userTier->tier_name === 'Gold') {
                return 'Gold tier members can challenge top 10 players';
            }
            return 'Challenge fee required to challenge top 10 players';
        }

        return 'Challenge not allowed';
    }

    private function getTierLevel(string $tierName): int
    {
        return match ($tierName) {
            'Platinum' => 5,
            'Gold' => 10,
            'Silver' => 25,
            'Bronze' => 50,
            default => 50,
        };
    }

    private function getTierChallengeFee(string $tierName): float
    {
        return match ($tierName) {
            'Platinum' => 0,
            'Gold' => 0,
            'Silver' => 500,
            'Bronze' => 1000,
            default => 1000,
        };
    }

    private function getTierMinStake(string $tierName): float
    {
        return match ($tierName) {
            'Platinum' => 50,
            'Gold' => 100,
            'Silver' => 200,
            'Bronze' => 500,
            default => 500,
        };
    }

    private function getTierMaxStake(string $tierName): float
    {
        return match ($tierName) {
            'Platinum' => 100000,
            'Gold' => 50000,
            'Silver' => 25000,
            'Bronze' => 10000,
            default => 10000,
        };
    }

    private function getTierPerks(string $tierName): array
    {
        return match ($tierName) {
            'Platinum' => ['all_features', 'priority_support', 'exclusive_tournaments', 'custom_avatar'],
            'Gold' => ['all_features', 'priority_support', 'exclusive_tournaments'],
            'Silver' => ['advanced_features', 'priority_support'],
            'Bronze' => ['basic_features'],
            default => ['basic_features'],
        };
    }
}
