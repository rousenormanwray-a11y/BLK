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
        Schema::create('celebration_events', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id');
            $table->string('celebration_type');
            $table->string('trigger_event');
            $table->json('metadata')->nullable();
            $table->timestamp('timestamp');
            $table->boolean('is_nigerian_theme')->default(false);
            $table->timestamps();
            
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->index(['user_id', 'timestamp']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('celebration_events');
    }
};
