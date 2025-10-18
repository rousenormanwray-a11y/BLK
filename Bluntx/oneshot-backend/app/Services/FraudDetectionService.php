<?php

namespace App\Services;

use App\Models\User;
use App\Models\FraudAlert;
use App\Models\FraudPattern;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class FraudDetectionService
{
    /**
     * Run full fraud detection scan
     */
    public function runFullScan(): array
    {
        $results = [
            'alerts_generated' => 0,
            'users_scanned' => 0,
            'patterns_checked' => 0,
            'scan_duration' => 0
        ];

        $startTime = microtime(true);

        try {
            // Get all active fraud patterns
            $patterns = FraudPattern::active()->get();
            $results['patterns_checked'] = $patterns->count();

            // Get users to scan (active users from last 30 days)
            $users = User::where('last_login_at', '>=', now()->subDays(30))
                ->where('status', 'active')
                ->get();

            $results['users_scanned'] = $users->count();

            // Check each user against each pattern
            foreach ($users as $user) {
                foreach ($patterns as $pattern) {
                    if ($pattern->matchesUserBehavior($user)) {
                        $this->createFraudAlert($user, $pattern);
                        $results['alerts_generated']++;
                    }
                }
            }

            // Run specific fraud detection methods
            $this->detectRepeatedLosses();
            $this->detectFakeWins();
            $this->detectSuspiciousPatterns();

            $results['scan_duration'] = round(microtime(true) - $startTime, 2);

            Log::info('Fraud detection scan completed', $results);

            return $results;

        } catch (\Exception $e) {
            Log::error('Fraud detection scan failed', [
                'error' => $e->getMessage()
            ]);

            throw $e;
        }
    }

    /**
     * Assess user risk level
     */
    public function assessUserRisk(User $user): array
    {
        $riskFactors = [];
        $totalRiskScore = 0;

        // Check account age
        $accountAge = $user->created_at->diffInDays(now());
        if ($accountAge < 7) {
            $riskFactors[] = [
                'factor' => 'New Account',
                'description' => 'Account is less than 7 days old',
                'risk_score' => 20
            ];
            $totalRiskScore += 20;
        }

        // Check win/loss ratio
        $totalMatches = $user->wins()->count() + $user->losses()->count();
        if ($totalMatches > 0) {
            $winRate = ($user->wins()->count() / $totalMatches) * 100;
            
            if ($winRate > 90) {
                $riskFactors[] = [
                    'factor' => 'Unusually High Win Rate',
                    'description' => "Win rate of {$winRate}% is suspiciously high",
                    'risk_score' => 30
                ];
                $totalRiskScore += 30;
            }
        }

        // Check for rapid consecutive losses
        $recentLosses = $user->losses()
            ->where('created_at', '>=', now()->subHours(24))
            ->count();
        
        if ($recentLosses >= 10) {
            $riskFactors[] = [
                'factor' => 'Rapid Consecutive Losses',
                'description' => "{$recentLosses} losses in the last 24 hours",
                'risk_score' => 35
            ];
            $totalRiskScore += 35;
        }

        // Determine risk level
        $riskLevel = match(true) {
            $totalRiskScore >= 80 => 'critical',
            $totalRiskScore >= 60 => 'high',
            $totalRiskScore >= 40 => 'medium',
            $totalRiskScore >= 20 => 'low',
            default => 'minimal'
        };

        return [
            'user_id' => $user->id,
            'nickname' => $user->nickname,
            'total_risk_score' => min($totalRiskScore, 100),
            'risk_level' => $riskLevel,
            'risk_factors' => $riskFactors,
            'assessment_date' => now()
        ];
    }

    /**
     * Detect repeated losses pattern
     */
    private function detectRepeatedLosses(): void
    {
        $users = User::whereHas('losses', function($query) {
            $query->where('created_at', '>=', now()->subHours(24));
        })->get();

        foreach ($users as $user) {
            $recentLosses = $user->losses()
                ->where('created_at', '>=', now()->subHours(24))
                ->count();

            if ($recentLosses >= 15) {
                $this->createFraudAlert($user, null, [
                    'type' => 'repeated_losses',
                    'severity' => 'high',
                    'title' => 'Excessive Losses Detected',
                    'description' => "User has lost {$recentLosses} matches in the last 24 hours",
                    'risk_score' => min($recentLosses * 2, 100),
                    'evidence' => [
                        'losses_count' => $recentLosses,
                        'time_period' => '24 hours'
                    ]
                ]);
            }
        }
    }

    /**
     * Detect fake wins pattern
     */
    private function detectFakeWins(): void
    {
        $users = User::whereHas('wins', function($query) {
            $query->where('created_at', '>=', now()->subHours(24));
        })->get();

        foreach ($users as $user) {
            $recentWins = $user->wins()
                ->where('created_at', '>=', now()->subHours(24))
                ->count();

            $totalMatches = $user->wins()->count() + $user->losses()->count();
            $winRate = $totalMatches > 0 ? ($user->wins()->count() / $totalMatches) * 100 : 0;

            if ($recentWins >= 20 && $winRate > 95) {
                $this->createFraudAlert($user, null, [
                    'type' => 'fake_wins',
                    'severity' => 'critical',
                    'title' => 'Suspicious Win Pattern Detected',
                    'description' => "User has {$recentWins} wins in 24 hours with {$winRate}% win rate",
                    'risk_score' => 95,
                    'evidence' => [
                        'wins_count' => $recentWins,
                        'win_rate' => $winRate,
                        'total_matches' => $totalMatches
                    ]
                ]);
            }
        }
    }

    /**
     * Detect suspicious patterns
     */
    private function detectSuspiciousPatterns(): void
    {
        // Detect users with identical match patterns
        $suspiciousUsers = DB::table('matches')
            ->select('winner_id', 'opponent_id', DB::raw('COUNT(*) as match_count'))
            ->where('created_at', '>=', now()->subDays(7))
            ->groupBy('winner_id', 'opponent_id')
            ->having('match_count', '>=', 20)
            ->get();

        foreach ($suspiciousUsers as $suspicious) {
            $user = User::find($suspicious->winner_id);
            if ($user) {
                $this->createFraudAlert($user, null, [
                    'type' => 'suspicious_patterns',
                    'severity' => 'high',
                    'title' => 'Suspicious Match Pattern',
                    'description' => "User has played {$suspicious->match_count} matches against the same opponent in 7 days",
                    'risk_score' => min($suspicious->match_count * 3, 100),
                    'evidence' => [
                        'opponent_id' => $suspicious->opponent_id,
                        'match_count' => $suspicious->match_count
                    ]
                ]);
            }
        }
    }

    /**
     * Create fraud alert
     */
    private function createFraudAlert(User $user, ?FraudPattern $pattern, array $data = []): void
    {
        $alertData = array_merge([
            'user_id' => $user->id,
            'type' => 'suspicious_patterns',
            'severity' => 'medium',
            'title' => 'Suspicious Activity Detected',
            'description' => 'User behavior matches known fraud patterns',
            'risk_score' => 50,
            'status' => 'pending',
            'evidence' => []
        ], $data);

        $alert = FraudAlert::create($alertData);

        Log::info('Fraud alert created', [
            'alert_id' => $alert->id,
            'user_id' => $user->id,
            'type' => $alert->type,
            'severity' => $alert->severity
        ]);
    }
}