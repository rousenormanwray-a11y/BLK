<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_tiers', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->string('tier_name'); // Bronze, Silver, Gold, Platinum, etc.
            $table->integer('tier_level'); // 1-100, lower is better
            $table->integer('min_rank')->nullable(); // Minimum rank for this tier
            $table->integer('max_rank')->nullable(); // Maximum rank for this tier
            $table->decimal('challenge_fee', 10, 2)->default(0); // Fee to challenge higher ranks
            $table->decimal('min_stake', 10, 2)->default(0); // Minimum stake amount
            $table->decimal('max_stake', 10, 2)->nullable(); // Maximum stake amount
            $table->json('perks')->nullable(); // Tier-specific perks
            $table->boolean('is_active')->default(true);
            $table->timestamp('expires_at')->nullable(); // For temporary tiers
            $table->timestamps();

            $table->index(['user_id', 'is_active']);
            $table->index(['tier_level', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_tiers');
    }
};
