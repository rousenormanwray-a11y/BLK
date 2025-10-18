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
        Schema::create('app_settings', function (Blueprint $table) {
            $table->id();
            $table->string('setting_key')->unique(); // e.g., 'app_name', 'maintenance_mode', 'registration_enabled'
            $table->string('setting_name'); // Display name for admin
            $table->text('description')->nullable();
            $table->string('setting_type'); // 'boolean', 'string', 'number', 'json', 'color', 'file'
            $table->text('setting_value'); // The actual value
            $table->text('default_value')->nullable();
            $table->json('options')->nullable(); // For select/dropdown options
            $table->string('category')->default('general'); // e.g., 'app', 'features', 'ui', 'security'
            $table->boolean('is_public')->default(false); // Can be accessed by frontend
            $table->boolean('is_editable')->default(true); // Can be changed by admin
            $table->integer('sort_order')->default(0);
            $table->uuid('updated_by')->nullable(); // Admin who last updated
            $table->timestamps();

            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');
            $table->index(['category', 'is_public']);
            $table->index('is_editable');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('app_settings');
    }
};