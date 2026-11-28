<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('egg_batches', function (Blueprint $table): void {
            $table->uuid('mint_request_id')->nullable();
            $table->unique(['farm_id', 'mint_request_id']);
        });
    }

    public function down(): void
    {
        Schema::table('egg_batches', function (Blueprint $table): void {
            $table->dropUnique(['farm_id', 'mint_request_id']);
            $table->dropColumn('mint_request_id');
        });
    }
};
