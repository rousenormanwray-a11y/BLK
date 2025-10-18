<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChallengeVerification extends Model
{
    use HasFactory;

    protected $fillable = [
        'challenge_id',
        'method',
        'verified_by',
        'metadata',
        'verified_at',
    ];

    protected $casts = [
        'metadata' => 'array',
        'verified_at' => 'datetime',
    ];

    /**
     * Get the challenge
     */
    public function challenge(): BelongsTo
    {
        return $this->belongsTo(Challenge::class);
    }

    /**
     * Get the user who verified
     */
    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    /**
     * Scope for attendant verifications
     */
    public function scopeAttendant($query)
    {
        return $query->where('method', 'attendant');
    }

    /**
     * Scope for photo verifications
     */
    public function scopePhoto($query)
    {
        return $query->where('method', 'photo');
    }

    /**
     * Scope for agreement verifications
     */
    public function scopeAgreement($query)
    {
        return $query->where('method', 'agreement');
    }
}
