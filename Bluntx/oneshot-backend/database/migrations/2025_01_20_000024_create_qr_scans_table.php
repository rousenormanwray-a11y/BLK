<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('qr_scans', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->uuid('qr_code_id');
            $table->foreign('qr_code_id')->references('id')->on('qr_codes')->onDelete('cascade');
            $table->timestamp('scanned_at');
            $table->decimal('location_lat', 10, 8)->nullable();
            $table->decimal('location_lng', 11, 8)->nullable();
            $table->string('location_address')->nullable();
            $table->json('device_info')->nullable();
            $table->string('ip_address')->nullable();
            $table->boolean('reward_claimed')->default(false);
            $table->json('reward_data')->nullable();
            $table->boolean('is_valid')->default(true);
            $table->text('validation_notes')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'scanned_at']);
            $table->index(['qr_code_id', 'scanned_at']);
            $table->index(['is_valid', 'scanned_at']);
            $table->index(['reward_claimed', 'scanned_at']);
            $table->index('scanned_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qr_scans');
    }
};