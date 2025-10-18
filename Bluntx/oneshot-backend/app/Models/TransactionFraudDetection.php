<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TransactionFraudDetection extends Model
{
    use HasFactory;

    protected $table = 'transaction_fraud_detections';

    protected $fillable = [
        'id',
        'user_id',
        'transaction_id',
        'fraud_type',
        'risk_score',
        'detection_reason',
        'evidence_data',
        'is_confirmed',
        'action_taken',
        'resolved_by',
        'resolved_at',
        'notes',
    ];

    protected $casts = [
        'evidence_data' => 'array',
        'is_confirmed' => 'boolean',
        'resolved_at' => 'datetime',
    ];

    // Fraud types
    const FRAUD_TYPE_VELOCITY = 'velocity';
    const FRAUD_TYPE_CIRCULAR = 'circular';
    const FRAUD_TYPE_AMOUNT_ANOMALY = 'amount_anomaly';
    const FRAUD_TYPE_FREQUENCY = 'frequency';
    const FRAUD_TYPE_LOCATION = 'location';
    const FRAUD_TYPE_DEVICE_SPOOFING = 'device_spoofing';
    const FRAUD_TYPE_MONEY_LAUNDERING = 'money_laundering';
    const FRAUD_TYPE_ACCOUNT_TAKEOVER = 'account_takeover';
    const FRAUD_TYPE_SYNTHETIC_IDENTITY = 'synthetic_identity';
    const FRAUD_TYPE_PATTERN_ANOMALY = 'pattern_anomaly';

    // Actions taken
    const ACTION_NONE = 'none';
    const ACTION_WARNING = 'warning';
    const ACTION_BLOCK_USER = 'block_user';
    const ACTION_FREEZE_WALLET = 'freeze_wallet';
    const ACTION_REQUIRE_VERIFICATION = 'require_verification';
    const ACTION_REPORT_ADMIN = 'report_admin';
    const ACTION_REVERSE_TRANSACTION = 'reverse_transaction';
    const ACTION_LIMIT_ACCOUNT = 'limit_account';

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }

    public function resolver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    public function scopeUnresolved($query)
    {
        return $query->where('is_confirmed', false);
    }

    public function scopeResolved($query)
    {
        return $query->where('is_confirmed', true);
    }

    public function scopeByFraudType($query, string $fraudType)
    {
        return $query->where('fraud_type', $fraudType);
    }

    public function scopeHighRisk($query)
    {
        return $query->where('risk_score', '>=', 75);
    }

    public function scopeMediumRisk($query)
    {
        return $query->where('risk_score', '>=', 50)->where('risk_score', '<', 75);
    }

    public function scopeLowRisk($query)
    {
        return $query->where('risk_score', '<', 50);
    }

    public function getRiskLevelAttribute(): string
    {
        if ($this->risk_score >= 75) return 'high';
        if ($this->risk_score >= 50) return 'medium';
        return 'low';
    }

    public function markAsResolved(User $resolver, string $action, string $notes = null): void
    {
        $this->update([
            'is_confirmed' => true,
            'action_taken' => $action,
            'resolved_by' => $resolver->id,
            'resolved_at' => now(),
            'notes' => $notes,
        ]);
    }

    public function getFraudTypeLabel(): string
    {
        return match($this->fraud_type) {
            self::FRAUD_TYPE_VELOCITY => 'Velocity Fraud',
            self::FRAUD_TYPE_CIRCULAR => 'Circular Transaction',
            self::FRAUD_TYPE_AMOUNT_ANOMALY => 'Amount Anomaly',
            self::FRAUD_TYPE_FREQUENCY => 'Frequency Anomaly',
            self::FRAUD_TYPE_LOCATION => 'Location Anomaly',
            self::FRAUD_TYPE_DEVICE_SPOOFING => 'Device Spoofing',
            self::FRAUD_TYPE_MONEY_LAUNDERING => 'Money Laundering',
            self::FRAUD_TYPE_ACCOUNT_TAKEOVER => 'Account Takeover',
            self::FRAUD_TYPE_SYNTHETIC_IDENTITY => 'Synthetic Identity',
            self::FRAUD_TYPE_PATTERN_ANOMALY => 'Pattern Anomaly',
            default => 'Unknown Fraud Type'
        };
    }

    public function getActionLabel(): string
    {
        return match($this->action_taken) {
            self::ACTION_NONE => 'No Action',
            self::ACTION_WARNING => 'Warning Issued',
            self::ACTION_BLOCK_USER => 'User Blocked',
            self::ACTION_FREEZE_WALLET => 'Wallet Frozen',
            self::ACTION_REQUIRE_VERIFICATION => 'Verification Required',
            self::ACTION_REPORT_ADMIN => 'Reported to Admin',
            self::ACTION_REVERSE_TRANSACTION => 'Transaction Reversed',
            self::ACTION_LIMIT_ACCOUNT => 'Account Limited',
            default => 'Unknown Action'
        };
    }
}
