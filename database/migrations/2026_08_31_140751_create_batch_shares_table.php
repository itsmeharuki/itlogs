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
            $table->foreignId('egg_batch_id')->constrained()->cascadeOnDelete();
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
