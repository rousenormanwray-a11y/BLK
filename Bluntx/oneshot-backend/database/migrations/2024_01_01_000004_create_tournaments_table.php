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
        Schema::create('tournaments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->uuid('venue_id');
            $table->timestamp('start_date');
            $table->timestamp('end_date');
            $table->timestamp('registration_deadline');
            $table->decimal('entry_fee', 10, 2);
            $table->decimal('prize_pool', 10, 2);
            $table->integer('max_participants');
            $table->integer('current_participants')->default(0);
            $table->string('format', 20)->default('single_elimination');
            $table->string('status', 20)->default('upcoming');
            $table->json('rules')->nullable();
            $table->json('bracket_data')->nullable();
            $table->uuid('winner_id')->nullable();
            $table->uuid('runner_up_id')->nullable();
            $table->uuid('third_place_id')->nullable();
            $table->boolean('is_public')->default(true);
            $table->uuid('created_by');
            $table->timestamps();

            $table->foreign('venue_id')->references('id')->on('venues')->onDelete('cascade');
            $table->foreign('winner_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('runner_up_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('third_place_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tournaments');
    }
};
