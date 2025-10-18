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
        Schema::create('challenge_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('challenge_id')->constrained('daily_challenges')->onDelete('cascade');
            $table->enum('status', ['available', 'in_progress', 'completed', 'expired', 'abandoned'])->default('available');
            $table->integer('progress')->default(0);
            $table->integer('target')->default(1);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->integer('coins_earned')->default(0);
            $table->integer('xp_earned')->default(0);
            $table->json('items_earned')->nullable();
            $table->json('badges_earned')->nullable();
            $table->float('streak_bonus')->default(1.0);
            $table->float('difficulty_bonus')->default(1.0);
            $table->timestamps();

            $table->unique(['user_id', 'challenge_id']);
            $table->index(['user_id', 'status']);
            $table->index(['challenge_id', 'status']);
            $table->index(['status', 'completed_at']);
            $table->index(['started_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('challenge_progress');
    }
};
