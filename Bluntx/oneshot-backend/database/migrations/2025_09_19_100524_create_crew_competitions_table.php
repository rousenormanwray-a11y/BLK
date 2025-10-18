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
        Schema::create('crew_competitions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('crew_id')->constrained()->onDelete('cascade');
            $table->uuid('created_by_user_id');
            $table->foreign('created_by_user_id')->references('id')->on('users')->onDelete('cascade');
            $table->string('title');
            $table->text('description');
            $table->enum('competition_type', ['8ball', '9ball', '10ball', 'snooker', 'carom', 'other'])->default('8ball');
            $table->enum('format', ['single_elimination', 'double_elimination', 'round_robin', 'swiss'])->default('single_elimination');
            $table->integer('max_participants')->default(16);
            $table->decimal('entry_fee', 8, 2)->default(0.00);
            $table->decimal('prize_pool', 10, 2)->default(0.00);
            $table->uuid('venue_id')->nullable();
            $table->foreign('venue_id')->references('id')->on('venues')->onDelete('set null');
            $table->uuid('table_id')->nullable();
            $table->foreign('table_id')->references('id')->on('tables')->onDelete('set null');
            $table->datetime('competition_date');
            $table->datetime('registration_deadline');
            $table->enum('status', ['draft', 'voting', 'confirmed', 'ongoing', 'completed', 'cancelled'])->default('draft');
            $table->integer('votes_count')->default(0);
            $table->integer('participants_count')->default(0);
            $table->timestamps();
            
            $table->index(['crew_id', 'status']);
            $table->index(['competition_date']);
            $table->index(['status', 'competition_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crew_competitions');
    }
};
