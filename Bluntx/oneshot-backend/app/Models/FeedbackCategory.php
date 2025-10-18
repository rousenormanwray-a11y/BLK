<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FeedbackCategory extends Model
{
    protected $fillable = [
        'name', 'description', 'icon', 'color', 'is_active'
    ];

    public function feedbacks()
    {
        return $this->hasMany(UserFeedback::class);
    }
}
