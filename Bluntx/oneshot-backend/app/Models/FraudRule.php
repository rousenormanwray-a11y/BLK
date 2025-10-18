<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FraudRule extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'rule_name',
        'description',
        'rule_type',
        'rule_conditions',
        'risk_weight',
        'is_active',
        'auto_block',
        'block_threshold',
        'notification_settings',
        'created_by',
        'updated_by',
        'trigger_count',
        'false_positive_count'
    ];

    protected $casts = [
        'rule_conditions' => 'array',
        'notification_settings' => 'array',
        'is_active' => 'boolean',
        'auto_block' => 'boolean',
        'risk_weight' => 'integer',
        'block_threshold' => 'integer',
        'trigger_count' => 'integer',
        'false_positive_count' => 'integer'
    ];

    // Relationships
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('rule_type', $type);
    }

    public function scopeAutoBlock($query)
    {
        return $query->where('auto_block', true);
    }

    // Helper methods
    public function incrementTriggerCount()
    {
        $this->increment('trigger_count');
    }

    public function incrementFalsePositiveCount()
    {
        $this->increment('false_positive_count');
    }

    public function getAccuracyAttribute()
    {
        if ($this->trigger_count === 0) return 0;
        return round((($this->trigger_count - $this->false_positive_count) / $this->trigger_count) * 100, 2);
    }

    public function getEffectivenessAttribute()
    {
        // Calculate effectiveness based on accuracy and trigger count
        $accuracy = $this->accuracy;
        $volume = min($this->trigger_count / 100, 1); // Normalize to 0-1
        return round(($accuracy * 0.7 + $volume * 30), 2);
    }

    public function shouldAutoBlock($riskScore)
    {
        return $this->auto_block && $this->block_threshold && $riskScore >= $this->block_threshold;
    }

    public function getNotificationRecipients()
    {
        return $this->notification_settings['recipients'] ?? [];
    }

    public function shouldNotify()
    {
        return !empty($this->getNotificationRecipients());
    }
}