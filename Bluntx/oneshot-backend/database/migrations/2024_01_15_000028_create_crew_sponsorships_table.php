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
        Schema::create('crew_sponsorships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('crew_id')->constrained()->onDelete('cascade');
            $table->foreignId('sponsor_id')->constrained('users')->onDelete('cascade');
            $table->string('brand_name');
            $table->string('brand_logo')->nullable();
            $table->decimal('monthly_amount', 10, 2);
            $table->integer('duration_months');
            $table->decimal('total_amount', 10, 2);
            $table->decimal('crew_revenue', 10, 2);
            $table->decimal('platform_revenue', 10, 2);
            $table->enum('status', ['pending', 'active', 'expired', 'cancelled'])->default('pending');
            $table->timestamp('start_date');
            $table->timestamp('end_date');
            $table->timestamp('activated_at')->nullable();
            $table->text('terms')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('contact_phone')->nullable();
            $table->timestamps();

            $table->index(['crew_id', 'status']);
            $table->index(['sponsor_id', 'created_at']);
            $table->index('status');
            $table->index(['start_date', 'end_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crew_sponsorships');
    }
};
