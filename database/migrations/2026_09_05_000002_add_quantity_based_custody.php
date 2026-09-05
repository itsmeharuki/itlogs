<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Introduces quantity-based custody.
 *
 * Previously a whole batch moved between actors on every scan. A batch is now
 * a lot that may be split: each actor holds a quantity (trays) of it in
 * `batch_inventory`, and every custody log records how many trays moved.
 *
 * - `custody_logs.quantity_trays` — trays moved by this event (MINTED = full
 *   minted qty, ACCEPTED = transferred qty, REJECTED = 0).
 * - `batch_inventory` — current holdings, one row per (batch, holder). This is
 *   the source of truth for "who physically has how many trays".
 *
 * Backfill keeps existing production data intact: every current whole-batch
 * holder becomes a full-quantity holding, and legacy logs get the full batch
 * quantity (they were all whole-batch transfers).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('custody_logs', function (Blueprint $table) {
            $table->unsignedInteger('quantity_trays')->default(0)->after('breakage_count');
        });

        Schema::create('batch_inventory', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('egg_batch_id')->constrained('egg_batches')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedInteger('quantity_trays');

            $table->unique(['egg_batch_id', 'user_id']);
            $table->timestamps();
        });

        // Backfill custody log quantities (legacy events were all whole-batch).
        DB::table('custody_logs')->update([
            'quantity_trays' => DB::raw(
                'CASE WHEN action = \'REJECTED\' THEN 0 '
                .'ELSE COALESCE((SELECT quantity_trays FROM egg_batches '
                .'WHERE egg_batches.id = custody_logs.egg_batch_id), 0) END'
            ),
        ]);

        // Backfill holdings: the current owner of each batch holds its full
        // quantity. Looped in PHP so the migration stays portable (SQLite in
        // tests, MySQL/MariaDB in production — no NOW()/INSERT..SELECT drift).
        $now = now();
        foreach (DB::table('egg_batches')->select('id', 'current_owner_id', 'quantity_trays')->cursor() as $batch) {
            DB::table('batch_inventory')->insert([
                'egg_batch_id' => $batch->id,
                'user_id' => $batch->current_owner_id,
                'quantity_trays' => $batch->quantity_trays,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('batch_inventory');

        Schema::table('custody_logs', function (Blueprint $table) {
            $table->dropColumn('quantity_trays');
        });
    }
};
