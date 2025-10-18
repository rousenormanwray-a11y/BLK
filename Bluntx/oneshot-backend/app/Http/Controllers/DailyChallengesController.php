<?php

namespace App\Http\Controllers;

use App\Models\DailyChallenge;
use App\Models\ChallengeProgress;
use App\Models\ChallengeStreak;
use App\Models\User;
use App\Models\Crew;
use App\Models\Venue;
use App\Services\NotificationService;
use App\Services\RewardService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class DailyChallengesController extends Controller
{
    protected NotificationService $notificationService;
    protected RewardService $rewardService;

    public function __construct(NotificationService $notificationService, RewardService $rewardService)
    {
        $this->notificationService = $notificationService;
        $this->rewardService = $rewardService;
    }

    /**
     * Get daily challenges
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $type = $request->get('type', 'daily');
        $difficulty = $request->get('difficulty', 'all');

        $query = DailyChallenge::with(['progress' => function($q) use ($user) {
            $q->where('user_id', $user->id);
        }]);

        // Filter by type
        if ($type !== 'all') {
            $query->where('type', $type);
        }

        // Filter by difficulty
        if ($difficulty !== 'all') {
            $query->where('difficulty', $difficulty);
        }

        // Filter by availability
        $query->where(function($q) {
            $q->where('status', 'active')
              ->where(function($subQ) {
                  $subQ->whereNull('expires_at')
                       ->orWhere('expires_at', '>', now());
              });
        });

        // Order by priority and difficulty
        $query->orderBy('priority', 'desc')
              ->orderBy('difficulty', 'asc')
              ->orderBy('created_at', 'desc');

        $challenges = $query->get();

        // Add user-specific data
        $challenges->each(function($challenge) use ($user) {
            $progress = $challenge->progress->first();
            $challenge->user_progress = $progress;
            $challenge->can_start = $this->canStartChallenge($challenge, $user);
            $challenge->can_complete = $this->canCompleteChallenge($challenge, $user);
            $challenge->time_remaining = $this->getTimeRemaining($challenge);
        });

        return response()->json([
            'success' => true,
            'data' => $challenges
        ]);
    }

    /**
     * Get challenge details
     */
    public function show(string $id): JsonResponse
    {
        $user = Auth::user();
        
        $challenge = DailyChallenge::with(['progress' => function($q) use ($user) {
            $q->where('user_id', $user->id);
        }])->findOrFail($id);

        $progress = $challenge->progress->first();
        $challenge->user_progress = $progress;
        $challenge->can_start = $this->canStartChallenge($challenge, $user);
        $challenge->can_complete = $this->canCompleteChallenge($challenge, $user);
        $challenge->time_remaining = $this->getTimeRemaining($challenge);

        return response()->json([
            'success' => true,
            'data' => $challenge
        ]);
    }

    /**
     * Start a challenge
     */
    public function start(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        $challenge = DailyChallenge::findOrFail($id);

        // Check if challenge can be started
        if (!$this->canStartChallenge($challenge, $user)) {
            return response()->json([
                'success' => false,
                'message' => 'Challenge cannot be started'
            ], 400);
        }

        // Check if user already has progress for this challenge
        $existingProgress = ChallengeProgress::where('user_id', $user->id)
            ->where('challenge_id', $challenge->id)
            ->first();

        if ($existingProgress && $existingProgress->status !== 'available') {
            return response()->json([
                'success' => false,
                'message' => 'Challenge already started or completed'
            ], 400);
        }

        try {
            DB::beginTransaction();

            // Create or update progress
            if ($existingProgress) {
                $existingProgress->update([
                    'status' => 'in_progress',
                    'started_at' => now(),
                    'progress' => 0
                ]);
            } else {
                ChallengeProgress::create([
                    'user_id' => $user->id,
                    'challenge_id' => $challenge->id,
                    'status' => 'in_progress',
                    'started_at' => now(),
                    'progress' => 0,
                    'target' => $challenge->target
                ]);
            }

            // Update challenge status
            $challenge->increment('active_users');

            DB::commit();

            Log::info('Challenge started', [
                'challenge_id' => $challenge->id,
                'user_id' => $user->id,
                'title' => $challenge->title
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Challenge started successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to start challenge', [
                'challenge_id' => $challenge->id,
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to start challenge',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Complete a challenge
     */
    public function complete(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        $challenge = DailyChallenge::findOrFail($id);

        // Check if challenge can be completed
        if (!$this->canCompleteChallenge($challenge, $user)) {
            return response()->json([
                'success' => false,
                'message' => 'Challenge cannot be completed'
            ], 400);
        }

        $progress = ChallengeProgress::where('user_id', $user->id)
            ->where('challenge_id', $challenge->id)
            ->first();

        if (!$progress || $progress->status !== 'in_progress') {
            return response()->json([
                'success' => false,
                'message' => 'Challenge not in progress'
            ], 400);
        }

        try {
            DB::beginTransaction();

            // Update progress status
            $progress->update([
                'status' => 'completed',
                'completed_at' => now(),
                'progress' => $challenge->target
            ]);

            // Calculate rewards
            $rewards = $this->calculateRewards($challenge, $user);

            // Distribute rewards
            $this->distributeRewards($user, $rewards);

            // Update challenge stats
            $challenge->increment('completed_users');
            $challenge->decrement('active_users');

            // Update streak
            $this->updateStreak($user);

            // Check for achievements
            $this->checkAchievements($user, $challenge);

            DB::commit();

            Log::info('Challenge completed', [
                'challenge_id' => $challenge->id,
                'user_id' => $user->id,
                'rewards' => $rewards
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Challenge completed successfully',
                'rewards' => $rewards
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to complete challenge', [
                'challenge_id' => $challenge->id,
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to complete challenge',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update challenge progress
     */
    public function updateProgress(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        $challenge = DailyChallenge::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'progress' => 'required|integer|min:0',
            'action' => 'required|string|in:increment,set,reset'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $progress = ChallengeProgress::where('user_id', $user->id)
            ->where('challenge_id', $challenge->id)
            ->first();

        if (!$progress || $progress->status !== 'in_progress') {
            return response()->json([
                'success' => false,
                'message' => 'Challenge not in progress'
            ], 400);
        }

        try {
            $newProgress = $request->get('progress');
            $action = $request->get('action');

            switch ($action) {
                case 'increment':
                    $progress->increment('progress', $newProgress);
                    break;
                case 'set':
                    $progress->update(['progress' => $newProgress]);
                    break;
                case 'reset':
                    $progress->update(['progress' => 0]);
                    break;
            }

            // Check if challenge is completed
            if ($progress->fresh()->progress >= $challenge->target) {
                $this->complete($request, $id);
            }

            return response()->json([
                'success' => true,
                'message' => 'Progress updated successfully',
                'progress' => $progress->fresh()
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to update challenge progress', [
                'challenge_id' => $challenge->id,
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to update progress',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get user's challenge streak
     */
    public function getStreak(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $streak = ChallengeStreak::where('user_id', $user->id)->first();
        
        if (!$streak) {
            $streak = ChallengeStreak::create([
                'user_id' => $user->id,
                'current_streak' => 0,
                'longest_streak' => 0,
                'last_completed' => null,
                'streak_bonus' => 0
            ]);
        }

        // Calculate next milestone
        $nextMilestone = $this->getNextMilestone($streak->current_streak);
        
        $streak->next_milestone = $nextMilestone;
        $streak->milestones = $this->getMilestones($streak->current_streak);

        return response()->json([
            'success' => true,
            'data' => $streak
        ]);
    }

    /**
     * Get challenge statistics
     */
    public function getStats(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $stats = [
            'total_challenges' => DailyChallenge::count(),
            'completed_challenges' => ChallengeProgress::where('user_id', $user->id)
                ->where('status', 'completed')
                ->count(),
            'active_challenges' => ChallengeProgress::where('user_id', $user->id)
                ->where('status', 'in_progress')
                ->count(),
            'total_rewards' => ChallengeProgress::where('user_id', $user->id)
                ->where('status', 'completed')
                ->sum('coins_earned'),
            'total_xp' => ChallengeProgress::where('user_id', $user->id)
                ->where('status', 'completed')
                ->sum('xp_earned'),
            'current_streak' => ChallengeStreak::where('user_id', $user->id)
                ->value('current_streak') ?? 0,
            'longest_streak' => ChallengeStreak::where('user_id', $user->id)
                ->value('longest_streak') ?? 0
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Check if user can start challenge
     */
    private function canStartChallenge(DailyChallenge $challenge, User $user): bool
    {
        // Check if challenge is active
        if ($challenge->status !== 'active') {
            return false;
        }

        // Check if challenge has expired
        if ($challenge->expires_at && $challenge->expires_at < now()) {
            return false;
        }

        // Check level requirement
        if ($challenge->min_level && $user->level < $challenge->min_level) {
            return false;
        }

        // Check rank requirement
        if ($challenge->max_rank && $user->rank > $challenge->max_rank) {
            return false;
        }

        // Check if user already completed this challenge
        $existingProgress = ChallengeProgress::where('user_id', $user->id)
            ->where('challenge_id', $challenge->id)
            ->where('status', 'completed')
            ->first();

        if ($existingProgress && !$challenge->is_repeatable) {
            return false;
        }

        // Check repeat limit
        if ($challenge->is_repeatable && $challenge->max_completions) {
            $completedCount = ChallengeProgress::where('user_id', $user->id)
                ->where('challenge_id', $challenge->id)
                ->where('status', 'completed')
                ->count();

            if ($completedCount >= $challenge->max_completions) {
                return false;
            }
        }

        return true;
    }

    /**
     * Check if user can complete challenge
     */
    private function canCompleteChallenge(DailyChallenge $challenge, User $user): bool
    {
        $progress = ChallengeProgress::where('user_id', $user->id)
            ->where('challenge_id', $challenge->id)
            ->first();

        if (!$progress || $progress->status !== 'in_progress') {
            return false;
        }

        return $progress->progress >= $challenge->target;
    }

    /**
     * Calculate rewards for challenge completion
     */
    private function calculateRewards(DailyChallenge $challenge, User $user): array
    {
        $baseCoins = $challenge->reward_coins;
        $baseXp = $challenge->reward_xp;

        // Apply streak bonus
        $streak = ChallengeStreak::where('user_id', $user->id)->first();
        $streakMultiplier = 1;
        
        if ($streak && $streak->current_streak > 0) {
            $streakMultiplier = 1 + ($streak->current_streak * 0.1); // 10% per day
        }

        // Apply difficulty multiplier
        $difficultyMultiplier = match($challenge->difficulty) {
            'easy' => 1.0,
            'medium' => 1.2,
            'hard' => 1.5,
            'expert' => 2.0,
            default => 1.0
        };

        $finalCoins = (int) ($baseCoins * $streakMultiplier * $difficultyMultiplier);
        $finalXp = (int) ($baseXp * $streakMultiplier * $difficultyMultiplier);

        return [
            'coins' => $finalCoins,
            'xp' => $finalXp,
            'streak_bonus' => $streakMultiplier,
            'difficulty_bonus' => $difficultyMultiplier,
            'items' => $challenge->reward_items ?? [],
            'badges' => $challenge->reward_badges ?? []
        ];
    }

    /**
     * Distribute rewards to user
     */
    private function distributeRewards(User $user, array $rewards): void
    {
        // Add coins to wallet
        if ($rewards['coins'] > 0) {
            $user->wallet()->increment('balance', $rewards['coins']);
            
            $user->transactions()->create([
                'type' => 'challenge_reward',
                'amount' => $rewards['coins'],
                'description' => 'Challenge completion reward',
                'status' => 'completed'
            ]);
        }

        // Add XP
        if ($rewards['xp'] > 0) {
            $user->increment('xp', $rewards['xp']);
        }

        // Add items
        if (!empty($rewards['items'])) {
            foreach ($rewards['items'] as $item) {
                $user->inventory()->create([
                    'item_id' => $item['id'],
                    'quantity' => $item['quantity'] ?? 1,
                    'source' => 'challenge_reward'
                ]);
            }
        }

        // Add badges
        if (!empty($rewards['badges'])) {
            foreach ($rewards['badges'] as $badge) {
                $user->badges()->create([
                    'badge_id' => $badge['id'],
                    'earned_at' => now(),
                    'source' => 'challenge_reward'
                ]);
            }
        }
    }

    /**
     * Update user's challenge streak
     */
    private function updateStreak(User $user): void
    {
        $streak = ChallengeStreak::where('user_id', $user->id)->first();
        
        if (!$streak) {
            $streak = ChallengeStreak::create([
                'user_id' => $user->id,
                'current_streak' => 1,
                'longest_streak' => 1,
                'last_completed' => now(),
                'streak_bonus' => 0
            ]);
        } else {
            $lastCompleted = $streak->last_completed;
            $now = now();
            
            // Check if last completion was yesterday or today
            if (!$lastCompleted || $lastCompleted->isToday() || $lastCompleted->isYesterday()) {
                if ($lastCompleted && $lastCompleted->isToday()) {
                    // Already completed today, don't increment
                } else {
                    $streak->increment('current_streak');
                }
            } else {
                // Streak broken, reset to 1
                $streak->update(['current_streak' => 1]);
            }
            
            // Update longest streak
            if ($streak->current_streak > $streak->longest_streak) {
                $streak->update(['longest_streak' => $streak->current_streak]);
            }
            
            // Update last completed
            $streak->update(['last_completed' => $now]);
        }
    }

    /**
     * Check for achievements
     */
    private function checkAchievements(User $user, DailyChallenge $challenge): void
    {
        // Check for challenge-specific achievements
        $this->checkChallengeAchievements($user, $challenge);
        
        // Check for streak achievements
        $this->checkStreakAchievements($user);
        
        // Check for completion achievements
        $this->checkCompletionAchievements($user);
    }

    /**
     * Check challenge-specific achievements
     */
    private function checkChallengeAchievements(User $user, DailyChallenge $challenge): void
    {
        // Implementation for challenge-specific achievements
    }

    /**
     * Check streak achievements
     */
    private function checkStreakAchievements(User $user): void
    {
        $streak = ChallengeStreak::where('user_id', $user->id)->first();
        
        if ($streak) {
            $milestones = [7, 14, 30, 60, 100];
            
            foreach ($milestones as $milestone) {
                if ($streak->current_streak === $milestone) {
                    // Award streak milestone achievement
                    $this->awardAchievement($user, "streak_{$milestone}_days");
                }
            }
        }
    }

    /**
     * Check completion achievements
     */
    private function checkCompletionAchievements(User $user): void
    {
        $completedCount = ChallengeProgress::where('user_id', $user->id)
            ->where('status', 'completed')
            ->count();
        
        $milestones = [10, 25, 50, 100, 250, 500];
        
        foreach ($milestones as $milestone) {
            if ($completedCount === $milestone) {
                $this->awardAchievement($user, "challenges_completed_{$milestone}");
            }
        }
    }

    /**
     * Award achievement to user
     */
    private function awardAchievement(User $user, string $achievementKey): void
    {
        // Implementation for awarding achievements
    }

    /**
     * Get next milestone
     */
    private function getNextMilestone(int $currentStreak): int
    {
        $milestones = [7, 14, 30, 60, 100, 200, 365];
        
        foreach ($milestones as $milestone) {
            if ($currentStreak < $milestone) {
                return $milestone;
            }
        }
        
        return $currentStreak + 1;
    }

    /**
     * Get milestones
     */
    private function getMilestones(int $currentStreak): array
    {
        $milestones = [7, 14, 30, 60, 100, 200, 365];
        $result = [];
        
        foreach ($milestones as $milestone) {
            $result[] = [
                'days' => $milestone,
                'reward' => $milestone * 100, // 100 coins per day
                'type' => 'coin',
                'is_achieved' => $currentStreak >= $milestone,
                'achieved_at' => $currentStreak >= $milestone ? now()->subDays($currentStreak - $milestone) : null
            ];
        }
        
        return $result;
    }

    /**
     * Get time remaining for challenge
     */
    private function getTimeRemaining(DailyChallenge $challenge): ?string
    {
        if (!$challenge->expires_at) {
            return null;
        }
        
        $now = now();
        $expiry = $challenge->expires_at;
        
        if ($expiry <= $now) {
            return 'Expired';
        }
        
        $diff = $expiry->diffInSeconds($now);
        $hours = floor($diff / 3600);
        $minutes = floor(($diff % 3600) / 60);
        
        if ($hours > 0) {
            return "{$hours}h {$minutes}m";
        }
        
        return "{$minutes}m";
    }
}
