<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Signed, append-only stock adjustments. Physical movement history stays
     * in the custody trail; this table records every correction (damaged,
     * broken, expired, missing, recount) with actor, role, reason and the
     * before/delta/after quantities so nothing is ever silently overwritten.
     */
    public function up(): void
    {
        Schema::create('inventory_adjustments', function (Blueprint $table) {
            $table->id();
            $table->uuid('egg_batch_id');
            $table->foreignId('farm_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('actor_id')->constrained('users')->cascadeOnDelete();
            $table->string('actor_role', 20);
            $table->integer('quantity_delta');
            $table->integer('previous_quantity');
            $table->integer('new_quantity');
            $table->string('reason', 40);
            $table->text('notes')->nullable();
            $table->string('idempotency_key', 64)->nullable();
            $table->string('besu_tx_hash', 66)->nullable();
            $table->timestamp('created_at')->nullable()->index();

            $table->foreign('egg_batch_id')->references('id')->on('egg_batches')->cascadeOnDelete();
            $table->index(['egg_batch_id', 'actor_id']);
            $table->unique(['egg_batch_id', 'idempotency_key']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inventory_adjustments');
    }
};
