<?php

namespace App\Services;

use App\Models\Tournament;
use App\Models\KingsArenaTournament;
use App\Models\KingsArenaParticipant;
use App\Models\KingsArenaBet;
use App\Models\User;
use App\Models\Venue;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class KingsArenaService
{
    /**
     * Entry fee for King's Arena tournaments
     */
    const ENTRY_FEE = 5000; // ₦5,000

    /**
     * Winner prize pool percentage (90%)
     */
    const WINNER_PRIZE_PERCENTAGE = 0.90;

    /**
     * Platform cut percentage (10%)
     */
    const PLATFORM_CUT_PERCENTAGE = 0.10;

    /**
     * Create a new King's Arena tournament
     */
    public function createKingsArenaTournament(array $data): array
    {
        DB::beginTransaction();

        try {
            // Check if it's a weekend (Friday-Sunday)
            $now = Carbon::now();
            if (!$this->isWeekend($now)) {
                throw new \Exception('King\'s Arena tournaments can only be created on weekends (Friday-Sunday)');
            }

            // Calculate tournament dates
            $startDate = $this->getNextWeekendStart($now);
            $endDate = $this->getWeekendEnd($startDate);

            // Create King's Arena tournament
            $tournament = KingsArenaTournament::create([
                'name' => $data['name'] ?? 'King\'s Arena Tournament',
                'description' => $data['description'] ?? 'Weekend King\'s Arena Tournament',
                'venue_id' => $data['venue_id'],
                'start_date' => $startDate,
                'end_date' => $endDate,
                'entry_fee' => self::ENTRY_FEE,
                'max_participants' => $data['max_participants'] ?? 32,
                'format' => $data['format'] ?? 'single_elimination',
                'status' => 'upcoming',
                'spectator_betting_enabled' => true,
                'created_by' => auth()->id()
            ]);

            // Calculate prize pool
            $prizePool = $tournament->max_participants * self::ENTRY_FEE * self::WINNER_PRIZE_PERCENTAGE;
            $tournament->update(['prize_pool' => $prizePool]);

            DB::commit();

            Log::info('King\'s Arena tournament created', [
                'tournament_id' => $tournament->id,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'prize_pool' => $prizePool
            ]);

            return [
                'success' => true,
                'tournament_id' => $tournament->id,
                'message' => 'King\'s Arena tournament created successfully'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to create King\'s Arena tournament', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Register user for King's Arena tournament
     */
    public function registerForTournament(int $tournamentId, int $userId): array
    {
        DB::beginTransaction();

        try {
            $tournament = KingsArenaTournament::findOrFail($tournamentId);
            $user = User::findOrFail($userId);

            // Check if tournament is open for registration
            if ($tournament->status !== 'upcoming') {
                throw new \Exception('Tournament is not open for registration');
            }

            // Check if user is already registered
            if ($tournament->participants()->where('user_id', $userId)->exists()) {
                throw new \Exception('User is already registered for this tournament');
            }

            // Check if tournament is full
            if ($tournament->participants()->count() >= $tournament->max_participants) {
                throw new \Exception('Tournament is full');
            }

            // Check user's wallet balance
            if (!$user->wallet || $user->wallet->cash_balance < self::ENTRY_FEE) {
                throw new \Exception('Insufficient wallet balance for entry fee');
            }

            // Deduct entry fee from user's wallet
            $user->wallet->decrement('cash_balance', self::ENTRY_FEE);

            // Create participant record
            $participant = KingsArenaParticipant::create([
                'tournament_id' => $tournamentId,
                'user_id' => $userId,
                'entry_fee_paid' => self::ENTRY_FEE,
                'status' => 'registered',
                'registered_at' => now()
            ]);

            // Log transaction
            DB::table('transactions')->insert([
                'user_id' => $userId,
                'type' => 'tournament_entry',
                'amount' => -self::ENTRY_FEE,
                'description' => "King's Arena tournament entry fee",
                'reference' => "KINGS_ARENA_{$tournamentId}",
                'status' => 'completed',
                'created_at' => now(),
                'updated_at' => now()
            ]);

            DB::commit();

            Log::info('User registered for King\'s Arena tournament', [
                'tournament_id' => $tournamentId,
                'user_id' => $userId,
                'participant_id' => $participant->id
            ]);

            return [
                'success' => true,
                'participant_id' => $participant->id,
                'message' => 'Successfully registered for King\'s Arena tournament'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to register for King\'s Arena tournament', [
                'tournament_id' => $tournamentId,
                'user_id' => $userId,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Place spectator bet
     */
    public function placeSpectatorBet(array $data): array
    {
        DB::beginTransaction();

        try {
            $tournament = KingsArenaTournament::findOrFail($data['tournament_id']);
            $user = User::findOrFail($data['user_id']);

            // Check if spectator betting is enabled
            if (!$tournament->spectator_betting_enabled) {
                throw new \Exception('Spectator betting is not enabled for this tournament');
            }

            // Check if tournament is in progress
            if ($tournament->status !== 'ongoing') {
                throw new \Exception('Can only bet on ongoing tournaments');
            }

            $betAmount = $data['bet_amount'];
            $predictedWinner = $data['predicted_winner_id'];

            // Check user's wallet balance
            if (!$user->wallet || $user->wallet->cash_balance < $betAmount) {
                throw new \Exception('Insufficient wallet balance for bet');
            }

            // Check if user is already betting on this tournament
            if ($tournament->bets()->where('user_id', $user->id)->exists()) {
                throw new \Exception('You can only place one bet per tournament');
            }

            // Deduct bet amount from user's wallet
            $user->wallet->decrement('cash_balance', $betAmount);

            // Create bet record
            $bet = KingsArenaBet::create([
                'tournament_id' => $tournament->id,
                'user_id' => $user->id,
                'predicted_winner_id' => $predictedWinner,
                'bet_amount' => $betAmount,
                'potential_winnings' => $this->calculatePotentialWinnings($betAmount, $tournament),
                'status' => 'active',
                'placed_at' => now()
            ]);

            // Log transaction
            DB::table('transactions')->insert([
                'user_id' => $user->id,
                'type' => 'spectator_bet',
                'amount' => -$betAmount,
                'description' => "King's Arena spectator bet",
                'reference' => "BET_{$bet->id}",
                'status' => 'completed',
                'created_at' => now(),
                'updated_at' => now()
            ]);

            DB::commit();

            Log::info('Spectator bet placed', [
                'tournament_id' => $tournament->id,
                'user_id' => $user->id,
                'bet_id' => $bet->id,
                'bet_amount' => $betAmount
            ]);

            return [
                'success' => true,
                'bet_id' => $bet->id,
                'potential_winnings' => $bet->potential_winnings,
                'message' => 'Bet placed successfully'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to place spectator bet', [
                'data' => $data,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Process tournament completion and payouts
     */
    public function processTournamentCompletion(int $tournamentId, int $winnerId): array
    {
        DB::beginTransaction();

        try {
            $tournament = KingsArenaTournament::findOrFail($tournamentId);
            $winner = User::findOrFail($winnerId);

            // Check if tournament is ongoing
            if ($tournament->status !== 'ongoing') {
                throw new \Exception('Tournament is not ongoing');
            }

            // Update tournament status
            $tournament->update([
                'status' => 'completed',
                'winner_id' => $winnerId,
                'completed_at' => now()
            ]);

            // Pay winner
            $winner->wallet->increment('cash_balance', $tournament->prize_pool);

            // Log winner transaction
            DB::table('transactions')->insert([
                'user_id' => $winnerId,
                'type' => 'tournament_win',
                'amount' => $tournament->prize_pool,
                'description' => "King's Arena tournament win",
                'reference' => "WIN_{$tournamentId}",
                'status' => 'completed',
                'created_at' => now(),
                'updated_at' => now()
            ]);

            // Process spectator bets
            $this->processSpectatorBets($tournament);

            DB::commit();

            Log::info('King\'s Arena tournament completed', [
                'tournament_id' => $tournamentId,
                'winner_id' => $winnerId,
                'prize_pool' => $tournament->prize_pool
            ]);

            return [
                'success' => true,
                'message' => 'Tournament completed and payouts processed'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to process tournament completion', [
                'tournament_id' => $tournamentId,
                'winner_id' => $winnerId,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    /**
     * Process spectator bets and payouts
     */
    protected function processSpectatorBets(KingsArenaTournament $tournament): void
    {
        $bets = $tournament->bets()->where('status', 'active')->get();
        $totalBetAmount = $bets->sum('bet_amount');
        $platformCut = $totalBetAmount * self::PLATFORM_CUT_PERCENTAGE;
        $winnerBets = $bets->where('predicted_winner_id', $tournament->winner_id);

        if ($winnerBets->count() > 0) {
            $winnerPool = $totalBetAmount - $platformCut;
            $winningsPerBet = $winnerPool / $winnerBets->count();

            foreach ($winnerBets as $bet) {
                $user = $bet->user;
                $user->wallet->increment('cash_balance', $winningsPerBet);

                // Log winning transaction
                DB::table('transactions')->insert([
                    'user_id' => $user->id,
                    'type' => 'bet_win',
                    'amount' => $winningsPerBet,
                    'description' => "King's Arena bet win",
                    'reference' => "BET_WIN_{$bet->id}",
                    'status' => 'completed',
                    'created_at' => now(),
                    'updated_at' => now()
                ]);

                $bet->update([
                    'status' => 'won',
                    'actual_winnings' => $winningsPerBet,
                    'processed_at' => now()
                ]);
            }
        }

        // Mark losing bets
        $losingBets = $bets->where('predicted_winner_id', '!=', $tournament->winner_id);
        foreach ($losingBets as $bet) {
            $bet->update([
                'status' => 'lost',
                'processed_at' => now()
            ]);
        }
    }

    /**
     * Calculate potential winnings for a bet
     */
    protected function calculatePotentialWinnings(float $betAmount, KingsArenaTournament $tournament): float
    {
        $totalBets = $tournament->bets()->sum('bet_amount');
        $platformCut = $totalBets * self::PLATFORM_CUT_PERCENTAGE;
        $winnerPool = $totalBets - $platformCut;
        
        if ($totalBets > 0) {
            return $winnerPool;
        }
        
        return $betAmount * 2; // Default 2x return if no other bets
    }

    /**
     * Check if date is weekend (Friday-Sunday)
     */
    protected function isWeekend(Carbon $date): bool
    {
        $dayOfWeek = $date->dayOfWeek;
        return $dayOfWeek >= 5; // Friday = 5, Saturday = 6, Sunday = 0
    }

    /**
     * Get next weekend start (Friday)
     */
    protected function getNextWeekendStart(Carbon $date): Carbon
    {
        $dayOfWeek = $date->dayOfWeek;
        
        if ($dayOfWeek >= 5) { // Already weekend
            return $date->copy()->setTime(20, 0); // 8 PM
        }
        
        // Get next Friday
        $daysUntilFriday = (5 - $dayOfWeek + 7) % 7;
        return $date->copy()->addDays($daysUntilFriday)->setTime(20, 0);
    }

    /**
     * Get weekend end (Sunday)
     */
    protected function getWeekendEnd(Carbon $startDate): Carbon
    {
        return $startDate->copy()->addDays(2)->setTime(22, 0); // Sunday 10 PM
    }

    /**
     * Get King's Arena statistics
     */
    public function getKingsArenaStats(): array
    {
        $totalTournaments = KingsArenaTournament::count();
        $completedTournaments = KingsArenaTournament::where('status', 'completed')->count();
        $totalParticipants = KingsArenaParticipant::count();
        $totalBets = KingsArenaBet::count();
        $totalPrizePool = KingsArenaTournament::where('status', 'completed')->sum('prize_pool');
        $totalBetVolume = KingsArenaBet::sum('bet_amount');

        return [
            'total_tournaments' => $totalTournaments,
            'completed_tournaments' => $completedTournaments,
            'total_participants' => $totalParticipants,
            'total_bets' => $totalBets,
            'total_prize_pool' => $totalPrizePool,
            'total_bet_volume' => $totalBetVolume,
            'average_prize_pool' => $completedTournaments > 0 ? $totalPrizePool / $completedTournaments : 0
        ];
    }
}
