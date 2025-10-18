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
        Schema::create('kyc_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('kyc_verification_id')->nullable()->constrained()->onDelete('cascade');
            $table->enum('type', ['passport', 'national_id', 'drivers_license', 'utility_bill', 'bank_statement', 'business_license', 'tax_certificate']);
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->string('file_url');
            $table->string('file_name');
            $table->integer('file_size');
            $table->timestamp('uploaded_at');
            $table->timestamp('verified_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'type']);
            $table->index(['kyc_verification_id', 'status']);
            $table->index(['status', 'type']);
            $table->index(['uploaded_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('kyc_documents');
    }
};
