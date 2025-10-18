<?php

namespace App\Services;

use App\Models\Challenge;
use App\Models\ChallengeVerification;
use App\Models\ChallengeTemplate;
use App\Models\ChallengeFeedback;
use App\Models\PlayerTrustRank;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EnhancedChallengeService
{
    /**
     * Create a new challenge with enhanced features
     */
    public function createChallenge(array $data, User $user): Challenge
    {
        return DB::transaction(function () use ($data, $user) {
            // Validate stake amount against skill level
            $stakeLimit = Challenge::getStakeLimitForSkillLevel($user->skill_level ?? 1);
            if ($data['stake_amount'] > $stakeLimit) {
                throw new \Exception("Stake amount exceeds limit for your skill level (₦{$stakeLimit})");
            }

            // Set default values for new fields
            $challengeData = array_merge([
                'category' => 'cash_match',
                'game_type' => '8-ball',
                'best_of' => 1,
                'is_public' => false,
                'verification_requirements' => ['attendant', 'agreement'], // Default requirements
                'verification_status' => [],
                'matchguard_enabled' => false,
                'matchguard_fee' => 0,
            ], $data);

            // Calculate MatchGuard fee if enabled
            if ($challengeData['matchguard_enabled'] && $challengeData['stake_amount'] >= 5000) {
                $challengeData['matchguard_fee'] = $challengeData['stake_amount'] * 0.10;
            }

            // Set expiry time (24 hours default)
            $challengeData['expires_at'] = now()->addHours(24);
            $challengeData['reference'] = 'CHL-' . strtoupper(Str::random(8));

            $challenge = Challenge::create($challengeData);

            // Initialize verification status
            $challenge->update([
                'verification_status' => [
                    'attendant' => false,
                    'photo' => false,
                    'agreement' => false,
                    'sufficient' => false,
                ]
            ]);

            return $challenge->load(['challenger', 'opponent', 'venue', 'table']);
        });
    }

    /**
     * Create challenge from template
     */
    public function createFromTemplate(ChallengeTemplate $template, array $overrideData, User $user): Challenge
    {
        $data = $template->createChallenge($overrideData);
        return $this->createChallenge($data, $user);
    }

    /**
     * Submit verification for a challenge
     */
    public function submitVerification(Challenge $challenge, string $method, ?User $verifier, array $metadata = []): ChallengeVerification
    {
        return DB::transaction(function () use ($challenge, $method, $verifier, $metadata) {
            $verification = ChallengeVerification::create([
                'challenge_id' => $challenge->id,
                'method' => $method,
                'verified_by' => $verifier?->id,
                'metadata' => $metadata,
                'verified_at' => now(),
            ]);

            // Update challenge verification status
            $this->updateVerificationStatus($challenge);

            return $verification;
        });
    }

    /**
     * Update verification status for a challenge
     */
    public function updateVerificationStatus(Challenge $challenge): void
    {
        $verifications = $challenge->verifications()->get();
        $status = [
            'attendant' => false,
            'photo' => false,
            'agreement' => false,
            'sufficient' => false,
        ];

        foreach ($verifications as $verification) {
            $status[$verification->method] = true;
        }

        // Check if sufficient verification (at least 2 of 3 methods)
        $verifiedCount = array_sum(array_slice($status, 0, 3));
        $status['sufficient'] = $verifiedCount >= 2;

        $challenge->update(['verification_status' => $status]);
    }

    /**
     * Complete a challenge with verification
     */
    public function completeChallenge(Challenge $challenge, array $resultData): Challenge
    {
        return DB::transaction(function () use ($challenge, $resultData) {
            // Check if challenge can be completed
            if (!$challenge->canBeCompleted()) {
                throw new \Exception('Challenge cannot be completed - insufficient verification or expired');
            }

            // Update challenge with results
            $challenge->update([
                'status' => 'completed',
                'winner_id' => $resultData['winner_id'],
                'challenger_score' => $resultData['challenger_score'],
                'opponent_score' => $resultData['opponent_score'],
                'completed_at' => now(),
                'notes' => $resultData['notes'] ?? null,
            ]);

            // Update trust ranks
            $this->updateTrustRanks($challenge);

            return $challenge->load(['challenger', 'opponent', 'winner']);
        });
    }

    /**
     * Submit post-match feedback
     */
    public function submitFeedback(Challenge $challenge, User $fromUser, User $toUser, int $rating, ?string $comment = null): ChallengeFeedback
    {
        return DB::transaction(function () use ($challenge, $fromUser, $toUser, $rating, $comment) {
            // Check if feedback already exists
            $existingFeedback = ChallengeFeedback::where([
                'challenge_id' => $challenge->id,
                'from_user_id' => $fromUser->id,
                'to_user_id' => $toUser->id,
            ])->first();

            if ($existingFeedback) {
                throw new \Exception('Feedback already submitted for this challenge');
            }

            $feedback = ChallengeFeedback::create([
                'challenge_id' => $challenge->id,
                'from_user_id' => $fromUser->id,
                'to_user_id' => $toUser->id,
                'rating' => $rating,
                'comment' => $comment,
            ]);

            // Update trust rank based on feedback
            $this->updateTrustRankFromFeedback($toUser, $rating);

            return $feedback;
        });
    }

    /**
     * Get live challenge feed
     */
    public function getLiveChallengeFeed(int $limit = 20): \Illuminate\Database\Eloquent\Collection
    {
        return Challenge::public()
            ->active()
            ->with(['challenger', 'opponent', 'venue'])
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    /**
     * Get challenge templates for user
     */
    public function getUserTemplates(User $user): \Illuminate\Database\Eloquent\Collection
    {
        return ChallengeTemplate::forUser($user->id)
            ->orderBy('is_default', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Create or update challenge template
     */
    public function saveTemplate(User $user, array $data): ChallengeTemplate
    {
        return DB::transaction(function () use ($user, $data) {
            // If this is set as default, unset other defaults
            if ($data['is_default'] ?? false) {
                ChallengeTemplate::forUser($user->id)->update(['is_default' => false]);
            }

            if (isset($data['id'])) {
                $template = ChallengeTemplate::where('id', $data['id'])
                    ->where('user_id', $user->id)
                    ->firstOrFail();
                $template->update($data);
                return $template;
            }

            return ChallengeTemplate::create(array_merge($data, ['user_id' => $user->id]));
        });
    }

    /**
     * Update trust ranks after challenge completion
     */
    private function updateTrustRanks(Challenge $challenge): void
    {
        $challenger = $challenge->challenger;
        $opponent = $challenge->opponent;

        // Update challenger trust rank
        $challengerTrustRank = $challenger->trustRank ?? PlayerTrustRank::create([
            'user_id' => $challenger->id,
            'score' => 50,
            'last_updated' => now(),
        ]);

        $opponentTrustRank = $opponent->trustRank ?? PlayerTrustRank::create([
            'user_id' => $opponent->id,
            'score' => 50,
            'last_updated' => now(),
        ]);

        // Both players get +1 for completing successfully
        $challengerTrustRank->updateFromChallenge($challenge, 'completed_successfully');
        $opponentTrustRank->updateFromChallenge($challenge, 'completed_successfully');

        // Winner gets +2 for verified win
        if ($challenge->winner_id) {
            $winnerTrustRank = $challenge->winner_id === $challenger->id ? $challengerTrustRank : $opponentTrustRank;
            $winnerTrustRank->updateFromChallenge($challenge, 'verified_win');
        }
    }

    /**
     * Update trust rank based on feedback
     */
    private function updateTrustRankFromFeedback(User $user, int $rating): void
    {
        $trustRank = $user->trustRank ?? PlayerTrustRank::create([
            'user_id' => $user->id,
            'score' => 50,
            'last_updated' => now(),
        ]);

        // Adjust trust rank based on rating
        if ($rating >= 4) {
            $trustRank->score = min(100, $trustRank->score + 1);
        } elseif ($rating <= 2) {
            $trustRank->score = max(0, $trustRank->score - 2);
        }

        $trustRank->last_updated = now();
        $trustRank->save();
    }

    /**
     * Process expired challenges
     */
    public function processExpiredChallenges(): int
    {
        $expiredChallenges = Challenge::where('expires_at', '<', now())
            ->whereIn('status', ['pending', 'accepted'])
            ->get();

        $processed = 0;
        foreach ($expiredChallenges as $challenge) {
            $challenge->update(['status' => 'expired']);
            // TODO: Refund escrow amounts
            $processed++;
        }

        return $processed;
    }

    /**
     * Get stake limits for skill levels
     */
    public function getStakeLimits(): array
    {
        return [
            'novice' => ['min' => 1, 'max' => 3, 'limit' => 500],
            'intermediate' => ['min' => 4, 'max' => 6, 'limit' => 2000],
            'advanced' => ['min' => 7, 'max' => 8, 'limit' => 5000],
            'pro' => ['min' => 9, 'max' => 10, 'limit' => 10000],
        ];
    }
}
