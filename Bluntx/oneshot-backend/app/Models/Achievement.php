<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Achievement extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'icon',
        'category',
        'type',
        'target_value',
        'xp_reward',
        'badge_reward',
        'is_active',
        'is_hidden',
        'sort_order',
    ];

    protected $casts = [
        'target_value' => 'integer',
        'xp_reward' => 'integer',
        'is_active' => 'boolean',
        'is_hidden' => 'boolean',
        'sort_order' => 'integer',
    ];

    const TYPE_WIN_STREAK = 'win_streak';
    const TYPE_TOTAL_WINS = 'total_wins';
    const TYPE_TOTAL_CHALLENGES = 'total_challenges';
    const TYPE_MONEY_WON = 'money_won';
    const TYPE_FRIENDS_COUNT = 'friends_count';
    const TYPE_CREW_WINS = 'crew_wins';
    const TYPE_TOURNAMENT_WINS = 'tournament_wins';
    const TYPE_DAILY_LOGIN = 'daily_login';
    const TYPE_BOOKING_COUNT = 'booking_count';

    const CATEGORY_COMBAT = 'combat';
    const CATEGORY_SOCIAL = 'social';
    const CATEGORY_ECONOMIC = 'economic';
    const CATEGORY_LOYALTY = 'loyalty';
    const CATEGORY_SPECIAL = 'special';

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_achievements')
                    ->withPivot(['progress', 'unlocked_at'])
                    ->withTimestamps();
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeVisible($query)
    {
        return $query->where('is_hidden', false);
    }

    public function scopeByCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }
}
