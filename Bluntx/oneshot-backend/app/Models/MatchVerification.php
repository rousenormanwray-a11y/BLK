<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MatchVerification extends Model
{
    use HasFactory;

    protected $fillable = [
        'match_id',
        'verified_by',
        'winner_id',
        'final_score_player1',
        'final_score_player2',
        'duration_minutes',
        'notes',
        'verification_hash',
        'status',
        'admin_notes',
        'approved_by',
        'approved_at'
    ];

    protected $casts = [
        'final_score_player1' => 'integer',
        'final_score_player2' => 'integer',
        'duration_minutes' => 'integer',
        'approved_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    /**
     * Get the match that was verified
     */
    public function match(): BelongsTo
    {
        return $this->belongsTo(PoolMatch::class);
    }

    /**
     * Get the user who verified the match
     */
    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    /**
     * Get the winner of the match
     */
    public function winner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'winner_id');
    }

    /**
     * Get the admin who approved/rejected the verification
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * Get the proof files for this verification
     */
    public function proofs(): HasMany
    {
        return $this->hasMany(MatchProof::class, 'verification_id');
    }

    /**
     * Scope to get pending verifications
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending_review');
    }

    /**
     * Scope to get verified matches
     */
    public function scopeVerified($query)
    {
        return $query->where('status', 'verified');
    }

    /**
     * Scope to get rejected verifications
     */
    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    /**
     * Scope to get disputed verifications
     */
    public function scopeDisputed($query)
    {
        return $query->where('status', 'disputed');
    }

    /**
     * Check if verification is pending
     */
    public function isPending(): bool
    {
        return $this->status === 'pending_review';
    }

    /**
     * Check if verification is verified
     */
    public function isVerified(): bool
    {
        return $this->status === 'verified';
    }

    /**
     * Check if verification is rejected
     */
    public function isRejected(): bool
    {
        return $this->status === 'rejected';
    }

    /**
     * Check if verification is disputed
     */
    public function isDisputed(): bool
    {
        return $this->status === 'disputed';
    }

    /**
     * Get verification status badge color
     */
    public function getStatusBadgeColor(): string
    {
        return match ($this->status) {
            'pending_review' => 'yellow',
            'verified' => 'green',
            'rejected' => 'red',
            'disputed' => 'orange',
            default => 'gray'
        };
    }

    /**
     * Get verification status label
     */
    public function getStatusLabel(): string
    {
        return match ($this->status) {
            'pending_review' => 'Pending Review',
            'verified' => 'Verified',
            'rejected' => 'Rejected',
            'disputed' => 'Disputed',
            default => 'Unknown'
        };
    }
}
