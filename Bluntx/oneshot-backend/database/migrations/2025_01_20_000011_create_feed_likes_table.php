<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('feed_likes', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id');
            $table->foreignId('feed_post_id')->constrained()->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->timestamps();

            $table->unique(['user_id', 'feed_post_id']);
            $table->index(['feed_post_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feed_likes');
    }
};
