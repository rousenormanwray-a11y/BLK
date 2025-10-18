<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeedBookmark extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'feed_post_id',
        'bookmarked_at',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'bookmarked_at' => 'datetime',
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
}
