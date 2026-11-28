<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $identities = [];
        foreach (DB::table('users')->select('id', 'email')->orderBy('id')->cursor() as $user) {
            $identity = User::emailIdentity($user->email);
            if (isset($identities[$identity])) {
                throw new RuntimeException('Resolve the pre-existing email identity conflict before this migration.');
            }
            $identities[$identity] = $user->id;
        }

        Schema::table('users', function (Blueprint $table): void {
            $table->char('email_identity', 64)->nullable()->unique();
            $table->unique(['auth_provider', 'auth_provider_id']);
        });

        foreach ($identities as $identity => $id) {
            DB::table('users')->where('id', $id)->update(['email_identity' => $identity]);
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['auth_provider', 'auth_provider_id']);
            $table->dropUnique(['email_identity']);
            $table->dropColumn('email_identity');
        });
    }
};
