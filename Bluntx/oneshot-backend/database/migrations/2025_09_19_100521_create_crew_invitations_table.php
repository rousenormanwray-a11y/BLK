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
        Schema::create('crew_invitations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('crew_id')->constrained()->onDelete('cascade');
            $table->uuid('invited_by_user_id');
            $table->foreign('invited_by_user_id')->references('id')->on('users')->onDelete('cascade');
            $table->string('invitee_email')->nullable();
            $table->string('invitee_phone')->nullable();
            $table->uuid('invitee_user_id')->nullable();
            $table->foreign('invitee_user_id')->references('id')->on('users')->onDelete('cascade');
            $table->enum('status', ['pending', 'accepted', 'declined', 'expired'])->default('pending');
            $table->string('invitation_token')->unique();
            $table->timestamp('expires_at');
            $table->timestamp('responded_at')->nullable();
            $table->timestamps();
            
            $table->index(['crew_id', 'status']);
            $table->index(['invitee_email', 'status']);
            $table->index(['invitee_phone', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crew_invitations');
    }
};
