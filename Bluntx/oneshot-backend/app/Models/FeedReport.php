<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeedReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'feed_post_id',
        'comment_id',
        'reason',
        'description',
        'status',
        'reviewed_by',
        'reviewed_at',
        'action_taken',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
    ];

    const REASON_SPAM = 'spam';
    const REASON_INAPPROPRIATE = 'inappropriate';
    const REASON_HARASSMENT = 'harassment';
    const REASON_VIOLENCE = 'violence';
    const REASON_FAKE_NEWS = 'fake_news';
    const REASON_COPYRIGHT = 'copyright';
    const REASON_OTHER = 'other';

    const STATUS_PENDING = 'pending';
    const STATUS_REVIEWED = 'reviewed';
    const STATUS_DISMISSED = 'dismissed';

    const ACTION_NONE = 'none';
    const ACTION_HIDDEN = 'hidden';
    const ACTION_DELETED = 'deleted';
    const ACTION_USER_WARNED = 'user_warned';
    const ACTION_USER_BANNED = 'user_banned';

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function feedPost(): BelongsTo
    {
        return $this->belongsTo(FeedPost::class);
    }

    public function comment(): BelongsTo
    {
        return $this->belongsTo(FeedComment::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    public function scopeReviewed($query)
    {
        return $query->where('status', self::STATUS_REVIEWED);
    }
}
