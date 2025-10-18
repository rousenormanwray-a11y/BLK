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
        Schema::create('analytics_events', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id')->nullable();
            $table->string('session_id');
            $table->string('event_type');
            $table->string('category');
            $table->string('action');
            $table->string('label')->nullable();
            $table->decimal('value', 10, 2)->nullable();
            $table->json('metadata')->nullable();
            $table->timestamp('timestamp');
            $table->string('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();
            
            $table->index(['user_id', 'timestamp']);
            $table->index(['event_type', 'timestamp']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('analytics_events');
    }
};
