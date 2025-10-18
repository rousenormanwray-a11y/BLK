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
        Schema::create('crew_tournament_votes', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('tournament_id');
            $table->uuid('user_id');
            $table->enum('vote_type', ['date', 'venue', 'both']);
            
            // Date voting
            $table->timestamp('voted_date')->nullable();
            $table->time('voted_time')->nullable();
            
            // Venue voting
            $table->uuid('voted_venue_id')->nullable();
            $table->uuid('voted_table_id')->nullable();
            
            // Vote weight (for crew leaders, admins, etc.)
            $table->integer('vote_weight')->default(1);
            
            $table->timestamps();
            
            // Foreign keys
            $table->foreign('tournament_id')->references('id')->on('crew_tournaments')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('voted_venue_id')->references('id')->on('venues')->onDelete('cascade');
            $table->foreign('voted_table_id')->references('id')->on('tables')->onDelete('cascade');
            
            // Unique constraint - one vote per user per tournament
            $table->unique(['tournament_id', 'user_id']);
            
            // Indexes
            $table->index(['tournament_id', 'vote_type']);
            $table->index(['voted_date', 'voted_venue_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crew_tournament_votes');
    }
};