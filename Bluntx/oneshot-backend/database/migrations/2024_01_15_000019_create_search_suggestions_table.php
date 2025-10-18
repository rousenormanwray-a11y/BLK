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
        Schema::create('search_suggestions', function (Blueprint $table) {
            $table->id();
            $table->string('query');
            $table->string('type');
            $table->string('suggestion');
            $table->integer('weight')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['query', 'type']);
            $table->index(['type', 'weight']);
            $table->index('is_active');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('search_suggestions');
    }
};
