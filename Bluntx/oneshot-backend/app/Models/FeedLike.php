<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeedLike extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'feed_post_id',
        'reaction_type', // 'like', 'love', 'fire', 'king', 'target', 'strong', 'celebrate', 'trophy', 'star'
        'emoji',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function feedPost(): BelongsTo
    {
        return $this->belongsTo(FeedPost::class);
    }

    // Scopes
    public function scopeByUser($query, User $user)
    {
        return $query->where('user_id', $user->id);
    }

    public function scopeByPost($query, FeedPost $post)
    {
        return $query->where('feed_post_id', $post->id);
    }

    public function scopeByReactionType($query, string $type)
    {
        return $query->where('reaction_type', $type);
    }

    // Constants for reaction types
    const REACTION_TYPES = [
        'like' => '❤️',
        'love' => '❤️',
        'fire' => '🔥',
        'king' => '👑',
        'target' => '🎯',
        'strong' => '💪',
        'celebrate' => '🎉',
        'trophy' => '🏆',
        'star' => '⭐'
    ];

    // Get reaction emoji
    public function getEmojiAttribute(): string
    {
        return self::REACTION_TYPES[$this->reaction_type] ?? '❤️';
    }
}