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
        Schema::create('match_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('match_id')->constrained()->onDelete('cascade');
            $table->foreignId('verified_by')->constrained('users')->onDelete('cascade');
            $table->foreignId('winner_id')->constrained('users')->onDelete('cascade');
            $table->integer('final_score_player1');
            $table->integer('final_score_player2');
            $table->integer('duration_minutes');
            $table->text('notes')->nullable();
            $table->string('verification_hash');
            $table->enum('status', ['pending_review', 'verified', 'rejected', 'disputed'])->default('pending_review');
            $table->text('admin_notes')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();

            $table->index(['match_id', 'status']);
            $table->index(['verified_by', 'created_at']);
            $table->index(['status', 'created_at']);
            $table->index('verification_hash');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('match_verifications');
    }
};
