<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FraudAlert extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'severity',
        'title',
        'description',
        'risk_score',
        'status',
        'evidence',
        'resolved_at',
        'resolved_by',
        'resolution_notes'
    ];

    protected $casts = [
        'evidence' => 'array',
        'risk_score' => 'decimal:2',
        'resolved_at' => 'datetime'
    ];

    /**
     * Get the user that owns the fraud alert
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the admin who resolved the alert
     */
    public function resolver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    /**
     * Get fraud patterns associated with this alert
     */
    public function patterns(): HasMany
    {
        return $this->hasMany(FraudPattern::class);
    }

    /**
     * Scope for pending alerts
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope for high severity alerts
     */
    public function scopeHighSeverity($query)
    {
        return $query->whereIn('severity', ['high', 'critical']);
    }

    /**
     * Scope for confirmed fraud
     */
    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    /**
     * Get alert age in hours
     */
    public function getAgeInHoursAttribute(): int
    {
        return $this->created_at->diffInHours(now());
    }

    /**
     * Check if alert is stale (older than 24 hours)
     */
    public function isStale(): bool
    {
        return $this->age_in_hours > 24;
    }

    /**
     * Get severity color for UI
     */
    public function getSeverityColorAttribute(): string
    {
        return match($this->severity) {
            'low' => 'green',
            'medium' => 'yellow',
            'high' => 'orange',
            'critical' => 'red',
            default => 'gray'
        };
    }

    /**
     * Get status color for UI
     */
    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'pending' => 'yellow',
            'resolved' => 'green',
            'false_positive' => 'blue',
            'confirmed' => 'red',
            default => 'gray'
        };
    }

    /**
     * Get formatted risk score
     */
    public function getFormattedRiskScoreAttribute(): string
    {
        return number_format($this->risk_score, 1) . '%';
    }

    /**
     * Get evidence summary
     */
    public function getEvidenceSummaryAttribute(): string
    {
        if (empty($this->evidence)) {
            return 'No evidence provided';
        }

        $summary = [];
        foreach ($this->evidence as $key => $value) {
            if (is_array($value)) {
                $summary[] = ucfirst($key) . ': ' . count($value) . ' items';
            } else {
                $summary[] = ucfirst($key) . ': ' . $value;
            }
        }

        return implode(', ', $summary);
    }

    /**
     * Mark alert as resolved
     */
    public function markAsResolved(int $resolvedBy, string $notes = null): void
    {
        $this->update([
            'status' => 'resolved',
            'resolved_at' => now(),
            'resolved_by' => $resolvedBy,
            'resolution_notes' => $notes
        ]);
    }

    /**
     * Mark alert as false positive
     */
    public function markAsFalsePositive(int $resolvedBy, string $notes = null): void
    {
        $this->update([
            'status' => 'false_positive',
            'resolved_at' => now(),
            'resolved_by' => $resolvedBy,
            'resolution_notes' => $notes
        ]);
    }

    /**
     * Mark alert as confirmed fraud
     */
    public function markAsConfirmed(int $resolvedBy, string $notes = null): void
    {
        $this->update([
            'status' => 'confirmed',
            'resolved_at' => now(),
            'resolved_by' => $resolvedBy,
            'resolution_notes' => $notes
        ]);
    }

    /**
     * Add evidence to alert
     */
    public function addEvidence(string $key, $value): void
    {
        $evidence = $this->evidence ?? [];
        $evidence[$key] = $value;
        
        $this->update(['evidence' => $evidence]);
    }

    /**
     * Get alert type display name
     */
    public function getTypeDisplayNameAttribute(): string
    {
        return match($this->type) {
            'repeated_losses' => 'Repeated Losses',
            'fake_wins' => 'Fake Wins',
            'suspicious_patterns' => 'Suspicious Patterns',
            'unusual_activity' => 'Unusual Activity',
            'collusion' => 'Collusion',
            'account_takeover' => 'Account Takeover',
            'money_laundering' => 'Money Laundering',
            'bonus_abuse' => 'Bonus Abuse',
            'chargeback_fraud' => 'Chargeback Fraud',
            'identity_fraud' => 'Identity Fraud',
            default => ucfirst(str_replace('_', ' ', $this->type))
        };
    }

    /**
     * Get alert severity display name
     */
    public function getSeverityDisplayNameAttribute(): string
    {
        return match($this->severity) {
            'low' => 'Low Risk',
            'medium' => 'Medium Risk',
            'high' => 'High Risk',
            'critical' => 'Critical Risk',
            default => ucfirst($this->severity)
        };
    }

    /**
     * Get alert status display name
     */
    public function getStatusDisplayNameAttribute(): string
    {
        return match($this->status) {
            'pending' => 'Pending Review',
            'resolved' => 'Resolved',
            'false_positive' => 'False Positive',
            'confirmed' => 'Confirmed Fraud',
            default => ucfirst($this->status)
        };
    }
}
