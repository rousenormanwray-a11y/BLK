<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TransactionFraudDetection;
use App\Models\QRFraudDetection;
use App\Models\User;
use App\Models\Transaction;
use App\Models\QRCode;
use App\Models\QRScan;
use Illuminate\Support\Str;

class FraudDetectionSeeder extends Seeder
{
    public function run(): void
    {
        // Get some existing users and transactions for sample data
        $users = User::limit(5)->get();
        $transactions = Transaction::limit(10)->get();
        $qrCodes = QRCode::limit(5)->get();

        if ($users->isEmpty() || $transactions->isEmpty()) {
            $this->command->info('No users or transactions found. Skipping fraud detection seeding.');
            return;
        }

        // Create sample transaction fraud detections
        $transactionFraudTypes = [
            TransactionFraudDetection::FRAUD_TYPE_VELOCITY,
            TransactionFraudDetection::FRAUD_TYPE_CIRCULAR,
            TransactionFraudDetection::FRAUD_TYPE_AMOUNT_ANOMALY,
            TransactionFraudDetection::FRAUD_TYPE_FREQUENCY,
            TransactionFraudDetection::FRAUD_TYPE_DEVICE_SPOOFING,
            TransactionFraudDetection::FRAUD_TYPE_MONEY_LAUNDERING,
        ];

        foreach ($transactions->take(5) as $transaction) {
            $fraudType = $transactionFraudTypes[array_rand($transactionFraudTypes)];
            $riskScore = rand(30, 95);
            $isResolved = rand(0, 1) === 1;

            TransactionFraudDetection::create([
                'id' => Str::uuid(),
                'user_id' => $transaction->user_id,
                'transaction_id' => $transaction->id,
                'fraud_type' => $fraudType,
                'risk_score' => $riskScore,
                'detection_reason' => $this->getDetectionReason($fraudType),
                'evidence_data' => $this->getEvidenceData($fraudType),
                'is_confirmed' => $isResolved,
                'action_taken' => $isResolved ? $this->getRandomAction() : null,
                'resolved_by' => $isResolved ? $users->random()->id : null,
                'resolved_at' => $isResolved ? now()->subDays(rand(1, 30)) : null,
                'notes' => $isResolved ? 'Resolved by admin review' : null,
            ]);
        }

        // Create sample QR fraud detections if QR codes exist
        if ($qrCodes->isNotEmpty()) {
            $qrFraudTypes = [
                QRFraudDetection::FRAUD_TYPE_DUPLICATE_SCAN,
                QRFraudDetection::FRAUD_TYPE_LOCATION_MISMATCH,
                QRFraudDetection::FRAUD_TYPE_RAPID_SCANNING,
                QRFraudDetection::FRAUD_TYPE_DEVICE_SPOOFING,
                QRFraudDetection::FRAUD_TYPE_SUSPICIOUS_PATTERN,
            ];

            foreach ($qrCodes->take(3) as $qrCode) {
                $user = $users->random();
                $fraudType = $qrFraudTypes[array_rand($qrFraudTypes)];
                $riskScore = rand(25, 90);
                $isResolved = rand(0, 1) === 1;

                // Create a sample scan record
                $scan = QRScan::create([
                    'id' => Str::uuid(),
                    'user_id' => $user->id,
                    'qr_code_id' => $qrCode->id,
                    'scanned_at' => now()->subDays(rand(1, 10)),
                    'location_lat' => 6.5244 + (rand(-100, 100) / 10000),
                    'location_lng' => 3.3792 + (rand(-100, 100) / 10000),
                    'location_address' => 'Sample Location, Lagos, Nigeria',
                    'device_info' => [
                        'user_agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
                        'platform' => 'iOS',
                        'language' => 'en-US',
                        'timezone' => 'Africa/Lagos',
                        'fingerprint' => hash('sha256', 'sample_device_' . $user->id)
                    ],
                    'is_valid' => false, // Mark as invalid due to fraud
                ]);

                QRFraudDetection::create([
                    'id' => Str::uuid(),
                    'user_id' => $user->id,
                    'qr_code_id' => $qrCode->id,
                    'scan_id' => $scan->id,
                    'fraud_type' => $fraudType,
                    'risk_score' => $riskScore,
                    'detection_reason' => $this->getQRDetectionReason($fraudType),
                    'evidence_data' => $this->getQREvidenceData($fraudType),
                    'is_confirmed' => $isResolved,
                    'action_taken' => $isResolved ? $this->getRandomQRAction() : null,
                    'resolved_by' => $isResolved ? $users->random()->id : null,
                    'resolved_at' => $isResolved ? now()->subDays(rand(1, 15)) : null,
                    'notes' => $isResolved ? 'QR fraud resolved by admin' : null,
                ]);
            }
        }

        $this->command->info('Fraud detection sample data created successfully!');
    }

    private function getDetectionReason(string $fraudType): string
    {
        return match($fraudType) {
            TransactionFraudDetection::FRAUD_TYPE_VELOCITY => 'Multiple transactions detected within 5 minutes',
            TransactionFraudDetection::FRAUD_TYPE_CIRCULAR => 'Circular transaction pattern detected',
            TransactionFraudDetection::FRAUD_TYPE_AMOUNT_ANOMALY => 'Transaction amount significantly higher than user average',
            TransactionFraudDetection::FRAUD_TYPE_FREQUENCY => 'Excessive transaction frequency detected',
            TransactionFraudDetection::FRAUD_TYPE_DEVICE_SPOOFING => 'Suspicious device fingerprint detected',
            TransactionFraudDetection::FRAUD_TYPE_MONEY_LAUNDERING => 'Potential money laundering pattern detected',
            default => 'Suspicious transaction pattern detected'
        };
    }

    private function getEvidenceData(string $fraudType): array
    {
        return match($fraudType) {
            TransactionFraudDetection::FRAUD_TYPE_VELOCITY => [
                'transactions_in_5min' => rand(6, 15),
                'threshold' => 5
            ],
            TransactionFraudDetection::FRAUD_TYPE_CIRCULAR => [
                'circular_transactions' => rand(3, 8),
                'threshold' => 3
            ],
            TransactionFraudDetection::FRAUD_TYPE_AMOUNT_ANOMALY => [
                'transaction_amount' => rand(5000, 50000),
                'average_amount' => rand(500, 2000),
                'max_amount' => rand(2000, 5000),
                'multiplier_threshold' => 10
            ],
            TransactionFraudDetection::FRAUD_TYPE_FREQUENCY => [
                'transactions_in_hour' => rand(21, 50),
                'threshold' => 20
            ],
            TransactionFraudDetection::FRAUD_TYPE_DEVICE_SPOOFING => [
                'device_scans_24h' => rand(11, 30),
                'threshold' => 10,
                'device_fingerprint' => hash('sha256', 'suspicious_device_' . rand(1000, 9999))
            ],
            TransactionFraudDetection::FRAUD_TYPE_MONEY_LAUNDERING => [
                'is_structuring' => true,
                'structuring_threshold' => 10000,
                'rapid_transfers_2h' => rand(6, 15)
            ],
            default => []
        };
    }

    private function getQRDetectionReason(string $fraudType): string
    {
        return match($fraudType) {
            QRFraudDetection::FRAUD_TYPE_DUPLICATE_SCAN => 'Attempting to scan same QR code multiple times',
            QRFraudDetection::FRAUD_TYPE_LOCATION_MISMATCH => 'Scan location does not match QR code venue',
            QRFraudDetection::FRAUD_TYPE_RAPID_SCANNING => 'Multiple QR scans within short time period',
            QRFraudDetection::FRAUD_TYPE_DEVICE_SPOOFING => 'Device used for excessive QR scans',
            QRFraudDetection::FRAUD_TYPE_SUSPICIOUS_PATTERN => 'Unusual QR scanning pattern detected',
            default => 'Suspicious QR scan pattern detected'
        };
    }

    private function getQREvidenceData(string $fraudType): array
    {
        return match($fraudType) {
            QRFraudDetection::FRAUD_TYPE_DUPLICATE_SCAN => [
                'previous_scans' => rand(1, 3),
                'time_since_last_scan' => rand(1, 60) . ' minutes'
            ],
            QRFraudDetection::FRAUD_TYPE_LOCATION_MISMATCH => [
                'distance_from_venue' => rand(150, 1000),
                'venue_location' => ['lat' => 6.5244, 'lng' => 3.3792],
                'scan_location' => ['lat' => 6.5244 + 0.01, 'lng' => 3.3792 + 0.01]
            ],
            QRFraudDetection::FRAUD_TYPE_RAPID_SCANNING => [
                'recent_scans_count' => rand(3, 10),
                'time_window' => '5 minutes'
            ],
            QRFraudDetection::FRAUD_TYPE_DEVICE_SPOOFING => [
                'device_scans_24h' => rand(11, 50),
                'threshold' => 10,
                'device_fingerprint' => hash('sha256', 'qr_device_' . rand(1000, 9999))
            ],
            QRFraudDetection::FRAUD_TYPE_SUSPICIOUS_PATTERN => [
                'scans_today' => rand(21, 100),
                'average_daily_scans' => rand(5, 15)
            ],
            default => []
        };
    }

    private function getRandomAction(): string
    {
        $actions = [
            TransactionFraudDetection::ACTION_NONE,
            TransactionFraudDetection::ACTION_WARNING,
            TransactionFraudDetection::ACTION_BLOCK_USER,
            TransactionFraudDetection::ACTION_FREEZE_WALLET,
            TransactionFraudDetection::ACTION_REQUIRE_VERIFICATION,
            TransactionFraudDetection::ACTION_REPORT_ADMIN,
        ];

        return $actions[array_rand($actions)];
    }

    private function getRandomQRAction(): string
    {
        $actions = [
            QRFraudDetection::ACTION_NONE,
            QRFraudDetection::ACTION_WARNING,
            QRFraudDetection::ACTION_BLOCK_USER,
            QRFraudDetection::ACTION_BLOCK_QR,
            QRFraudDetection::ACTION_REQUIRE_VERIFICATION,
            QRFraudDetection::ACTION_REPORT_ADMIN,
        ];

        return $actions[array_rand($actions)];
    }
}
