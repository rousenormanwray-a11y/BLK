<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FraudPattern extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'type',
        'severity',
        'conditions',
        'is_active',
        'created_by',
        'updated_by'
    ];

    protected $casts = [
        'conditions' => 'array',
        'is_active' => 'boolean'
    ];

    /**
     * Get fraud alerts that match this pattern
     */
    public function alerts(): HasMany
    {
        return $this->hasMany(FraudAlert::class);
    }

    /**
     * Get the admin who created this pattern
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the admin who last updated this pattern
     */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Scope for active patterns
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for patterns by type
     */
    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope for high severity patterns
     */
    public function scopeHighSeverity($query)
    {
        return $query->whereIn('severity', ['high', 'critical']);
    }

    /**
     * Get pattern type display name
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
     * Get pattern severity display name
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
     * Get conditions summary
     */
    public function getConditionsSummaryAttribute(): string
    {
        if (empty($this->conditions)) {
            return 'No conditions defined';
        }

        $summary = [];
        foreach ($this->conditions as $condition) {
            if (isset($condition['field']) && isset($condition['operator']) && isset($condition['value'])) {
                $summary[] = $condition['field'] . ' ' . $condition['operator'] . ' ' . $condition['value'];
            }
        }

        return implode(', ', $summary);
    }

    /**
     * Check if pattern matches user behavior
     */
    public function matchesUserBehavior(User $user): bool
    {
        if (!$this->is_active) {
            return false;
        }

        foreach ($this->conditions as $condition) {
            if (!$this->evaluateCondition($user, $condition)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Evaluate a single condition against user data
     */
    private function evaluateCondition(User $user, array $condition): bool
    {
        $field = $condition['field'] ?? null;
        $operator = $condition['operator'] ?? null;
        $value = $condition['value'] ?? null;

        if (!$field || !$operator || $value === null) {
            return false;
        }

        $userValue = $this->getUserFieldValue($user, $field);

        return match($operator) {
            'equals' => $userValue == $value,
            'not_equals' => $userValue != $value,
            'greater_than' => $userValue > $value,
            'less_than' => $userValue < $value,
            'greater_than_or_equal' => $userValue >= $value,
            'less_than_or_equal' => $userValue <= $value,
            'contains' => str_contains($userValue, $value),
            'not_contains' => !str_contains($userValue, $value),
            'in' => in_array($userValue, (array)$value),
            'not_in' => !in_array($userValue, (array)$value),
            default => false
        };
    }

    /**
     * Get user field value for condition evaluation
     */
    private function getUserFieldValue(User $user, string $field): mixed
    {
        return match($field) {
            'total_losses' => $user->losses()->count(),
            'total_wins' => $user->wins()->count(),
            'win_rate' => $user->wins()->count() / max(1, $user->wins()->count() + $user->losses()->count()) * 100,
            'average_stake' => $user->matches()->avg('stake_amount') ?? 0,
            'total_stake' => $user->matches()->sum('stake_amount') ?? 0,
            'account_age_days' => $user->created_at->diffInDays(now()),
            'last_login_days' => $user->last_login_at ? $user->last_login_at->diffInDays(now()) : null,
            'kyc_status' => $user->kyc_status,
            'is_age_verified' => $user->is_age_verified,
            'is_seller_verified' => $user->is_seller_verified,
            'wallet_balance' => $user->wallet->balance ?? 0,
            'total_deposits' => $user->transactions()->where('type', 'deposit')->sum('amount') ?? 0,
            'total_withdrawals' => $user->transactions()->where('type', 'withdrawal')->sum('amount') ?? 0,
            'matches_today' => $user->matches()->whereDate('created_at', today())->count(),
            'matches_this_week' => $user->matches()->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'matches_this_month' => $user->matches()->whereMonth('created_at', now()->month)->count(),
            default => null
        };
    }

    /**
     * Activate pattern
     */
    public function activate(): void
    {
        $this->update(['is_active' => true]);
    }

    /**
     * Deactivate pattern
     */
    public function deactivate(): void
    {
        $this->update(['is_active' => false]);
    }

    /**
     * Get pattern usage statistics
     */
    public function getUsageStats(): array
    {
        return [
            'total_alerts' => $this->alerts()->count(),
            'pending_alerts' => $this->alerts()->where('status', 'pending')->count(),
            'resolved_alerts' => $this->alerts()->where('status', 'resolved')->count(),
            'false_positives' => $this->alerts()->where('status', 'false_positive')->count(),
            'confirmed_fraud' => $this->alerts()->where('status', 'confirmed')->count(),
            'last_triggered' => $this->alerts()->latest()->first()?->created_at,
            'average_risk_score' => $this->alerts()->avg('risk_score') ?? 0
        ];
    }

    /**
     * Get pattern effectiveness score
     */
    public function getEffectivenessScore(): float
    {
        $stats = $this->getUsageStats();
        
        if ($stats['total_alerts'] === 0) {
            return 0;
        }

        $confirmedRate = $stats['confirmed_fraud'] / $stats['total_alerts'];
        $falsePositiveRate = $stats['false_positives'] / $stats['total_alerts'];
        
        // Effectiveness = confirmed rate - false positive rate
        return max(0, ($confirmedRate - $falsePositiveRate) * 100);
    }

    /**
     * Get formatted effectiveness score
     */
    public function getFormattedEffectivenessScoreAttribute(): string
    {
        return number_format($this->getEffectivenessScore(), 1) . '%';
    }
}
