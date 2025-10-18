<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('wins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('winner_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('opponent_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('venue_id')->constrained()->onDelete('cascade');
            $table->foreignId('challenge_id')->nullable()->constrained()->onDelete('set null');
            
            // Win details
            $table->integer('stake_amount');
            $table->enum('game_type', ['8-ball', '9-ball', '10-ball', 'snooker', 'carom']);
            $table->string('final_score')->nullable();
            $table->integer('match_duration')->nullable(); // in seconds
            
            // Verification
            $table->boolean('is_verified')->default(false);
            $table->json('verification_proof')->nullable();
            
            // Rewards and progression
            $table->integer('rank_change')->nullable();
            $table->integer('xp_gained')->nullable();
            $table->json('achievements_unlocked')->nullable();
            
            $table->timestamps();
            
            // Indexes
            $table->index(['winner_id', 'created_at']);
            $table->index(['opponent_id', 'created_at']);
            $table->index(['venue_id', 'created_at']);
            $table->index(['game_type', 'created_at']);
            $table->index(['stake_amount', 'created_at']);
            $table->index(['is_verified', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wins');
    }
};
