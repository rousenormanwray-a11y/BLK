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
        Schema::create('transaction_patterns', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->enum('pattern_type', [
                'amount_range',
                'time_pattern',
                'location_pattern',
                'device_pattern',
                'frequency_pattern',
                'behavioral_pattern'
            ]);
            $table->json('pattern_data'); // Stores the actual pattern data
            $table->decimal('confidence_score', 5, 2); // 0.00-1.00
            $table->integer('sample_size'); // Number of transactions used to build pattern
            $table->timestamp('last_updated');
            $table->boolean('is_active')->default(true);
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'pattern_type']);
            $table->index(['pattern_type', 'is_active']);
            $table->index(['confidence_score', 'is_active']);
            $table->index('last_updated');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transaction_patterns');
    }
};