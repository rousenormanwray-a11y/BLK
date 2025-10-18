<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QRFraudDetection extends Model
{
    use HasFactory;

    protected $table = 'qr_fraud_detections';

    protected $fillable = [
        'user_id',
        'qr_code_id',
        'scan_id',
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

    const FRAUD_TYPE_DUPLICATE_SCAN = 'duplicate_scan';
    const FRAUD_TYPE_LOCATION_MISMATCH = 'location_mismatch';
    const FRAUD_TYPE_RAPID_SCANNING = 'rapid_scanning';
    const FRAUD_TYPE_FAKE_QR = 'fake_qr';
    const FRAUD_TYPE_DEVICE_SPOOFING = 'device_spoofing';
    const FRAUD_TYPE_SUSPICIOUS_PATTERN = 'suspicious_pattern';

    const ACTION_NONE = 'none';
    const ACTION_WARNING = 'warning';
    const ACTION_BLOCK_USER = 'block_user';
    const ACTION_BLOCK_QR = 'block_qr';
    const ACTION_REQUIRE_VERIFICATION = 'require_verification';
    const ACTION_REPORT_ADMIN = 'report_admin';

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function qrCode(): BelongsTo
    {
        return $this->belongsTo(QRCode::class, 'qr_code_id');
    }

    public function scan(): BelongsTo
    {
        return $this->belongsTo(QRScan::class, 'scan_id');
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
        return $query->where('risk_score', '>=', 80);
    }

    public function scopeMediumRisk($query)
    {
        return $query->whereBetween('risk_score', [50, 79]);
    }

    public function scopeLowRisk($query)
    {
        return $query->where('risk_score', '<', 50);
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

    public function getRiskLevel(): string
    {
        if ($this->risk_score >= 80) {
            return 'high';
        } elseif ($this->risk_score >= 50) {
            return 'medium';
        } else {
            return 'low';
        }
    }
}
