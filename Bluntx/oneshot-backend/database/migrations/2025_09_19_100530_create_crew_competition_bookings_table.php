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
        Schema::create('crew_competition_bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_id')->constrained('crew_competitions')->onDelete('cascade');
            $table->uuid('venue_id');
            $table->foreign('venue_id')->references('id')->on('venues')->onDelete('cascade');
            $table->uuid('table_id');
            $table->foreign('table_id')->references('id')->on('tables')->onDelete('cascade');
            $table->datetime('booking_date');
            $table->datetime('start_time');
            $table->datetime('end_time');
            $table->decimal('booking_fee', 8, 2)->default(0.00);
            $table->enum('status', ['pending', 'confirmed', 'cancelled', 'completed'])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
            
            $table->index(['competition_id', 'status']);
            $table->index(['venue_id', 'booking_date']);
            $table->index(['table_id', 'start_time']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crew_competition_bookings');
    }
};
