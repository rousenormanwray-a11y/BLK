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
        Schema::create('crew_tournament_participants', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('tournament_id');
            $table->unsignedBigInteger('crew_id');
            $table->uuid('registered_by_user_id'); // Who registered the crew
            
            // Registration details
            $table->timestamp('registered_at');
            $table->enum('status', ['registered', 'confirmed', 'active', 'eliminated', 'withdrawn'])->default('registered');
            $table->decimal('entry_fee_amount', 10, 2)->default(0);
            
            // Tournament performance
            $table->integer('matches_played')->default(0);
            $table->integer('matches_won')->default(0);
            $table->integer('matches_lost')->default(0);
            $table->integer('total_score')->default(0);
            $table->integer('final_position')->nullable();
            
            // Payment status
            $table->boolean('entry_fee_paid')->default(false);
            $table->timestamp('payment_date')->nullable();
            $table->string('payment_reference')->nullable();
            
            $table->timestamps();
            
            // Foreign keys
            $table->foreign('tournament_id')->references('id')->on('crew_tournaments')->onDelete('cascade');
            $table->foreign('crew_id')->references('id')->on('crews')->onDelete('cascade');
            $table->foreign('registered_by_user_id')->references('id')->on('users')->onDelete('cascade');
            
            // Unique constraint - one crew per tournament
            $table->unique(['tournament_id', 'crew_id']);
            
            // Indexes
            $table->index(['tournament_id', 'status']);
            $table->index(['crew_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crew_tournament_participants');
    }
};