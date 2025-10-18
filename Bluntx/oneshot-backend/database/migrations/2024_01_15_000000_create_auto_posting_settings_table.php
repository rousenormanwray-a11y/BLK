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
        Schema::create('auto_posting_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            
            // Win posts
            $table->boolean('auto_post_wins')->default(true);
            $table->integer('win_post_min_stake')->default(1000);
            $table->boolean('win_post_include_opponent')->default(true);
            $table->boolean('win_post_include_venue')->default(true);
            $table->boolean('win_post_include_media')->default(true);
            $table->text('win_post_custom_message')->nullable();
            
            // Rank up posts
            $table->boolean('auto_post_rank_ups')->default(true);
            $table->integer('rank_up_post_min_change')->default(5);
            $table->boolean('rank_up_post_include_tier')->default(true);
            $table->boolean('rank_up_post_include_achievements')->default(true);
            $table->text('rank_up_post_custom_message')->nullable();
            
            // Challenge posts
            $table->boolean('auto_post_challenges')->default(true);
            $table->json('challenge_post_types')->nullable();
            $table->boolean('challenge_post_include_stake')->default(true);
            $table->text('challenge_post_custom_message')->nullable();
            
            // Reward chest posts
            $table->boolean('auto_post_reward_chests')->default(true);
            $table->integer('chest_post_min_value')->default(500);
            $table->boolean('chest_post_include_items')->default(true);
            $table->text('chest_post_custom_message')->nullable();
            
            // Insurance claim posts
            $table->boolean('auto_post_insurance_claims')->default(false);
            $table->integer('claim_post_min_amount')->default(5000);
            $table->boolean('claim_post_include_status')->default(true);
            $table->text('claim_post_custom_message')->nullable();
            
            // Crew win posts
            $table->boolean('auto_post_crew_wins')->default(true);
            $table->integer('crew_win_post_min_prize')->default(10000);
            $table->boolean('crew_win_post_include_members')->default(true);
            $table->text('crew_win_post_custom_message')->nullable();
            
            // Achievement posts
            $table->boolean('auto_post_achievements')->default(true);
            $table->json('achievement_post_types')->nullable();
            $table->boolean('achievement_post_include_rewards')->default(true);
            $table->text('achievement_post_custom_message')->nullable();
            
            // General settings
            $table->integer('auto_post_delay')->default(5);
            $table->enum('auto_post_privacy', ['public', 'friends', 'crew'])->default('public');
            $table->boolean('auto_post_hashtags')->default(true);
            $table->boolean('auto_post_emojis')->default(true);
            $table->boolean('auto_post_location')->default(true);
            
            // Notification settings
            $table->boolean('notify_on_auto_post')->default(true);
            $table->boolean('notify_on_engagement')->default(true);
            
            $table->timestamps();
            
            // Indexes
            $table->unique('user_id');
            $table->index(['auto_post_wins', 'auto_post_rank_ups', 'auto_post_challenges']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('auto_posting_settings');
    }
};
