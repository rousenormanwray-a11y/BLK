<?php

namespace App\Services;

use App\Models\QRCode;
use App\Models\QRScan;
use App\Models\QRFraudDetection;
use App\Models\User;
use App\Services\GamificationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class QRBonusService
{
    protected GamificationService $gamificationService;

    public function __construct(GamificationService $gamificationService)
    {
        $this->gamificationService = $gamificationService;
    }

    public function scanQRCode(User $user, string $qrCodeData, array $scanData = []): array
    {
        try {
            // Find the QR code
            $qrCode = QRCode::where('code', $qrCodeData)->first();
            
            if (!$qrCode) {
                return [
                    'success' => false,
                    'message' => 'Invalid QR code',
                    'fraud_detected' => false,
                ];
            }

            // Check if QR code is available
            if (!$qrCode->isAvailable()) {
                return [
                    'success' => false,
                    'message' => 'QR code is not available',
                    'fraud_detected' => false,
                ];
            }

            // Check if user can scan this QR code
            if (!$qrCode->canBeScannedBy($user)) {
                return [
                    'success' => false,
                    'message' => 'You have already scanned this QR code',
                    'fraud_detected' => false,
                ];
            }

            // Perform fraud detection
            $fraudResult = $this->detectFraud($user, $qrCode, $scanData);
            
            if ($fraudResult['fraud_detected']) {
                return [
                    'success' => false,
                    'message' => 'Scan flagged for review',
                    'fraud_detected' => true,
                    'fraud_details' => $fraudResult,
                ];
            }

            // Process the scan
            return $this->processScan($user, $qrCode, $scanData);

        } catch (\Exception $e) {
            Log::error('QR scan error: ' . $e->getMessage(), [
                'user_id' => $user->id,
                'qr_code_data' => $qrCodeData,
                'scan_data' => $scanData,
            ]);

            return [
                'success' => false,
                'message' => 'An error occurred while processing the scan',
                'fraud_detected' => false,
            ];
        }
    }

    protected function detectFraud(User $user, QRCode $qrCode, array $scanData): array
    {
        $fraudDetected = false;
        $fraudType = null;
        $riskScore = 0;
        $detectionReasons = [];
        $evidence = [];

        // Check for duplicate scans within short time
        $recentScans = QRScan::where('user_id', $user->id)
            ->where('scanned_at', '>=', now()->subMinutes(5))
            ->count();

        if ($recentScans > 0) {
            $fraudDetected = true;
            $fraudType = QRFraudDetection::FRAUD_TYPE_RAPID_SCANNING;
            $riskScore += 30;
            $detectionReasons[] = 'Multiple scans within 5 minutes';
            $evidence['recent_scans_count'] = $recentScans;
        }

        // Check for location mismatch (if venue-specific QR code)
        if ($qrCode->venue_id && isset($scanData['location_lat'], $scanData['location_lng'])) {
            $venue = $qrCode->venue;
            if ($venue && $venue->latitude && $venue->longitude) {
                $distance = $this->calculateDistance(
                    $scanData['location_lat'],
                    $scanData['location_lng'],
                    $venue->latitude,
                    $venue->longitude
                );

                // If more than 100 meters away from venue
                if ($distance > 100) {
                    $fraudDetected = true;
                    $fraudType = QRFraudDetection::FRAUD_TYPE_LOCATION_MISMATCH;
                    $riskScore += 40;
                    $detectionReasons[] = "Scan location {$distance}m away from venue";
                    $evidence['distance_from_venue'] = $distance;
                }
            }
        }

        // Check for suspicious device patterns
        if (isset($scanData['device_info'])) {
            $deviceFingerprint = $this->generateDeviceFingerprint($scanData['device_info']);
            
            // Check if this device has been used for many scans recently
            $deviceScans = QRScan::where('device_info->fingerprint', $deviceFingerprint)
                ->where('scanned_at', '>=', now()->subHours(24))
                ->count();

            if ($deviceScans > 10) {
                $fraudDetected = true;
                $fraudType = QRFraudDetection::FRAUD_TYPE_DEVICE_SPOOFING;
                $riskScore += 25;
                $detectionReasons[] = 'Device used for excessive scans';
                $evidence['device_scans_24h'] = $deviceScans;
            }
        }

        // Check for duplicate scan of same QR code
        $duplicateScan = QRScan::where('user_id', $user->id)
            ->where('qr_code_id', $qrCode->id)
            ->exists();

        if ($duplicateScan && !($qrCode->metadata['allow_multiple_scans'] ?? false)) {
            $fraudDetected = true;
            $fraudType = QRFraudDetection::FRAUD_TYPE_DUPLICATE_SCAN;
            $riskScore += 50;
            $detectionReasons[] = 'Attempting to scan same QR code multiple times';
        }

        // Check for suspicious user patterns
        $userScansToday = QRScan::where('user_id', $user->id)
            ->whereDate('scanned_at', today())
            ->count();

        if ($userScansToday > 20) {
            $fraudDetected = true;
            $fraudType = QRFraudDetection::FRAUD_TYPE_SUSPICIOUS_PATTERN;
            $riskScore += 35;
            $detectionReasons[] = 'Excessive scanning activity today';
            $evidence['scans_today'] = $userScansToday;
        }

        return [
            'fraud_detected' => $fraudDetected,
            'fraud_type' => $fraudType,
            'risk_score' => min($riskScore, 100),
            'detection_reasons' => $detectionReasons,
            'evidence' => $evidence,
        ];
    }

    protected function processScan(User $user, QRCode $qrCode, array $scanData): array
    {
        return DB::transaction(function () use ($user, $qrCode, $scanData) {
            // Create scan record
            $scan = QRScan::create([
                'user_id' => $user->id,
                'qr_code_id' => $qrCode->id,
                'scanned_at' => now(),
                'location_lat' => $scanData['location_lat'] ?? null,
                'location_lng' => $scanData['location_lng'] ?? null,
                'location_address' => $scanData['location_address'] ?? null,
                'device_info' => $scanData['device_info'] ?? null,
                'is_valid' => true,
            ]);

            // Increment QR code usage
            $qrCode->incrementUses();

            // Process reward
            $rewardResult = $this->processReward($user, $qrCode);

            // Mark reward as claimed
            $scan->markRewardClaimed($rewardResult);

            return [
                'success' => true,
                'message' => 'QR code scanned successfully!',
                'reward' => $rewardResult,
                'scan_id' => $scan->id,
                'qr_code' => [
                    'id' => $qrCode->id,
                    'title' => $qrCode->title,
                    'description' => $qrCode->description,
                    'type' => $qrCode->type,
                ],
            ];
        });
    }

    protected function processReward(User $user, QRCode $qrCode): array
    {
        $rewardResult = [
            'type' => $qrCode->reward_type,
            'value' => $qrCode->reward_value,
            'description' => $qrCode->getRewardDescription(),
        ];

        switch ($qrCode->reward_type) {
            case QRCode::REWARD_TYPE_XP:
                $this->gamificationService->addXP($user, $qrCode->reward_value, "qr_scan:{$qrCode->code}");
                $rewardResult['xp_awarded'] = $qrCode->reward_value;
                break;

            case QRCode::REWARD_TYPE_POINTS:
                // Add points to user wallet (this would integrate with wallet system)
                $rewardResult['points_awarded'] = $qrCode->reward_value;
                break;

            case QRCode::REWARD_TYPE_CASH:
                // Add cash to user wallet
                $rewardResult['cash_awarded'] = $qrCode->reward_value;
                break;

            case QRCode::REWARD_TYPE_BADGE:
                // Award badge through gamification system
                if (isset($qrCode->reward_data['badge_id'])) {
                    $this->gamificationService->awardBadge($user, $qrCode->reward_data['badge_id']);
                    $rewardResult['badge_awarded'] = $qrCode->reward_data['badge_name'] ?? 'Special Badge';
                }
                break;

            case QRCode::REWARD_TYPE_ITEM:
                // Add item to user inventory (this would integrate with inventory system)
                $rewardResult['item_awarded'] = $qrCode->reward_data['item_name'] ?? 'Special Item';
                break;

            case QRCode::REWARD_TYPE_DISCOUNT:
                // Apply discount to user account
                $rewardResult['discount_percentage'] = $qrCode->reward_value;
                break;
        }

        return $rewardResult;
    }

    protected function calculateDistance(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadius = 6371000; // Earth's radius in meters

        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) * sin($dLat / 2) +
             cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
             sin($dLng / 2) * sin($dLng / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return $earthRadius * $c;
    }

    protected function generateDeviceFingerprint(array $deviceInfo): string
    {
        $fingerprintData = [
            'user_agent' => $deviceInfo['user_agent'] ?? '',
            'platform' => $deviceInfo['platform'] ?? '',
            'language' => $deviceInfo['language'] ?? '',
            'timezone' => $deviceInfo['timezone'] ?? '',
        ];

        return hash('sha256', json_encode($fingerprintData));
    }

    public function createFraudDetection(User $user, QRCode $qrCode, QRScan $scan, array $fraudData): QRFraudDetection
    {
        return QRFraudDetection::create([
            'user_id' => $user->id,
            'qr_code_id' => $qrCode->id,
            'scan_id' => $scan->id,
            'fraud_type' => $fraudData['fraud_type'],
            'risk_score' => $fraudData['risk_score'],
            'detection_reason' => implode('; ', $fraudData['detection_reasons']),
            'evidence_data' => $fraudData['evidence'],
            'is_confirmed' => false,
        ]);
    }

    public function getAvailableQRCodes(User $user, int $venueId = null): \Illuminate\Database\Eloquent\Collection
    {
        $query = QRCode::active()->available();

        if ($venueId) {
            $query->byVenue($venueId);
        }

        return $query->get()->filter(function ($qrCode) use ($user) {
            return $qrCode->canBeScannedBy($user);
        });
    }

    public function getUserScanHistory(User $user, int $limit = 20): \Illuminate\Database\Eloquent\Collection
    {
        return QRScan::byUser($user)
            ->with(['qrCode.venue'])
            ->orderBy('scanned_at', 'desc')
            ->limit($limit)
            ->get();
    }
}
