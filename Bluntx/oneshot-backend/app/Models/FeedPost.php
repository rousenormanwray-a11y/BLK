<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FeedPost extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'content',
        'media_url',
        'media_type',
        'thumbnail_url',
        'venue_id',
        'challenge_id',
        'tournament_id',
        'crew_id',
        'is_public',
        'is_featured',
        'is_auto_post',
        'likes_count',
        'comments_count',
        'shares_count',
        'views_count',
        'status',
        'scheduled_at',
        'published_at',
    ];

    protected $casts = [
        'content' => 'array',
        'is_public' => 'boolean',
        'is_featured' => 'boolean',
        'is_auto_post' => 'boolean',
        'likes_count' => 'integer',
        'comments_count' => 'integer',
        'shares_count' => 'integer',
        'views_count' => 'integer',
        'scheduled_at' => 'datetime',
        'published_at' => 'datetime',
    ];

    const TYPE_TEXT = 'text';
    const TYPE_IMAGE = 'image';
    const TYPE_VIDEO = 'video';
    const TYPE_CHALLENGE = 'challenge';
    const TYPE_TOURNAMENT = 'tournament';
    const TYPE_ACHIEVEMENT = 'achievement';
    const TYPE_CREW = 'crew';

    const STATUS_DRAFT = 'draft';
    const STATUS_PENDING = 'pending';
    const STATUS_PUBLISHED = 'published';
    const STATUS_HIDDEN = 'hidden';
    const STATUS_REPORTED = 'reported';

    const MEDIA_TYPE_IMAGE = 'image';
    const MEDIA_TYPE_VIDEO = 'video';
    const MEDIA_TYPE_GIF = 'gif';

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    public function challenge(): BelongsTo
    {
        return $this->belongsTo(Challenge::class);
    }

    public function tournament(): BelongsTo
    {
        return $this->belongsTo(Tournament::class);
    }

    public function crew(): BelongsTo
    {
        return $this->belongsTo(Crew::class);
    }

    public function likes(): HasMany
    {
        return $this->hasMany(FeedLike::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(FeedComment::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(FeedReport::class);
    }

    public function scopePublished($query)
    {
        return $query->where('status', self::STATUS_PUBLISHED)
                    ->where('is_public', true);
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopeByUser($query, User $user)
    {
        return $query->where('user_id', $user->id);
    }

    public function scopeForUser($query, User $user)
    {
        // Show user's own posts and posts from friends/crews
        return $query->where(function ($q) use ($user) {
            $q->where('user_id', $user->id)
              ->orWhere('is_public', true)
              ->orWhereHas('user.friendships', function ($subQ) use ($user) {
                  $subQ->where('friend_id', $user->id)
                       ->where('status', 'accepted');
              });
        });
    }

    public function isLikedBy(User $user): bool
    {
        return $this->likes()->where('user_id', $user->id)->exists();
    }

    public function incrementViews(): void
    {
        $this->increment('views_count');
    }

    public function incrementLikes(): void
    {
        $this->increment('likes_count');
    }

    public function decrementLikes(): void
    {
        $this->decrement('likes_count');
    }

    public function incrementComments(): void
    {
        $this->increment('comments_count');
    }

    public function decrementComments(): void
    {
        $this->decrement('comments_count');
    }

    public function incrementShares(): void
    {
        $this->increment('shares_count');
    }
}
