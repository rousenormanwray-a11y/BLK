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
        Schema::table('challenges', function (Blueprint $table) {
            $table->boolean('location_verified')->default(false)->after('status');
            $table->decimal('challenger_latitude', 10, 8)->nullable()->after('location_verified');
            $table->decimal('challenger_longitude', 11, 8)->nullable()->after('challenger_latitude');
            $table->decimal('challenged_latitude', 10, 8)->nullable()->after('challenger_longitude');
            $table->decimal('challenged_longitude', 11, 8)->nullable()->after('challenged_latitude');
            $table->timestamp('location_verified_at')->nullable()->after('challenged_longitude');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('challenges', function (Blueprint $table) {
            $table->dropColumn([
                'location_verified',
                'challenger_latitude',
                'challenger_longitude',
                'challenged_latitude',
                'challenged_longitude',
                'location_verified_at'
            ]);
        });
    }
};
