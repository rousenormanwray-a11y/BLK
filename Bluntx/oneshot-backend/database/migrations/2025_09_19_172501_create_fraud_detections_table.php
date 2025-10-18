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
        Schema::create('fraud_detections', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->uuid('transaction_id')->nullable();
            $table->foreign('transaction_id')->references('id')->on('transactions')->onDelete('set null');
            $table->enum('fraud_type', [
                'unusual_amount',
                'rapid_transactions',
                'location_mismatch',
                'device_change',
                'pattern_anomaly',
                'velocity_check',
                'duplicate_transaction',
                'suspicious_behavior',
                'chargeback_risk',
                'account_takeover'
            ]);
            $table->integer('risk_score'); // 0-100
            $table->text('detection_reason');
            $table->json('evidence_data')->nullable();
            $table->json('transaction_context')->nullable();
            $table->enum('status', ['pending', 'reviewing', 'approved', 'rejected', 'false_positive'])->default('pending');
            $table->boolean('is_blocked')->default(false);
            $table->uuid('reviewed_by')->nullable();
            $table->foreign('reviewed_by')->references('id')->on('users')->onDelete('set null');
            $table->timestamp('reviewed_at')->nullable();
            $table->text('review_notes')->nullable();
            $table->json('action_taken')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
            $table->index(['fraud_type', 'status']);
            $table->index(['risk_score', 'status']);
            $table->index(['is_blocked', 'created_at']);
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fraud_detections');
    }
};