<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaction_fraud_detections', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->uuid('transaction_id');
            $table->foreign('transaction_id')->references('id')->on('transactions')->onDelete('cascade');
            $table->enum('fraud_type', [
                'velocity', 'circular', 'amount_anomaly', 'frequency', 'location',
                'device_spoofing', 'money_laundering', 'account_takeover',
                'synthetic_identity', 'pattern_anomaly'
            ]);
            $table->integer('risk_score'); // 0-100
            $table->text('detection_reason');
            $table->json('evidence_data')->nullable();
            $table->boolean('is_confirmed')->default(false);
            $table->enum('action_taken', [
                'none', 'warning', 'block_user', 'freeze_wallet', 'require_verification',
                'report_admin', 'reverse_transaction', 'limit_account'
            ])->nullable();
            $table->uuid('resolved_by')->nullable();
            $table->foreign('resolved_by')->references('id')->on('users')->onDelete('set null');
            $table->timestamp('resolved_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['fraud_type', 'is_confirmed']);
            $table->index(['risk_score', 'is_confirmed']);
            $table->index(['user_id', 'created_at']);
            $table->index(['transaction_id']);
            $table->index('is_confirmed');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaction_fraud_detections');
    }
};
