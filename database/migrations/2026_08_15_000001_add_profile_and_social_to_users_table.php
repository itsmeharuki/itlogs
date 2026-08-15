<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Registration only collects email + password; the rest of the profile is
     * completed after the account is verified (OTP or social provider), so
     * all profile fields are nullable.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('name')->nullable()->change();
            $table->string('role', 30)->nullable()->default(null)->change();

            // Location
            $table->string('city', 100)->nullable()->after('role');
            $table->string('province', 100)->nullable()->after('city');
            $table->string('barangay', 100)->nullable()->after('province');

            // Contact details
            $table->string('mobile', 20)->nullable()->after('barangay');
            $table->string('business_name', 150)->nullable()->after('mobile');
            $table->string('business_email', 255)->nullable()->after('business_name');

            // Social authentication
            $table->string('auth_provider', 20)->nullable()->index()->after('business_email');
            $table->string('auth_provider_id', 255)->nullable()->index()->after('auth_provider');
            $table->string('avatar', 500)->nullable()->after('auth_provider_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'city',
                'province',
                'barangay',
                'mobile',
                'business_name',
                'business_email',
                'auth_provider',
                'auth_provider_id',
                'avatar',
            ]);

            $table->string('name')->change();
            $table->string('role', 30)->default('RETAIL')->change();
        });
    }
};
