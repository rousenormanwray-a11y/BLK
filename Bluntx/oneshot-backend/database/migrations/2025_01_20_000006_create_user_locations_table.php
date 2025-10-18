<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_locations', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->string('address')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->string('country')->nullable();
            $table->boolean('is_public')->default(false);
            $table->timestamp('last_updated_at');
            $table->timestamps();

            $table->index(['user_id', 'is_public']);
            $table->index(['latitude', 'longitude']);
            $table->index('last_updated_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_locations');
    }
};
