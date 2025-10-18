<?php

namespace App\Services;

use App\Models\PoolMatch;
use App\Models\Challenge;
use App\Models\User;
use App\Models\Venue;
use App\Models\MatchVerification;
use App\Models\MatchProof;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class MatchVerificationService
{
    /**
     * Verify match result with proof
     */
    public function verifyMatch(array $verificationData): array
    {
        DB::beginTransaction();

        try {
            $match = PoolMatch::findOrFail($verificationData['match_id']);
            
            // Validate match status
            if ($match->status !== 'in_progress') {
                throw new \Exception('Match is not in progress');
            }

            // Create verification record
            $verification = MatchVerification::create([
                'match_id' => $match->id,
                'verified_by' => auth()->id(),
                'winner_id' => $verificationData['winner_id'],
                'final_score_player1' => $verificationData['final_score']['player1'],
                'final_score_player2' => $verificationData['final_score']['player2'],
                'duration_minutes' => $verificationData['duration'],
                'notes' => $verificationData['notes'] ?? null,
                'verification_hash' => $this->generateVerificationHash($verificationData),
                'status' => 'pending_review'
            ]);

            // Handle proof uploads
            if (isset($verificationData['proof'])) {
                $this->handleProofUploads($verification, $verificationData['proof']);
            }

            // Update match status
            $match->update([
                'status' => 'completed',
                'winner_id' => $verificationData['winner_id'],
                'final_score_player1' => $verificationData['final_score']['player1'],
                'final_score_player2' => $verificationData['final_score']['player2'],
                'completed_at' => now(),
                'verification_id' => $verification->id
            ]);

            // Process rewards and payouts
            $this->processMatchRewards($match, $verification);

            // Update user statistics
            $this->updateUserStats($match);

            DB::commit();

            return [
                'success' => true,
                'verification_id' => $verification->id,
                'match_id' => $match->id,
                'message' => 'Match verified successfully'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Match verification failed', [
                'error' => $e->getMessage(),
                'verification_data' => $verificationData
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Handle proof file uploads
     */
    protected function handleProofUploads(MatchVerification $verification, array $proofData): void
    {
        $uploadedFiles = [];

        // Handle photos
        if (isset($proofData['photos']) && is_array($proofData['photos'])) {
            foreach ($proofData['photos'] as $photo) {
                $uploadedFiles[] = $this->uploadProofFile($photo, 'photos', $verification->id);
            }
        }

        // Handle videos
        if (isset($proofData['videos']) && is_array($proofData['videos'])) {
            foreach ($proofData['videos'] as $video) {
                $uploadedFiles[] = $this->uploadProofFile($video, 'videos', $verification->id);
            }
        }

        // Handle scoreboard photo
        if (isset($proofData['scoreboard_photo'])) {
            $uploadedFiles[] = $this->uploadProofFile($proofData['scoreboard_photo'], 'scoreboard', $verification->id);
        }

        // Create proof records
        foreach ($uploadedFiles as $file) {
            MatchProof::create([
                'verification_id' => $verification->id,
                'file_type' => $file['type'],
                'file_path' => $file['path'],
                'file_hash' => $file['hash'],
                'file_size' => $file['size'],
                'mime_type' => $file['mime_type']
            ]);
        }
    }

    /**
     * Upload proof file to S3
     */
    protected function uploadProofFile($file, string $type, string $verificationId): array
    {
        $filename = $verificationId . '_' . $type . '_' . time() . '_' . uniqid();
        $extension = $file->getClientOriginalExtension();
        $fullFilename = $filename . '.' . $extension;
        
        $path = "match-proofs/{$verificationId}/{$fullFilename}";
        
        // Upload to S3
        $uploadedPath = Storage::disk('s3')->putFileAs(
            "match-proofs/{$verificationId}",
            $file,
            $fullFilename,
            'public'
        );

        return [
            'type' => $type,
            'path' => $uploadedPath,
            'hash' => hash_file('sha256', $file->getPathname()),
            'size' => $file->getSize(),
            'mime_type' => $file->getMimeType()
        ];
    }

    /**
     * Generate verification hash for integrity
     */
    protected function generateVerificationHash(array $data): string
    {
        $hashData = [
            'match_id' => $data['match_id'],
            'winner_id' => $data['winner_id'],
            'final_score' => $data['final_score'],
            'duration' => $data['duration'],
            'timestamp' => now()->toISOString(),
            'verifier_id' => auth()->id()
        ];

        return hash('sha256', json_encode($hashData));
    }

    /**
     * Process match rewards and payouts
     */
    protected function processMatchRewards(PoolMatch $match, MatchVerification $verification): void
    {
        $challenge = $match->challenge;
        $winner = User::find($verification->winner_id);
        $loser = $match->player1_id === $verification->winner_id ? 
                 User::find($match->player2_id) : 
                 User::find($match->player1_id);

        // Calculate rewards
        $stakeAmount = $challenge->stake_amount;
        $platformFee = $stakeAmount * 0.05; // 5% platform fee
        $venueCommission = $stakeAmount * 0.10; // 10% venue commission
        $winnerReward = $stakeAmount - $platformFee - $venueCommission;

        // Update winner wallet
        $winner->wallet->increment('cash_balance', $winnerReward);
        
        // Update venue commission
        if ($match->venue) {
            $match->venue->increment('total_commission', $venueCommission);
        }

        // Award XP
        $winner->increment('xp', 100);
        $loser->increment('xp', 25);

        // Update win/loss records
        $winner->increment('wins_count');
        $loser->increment('losses_count');

        // Log transaction
        DB::table('transactions')->insert([
            'user_id' => $winner->id,
            'type' => 'match_win',
            'amount' => $winnerReward,
            'description' => "Match win against {$loser->username}",
            'reference' => "MATCH_{$match->id}",
            'status' => 'completed',
            'created_at' => now(),
            'updated_at' => now()
        ]);
    }

    /**
     * Update user statistics
     */
    protected function updateUserStats(PoolMatch $match): void
    {
        $winner = User::find($match->winner_id);
        $loser = $match->player1_id === $match->winner_id ? 
                 User::find($match->player2_id) : 
                 User::find($match->player1_id);

        // Update skill ratings (simplified ELO system)
        $this->updateSkillRatings($winner, $loser, $match);

        // Update trust scores
        $this->updateTrustScores($winner, $loser);
    }

    /**
     * Update skill ratings using ELO system
     */
    protected function updateSkillRatings(User $winner, User $loser, PoolMatch $match): void
    {
        $kFactor = 32; // Standard K-factor for ELO
        $winnerRating = $winner->skill_rating ?? 1200;
        $loserRating = $loser->skill_rating ?? 1200;

        $expectedWinner = 1 / (1 + pow(10, ($loserRating - $winnerRating) / 400));
        $expectedLoser = 1 - $expectedWinner;

        $newWinnerRating = $winnerRating + $kFactor * (1 - $expectedWinner);
        $newLoserRating = $loserRating + $kFactor * (0 - $expectedLoser);

        $winner->update(['skill_rating' => round($newWinnerRating)]);
        $loser->update(['skill_rating' => round($newLoserRating)]);
    }

    /**
     * Update trust scores
     */
    protected function updateTrustScores(User $winner, User $loser): void
    {
        // Winner gets trust boost
        $winner->increment('trust_score', 5);
        
        // Loser gets small trust boost for completing match
        $loser->increment('trust_score', 2);
    }

    /**
     * Get match verification details
     */
    public function getVerificationDetails(string $verificationId): array
    {
        $verification = MatchVerification::with(['match', 'verifier', 'proofs'])
            ->findOrFail($verificationId);

        return [
            'id' => $verification->id,
            'match' => [
                'id' => $verification->match->id,
                'player1' => $verification->match->player1->username,
                'player2' => $verification->match->player2->username,
                'stake_amount' => $verification->match->challenge->stake_amount,
                'venue' => $verification->match->venue->name ?? 'Unknown'
            ],
            'verification' => [
                'winner' => $verification->winner->username,
                'final_score' => [
                    'player1' => $verification->final_score_player1,
                    'player2' => $verification->final_score_player2
                ],
                'duration' => $verification->duration_minutes,
                'notes' => $verification->notes,
                'verified_by' => $verification->verifier->username,
                'verified_at' => $verification->created_at,
                'status' => $verification->status
            ],
            'proofs' => $verification->proofs->map(function ($proof) {
                return [
                    'type' => $proof->file_type,
                    'url' => Storage::disk('s3')->url($proof->file_path),
                    'hash' => $proof->file_hash,
                    'size' => $proof->file_size
                ];
            })
        ];
    }

    /**
     * Verify proof file integrity
     */
    public function verifyProofIntegrity(string $verificationId): array
    {
        $verification = MatchVerification::with('proofs')->findOrFail($verificationId);
        $results = [];

        foreach ($verification->proofs as $proof) {
            $filePath = Storage::disk('s3')->path($proof->file_path);
            
            if (Storage::disk('s3')->exists($proof->file_path)) {
                $currentHash = hash_file('sha256', $filePath);
                $isValid = $currentHash === $proof->file_hash;
                
                $results[] = [
                    'proof_id' => $proof->id,
                    'file_type' => $proof->file_type,
                    'is_valid' => $isValid,
                    'stored_hash' => $proof->file_hash,
                    'current_hash' => $currentHash
                ];
            } else {
                $results[] = [
                    'proof_id' => $proof->id,
                    'file_type' => $proof->file_type,
                    'is_valid' => false,
                    'error' => 'File not found'
                ];
            }
        }

        return $results;
    }

    /**
     * Get verification statistics
     */
    public function getVerificationStats(): array
    {
        $totalVerifications = MatchVerification::count();
        $pendingVerifications = MatchVerification::where('status', 'pending_review')->count();
        $verifiedMatches = MatchVerification::where('status', 'verified')->count();
        $disputedVerifications = MatchVerification::where('status', 'disputed')->count();

        $avgVerificationTime = MatchVerification::whereNotNull('duration_minutes')
            ->avg('duration_minutes');

        return [
            'total_verifications' => $totalVerifications,
            'pending_verifications' => $pendingVerifications,
            'verified_matches' => $verifiedMatches,
            'disputed_verifications' => $disputedVerifications,
            'average_match_duration' => round($avgVerificationTime, 2),
            'verification_rate' => $totalVerifications > 0 ? 
                round(($verifiedMatches / $totalVerifications) * 100, 2) : 0
        ];
    }
}
