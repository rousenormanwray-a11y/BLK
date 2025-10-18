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
        Schema::create('daily_challenges', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description');
            $table->enum('type', ['win', 'play', 'social', 'streak', 'skill', 'venue', 'crew', 'special']);
            $table->enum('difficulty', ['easy', 'medium', 'hard', 'expert']);
            $table->enum('status', ['draft', 'active', 'paused', 'completed', 'expired'])->default('draft');
            $table->integer('target')->default(1);
            $table->integer('reward_coins')->default(0);
            $table->integer('reward_xp')->default(0);
            $table->json('reward_items')->nullable();
            $table->json('reward_badges')->nullable();
            $table->integer('min_level')->nullable();
            $table->integer('max_rank')->nullable();
            $table->boolean('venue_required')->default(false);
            $table->boolean('crew_required')->default(false);
            $table->string('skill_level')->nullable();
            $table->integer('time_limit_hours')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('is_premium')->default(false);
            $table->boolean('is_repeatable')->default(false);
            $table->integer('max_completions')->nullable();
            $table->integer('priority')->default(0);
            $table->integer('active_users')->default(0);
            $table->integer('completed_users')->default(0);
            $table->timestamps();

            $table->index(['status', 'type']);
            $table->index(['difficulty', 'status']);
            $table->index(['expires_at']);
            $table->index(['priority', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_challenges');
    }
};
