<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TransactionFraudDetection;
use App\Models\User;
use App\Models\Transaction;
use Illuminate\Support\Str;

class SimpleFraudDetectionSeeder extends Seeder
{
    public function run(): void
    {
        // Get some existing users and transactions for sample data
        $users = User::limit(5)->get();
        $transactions = Transaction::limit(10)->get();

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

        $this->command->info('Transaction fraud detection sample data created successfully!');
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
}
