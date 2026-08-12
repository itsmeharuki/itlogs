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
        Schema::create('custody_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('egg_batch_id')->constrained('egg_batches')->cascadeOnDelete();
            $table->foreignId('from_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('to_user_id')->constrained('users')->restrictOnDelete();

            // Logistics & environmental metrics captured at transfer time
            $table->string('action', 20)->index();
            $table->decimal('temperature_celsius', 4, 2)->nullable();
            $table->decimal('humidity_percentage', 4, 2)->nullable();
            $table->unsignedInteger('breakage_count')->default(0);
            $table->string('vehicle_plate_no', 20)->nullable();
            $table->text('rejection_reason')->nullable();

            // Ledger anchor + audit trail
            $table->string('besu_tx_hash', 66)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();

            $table->index(['egg_batch_id', 'created_at']);
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('custody_logs');
    }
};
