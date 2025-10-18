<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('drills', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description');
            $table->enum('category', ['potting', 'positioning', 'safety', 'break', 'defensive', 'advanced']);
            $table->enum('difficulty', ['beginner', 'intermediate', 'advanced', 'expert']);
            $table->enum('type', ['timed', 'score_based', 'accuracy', 'streak']);
            $table->json('instructions')->nullable();
            $table->integer('target_score')->default(0);
            $table->integer('time_limit')->nullable(); // in seconds
            $table->integer('xp_reward')->default(0);
            $table->boolean('is_free')->default(true);
            $table->decimal('price', 8, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->json('requirements')->nullable();
            $table->json('unlock_conditions')->nullable();
            $table->timestamps();

            $table->index(['category', 'is_active']);
            $table->index(['difficulty', 'is_active']);
            $table->index(['is_free', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('drills');
    }
};
