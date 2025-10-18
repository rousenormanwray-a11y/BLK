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
        Schema::create('performance_metrics', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id')->nullable();
            $table->string('component_name');
            $table->string('metric_type');
            $table->decimal('value', 10, 4);
            $table->string('unit');
            $table->timestamp('timestamp');
            $table->json('metadata')->nullable();
            $table->timestamps();
            
            $table->index(['component_name', 'timestamp']);
            $table->index(['metric_type', 'timestamp']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('performance_metrics');
    }
};
