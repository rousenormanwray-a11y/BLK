<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_drills', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id');
            $table->foreignId('drill_id')->constrained()->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->integer('best_score')->default(0);
            $table->integer('total_score')->default(0);
            $table->integer('attempts')->default(0);
            $table->integer('completion_time')->nullable(); // in seconds
            $table->boolean('is_purchased')->default(false);
            $table->timestamp('purchased_at')->nullable();
            $table->timestamp('last_attempted_at')->nullable();
            $table->boolean('is_completed')->default(false);
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'drill_id']);
            $table->index(['user_id', 'is_completed']);
            $table->index(['drill_id', 'best_score']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_drills');
    }
};
