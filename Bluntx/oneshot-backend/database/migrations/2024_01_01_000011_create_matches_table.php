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
        Schema::create('matches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('challenger_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('opponent_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('venue_id')->constrained('venues')->onDelete('cascade');
            $table->foreignId('table_id')->constrained('tables')->onDelete('cascade');
            $table->foreignId('tournament_id')->nullable()->constrained('tournaments')->onDelete('set null');
            $table->timestamp('scheduled_at');
            $table->enum('game_type', ['8ball', '9ball', '10ball', 'snooker'])->default('8ball');
            $table->enum('match_type', ['friendly', 'challenge', 'tournament'])->default('friendly');
            $table->decimal('stake_amount', 10, 2)->default(0.00);
            $table->enum('status', ['scheduled', 'in_progress', 'completed', 'cancelled'])->default('scheduled');
            $table->foreignId('winner_id')->nullable()->constrained('users')->onDelete('set null');
            $table->integer('score_challenger')->default(0);
            $table->integer('score_opponent')->default(0);
            $table->timestamp('completed_at')->nullable();
            $table->integer('duration_minutes')->nullable();
            $table->string('table_number')->nullable();
            $table->string('final_score')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index(['challenger_id', 'opponent_id']);
            $table->index(['venue_id', 'scheduled_at']);
            $table->index(['status', 'scheduled_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('matches');
    }
};
