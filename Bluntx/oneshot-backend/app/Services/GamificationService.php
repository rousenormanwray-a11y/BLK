<?php

namespace App\Services;

use App\Models\User;
use App\Models\Achievement;
use App\Models\UserAchievement;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class GamificationService
{
    public function addXP(User $user, int $xp, string $source = 'general'): array
    {
        $oldLevel = $user->level;
        $user->xp += $xp;
        
        // Calculate new level
        $newLevel = $this->calculateLevel($user->xp);
        $user->level = $newLevel;
        $user->save();

        $leveledUp = $newLevel > $oldLevel;
        $unlockedAchievements = [];

        if ($leveledUp) {
            $unlockedAchievements = $this->checkLevelAchievements($user);
        }

        Log::info("User {$user->id} gained {$xp} XP from {$source}. Level: {$oldLevel} -> {$newLevel}");

        return [
            'xp_gained' => $xp,
            'total_xp' => $user->xp,
            'old_level' => $oldLevel,
            'new_level' => $newLevel,
            'leveled_up' => $leveledUp,
            'unlocked_achievements' => $unlockedAchievements,
        ];
    }

    public function recordWin(User $user, float $moneyWon = 0): array
    {
        $user->total_wins++;
        $user->win_streak++;
        $user->total_money_won += $moneyWon;
        $user->save();

        // Update rank
        $this->updateRank($user);

        // Check achievements
        $unlockedAchievements = $this->checkWinAchievements($user);

        return [
            'total_wins' => $user->total_wins,
            'win_streak' => $user->win_streak,
            'money_won' => $moneyWon,
            'unlocked_achievements' => $unlockedAchievements,
        ];
    }

    public function recordLoss(User $user, float $moneyLost = 0): array
    {
        $user->total_losses++;
        $user->win_streak = 0; // Reset streak
        $user->total_money_lost += $moneyLost;
        $user->save();

        // Update rank
        $this->updateRank($user);

        return [
            'total_losses' => $user->total_losses,
            'win_streak' => $user->win_streak,
            'money_lost' => $moneyLost,
        ];
    }

    public function recordLogin(User $user): array
    {
        $today = now()->startOfDay();
        $lastLogin = $user->last_login_at ? $user->last_login_at->startOfDay() : null;

        if (!$lastLogin || $lastLogin->lt($today)) {
            $user->login_streak++;
            $user->last_login_at = now();
            $user->save();

            // Check daily login achievements
            $unlockedAchievements = $this->checkLoginAchievements($user);

            return [
                'login_streak' => $user->login_streak,
                'unlocked_achievements' => $unlockedAchievements,
            ];
        }

        return [
            'login_streak' => $user->login_streak,
            'unlocked_achievements' => [],
        ];
    }

    public function checkAchievements(User $user, string $type, int $value = 1): array
    {
        $achievements = Achievement::active()
            ->where('type', $type)
            ->where('target_value', '<=', $value)
            ->get();

        $unlockedAchievements = [];

        foreach ($achievements as $achievement) {
            $userAchievement = UserAchievement::firstOrCreate([
                'user_id' => $user->id,
                'achievement_id' => $achievement->id,
            ]);

            if (!$userAchievement->isUnlocked()) {
                $userAchievement->progress = $value;
                
                if ($value >= $achievement->target_value) {
                    $userAchievement->unlocked_at = now();
                    $unlockedAchievements[] = $achievement;

                    // Award XP
                    if ($achievement->xp_reward > 0) {
                        $this->addXP($user, $achievement->xp_reward, "achievement:{$achievement->name}");
                    }
                }

                $userAchievement->save();
            }
        }

        return $unlockedAchievements;
    }

    public function getUserAchievements(User $user): array
    {
        $achievements = Achievement::active()
            ->with(['users' => function ($query) use ($user) {
                $query->where('user_id', $user->id);
            }])
            ->get()
            ->map(function ($achievement) use ($user) {
                $userAchievement = $achievement->users->first();
                
                return [
                    'id' => $achievement->id,
                    'name' => $achievement->name,
                    'description' => $achievement->description,
                    'icon' => $achievement->icon,
                    'category' => $achievement->category,
                    'type' => $achievement->type,
                    'target_value' => $achievement->target_value,
                    'xp_reward' => $achievement->xp_reward,
                    'badge_reward' => $achievement->badge_reward,
                    'progress' => $userAchievement ? $userAchievement->progress : 0,
                    'progress_percentage' => $userAchievement ? $userAchievement->getProgressPercentage() : 0,
                    'is_unlocked' => $userAchievement ? $userAchievement->isUnlocked() : false,
                    'unlocked_at' => $userAchievement ? $userAchievement->unlocked_at : null,
                ];
            });

        return $achievements->toArray();
    }

    private function calculateLevel(int $xp): int
    {
        // Level formula: level = floor(sqrt(xp / 100)) + 1
        return floor(sqrt($xp / 100)) + 1;
    }

    private function updateRank(User $user): void
    {
        // Simple ranking based on total wins and win rate
        $winRate = $user->total_wins + $user->total_losses > 0 
            ? $user->total_wins / ($user->total_wins + $user->total_losses) 
            : 0;

        $rankScore = ($user->total_wins * 10) + ($winRate * 100) + ($user->win_streak * 5);

        // Update rank based on score (lower rank number = better)
        $user->rank = max(1, 1000 - floor($rankScore / 10));
        $user->save();
    }

    private function checkWinAchievements(User $user): array
    {
        $achievements = [];

        // Check total wins achievements
        $achievements = array_merge($achievements, $this->checkAchievements($user, Achievement::TYPE_TOTAL_WINS, $user->total_wins));

        // Check win streak achievements
        $achievements = array_merge($achievements, $this->checkAchievements($user, Achievement::TYPE_WIN_STREAK, $user->win_streak));

        // Check money won achievements
        $achievements = array_merge($achievements, $this->checkAchievements($user, Achievement::TYPE_MONEY_WON, $user->total_money_won));

        return $achievements;
    }

    private function checkLevelAchievements(User $user): array
    {
        return $this->checkAchievements($user, 'level', $user->level);
    }

    private function checkLoginAchievements(User $user): array
    {
        return $this->checkAchievements($user, Achievement::TYPE_DAILY_LOGIN, $user->login_streak);
    }
}
