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
        Schema::create('admin_feature_controls', function (Blueprint $table) {
            $table->id();
            $table->string('feature_key')->unique(); // e.g., 'crew_tournaments', 'wallet', 'challenges'
            $table->string('feature_name'); // Display name for admin
            $table->text('description')->nullable();
            $table->boolean('is_enabled')->default(true);
            $table->boolean('is_visible')->default(true); // Show/hide from navigation
            $table->json('permissions')->nullable(); // Role-based permissions
            $table->json('settings')->nullable(); // Feature-specific settings
            $table->string('category')->default('general'); // e.g., 'core', 'social', 'gaming', 'admin'
            $table->integer('sort_order')->default(0);
            $table->string('icon')->nullable(); // Icon for admin interface
            $table->string('color')->default('#3B82F6'); // Color for admin interface
            $table->uuid('updated_by')->nullable(); // Admin who last updated
            $table->timestamps();

            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');
            $table->index(['is_enabled', 'is_visible']);
            $table->index('category');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admin_feature_controls');
    }
};