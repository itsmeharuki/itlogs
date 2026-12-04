<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Session revocation for the configured session driver.
 *
 * ITLOGS uses the database session driver in every deployed environment, so
 * revoking a user's sessions is a scoped delete. Other drivers cannot target
 * a single user's sessions without tags; in that case revocation falls back
 * to invalidating the current session only, which is reported in the policy
 * register as a deployment requirement.
 */
class UserSessions
{
    /**
     * Delete every stored session for the user, optionally keeping one.
     */
    public static function revokeAll(User $user, ?string $exceptSessionId = null): int
    {
        if (config('session.driver') !== 'database') {
            return 0;
        }

        $query = DB::table((string) config('session.table', 'sessions'))
            ->where('user_id', $user->id);

        if ($exceptSessionId !== null && $exceptSessionId !== '') {
            $query->where('id', '!=', $exceptSessionId);
        }

        return $query->delete();
    }

    /**
     * Whether the driver supports per-user session revocation.
     */
    public static function supportsRevocation(): bool
    {
        return config('session.driver') === 'database';
    }
}
