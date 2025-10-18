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
        Schema::create('spin_rewards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('spin_id')->constrained('daily_spins')->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('type'); // coins, xp, item, badge
            $table->string('item_id')->nullable();
            $table->string('badge_id')->nullable();
            $table->integer('amount');
            $table->decimal('value', 10, 2);
            $table->string('rarity'); // common, uncommon, rare, epic, legendary, mythic
            $table->string('description');
            $table->timestamps();

            $table->index(['spin_id', 'user_id']);
            $table->index('type');
            $table->index('rarity');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('spin_rewards');
    }
};

