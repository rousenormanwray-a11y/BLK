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
        Schema::create('dynamic_content', function (Blueprint $table) {
            $table->id();
            $table->string('content_key')->unique(); // e.g., 'landing_hero_title', 'tournament_rules'
            $table->string('content_type'); // 'text', 'html', 'json', 'image_url', 'link'
            $table->string('section'); // e.g., 'landing', 'tournaments', 'crews', 'wallet'
            $table->string('title'); // Display name for admin
            $table->text('content'); // The actual content
            $table->text('description')->nullable(); // Admin description
            $table->boolean('is_active')->default(true);
            $table->json('metadata')->nullable(); // Additional data (colors, sizes, etc.)
            $table->integer('sort_order')->default(0);
            $table->uuid('updated_by')->nullable(); // Admin who last updated
            $table->timestamps();

            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');
            $table->index(['section', 'is_active']);
            $table->index('content_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dynamic_content');
    }
};