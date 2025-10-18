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
        Schema::create('sponsorship_banners', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sponsorship_id')->constrained('crew_sponsorships')->onDelete('cascade');
            $table->enum('banner_type', ['header', 'sidebar', 'profile', 'feed', 'popup', 'overlay']);
            $table->string('banner_url');
            $table->string('banner_text')->nullable();
            $table->string('banner_link')->nullable();
            $table->integer('display_duration')->default(30); // seconds
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['sponsorship_id', 'is_active']);
            $table->index('banner_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sponsorship_banners');
    }
};
