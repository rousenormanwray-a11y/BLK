<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FraudDetection extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'transaction_id',
        'fraud_type',
        'risk_score',
        'detection_reason',
        'evidence_data',
        'transaction_context',
        'status',
        'is_blocked',
        'reviewed_by',
        'reviewed_at',
        'review_notes',
        'action_taken'
    ];

    protected $casts = [
        'evidence_data' => 'array',
        'transaction_context' => 'array',
        'action_taken' => 'array',
        'is_blocked' => 'boolean',
        'reviewed_at' => 'datetime',
        'risk_score' => 'integer'
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function transaction()
    {
        return $this->belongsTo(Transaction::class);
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeHighRisk($query, $threshold = 70)
    {
        return $query->where('risk_score', '>=', $threshold);
    }

    public function scopeBlocked($query)
    {
        return $query->where('is_blocked', true);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('fraud_type', $type);
    }

    // Helper methods
    public function isHighRisk($threshold = 70)
    {
        return $this->risk_score >= $threshold;
    }

    public function isPending()
    {
        return $this->status === 'pending';
    }

    public function isApproved()
    {
        return $this->status === 'approved';
    }

    public function isRejected()
    {
        return $this->status === 'rejected';
    }

    public function markAsReviewed($reviewerId, $status, $notes = null, $actionTaken = null)
    {
        $this->update([
            'reviewed_by' => $reviewerId,
            'reviewed_at' => now(),
            'status' => $status,
            'review_notes' => $notes,
            'action_taken' => $actionTaken
        ]);
    }

    public function getRiskLevelAttribute()
    {
        if ($this->risk_score >= 80) return 'Critical';
        if ($this->risk_score >= 60) return 'High';
        if ($this->risk_score >= 40) return 'Medium';
        if ($this->risk_score >= 20) return 'Low';
        return 'Minimal';
    }

    public function getRiskColorAttribute()
    {
        return match($this->risk_level) {
            'Critical' => 'red',
            'High' => 'orange',
            'Medium' => 'yellow',
            'Low' => 'blue',
            'Minimal' => 'green'
        };
    }
}