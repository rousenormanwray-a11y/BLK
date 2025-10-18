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
        Schema::create('challenge_disputes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('challenge_id');
            $table->uuid('disputed_by_id');
            $table->foreign('challenge_id')->references('id')->on('challenges')->onDelete('cascade');
            $table->foreign('disputed_by_id')->references('id')->on('users')->onDelete('cascade');
            $table->text('dispute_reason');
            $table->json('evidence')->nullable(); // Store file paths, screenshots, etc.
            $table->enum('status', ['open', 'under_review', 'resolved', 'dismissed'])->default('open');
            $table->uuid('resolved_by_id')->nullable();
            $table->foreign('resolved_by_id')->references('id')->on('users')->onDelete('set null');
            $table->text('resolution_notes')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();

            $table->index(['challenge_id', 'status']);
            $table->index(['disputed_by_id', 'status']);
            $table->index(['status', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('challenge_disputes');
    }
};
