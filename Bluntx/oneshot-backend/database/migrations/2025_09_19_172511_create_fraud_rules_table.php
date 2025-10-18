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
        Schema::create('fraud_rules', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('rule_name');
            $table->text('description');
            $table->enum('rule_type', [
                'amount_threshold',
                'velocity_check',
                'location_check',
                'device_check',
                'pattern_analysis',
                'behavioral_analysis',
                'risk_scoring',
                'custom_rule'
            ]);
            $table->json('rule_conditions'); // JSON configuration for rule logic
            $table->integer('risk_weight'); // Weight for risk scoring (1-10)
            $table->boolean('is_active')->default(true);
            $table->boolean('auto_block')->default(false); // Auto-block if rule triggers
            $table->integer('block_threshold')->nullable(); // Risk score threshold for auto-block
            $table->json('notification_settings')->nullable();
            $table->uuid('created_by');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
            $table->uuid('updated_by')->nullable();
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');
            $table->integer('trigger_count')->default(0); // How many times this rule has triggered
            $table->integer('false_positive_count')->default(0); // False positive count
            $table->timestamps();

            $table->index(['rule_type', 'is_active']);
            $table->index(['is_active', 'auto_block']);
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fraud_rules');
    }
};