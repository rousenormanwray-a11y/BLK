<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->integer('xp')->default(0)->after('skill_level');
            $table->integer('level')->default(1)->after('xp');
            $table->integer('rank')->nullable()->after('level');
            $table->integer('win_streak')->default(0)->after('rank');
            $table->integer('total_wins')->default(0)->after('win_streak');
            $table->integer('total_losses')->default(0)->after('total_wins');
            $table->decimal('total_money_won', 15, 2)->default(0)->after('total_losses');
            $table->decimal('total_money_lost', 15, 2)->default(0)->after('total_money_won');
            $table->timestamp('last_login_at')->nullable()->after('total_money_lost');
            $table->integer('login_streak')->default(0)->after('last_login_at');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'xp', 'level', 'rank', 'win_streak', 'total_wins', 'total_losses',
                'total_money_won', 'total_money_lost', 'last_login_at', 'login_streak'
            ]);
        });
    }
};
