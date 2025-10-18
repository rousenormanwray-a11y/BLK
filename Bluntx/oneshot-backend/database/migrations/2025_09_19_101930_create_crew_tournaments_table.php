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
        Schema::create('crew_tournaments', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description');
            $table->enum('tournament_type', ['crew_war', 'trybe_war', 'crew_vs_crew', 'multi_crew']);
            $table->enum('format', ['single_elimination', 'double_elimination', 'round_robin', 'swiss']);
            $table->enum('game_type', ['8ball', '9ball', '10ball', 'snooker', 'carom', 'mixed']);
            
            // Crew information
            $table->unsignedBigInteger('organizing_crew_id');
            $table->uuid('created_by_user_id');
            
            // Tournament settings
            $table->integer('max_crews')->default(8);
            $table->integer('max_members_per_crew')->default(5);
            $table->decimal('entry_fee', 10, 2)->default(0);
            $table->decimal('prize_pool', 10, 2)->default(0);
            
            // Voting system
            $table->json('proposed_dates')->nullable(); // Array of proposed dates
            $table->json('proposed_venues')->nullable(); // Array of proposed venue IDs
            $table->timestamp('voting_deadline')->nullable();
            $table->timestamp('registration_deadline')->nullable();
            
            // Final decisions (set after voting)
            $table->uuid('selected_venue_id')->nullable();
            $table->uuid('selected_table_id')->nullable();
            $table->timestamp('selected_date')->nullable();
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            
            // Management
            $table->uuid('venue_attendant_id')->nullable(); // Assigned venue attendant
            $table->uuid('admin_id')->nullable(); // Assigned admin
            $table->enum('status', ['draft', 'voting', 'confirmed', 'ongoing', 'completed', 'cancelled'])->default('draft');
            
            // Voting results
            $table->integer('total_votes')->default(0);
            $table->json('voting_results')->nullable(); // Store voting results
            
            $table->timestamps();
            
            // Foreign keys
            $table->foreign('organizing_crew_id')->references('id')->on('crews')->onDelete('cascade');
            $table->foreign('created_by_user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('selected_venue_id')->references('id')->on('venues')->onDelete('set null');
            $table->foreign('selected_table_id')->references('id')->on('tables')->onDelete('set null');
            $table->foreign('venue_attendant_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('admin_id')->references('id')->on('users')->onDelete('set null');
            
            // Indexes
            $table->index(['status', 'created_at']);
            $table->index(['organizing_crew_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crew_tournaments');
    }
};