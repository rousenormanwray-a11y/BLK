<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Drill extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'category',
        'difficulty',
        'type',
        'instructions',
        'target_score',
        'time_limit',
        'xp_reward',
        'is_free',
        'price',
        'is_active',
        'sort_order',
        'requirements',
        'unlock_conditions',
    ];

    protected $casts = [
        'instructions' => 'array',
        'target_score' => 'integer',
        'time_limit' => 'integer',
        'xp_reward' => 'integer',
        'is_free' => 'boolean',
        'price' => 'decimal:2',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
        'requirements' => 'array',
        'unlock_conditions' => 'array',
    ];

    const CATEGORY_POTTING = 'potting';
    const CATEGORY_POSITIONING = 'positioning';
    const CATEGORY_SAFETY = 'safety';
    const CATEGORY_BREAK = 'break';
    const CATEGORY_DEFENSIVE = 'defensive';
    const CATEGORY_ADVANCED = 'advanced';

    const DIFFICULTY_BEGINNER = 'beginner';
    const DIFFICULTY_INTERMEDIATE = 'intermediate';
    const DIFFICULTY_ADVANCED = 'advanced';
    const DIFFICULTY_EXPERT = 'expert';

    const TYPE_TIMED = 'timed';
    const TYPE_SCORE_BASED = 'score_based';
    const TYPE_ACCURACY = 'accuracy';
    const TYPE_STREAK = 'streak';

    public function userDrills(): HasMany
    {
        return $this->hasMany(UserDrill::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeFree($query)
    {
        return $query->where('is_free', true);
    }

    public function scopeByCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    public function scopeByDifficulty($query, string $difficulty)
    {
        return $query->where('difficulty', $difficulty);
    }

    public function scopeAvailableForUser($query, User $user)
    {
        return $query->where(function ($q) use ($user) {
            $q->where('is_free', true)
              ->orWhereHas('userDrills', function ($subQ) use ($user) {
                  $subQ->where('user_id', $user->id)
                       ->where('is_purchased', true);
              });
        });
    }

    public function isUnlockedForUser(User $user): bool
    {
        if ($this->is_free) {
            return true;
        }

        return $this->userDrills()
            ->where('user_id', $user->id)
            ->where('is_purchased', true)
            ->exists();
    }

    public function getUserBestScore(User $user): ?int
    {
        $userDrill = $this->userDrills()
            ->where('user_id', $user->id)
            ->orderBy('best_score', 'desc')
            ->first();

        return $userDrill ? $userDrill->best_score : null;
    }

    public function getUserAttempts(User $user): int
    {
        return $this->userDrills()
            ->where('user_id', $user->id)
            ->sum('attempts');
    }
}
