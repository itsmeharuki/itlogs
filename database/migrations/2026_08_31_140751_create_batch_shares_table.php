<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('batch_shares', function (Blueprint $table) {
            $table->id();
            // egg_batches.id is a UUID — must match the column type or MySQL
            // rejects the foreign key (errno 150). SQLite never enforces this.
            $table->foreignUuid('egg_batch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('distributor_id')->constrained('users')->cascadeOnDelete();
            $table->timestamp('scanned_at');
            $table->timestamps();

            $table->unique(['egg_batch_id', 'distributor_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('batch_shares');
    }
};
