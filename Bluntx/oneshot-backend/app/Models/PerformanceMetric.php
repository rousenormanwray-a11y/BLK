<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PerformanceMetric extends Model
{
    protected $fillable = [
        'user_id', 'component_name', 'metric_type', 'value', 'unit',
        'timestamp', 'metadata'
    ];

    protected $casts = [
        'metadata' => 'array',
        'timestamp' => 'datetime'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
