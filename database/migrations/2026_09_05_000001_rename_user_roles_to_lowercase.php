<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Rename role values to the canonical lowercase names: FARM → farm,
     * LOGISTICS → distributor, RETAIL → retailer. The old AUDITOR value is
     * left untouched — the role no longer exists, so such accounts simply
     * have no workspace (they fall back to the public dashboard).
     *
     * Pure data migration: the role column itself stays nullable, since
     * users are role-less until they complete their profile.
     */
    public function up(): void
    {
        DB::transaction(function (): void {
            foreach ([
                'FARM' => 'farm',
                'LOGISTICS' => 'distributor',
                'RETAIL' => 'retailer',
            ] as $old => $new) {
                DB::table('users')->where('role', $old)->update(['role' => $new]);
            }
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            foreach ([
                'farm' => 'FARM',
                'distributor' => 'LOGISTICS',
                'retailer' => 'RETAIL',
            ] as $old => $new) {
                DB::table('users')->where('role', $old)->update(['role' => $new]);
            }
        });
    }
};
