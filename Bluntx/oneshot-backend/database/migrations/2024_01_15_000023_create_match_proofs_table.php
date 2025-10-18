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
        Schema::create('match_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('verification_id')->constrained('match_verifications')->onDelete('cascade');
            $table->enum('file_type', ['photos', 'videos', 'scoreboard', 'audio']);
            $table->string('file_path');
            $table->string('file_hash');
            $table->bigInteger('file_size');
            $table->string('mime_type');
            $table->foreignId('uploaded_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();

            $table->index(['verification_id', 'file_type']);
            $table->index('file_hash');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('match_proofs');
    }
};
