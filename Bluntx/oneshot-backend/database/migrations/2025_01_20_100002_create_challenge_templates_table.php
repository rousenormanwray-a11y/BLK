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
        Schema::create('challenge_templates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id');
            $table->string('name'); // e.g., "Weekend Grind"
            $table->decimal('stake_amount', 10, 2);
            $table->string('game_type')->default('8-ball'); // 8-ball, 9-ball, etc.
            $table->integer('best_of')->default(1); // Number of sets
            $table->boolean('is_default')->default(false);
            $table->json('settings')->nullable(); // Additional template settings
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            
            $table->index(['user_id', 'is_default']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('challenge_templates');
    }
};
