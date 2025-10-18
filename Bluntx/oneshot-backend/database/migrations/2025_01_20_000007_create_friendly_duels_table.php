<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('friendly_duels', function (Blueprint $table) {
            $table->id();
            $table->uuid('challenger_id');
            $table->uuid('opponent_id');
            $table->foreign('challenger_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('opponent_id')->references('id')->on('users')->onDelete('cascade');
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->string('venue_name')->nullable();
            $table->enum('stake_type', ['none', 'points', 'bragging'])->default('none');
            $table->integer('stake_value')->default(0);
            $table->enum('status', ['pending', 'accepted', 'declined', 'expired', 'completed', 'cancelled'])->default('pending');
            $table->text('message')->nullable();
            $table->timestamp('expires_at');
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->uuid('winner_id')->nullable();
            $table->foreign('winner_id')->references('id')->on('users')->onDelete('set null');
            $table->text('result')->nullable();
            $table->timestamps();

            $table->index(['challenger_id', 'status']);
            $table->index(['opponent_id', 'status']);
            $table->index(['latitude', 'longitude']);
            $table->index('expires_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('friendly_duels');
    }
};
