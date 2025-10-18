<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChallengeTemplate extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'stake_amount',
        'game_type',
        'best_of',
        'is_default',
        'settings',
    ];

    protected $casts = [
        'stake_amount' => 'decimal:2',
        'is_default' => 'boolean',
        'settings' => 'array',
    ];

    /**
     * Get the user
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope for default templates
     */
    public function scopeDefault($query)
    {
        return $query->where('is_default', true);
    }

    /**
     * Scope for user templates
     */
    public function scopeForUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    /**
     * Get game type display name
     */
    public function getGameTypeDisplayAttribute(): string
    {
        return match($this->game_type) {
            '8-ball' => '8-Ball',
            '9-ball' => '9-Ball',
            '10-ball' => '10-Ball',
            'straight_pool' => 'Straight Pool',
            default => ucfirst(str_replace('_', ' ', $this->game_type))
        };
    }

    /**
     * Create challenge from template
     */
    public function createChallenge(array $overrideData = []): array
    {
        $data = [
            'stake_amount' => $this->stake_amount,
            'game_type' => $this->game_type,
            'best_of' => $this->best_of,
            'category' => 'cash_match',
        ];

        // Merge with template settings
        if ($this->settings) {
            $data = array_merge($data, $this->settings);
        }

        // Override with provided data
        return array_merge($data, $overrideData);
    }
}
