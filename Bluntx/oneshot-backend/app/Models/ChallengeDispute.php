<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChallengeDispute extends Model
{
    use HasFactory;

    protected $fillable = [
        'challenge_id',
        'disputed_by_id',
        'dispute_reason',
        'evidence',
        'status',
        'resolved_by_id',
        'resolution_notes',
        'resolved_at',
    ];

    protected $casts = [
        'evidence' => 'array',
        'resolved_at' => 'datetime',
    ];

    /**
     * Get the challenge
     */
    public function challenge(): BelongsTo
    {
        return $this->belongsTo(Challenge::class);
    }

    /**
     * Get the user who filed the dispute
     */
    public function disputedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'disputed_by_id');
    }

    /**
     * Get the admin who resolved the dispute
     */
    public function resolvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by_id');
    }

    /**
     * Scope for open disputes
     */
    public function scopeOpen($query)
    {
        return $query->where('status', 'open');
    }

    /**
     * Scope for under review disputes
     */
    public function scopeUnderReview($query)
    {
        return $query->where('status', 'under_review');
    }

    /**
     * Scope for resolved disputes
     */
    public function scopeResolved($query)
    {
        return $query->where('status', 'resolved');
    }

    /**
     * Check if dispute is resolved
     */
    public function isResolved(): bool
    {
        return in_array($this->status, ['resolved', 'dismissed']);
    }
}
