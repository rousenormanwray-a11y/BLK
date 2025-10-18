<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TransactionAudit extends Model
{
    use HasFactory;

    protected $fillable = [
        'transaction_id',
        'action',
        'description',
        'performed_by',
        'ip_address',
        'user_agent',
        'changes'
    ];

    protected $casts = [
        'changes' => 'array'
    ];

    /**
     * Get the transaction that owns the audit entry
     */
    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }

    /**
     * Get the user who performed the action
     */
    public function performedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'performed_by');
    }

    /**
     * Scope for recent audit entries
     */
    public function scopeRecent($query, int $days = 7)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    /**
     * Scope for specific action
     */
    public function scopeAction($query, string $action)
    {
        return $query->where('action', $action);
    }

    /**
     * Scope for specific user
     */
    public function scopePerformedBy($query, int $userId)
    {
        return $query->where('performed_by', $userId);
    }

    /**
     * Get formatted timestamp
     */
    public function getFormattedTimestampAttribute(): string
    {
        return $this->created_at->format('Y-m-d H:i:s');
    }

    /**
     * Get action display name
     */
    public function getActionDisplayNameAttribute(): string
    {
        return match($this->action) {
            'transaction_created' => 'Transaction Created',
            'payment_processed' => 'Payment Processed',
            'payment_failed' => 'Payment Failed',
            'transaction_cancelled' => 'Transaction Cancelled',
            'transaction_refunded' => 'Transaction Refunded',
            'status_updated' => 'Status Updated',
            'amount_modified' => 'Amount Modified',
            'manual_approval' => 'Manual Approval',
            'fraud_check' => 'Fraud Check',
            'compliance_review' => 'Compliance Review',
            default => ucfirst(str_replace('_', ' ', $this->action))
        };
    }

    /**
     * Get changes summary
     */
    public function getChangesSummaryAttribute(): string
    {
        if (empty($this->changes)) {
            return 'No changes recorded';
        }

        $summary = [];
        foreach ($this->changes as $field => $value) {
            if (is_array($value)) {
                $summary[] = ucfirst($field) . ': ' . json_encode($value);
            } else {
                $summary[] = ucfirst($field) . ': ' . $value;
            }
        }

        return implode(', ', $summary);
    }

    /**
     * Check if audit entry is recent (within last hour)
     */
    public function isRecent(): bool
    {
        return $this->created_at->diffInHours(now()) < 1;
    }

    /**
     * Get time ago string
     */
    public function getTimeAgoAttribute(): string
    {
        return $this->created_at->diffForHumans();
    }

    /**
     * Get risk level based on action
     */
    public function getRiskLevelAttribute(): string
    {
        return match($this->action) {
            'payment_failed', 'fraud_check', 'manual_approval' => 'high',
            'amount_modified', 'status_updated' => 'medium',
            'transaction_created', 'payment_processed' => 'low',
            default => 'low'
        };
    }

    /**
     * Get risk level color
     */
    public function getRiskLevelColorAttribute(): string
    {
        return match($this->risk_level) {
            'high' => 'red',
            'medium' => 'orange',
            'low' => 'green',
            default => 'gray'
        };
    }

    /**
     * Get IP address location (if available)
     */
    public function getIpLocationAttribute(): ?string
    {
        // This would typically use a geolocation service
        // For now, return null
        return null;
    }

    /**
     * Get browser info from user agent
     */
    public function getBrowserInfoAttribute(): array
    {
        $userAgent = $this->user_agent;
        
        // Simple browser detection
        $browser = 'Unknown';
        $os = 'Unknown';
        
        if (strpos($userAgent, 'Chrome') !== false) {
            $browser = 'Chrome';
        } elseif (strpos($userAgent, 'Firefox') !== false) {
            $browser = 'Firefox';
        } elseif (strpos($userAgent, 'Safari') !== false) {
            $browser = 'Safari';
        } elseif (strpos($userAgent, 'Edge') !== false) {
            $browser = 'Edge';
        }
        
        if (strpos($userAgent, 'Windows') !== false) {
            $os = 'Windows';
        } elseif (strpos($userAgent, 'Mac') !== false) {
            $os = 'macOS';
        } elseif (strpos($userAgent, 'Linux') !== false) {
            $os = 'Linux';
        } elseif (strpos($userAgent, 'iPhone') !== false || strpos($userAgent, 'iPad') !== false) {
            $os = 'iOS';
        } elseif (strpos($userAgent, 'Android') !== false) {
            $os = 'Android';
        }
        
        return [
            'browser' => $browser,
            'os' => $os,
            'user_agent' => $userAgent
        ];
    }

    /**
     * Get formatted changes for display
     */
    public function getFormattedChangesAttribute(): array
    {
        if (empty($this->changes)) {
            return [];
        }

        $formatted = [];
        foreach ($this->changes as $field => $value) {
            $formatted[] = [
                'field' => ucfirst(str_replace('_', ' ', $field)),
                'value' => is_array($value) ? json_encode($value, JSON_PRETTY_PRINT) : $value,
                'type' => gettype($value)
            ];
        }

        return $formatted;
    }

    /**
     * Check if this is a system-generated audit entry
     */
    public function isSystemGenerated(): bool
    {
        return $this->performed_by === null || $this->performedBy->is_admin ?? false;
    }

    /**
     * Check if this is a user-generated audit entry
     */
    public function isUserGenerated(): bool
    {
        return !$this->isSystemGenerated();
    }

    /**
     * Get audit entry type
     */
    public function getAuditTypeAttribute(): string
    {
        if ($this->isSystemGenerated()) {
            return 'system';
        }
        
        return 'user';
    }

    /**
     * Get audit entry type color
     */
    public function getAuditTypeColorAttribute(): string
    {
        return match($this->audit_type) {
            'system' => 'blue',
            'user' => 'green',
            default => 'gray'
        };
    }
}
