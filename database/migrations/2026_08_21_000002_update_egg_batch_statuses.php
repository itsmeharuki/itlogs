<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // DISPATCHED → IN_CUSTODY (both mean distributor has the batch)
        DB::table('egg_batches')->where('status', 'DISPATCHED')->update(['status' => 'IN_CUSTODY']);

        // IN_TRANSIT → IN_CUSTODY (distributor currently holds the batch)
        DB::table('egg_batches')->where('status', 'IN_TRANSIT')->update(['status' => 'IN_CUSTODY']);

        // ON_SHELF → DELIVERED (retailer has received the batch)
        DB::table('egg_batches')->where('status', 'ON_SHELF')->update(['status' => 'DELIVERED']);
    }

    public function down(): void
    {
        DB::table('egg_batches')->where('status', 'IN_CUSTODY')->update(['status' => 'IN_TRANSIT']);
        DB::table('egg_batches')->where('status', 'DELIVERED')->update(['status' => 'ON_SHELF']);
    }
};
