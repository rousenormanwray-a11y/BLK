<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserFeedback extends Model
{
    protected $fillable = [
        'user_id', 'category_id', 'feedback_type', 'title', 'description',
        'rating', 'status', 'priority', 'metadata', 'is_anonymous'
    ];

    protected $casts = [
        'metadata' => 'array'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(FeedbackCategory::class);
    }
}
