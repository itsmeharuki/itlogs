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
        Schema::create('egg_batches', function (Blueprint $table) {
            $table->uuid('id')->primary();

            // Ownership / accountability chain
            $table->foreignId('farm_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('current_owner_id')->constrained('users')->restrictOnDelete();

            // Harvest attributes
            $table->date('laying_date');
            $table->time('laying_time_batch');
            $table->unsignedInteger('shelf_life_days')->default(30);
            $table->date('expiry_date');
            $table->unsignedInteger('quantity_trays');
            $table->unsignedInteger('total_egg_count');

            // Physical egg attributes
            $table->string('egg_grade', 20)->default('MEDIUM')->index();
            $table->string('shell_quality', 10)->default('GRADE_A');

            // Poultry health & origin
            $table->string('flock_id', 50);
            $table->string('coop_number', 30);
            $table->unsignedInteger('hen_age_weeks');
            $table->string('health_cert_no', 100);

            // Lifecycle + external anchor (NO stored state hash - computed dynamically)
            $table->string('status', 20)->default('CREATED')->index();
            $table->string('besu_tx_hash', 66)->nullable()->index();
            $table->text('qr_signature')->nullable();

            $table->index(['status', 'created_at']);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('egg_batches');
    }
};
