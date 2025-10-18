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
        Schema::create('challenge_streaks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->integer('current_streak')->default(0);
            $table->integer('longest_streak')->default(0);
            $table->timestamp('last_completed')->nullable();
            $table->float('streak_bonus')->default(1.0);
            $table->integer('total_challenges_completed')->default(0);
            $table->integer('total_coins_earned')->default(0);
            $table->integer('total_xp_earned')->default(0);
            $table->json('milestones_achieved')->nullable();
            $table->timestamps();

            $table->unique('user_id');
            $table->index(['current_streak']);
            $table->index(['longest_streak']);
            $table->index(['last_completed']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('challenge_streaks');
    }
};
