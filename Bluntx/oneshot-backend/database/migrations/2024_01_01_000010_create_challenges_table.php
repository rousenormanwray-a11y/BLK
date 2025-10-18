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
        Schema::create('challenges', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('challenger_id');
            $table->uuid('opponent_id');
            $table->uuid('venue_id');
            $table->uuid('table_id');
            $table->foreign('challenger_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('opponent_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('venue_id')->references('id')->on('venues')->onDelete('cascade');
            $table->foreign('table_id')->references('id')->on('tables')->onDelete('cascade');
            $table->date('challenge_date');
            $table->time('start_time');
            $table->decimal('stake_amount', 10, 2);
            $table->decimal('challenge_fee', 10, 2)->default(0);
            $table->decimal('insurance_fee', 10, 2)->default(0);
            $table->boolean('insurance_enabled')->default(false);
            $table->enum('status', ['pending', 'accepted', 'declined', 'countered', 'expired', 'in_progress', 'completed', 'cancelled', 'disputed'])->default('pending');
            $table->text('description')->nullable();
            $table->string('reference')->unique();
            $table->uuid('winner_id')->nullable();
            $table->foreign('winner_id')->references('id')->on('users')->onDelete('set null');
            $table->integer('challenger_score')->nullable();
            $table->integer('opponent_score')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index(['challenger_id', 'status']);
            $table->index(['opponent_id', 'status']);
            $table->index(['venue_id', 'challenge_date']);
            $table->index(['status', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('challenges');
    }
};
