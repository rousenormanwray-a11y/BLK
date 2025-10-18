<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\UserProfile;
use App\Models\Challenge;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class LeaderboardController extends Controller
{
    /**
     * Get leaderboard
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $type = $request->query('type', 'challenges');

            if ($type === 'xp') {
                $leaderboard = $this->getXPLeaderboard();
            } else {
                $leaderboard = $this->getChallengeLeaderboard();
            }

            return response()->json([
                'success' => true,
                'message' => 'Leaderboard retrieved successfully',
                'data' => [
                    'type' => $type,
                    'leaderboard' => $leaderboard,
                    'updated_at' => now()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve leaderboard',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get user's position in leaderboard
     */
    public function userPosition(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            $type = $request->query('type', 'challenges');

            $position = $this->getUserPosition($user, $type);
            $totalUsers = User::count();

            return response()->json([
                'success' => true,
                'data' => [
                    'user' => $user->load(['profile', 'wallet']),
                    'position' => $position,
                    'total_users' => $totalUsers,
                    'type' => $type
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get user position',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get XP-based leaderboard
     */
    private function getXPLeaderboard(): array
    {
        return UserProfile::with('user')
            ->orderBy('xp', 'desc')
            ->orderBy('level', 'desc')
            ->limit(50)
            ->get()
            ->map(function ($profile, $index) {
                return [
                    'rank' => $index + 1,
                    'user_id' => $profile->user_id,
                    'nickname' => $profile->user->nickname,
                    'avatar' => $profile->user->avatar,
                    'xp' => $profile->xp,
                    'level' => $profile->level,
                    'total_games' => $profile->total_games,
                    'win_rate' => $profile->total_games > 0 ? round(($profile->wins / $profile->total_games) * 100, 1) : 0
                ];
            })
            ->toArray();
    }

    /**
     * Get challenge-based leaderboard
     */
    private function getChallengeLeaderboard(): array
    {
        $challengeStats = DB::table('challenges')
            ->select([
                'challenger_id as user_id',
                DB::raw('COUNT(*) as total_challenges'),
                DB::raw('SUM(CASE WHEN winner_id = challenger_id THEN 1 ELSE 0 END) as wins'),
                DB::raw('SUM(CASE WHEN winner_id = opponent_id THEN 1 ELSE 0 END) as losses'),
                DB::raw('SUM(CASE WHEN winner_id = challenger_id THEN stake_amount ELSE 0 END) as total_winnings'),
                DB::raw('SUM(CASE WHEN winner_id = opponent_id THEN stake_amount ELSE 0 END) as total_losses')
            ])
            ->where('status', 'completed')
            ->groupBy('challenger_id')
            ->union(
                DB::table('challenges')
                    ->select([
                        'opponent_id as user_id',
                        DB::raw('COUNT(*) as total_challenges'),
                        DB::raw('SUM(CASE WHEN winner_id = opponent_id THEN 1 ELSE 0 END) as wins'),
                        DB::raw('SUM(CASE WHEN winner_id = challenger_id THEN 1 ELSE 0 END) as losses'),
                        DB::raw('SUM(CASE WHEN winner_id = opponent_id THEN stake_amount ELSE 0 END) as total_winnings'),
                        DB::raw('SUM(CASE WHEN winner_id = challenger_id THEN stake_amount ELSE 0 END) as total_losses')
                    ])
                    ->where('status', 'completed')
                    ->groupBy('opponent_id')
            )
            ->get();

        // Aggregate stats by user
        $userStats = [];
        foreach ($challengeStats as $stat) {
            if (!isset($userStats[$stat->user_id])) {
                $userStats[$stat->user_id] = [
                    'user_id' => $stat->user_id,
                    'total_challenges' => 0,
                    'wins' => 0,
                    'losses' => 0,
                    'total_winnings' => 0,
                    'total_losses' => 0
                ];
            }

            $userStats[$stat->user_id]['total_challenges'] += $stat->total_challenges;
            $userStats[$stat->user_id]['wins'] += $stat->wins;
            $userStats[$stat->user_id]['losses'] += $stat->losses;
            $userStats[$stat->user_id]['total_winnings'] += $stat->total_winnings;
            $userStats[$stat->user_id]['total_losses'] += $stat->total_losses;
        }

        // Get user details and calculate win rate
        $userIds = array_keys($userStats);
        $users = User::whereIn('id', $userIds)->get()->keyBy('id');

        $leaderboard = [];
        foreach ($userStats as $userId => $stats) {
            $user = $users[$userId];
            $totalGames = $stats['wins'] + $stats['losses'];
            $winRate = $totalGames > 0 ? round(($stats['wins'] / $totalGames) * 100, 1) : 0;
            $netWinnings = $stats['total_winnings'] - $stats['total_losses'];

            $leaderboard[] = [
                'user_id' => $userId,
                'nickname' => $user->nickname,
                'avatar' => $user->avatar,
                'total_challenges' => $stats['total_challenges'],
                'wins' => $stats['wins'],
                'losses' => $stats['losses'],
                'win_rate' => $winRate,
                'total_winnings' => $stats['total_winnings'],
                'total_losses' => $stats['total_losses'],
                'net_winnings' => $netWinnings
            ];
        }

        // Sort by win rate, then by net winnings
        usort($leaderboard, function ($a, $b) {
            if ($a['win_rate'] == $b['win_rate']) {
                return $b['net_winnings'] <=> $a['net_winnings'];
            }
            return $b['win_rate'] <=> $a['win_rate'];
        });

        // Add rank
        foreach ($leaderboard as $index => &$entry) {
            $entry['rank'] = $index + 1;
        }

        return array_slice($leaderboard, 0, 50);
    }

    /**
     * Get user's position in leaderboard
     */
    private function getUserPosition(User $user, string $type): int
    {
        switch ($type) {
            case 'xp':
                $profile = $user->profile;
                if (!$profile) return 0;
                
                return UserProfile::where('xp', '>', $profile->xp)
                    ->orWhere(function($query) use ($profile) {
                        $query->where('xp', $profile->xp)
                              ->where('level', '>', $profile->level);
                    })
                    ->count() + 1;
                    
            case 'challenges':
            default:
                $userChallenges = Challenge::where('challenger_id', $user->id)
                    ->orWhere('opponent_id', $user->id)
                    ->where('status', 'completed')
                    ->count();
                    
                return Challenge::where('status', 'completed')
                    ->where(function($query) use ($user) {
                        $query->where('challenger_id', $user->id)
                              ->orWhere('opponent_id', $user->id);
                    })
                    ->havingRaw('COUNT(*) > ?', [$userChallenges])
                    ->count() + 1;
        }
    }
}