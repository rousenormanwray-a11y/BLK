<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('achievements', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description');
            $table->string('icon')->nullable();
            $table->enum('category', ['combat', 'social', 'economic', 'loyalty', 'special']);
            $table->enum('type', [
                'win_streak', 'total_wins', 'total_challenges', 'money_won',
                'friends_count', 'crew_wins', 'tournament_wins', 'daily_login', 'booking_count'
            ]);
            $table->integer('target_value');
            $table->integer('xp_reward')->default(0);
            $table->string('badge_reward')->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_hidden')->default(false);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->index(['category', 'is_active']);
            $table->index(['type', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('achievements');
    }
};
