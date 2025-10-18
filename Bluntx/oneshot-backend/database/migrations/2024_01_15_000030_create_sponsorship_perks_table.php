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
        Schema::create('sponsorship_perks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sponsorship_id')->constrained('crew_sponsorships')->onDelete('cascade');
            $table->enum('perk_type', ['discount', 'free_item', 'exclusive_access', 'priority_support', 'bonus_coins', 'premium_feature', 'exclusive_content', 'early_access']);
            $table->string('perk_title');
            $table->text('perk_description');
            $table->decimal('perk_value', 10, 2)->nullable();
            $table->string('perk_code')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['sponsorship_id', 'is_active']);
            $table->index('perk_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sponsorship_perks');
    }
};
