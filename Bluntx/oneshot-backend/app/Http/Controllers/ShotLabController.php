<?php

namespace App\Http\Controllers;

use App\Models\Drill;
use App\Models\UserDrill;
use App\Models\User;
use App\Services\GamificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class ShotLabController extends Controller
{
    protected GamificationService $gamificationService;

    public function __construct(GamificationService $gamificationService)
    {
        $this->gamificationService = $gamificationService;
    }

    public function getDrills(Request $request): JsonResponse
    {
        $user = $request->user();
        $category = $request->get('category');
        $difficulty = $request->get('difficulty');
        $status = $request->get('status', 'all'); // all, available, purchased, completed

        $query = Drill::active();

        if ($category) {
            $query->byCategory($category);
        }

        if ($difficulty) {
            $query->byDifficulty($difficulty);
        }

        $drills = $query->orderBy('sort_order')
            ->orderBy('difficulty')
            ->get()
            ->map(function ($drill) use ($user) {
                $userDrill = UserDrill::where('user_id', $user->id)
                    ->where('drill_id', $drill->id)
                    ->first();

                $isUnlocked = $drill->isUnlockedForUser($user);
                $bestScore = $drill->getUserBestScore($user);
                $attempts = $drill->getUserAttempts($user);

                return [
                    'id' => $drill->id,
                    'name' => $drill->name,
                    'description' => $drill->description,
                    'category' => $drill->category,
                    'difficulty' => $drill->difficulty,
                    'type' => $drill->type,
                    'instructions' => $drill->instructions,
                    'target_score' => $drill->target_score,
                    'time_limit' => $drill->time_limit,
                    'xp_reward' => $drill->xp_reward,
                    'is_free' => $drill->is_free,
                    'price' => $drill->price,
                    'is_unlocked' => $isUnlocked,
                    'is_purchased' => $userDrill ? $userDrill->is_purchased : false,
                    'is_completed' => $userDrill ? $userDrill->is_completed : false,
                    'best_score' => $bestScore,
                    'attempts' => $attempts,
                    'completion_rate' => $userDrill ? $userDrill->getCompletionRate() : 0,
                    'average_score' => $userDrill ? $userDrill->getAverageScore() : 0,
                ];
            });

        // Filter by status
        if ($status === 'available') {
            $drills = $drills->filter(function ($drill) {
                return $drill['is_unlocked'] && !$drill['is_completed'];
            });
        } elseif ($status === 'purchased') {
            $drills = $drills->filter(function ($drill) {
                return $drill['is_purchased'];
            });
        } elseif ($status === 'completed') {
            $drills = $drills->filter(function ($drill) {
                return $drill['is_completed'];
            });
        }

        return response()->json([
            'success' => true,
            'data' => $drills->values()
        ]);
    }

    public function getDrill(Request $request, int $drillId): JsonResponse
    {
        $user = $request->user();
        $drill = Drill::active()->findOrFail($drillId);

        $userDrill = UserDrill::where('user_id', $user->id)
            ->where('drill_id', $drill->id)
            ->first();

        $isUnlocked = $drill->isUnlockedForUser($user);

        if (!$isUnlocked) {
            return response()->json([
                'success' => false,
                'message' => 'Drill is locked. Purchase required.',
                'data' => [
                    'drill' => $drill,
                    'is_unlocked' => false,
                    'price' => $drill->price,
                ]
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'drill' => $drill,
                'user_progress' => $userDrill ? [
                    'best_score' => $userDrill->best_score,
                    'total_score' => $userDrill->total_score,
                    'attempts' => $userDrill->attempts,
                    'completion_time' => $userDrill->completion_time,
                    'is_completed' => $userDrill->is_completed,
                    'completion_rate' => $userDrill->getCompletionRate(),
                    'average_score' => $userDrill->getAverageScore(),
                    'last_attempted_at' => $userDrill->last_attempted_at,
                ] : null,
                'is_unlocked' => true,
            ]
        ]);
    }

    public function purchaseDrill(Request $request, int $drillId): JsonResponse
    {
        $user = $request->user();
        $drill = Drill::active()->findOrFail($drillId);

        if ($drill->is_free) {
            return response()->json([
                'success' => false,
                'message' => 'This drill is free and does not require purchase'
            ], 400);
        }

        $userDrill = UserDrill::where('user_id', $user->id)
            ->where('drill_id', $drill->id)
            ->first();

        if ($userDrill && $userDrill->is_purchased) {
            return response()->json([
                'success' => false,
                'message' => 'Drill already purchased'
            ], 400);
        }

        // Check if user has enough balance (this would integrate with wallet system)
        // For now, we'll assume the purchase is successful

        DB::transaction(function () use ($user, $drill, $userDrill) {
            if ($userDrill) {
                $userDrill->update([
                    'is_purchased' => true,
                    'purchased_at' => now(),
                ]);
            } else {
                UserDrill::create([
                    'user_id' => $user->id,
                    'drill_id' => $drill->id,
                    'is_purchased' => true,
                    'purchased_at' => now(),
                ]);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Drill purchased successfully',
            'data' => [
                'drill_id' => $drill->id,
                'price' => $drill->price,
                'purchased_at' => now(),
            ]
        ]);
    }

    public function submitDrillResult(Request $request, int $drillId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'score' => 'required|integer|min:0',
            'completion_time' => 'nullable|integer|min:0',
            'attempt_data' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $drill = Drill::active()->findOrFail($drillId);

        if (!$drill->isUnlockedForUser($user)) {
            return response()->json([
                'success' => false,
                'message' => 'Drill is locked'
            ], 403);
        }

        $score = $request->score;
        $completionTime = $request->completion_time;

        DB::transaction(function () use ($user, $drill, $score, $completionTime) {
            $userDrill = UserDrill::firstOrCreate([
                'user_id' => $user->id,
                'drill_id' => $drill->id,
            ]);

            $wasCompleted = $userDrill->is_completed;
            $userDrill->updateScore($score, $completionTime);

            // Award XP if this is a new best score or completion
            if ($score > ($userDrill->best_score - $score) || (!$wasCompleted && $userDrill->is_completed)) {
                $this->gamificationService->addXP($user, $drill->xp_reward, "drill:{$drill->name}");
            }

            // Check for drill completion achievements
            if ($userDrill->is_completed && !$wasCompleted) {
                $this->gamificationService->checkAchievements($user, 'drill_completion', 1);
            }
        });

        $userDrill = UserDrill::where('user_id', $user->id)
            ->where('drill_id', $drill->id)
            ->first();

        return response()->json([
            'success' => true,
            'message' => 'Drill result submitted successfully',
            'data' => [
                'score' => $score,
                'completion_time' => $completionTime,
                'is_new_best' => $score === $userDrill->best_score,
                'is_completed' => $userDrill->is_completed,
                'xp_awarded' => $drill->xp_reward,
                'progress' => [
                    'best_score' => $userDrill->best_score,
                    'total_attempts' => $userDrill->attempts,
                    'completion_rate' => $userDrill->getCompletionRate(),
                    'average_score' => $userDrill->getAverageScore(),
                ]
            ]
        ]);
    }

    public function getLeaderboard(Request $request, int $drillId): JsonResponse
    {
        $drill = Drill::active()->findOrFail($drillId);
        $limit = $request->get('limit', 50);

        $leaderboard = UserDrill::where('drill_id', $drillId)
            ->where('best_score', '>', 0)
            ->with('user')
            ->orderBy('best_score', 'desc')
            ->orderBy('completion_time', 'asc')
            ->limit($limit)
            ->get()
            ->map(function ($userDrill, $index) {
                return [
                    'position' => $index + 1,
                    'user' => [
                        'id' => $userDrill->user->id,
                        'nickname' => $userDrill->user->nickname,
                        'avatar' => $userDrill->user->avatar,
                        'level' => $userDrill->user->level ?? 1,
                    ],
                    'best_score' => $userDrill->best_score,
                    'completion_time' => $userDrill->completion_time,
                    'attempts' => $userDrill->attempts,
                    'completed_at' => $userDrill->completed_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'drill' => [
                    'id' => $drill->id,
                    'name' => $drill->name,
                    'category' => $drill->category,
                    'difficulty' => $drill->difficulty,
                ],
                'leaderboard' => $leaderboard
            ]
        ]);
    }

    public function getUserProgress(Request $request): JsonResponse
    {
        $user = $request->user();

        $userDrills = UserDrill::where('user_id', $user->id)
            ->with('drill')
            ->get();

        $stats = [
            'total_drills_attempted' => $userDrills->count(),
            'total_drills_completed' => $userDrills->where('is_completed', true)->count(),
            'total_attempts' => $userDrills->sum('attempts'),
            'total_xp_earned' => $userDrills->sum(function ($userDrill) {
                return $userDrill->drill->xp_reward * $userDrill->attempts;
            }),
            'average_completion_rate' => $userDrills->avg(function ($userDrill) {
                return $userDrill->getCompletionRate();
            }),
            'category_stats' => $userDrills->groupBy('drill.category')->map(function ($categoryDrills) {
                return [
                    'total_drills' => $categoryDrills->count(),
                    'completed_drills' => $categoryDrills->where('is_completed', true)->count(),
                    'average_score' => $categoryDrills->avg('best_score'),
                    'total_attempts' => $categoryDrills->sum('attempts'),
                ];
            }),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    public function getCategories(): JsonResponse
    {
        $user = request()->user();
        
        $categories = [
            [
                'id' => 'potting',
                'name' => 'Potting',
                'description' => 'Master the art of pocketing balls',
                'icon' => '🎯',
                'color' => 'green',
                'drill_count' => 12,
                'completed_count' => $this->getUserCompletedCount($user, 'potting'),
            ],
            [
                'id' => 'positioning',
                'name' => 'Positioning',
                'description' => 'Control the cue ball for perfect positioning',
                'icon' => '🎱',
                'color' => 'blue',
                'drill_count' => 8,
                'completed_count' => $this->getUserCompletedCount($user, 'positioning'),
            ],
            [
                'id' => 'safety',
                'name' => 'Safety',
                'description' => 'Learn defensive strategies',
                'icon' => '🛡️',
                'color' => 'yellow',
                'drill_count' => 6,
                'completed_count' => $this->getUserCompletedCount($user, 'safety'),
            ],
            [
                'id' => 'break',
                'name' => 'Break Shot',
                'description' => 'Perfect your opening break',
                'icon' => '💥',
                'color' => 'red',
                'drill_count' => 4,
                'completed_count' => $this->getUserCompletedCount($user, 'break'),
            ],
            [
                'id' => 'defensive',
                'name' => 'Defensive Play',
                'description' => 'Master defensive techniques',
                'icon' => '🔒',
                'color' => 'purple',
                'drill_count' => 7,
                'completed_count' => $this->getUserCompletedCount($user, 'defensive'),
            ],
            [
                'id' => 'advanced',
                'name' => 'Advanced',
                'description' => 'Expert-level techniques',
                'icon' => '👑',
                'color' => 'gold',
                'drill_count' => 10,
                'completed_count' => $this->getUserCompletedCount($user, 'advanced'),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }

    private function getUserCompletedCount($user, $category): int
    {
        return UserDrill::where('user_id', $user->id)
            ->where('is_completed', true)
            ->whereHas('drill', function ($query) use ($category) {
                $query->where('category', $category);
            })
            ->count();
    }
}
