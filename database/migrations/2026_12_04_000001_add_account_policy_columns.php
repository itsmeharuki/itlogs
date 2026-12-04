<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Adds the columns required by the approved account policies:
     *  - account_status / suspended_at / suspension_reason: scoped suspension
     *  - last_activity_at: server-side inactivity tracking (three calendar months)
     *  - otp_codes.session_id: binds a login challenge to the pending session so
     *    a code issued in one session cannot be consumed from another.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('account_status', 20)->default('active')->index();
            $table->timestamp('suspended_at')->nullable();
            $table->string('suspension_reason', 255)->nullable();
            $table->timestamp('last_activity_at')->nullable()->index();
        });

        Schema::table('otp_codes', function (Blueprint $table) {
            $table->string('session_id', 64)->nullable()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['account_status']);
            $table->dropIndex(['last_activity_at']);
            $table->dropColumn(['account_status', 'suspended_at', 'suspension_reason', 'last_activity_at']);
        });

        Schema::table('otp_codes', function (Blueprint $table) {
            $table->dropIndex(['session_id']);
            $table->dropColumn('session_id');
        });
    }
};
