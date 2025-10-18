<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FeedComment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'feed_post_id',
        'parent_id',
        'content',
        'likes_count',
        'replies_count',
        'is_edited',
        'edited_at',
        'status',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'is_edited' => 'boolean',
        'edited_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Status constants
    const STATUS_ACTIVE = 'active';
    const STATUS_HIDDEN = 'hidden';
    const STATUS_DELETED = 'deleted';

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function feedPost(): BelongsTo
    {
        return $this->belongsTo(FeedPost::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(FeedComment::class, 'parent_id');
    }

    public function replies(): HasMany
    {
        return $this->hasMany(FeedComment::class, 'parent_id')->where('status', self::STATUS_ACTIVE);
    }

    public function likes(): HasMany
    {
        return $this->hasMany(CommentLike::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeTopLevel($query)
    {
        return $query->whereNull('parent_id');
    }

    public function scopeByUser($query, User $user)
    {
        return $query->where('user_id', $user->id);
    }

    public function scopeByPost($query, FeedPost $post)
    {
        return $query->where('feed_post_id', $post->id);
    }

    // Check if user liked this comment
    public function isLikedBy(User $user): bool
    {
        return $this->likes()->where('user_id', $user->id)->exists();
    }

    // Get formatted content with mentions and hashtags
    public function getFormattedContentAttribute(): string
    {
        $content = $this->content;
        
        // Convert @mentions to links
        $content = preg_replace('/@(\w+)/', '<a href="/profile/$1" class="text-oneshot-primary hover:underline">@$1</a>', $content);
        
        // Convert #hashtags to links
        $content = preg_replace('/#(\w+)/', '<a href="/hashtag/$1" class="text-oneshot-primary hover:underline">#$1</a>', $content);
        
        return $content;
    }

    // Get time ago string
    public function getTimeAgoAttribute(): string
    {
        return $this->created_at->diffForHumans();
    }

    // Increment likes count
    public function incrementLikes(): void
    {
        $this->increment('likes_count');
    }

    // Decrement likes count
    public function decrementLikes(): void
    {
        $this->decrement('likes_count');
    }

    // Increment replies count
    public function incrementReplies(): void
    {
        $this->increment('replies_count');
    }

    // Decrement replies count
    public function decrementReplies(): void
    {
        $this->decrement('replies_count');
    }
}