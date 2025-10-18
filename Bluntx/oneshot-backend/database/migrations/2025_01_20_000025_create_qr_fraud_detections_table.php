<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('qr_fraud_detections', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->uuid('qr_code_id');
            $table->foreign('qr_code_id')->references('id')->on('qr_codes')->onDelete('cascade');
            $table->uuid('scan_id');
            $table->foreign('scan_id')->references('id')->on('qr_scans')->onDelete('cascade');
            $table->enum('fraud_type', ['duplicate_scan', 'location_mismatch', 'rapid_scanning', 'fake_qr', 'device_spoofing', 'suspicious_pattern']);
            $table->integer('risk_score'); // 0-100
            $table->text('detection_reason');
            $table->json('evidence_data')->nullable();
            $table->boolean('is_confirmed')->default(false);
            $table->enum('action_taken', ['none', 'warning', 'block_user', 'block_qr', 'require_verification', 'report_admin'])->nullable();
            $table->uuid('resolved_by')->nullable();
            $table->foreign('resolved_by')->references('id')->on('users')->onDelete('set null');
            $table->timestamp('resolved_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['fraud_type', 'is_confirmed']);
            $table->index(['risk_score', 'is_confirmed']);
            $table->index(['user_id', 'created_at']);
            $table->index(['qr_code_id', 'created_at']);
            $table->index('is_confirmed');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qr_fraud_detections');
    }
};
