<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('feed_posts', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->enum('type', ['text', 'image', 'video', 'challenge', 'tournament', 'achievement', 'crew']);
            $table->json('content')->nullable();
            $table->string('media_url')->nullable();
            $table->enum('media_type', ['image', 'video', 'gif'])->nullable();
            $table->string('thumbnail_url')->nullable();
            $table->uuid('venue_id')->nullable();
            $table->uuid('challenge_id')->nullable();
            $table->uuid('tournament_id')->nullable();
            $table->uuid('crew_id')->nullable();
            $table->boolean('is_public')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->integer('likes_count')->default(0);
            $table->integer('comments_count')->default(0);
            $table->integer('shares_count')->default(0);
            $table->integer('views_count')->default(0);
            $table->enum('status', ['draft', 'pending', 'published', 'hidden', 'reported'])->default('published');
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['type', 'status']);
            $table->index(['is_public', 'status']);
            $table->index(['is_featured', 'status']);
            $table->index('published_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feed_posts');
    }
};
