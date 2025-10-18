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
            // Add new fields for v2.4.0 features
            $table->enum('category', ['cash_match', 'friendly_match', 'tournament_qualifier', 'skill_bet'])->default('cash_match')->after('status');
            $table->string('game_type')->default('8-ball')->after('category');
            $table->integer('best_of')->default(1)->after('game_type');
            $table->boolean('is_public')->default(false)->after('best_of'); // For live feed
            $table->json('verification_requirements')->nullable()->after('is_public'); // Required verification methods
            $table->json('verification_status')->nullable()->after('verification_requirements'); // Current verification status
            $table->decimal('matchguard_fee', 10, 2)->default(0)->after('insurance_fee'); // MatchGuard insurance fee
            $table->boolean('matchguard_enabled')->default(false)->after('matchguard_fee');
            
            // Add indexes for new features
            $table->index(['category', 'status']);
            $table->index(['is_public', 'status', 'created_at']);
            $table->index(['challenger_id', 'opponent_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('challenges', function (Blueprint $table) {
            $table->dropIndex(['category', 'status']);
            $table->dropIndex(['is_public', 'status', 'created_at']);
            $table->dropIndex(['challenger_id', 'opponent_id', 'status']);
            
            $table->dropColumn([
                'category',
                'game_type',
                'best_of',
                'is_public',
                'verification_requirements',
                'verification_status',
                'matchguard_fee',
                'matchguard_enabled'
            ]);
        });
    }
};
