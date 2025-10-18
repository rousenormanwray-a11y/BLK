<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Achievement;
use App\Services\GamificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class GamificationController extends Controller
{
    protected GamificationService $gamificationService;

    public function __construct(GamificationService $gamificationService)
    {
        $this->gamificationService = $gamificationService;
    }

    public function getUserStats(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'success' => true,
            'data' => [
                'xp' => $user->xp,
                'level' => $user->level,
                'rank' => $user->rank,
                'win_streak' => $user->win_streak,
                'total_wins' => $user->total_wins,
                'total_losses' => $user->total_losses,
                'total_money_won' => $user->total_money_won,
                'total_money_lost' => $user->total_money_lost,
                'login_streak' => $user->login_streak,
                'win_rate' => $this->calculateWinRate($user),
                'xp_to_next_level' => $this->calculateXPToNextLevel($user),
            ]
        ]);
    }

    public function getAchievements(Request $request): JsonResponse
    {
        $user = $request->user();
        $category = $request->get('category');
        $status = $request->get('status', 'all'); // all, unlocked, locked

        $achievements = $this->gamificationService->getUserAchievements($user);

        if ($category) {
            $achievements = array_filter($achievements, function ($achievement) use ($category) {
                return $achievement['category'] === $category;
            });
        }

        if ($status === 'unlocked') {
            $achievements = array_filter($achievements, function ($achievement) {
                return $achievement['is_unlocked'];
            });
        } elseif ($status === 'locked') {
            $achievements = array_filter($achievements, function ($achievement) {
                return !$achievement['is_unlocked'];
            });
        }

        return response()->json([
            'success' => true,
            'data' => array_values($achievements)
        ]);
    }

    public function getLeaderboard(Request $request): JsonResponse
    {
        $type = $request->get('type', 'xp'); // xp, wins, win_streak, rank
        $limit = $request->get('limit', 50);

        $query = User::select([
            'id', 'nickname', 'avatar', 'xp', 'level', 'rank', 
            'win_streak', 'total_wins', 'total_losses'
        ])->whereNotNull('nickname');

        switch ($type) {
            case 'xp':
                $query->orderBy('xp', 'desc');
                break;
            case 'wins':
                $query->orderBy('total_wins', 'desc');
                break;
            case 'win_streak':
                $query->orderBy('win_streak', 'desc');
                break;
            case 'rank':
                $query->orderBy('rank', 'asc'); // Lower rank number is better
                break;
            default:
                $query->orderBy('xp', 'desc');
        }

        $leaderboard = $query->limit($limit)->get()->map(function ($user, $index) use ($type) {
            return [
                'position' => $index + 1,
                'user' => [
                    'id' => $user->id,
                    'nickname' => $user->nickname,
                    'avatar' => $user->avatar,
                    'level' => $user->level,
                ],
                'value' => $this->getLeaderboardValue($user, $type),
                'stats' => [
                    'xp' => $user->xp,
                    'rank' => $user->rank,
                    'win_streak' => $user->win_streak,
                    'total_wins' => $user->total_wins,
                    'win_rate' => $this->calculateWinRate($user),
                ]
            ];
        });

        return response()->json([
            'success' => true,
            'data' => [
                'type' => $type,
                'leaderboard' => $leaderboard
            ]
        ]);
    }

    public function getUserPosition(Request $request): JsonResponse
    {
        $user = $request->user();
        $type = $request->get('type', 'xp');

        $position = $this->getUserLeaderboardPosition($user, $type);

        return response()->json([
            'success' => true,
            'data' => [
                'position' => $position,
                'type' => $type,
                'user_stats' => [
                    'xp' => $user->xp,
                    'level' => $user->level,
                    'rank' => $user->rank,
                    'win_streak' => $user->win_streak,
                    'total_wins' => $user->total_wins,
                ]
            ]
        ]);
    }

    public function addXP(Request $request): JsonResponse
    {
        $request->validate([
            'xp' => 'required|integer|min:1|max:10000',
            'source' => 'nullable|string|max:255',
        ]);

        $user = $request->user();
        $xp = $request->xp;
        $source = $request->source ?? 'manual';

        $result = $this->gamificationService->addXP($user, $xp, $source);

        return response()->json([
            'success' => true,
            'message' => 'XP added successfully',
            'data' => $result
        ]);
    }

    public function recordWin(Request $request): JsonResponse
    {
        $request->validate([
            'money_won' => 'nullable|numeric|min:0',
        ]);

        $user = $request->user();
        $moneyWon = $request->money_won ?? 0;

        $result = $this->gamificationService->recordWin($user, $moneyWon);

        return response()->json([
            'success' => true,
            'message' => 'Win recorded successfully',
            'data' => $result
        ]);
    }

    public function recordLoss(Request $request): JsonResponse
    {
        $request->validate([
            'money_lost' => 'nullable|numeric|min:0',
        ]);

        $user = $request->user();
        $moneyLost = $request->money_lost ?? 0;

        $result = $this->gamificationService->recordLoss($user, $moneyLost);

        return response()->json([
            'success' => true,
            'message' => 'Loss recorded successfully',
            'data' => $result
        ]);
    }

    private function calculateWinRate(User $user): float
    {
        $totalGames = $user->total_wins + $user->total_losses;
        return $totalGames > 0 ? round(($user->total_wins / $totalGames) * 100, 2) : 0;
    }

    private function calculateXPToNextLevel(User $user): int
    {
        $currentLevelXP = pow($user->level - 1, 2) * 100;
        $nextLevelXP = pow($user->level, 2) * 100;
        return $nextLevelXP - $user->xp;
    }

    private function getLeaderboardValue(User $user, string $type): mixed
    {
        return match ($type) {
            'xp' => $user->xp,
            'wins' => $user->total_wins,
            'win_streak' => $user->win_streak,
            'rank' => $user->rank,
            default => $user->xp,
        };
    }

    private function getUserLeaderboardPosition(User $user, string $type): int
    {
        $query = User::whereNotNull('nickname');

        switch ($type) {
            case 'xp':
                $query->where('xp', '>', $user->xp);
                break;
            case 'wins':
                $query->where('total_wins', '>', $user->total_wins);
                break;
            case 'win_streak':
                $query->where('win_streak', '>', $user->win_streak);
                break;
            case 'rank':
                $query->where('rank', '<', $user->rank)->whereNotNull('rank');
                break;
        }

        return $query->count() + 1;
    }
}
