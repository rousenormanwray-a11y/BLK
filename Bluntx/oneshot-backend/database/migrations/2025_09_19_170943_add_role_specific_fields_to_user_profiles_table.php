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
        Schema::table('user_profiles', function (Blueprint $table) {
            // User-specific fields
            $table->string('skill_level')->nullable()->after('losses');
            $table->string('preferred_venue')->nullable()->after('skill_level');
            
            // Agent-specific fields
            $table->decimal('commission_rate', 5, 2)->nullable()->after('preferred_venue');
            $table->integer('max_booking_hours')->nullable()->after('commission_rate');
            
            // Attendant-specific fields
            $table->json('venue_access')->nullable()->after('max_booking_hours');
            
            // Admin-specific fields
            $table->json('admin_permissions')->nullable()->after('venue_access');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('user_profiles', function (Blueprint $table) {
            $table->dropColumn([
                'skill_level',
                'preferred_venue',
                'commission_rate',
                'max_booking_hours',
                'venue_access',
                'admin_permissions'
            ]);
        });
    }
};