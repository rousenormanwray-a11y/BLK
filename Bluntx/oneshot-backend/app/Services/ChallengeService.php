<?php

namespace App\Services;

use App\Models\User;
use App\Models\Challenge;
use App\Models\ChallengeCounterOffer;
use App\Models\ChallengeDispute;
use Illuminate\Support\Facades\DB;

class ChallengeService
{
    /**
     * Calculate challenge fees based on user rankings
     */
    public function calculateChallengeFees(User $challenger, User $opponent, float $stakeAmount, bool $insuranceEnabled = false): array
    {
        $challengerRank = $challenger->profile?->rank ?? 999;
        $opponentRank = $opponent->profile?->rank ?? 999;
        
        $challengeFee = 0;
        $insuranceFee = 0;
        
        // Challenge fee logic based on rankings
        if ($challengerRank > 10 && $opponentRank <= 10) {
            // Challenger is not in top 10, opponent is in top 10
            $challengeFee = $stakeAmount * 0.05; // 5% fee
        } elseif ($challengerRank > 10 && $opponentRank > 10) {
            // Both players are not in top 10
            $challengeFee = $stakeAmount * 0.02; // 2% fee
        }
        // No fee for top 10 players challenging each other or top 10 players
        
        // Insurance fee (optional)
        if ($insuranceEnabled) {
            $insuranceFee = $stakeAmount * 0.03; // 3% insurance fee
        }
        
        return [
            'challenge_fee' => $challengeFee,
            'insurance_fee' => $insuranceFee,
            'total_fee' => $challengeFee + $insuranceFee,
            'total_amount' => $stakeAmount + $challengeFee + $insuranceFee,
        ];
    }
    
    /**
     * Check if user can challenge another user
     */
    public function canChallenge(User $challenger, User $opponent): array
    {
        $challengerRank = $challenger->profile?->rank ?? 999;
        $opponentRank = $opponent->profile?->rank ?? 999;
        
        // Cannot challenge yourself
        if ($challenger->id === $opponent->id) {
            return [
                'can_challenge' => false,
                'reason' => 'Cannot challenge yourself'
            ];
        }
        
        // Check if challenger has sufficient balance
        $wallet = $challenger->wallet;
        if (!$wallet || $wallet->cash_balance < 1000) { // Minimum stake
            return [
                'can_challenge' => false,
                'reason' => 'Insufficient balance (minimum ₦1,000 required)'
            ];
        }
        
        // Check if opponent is available (not in active challenges)
        $activeChallenges = Challenge::where('opponent_id', $opponent->id)
            ->whereIn('status', ['pending', 'accepted', 'in_progress'])
            ->count();
            
        if ($activeChallenges >= 3) { // Max 3 active challenges
            return [
                'can_challenge' => false,
                'reason' => 'Opponent has too many active challenges'
            ];
        }
        
        return [
            'can_challenge' => true,
            'reason' => 'Challenge allowed'
        ];
    }
    
    /**
     * Create a new challenge
     */
    public function createChallenge(array $data, User $challenger): Challenge
    {
        $opponent = User::where('phone', $data['opponent_phone'])->firstOrFail();
        
        // Check eligibility
        $eligibility = $this->canChallenge($challenger, $opponent);
        if (!$eligibility['can_challenge']) {
            throw new \Exception($eligibility['reason']);
        }
        
        // Calculate fees
        $fees = $this->calculateChallengeFees(
            $challenger, 
            $opponent, 
            $data['stake_amount'], 
            $data['insurance_enabled'] ?? false
        );
        
        DB::beginTransaction();
        
        try {
            // Create challenge
            $challenge = Challenge::create([
                'challenger_id' => $challenger->id,
                'opponent_id' => $opponent->id,
                'venue_id' => $data['venue_id'],
                'table_id' => $data['table_id'],
                'challenge_date' => $data['challenge_date'],
                'start_time' => $data['start_time'],
                'stake_amount' => $data['stake_amount'],
                'challenge_fee' => $fees['challenge_fee'],
                'insurance_fee' => $fees['insurance_fee'],
                'insurance_enabled' => $data['insurance_enabled'] ?? false,
                'status' => 'pending',
                'description' => $data['description'] ?? null,
                'reference' => 'CHL' . time() . rand(1000, 9999),
                'expires_at' => now()->addHours(24), // 24 hours to accept
                'metadata' => [
                    'challenger_rank' => $challenger->profile?->rank ?? 999,
                    'opponent_rank' => $opponent->profile?->rank ?? 999,
                    'fees_calculated' => $fees,
                ],
            ]);
            
            // Escrow the total amount
            $challenger->wallet->decrement('cash_balance', $fees['total_amount']);
            
            // Create escrow transaction
            \App\Models\Transaction::create([
                'user_id' => $challenger->id,
                'type' => 'challenge_escrow',
                'amount' => $fees['total_amount'],
                'reference' => $challenge->reference,
                'status' => 'completed',
                'description' => 'Challenge stake escrow',
                'metadata' => [
                    'challenge_id' => $challenge->id,
                    'opponent_id' => $opponent->id,
                    'stake_amount' => $data['stake_amount'],
                    'challenge_fee' => $fees['challenge_fee'],
                    'insurance_fee' => $fees['insurance_fee'],
                ],
            ]);
            
            DB::commit();
            
            return $challenge->load(['opponent', 'venue', 'table']);
            
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
    
    /**
     * Accept a challenge
     */
    public function acceptChallenge(Challenge $challenge, User $accepter): Challenge
    {
        if ($challenge->opponent_id !== $accepter->id) {
            throw new \Exception('Unauthorized to accept this challenge');
        }
        
        if ($challenge->status !== 'pending') {
            throw new \Exception('Challenge is not pending');
        }
        
        if ($challenge->isExpired()) {
            throw new \Exception('Challenge has expired');
        }
        
        // Check opponent's wallet balance
        $opponentWallet = $accepter->wallet;
        if (!$opponentWallet || $opponentWallet->cash_balance < $challenge->total_amount) {
            throw new \Exception('Insufficient balance for stake');
        }
        
        DB::beginTransaction();
        
        try {
            // Update challenge status
            $challenge->update([
                'status' => 'accepted',
                'accepted_at' => now(),
            ]);
            
            // Escrow opponent's stake
            $opponentWallet->decrement('cash_balance', $challenge->total_amount);
            
            // Create escrow transaction for opponent
            \App\Models\Transaction::create([
                'user_id' => $accepter->id,
                'type' => 'challenge_escrow',
                'amount' => $challenge->total_amount,
                'reference' => $challenge->reference . '_OPP',
                'status' => 'completed',
                'description' => 'Challenge stake escrow (opponent)',
                'metadata' => [
                    'challenge_id' => $challenge->id,
                    'challenger_id' => $challenge->challenger_id,
                    'stake_amount' => $challenge->stake_amount,
                    'challenge_fee' => $challenge->challenge_fee,
                    'insurance_fee' => $challenge->insurance_fee,
                ],
            ]);
            
            DB::commit();
            
            return $challenge->fresh();
            
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
    
    /**
     * Decline a challenge
     */
    public function declineChallenge(Challenge $challenge, User $decliner): Challenge
    {
        if ($challenge->opponent_id !== $decliner->id) {
            throw new \Exception('Unauthorized to decline this challenge');
        }
        
        if ($challenge->status !== 'pending') {
            throw new \Exception('Challenge is not pending');
        }
        
        DB::beginTransaction();
        
        try {
            // Update challenge status
            $challenge->update(['status' => 'declined']);
            
            // Refund challenger's stake
            $challengerWallet = $challenge->challenger->wallet;
            $challengerWallet->increment('cash_balance', $challenge->total_amount);
            
            // Create refund transaction
            \App\Models\Transaction::create([
                'user_id' => $challenge->challenger_id,
                'type' => 'challenge_refund',
                'amount' => $challenge->total_amount,
                'reference' => 'REF' . $challenge->reference,
                'status' => 'completed',
                'description' => 'Challenge declined - stake refund',
                'metadata' => [
                    'challenge_id' => $challenge->id,
                    'declined_by' => $decliner->id,
                ],
            ]);
            
            DB::commit();
            
            return $challenge->fresh();
            
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
    
    /**
     * Create a counter offer
     */
    public function createCounterOffer(Challenge $challenge, User $counterer, array $data): ChallengeCounterOffer
    {
        if ($challenge->opponent_id !== $counterer->id) {
            throw new \Exception('Unauthorized to counter this challenge');
        }
        
        if (!$challenge->canBeCountered()) {
            throw new \Exception('Challenge cannot be countered');
        }
        
        // Check if there's already an active counter offer
        if ($challenge->activeCounterOffer) {
            throw new \Exception('Challenge already has an active counter offer');
        }
        
        DB::beginTransaction();
        
        try {
            // Create counter offer
            $counterOffer = ChallengeCounterOffer::create([
                'challenge_id' => $challenge->id,
                'countered_by_id' => $counterer->id,
                'counter_stake_amount' => $data['counter_stake_amount'],
                'counter_message' => $data['counter_message'] ?? null,
                'status' => 'pending',
                'expires_at' => now()->addHours(12), // 12 hours to respond
            ]);
            
            // Update challenge status
            $challenge->update(['status' => 'countered']);
            
            DB::commit();
            
            return $counterOffer->load('counteredBy');
            
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
    
    /**
     * Accept a counter offer
     */
    public function acceptCounterOffer(ChallengeCounterOffer $counterOffer, User $accepter): Challenge
    {
        if ($counterOffer->challenge->challenger_id !== $accepter->id) {
            throw new \Exception('Unauthorized to accept this counter offer');
        }
        
        if ($counterOffer->status !== 'pending') {
            throw new \Exception('Counter offer is not pending');
        }
        
        if ($counterOffer->isExpired()) {
            throw new \Exception('Counter offer has expired');
        }
        
        DB::beginTransaction();
        
        try {
            // Update counter offer status
            $counterOffer->update(['status' => 'accepted']);
            
            // Update challenge with new stake amount
            $challenge = $counterOffer->challenge;
            $challenge->update([
                'stake_amount' => $counterOffer->counter_stake_amount,
                'status' => 'accepted',
                'accepted_at' => now(),
            ]);
            
            // Recalculate escrow amounts
            $newTotalAmount = $challenge->total_amount;
            $oldTotalAmount = $challenge->stake_amount + $challenge->challenge_fee + $challenge->insurance_fee;
            
            // Adjust challenger's escrow
            $challengerWallet = $challenge->challenger->wallet;
            $challengerWallet->decrement('cash_balance', $newTotalAmount - $oldTotalAmount);
            
            // Escrow opponent's stake
            $opponentWallet = $challenge->opponent->wallet;
            $opponentWallet->decrement('cash_balance', $newTotalAmount);
            
            DB::commit();
            
            return $challenge->fresh();
            
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
    
    /**
     * Submit challenge result
     */
    public function submitResult(Challenge $challenge, array $data, User $submitter): Challenge
    {
        if (!in_array($submitter->id, [$challenge->challenger_id, $challenge->opponent_id])) {
            throw new \Exception('Unauthorized to submit result');
        }
        
        if ($challenge->status !== 'accepted') {
            throw new \Exception('Challenge is not accepted');
        }
        
        DB::beginTransaction();
        
        try {
            // Update challenge with result
            $challenge->update([
                'status' => 'completed',
                'winner_id' => $data['winner_id'],
                'challenger_score' => $data['challenger_score'],
                'opponent_score' => $data['opponent_score'],
                'notes' => $data['notes'] ?? null,
                'completed_at' => now(),
            ]);
            
            // Calculate total pot
            $totalPot = $challenge->total_escrow_amount;
            
            // Award winnings to winner
            $winner = User::findOrFail($data['winner_id']);
            $winner->wallet->increment('cash_balance', $totalPot);
            
            // Create winner transaction
            \App\Models\Transaction::create([
                'user_id' => $data['winner_id'],
                'type' => 'challenge_win',
                'amount' => $totalPot,
                'reference' => 'WIN' . $challenge->reference,
                'status' => 'completed',
                'description' => 'Challenge victory payout',
                'metadata' => [
                    'challenge_id' => $challenge->id,
                    'opponent_id' => $challenge->challenger_id === $data['winner_id'] ? $challenge->opponent_id : $challenge->challenger_id,
                    'challenger_score' => $data['challenger_score'],
                    'opponent_score' => $data['opponent_score'],
                ],
            ]);
            
            DB::commit();
            
            return $challenge->fresh();
            
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
    
    /**
     * Create a dispute
     */
    public function createDispute(Challenge $challenge, User $disputer, array $data): ChallengeDispute
    {
        if (!in_array($disputer->id, [$challenge->challenger_id, $challenge->opponent_id])) {
            throw new \Exception('Unauthorized to dispute this challenge');
        }
        
        if (!$challenge->canBeDisputed()) {
            throw new \Exception('Challenge cannot be disputed');
        }
        
        DB::beginTransaction();
        
        try {
            // Create dispute
            $dispute = ChallengeDispute::create([
                'challenge_id' => $challenge->id,
                'disputed_by_id' => $disputer->id,
                'dispute_reason' => $data['dispute_reason'],
                'evidence' => $data['evidence'] ?? null,
                'status' => 'open',
            ]);
            
            // Update challenge status
            $challenge->update(['status' => 'disputed']);
            
            DB::commit();
            
            return $dispute->load('disputedBy');
            
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
    
    /**
     * Process expired challenges
     */
    public function processExpiredChallenges(): int
    {
        $expiredChallenges = Challenge::expired()
            ->where('status', 'pending')
            ->get();
        
        $processed = 0;
        
        foreach ($expiredChallenges as $challenge) {
            DB::beginTransaction();
            
            try {
                // Update challenge status
                $challenge->update(['status' => 'expired']);
                
                // Refund challenger's stake
                $challengerWallet = $challenge->challenger->wallet;
                $challengerWallet->increment('cash_balance', $challenge->total_amount);
                
                // Create refund transaction
                \App\Models\Transaction::create([
                    'user_id' => $challenge->challenger_id,
                    'type' => 'challenge_refund',
                    'amount' => $challenge->total_amount,
                    'reference' => 'EXP' . $challenge->reference,
                    'status' => 'completed',
                    'description' => 'Challenge expired - stake refund',
                    'metadata' => [
                        'challenge_id' => $challenge->id,
                        'expired_at' => now(),
                    ],
                ]);
                
                DB::commit();
                $processed++;
                
            } catch (\Exception $e) {
                DB::rollBack();
                \Log::error('Failed to process expired challenge: ' . $e->getMessage(), [
                    'challenge_id' => $challenge->id,
                    'error' => $e->getMessage()
                ]);
            }
        }
        
        return $processed;
    }
}
