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
        Schema::create('daily_spins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->date('spin_date');
            $table->boolean('is_double_spin')->default(false);
            $table->integer('streak_count')->default(0);
            $table->json('rewards')->nullable();
            $table->decimal('total_value', 10, 2)->default(0);
            $table->timestamps();

            $table->unique(['user_id', 'spin_date']);
            $table->index(['user_id', 'spin_date']);
            $table->index('spin_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_spins');
    }
};

