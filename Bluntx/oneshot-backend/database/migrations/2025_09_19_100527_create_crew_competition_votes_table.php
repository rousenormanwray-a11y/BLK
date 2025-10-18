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
        Schema::create('crew_competition_votes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_id')->constrained('crew_competitions')->onDelete('cascade');
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->enum('vote_type', ['upvote', 'downvote'])->default('upvote');
            $table->timestamps();
            
            $table->unique(['competition_id', 'user_id']);
            $table->index(['competition_id', 'vote_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crew_competition_votes');
    }
};
