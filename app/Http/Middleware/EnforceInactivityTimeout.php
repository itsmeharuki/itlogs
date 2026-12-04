<?php

namespace App\Http\Middleware;

use App\Support\UserSessions;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Three-calendar-month inactivity policy (F14 / TC-F14-003 / WF11).
 *
 * - Before the boundary: no forced logout under this policy.
 * - At or beyond the boundary: revoke the session and deny protected access.
 * - No account deletion or deactivation happens — data is preserved.
 * - A qualifying action before expiry resets the timer (it updates the
 *   server-side last_activity_at); background polling does not because this
 *   middleware only runs on the user's own protected page requests.
 */
class EnforceInactivityTimeout
{
    /**
     * Only refresh last_activity_at when it is this many seconds stale, to
     * avoid a database write on every asset/partial request.
     */
    private const REFRESH_AFTER_SECONDS = 300;

    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            return $next($request);
        }

        $months = max(1, (int) config('policies.inactivity.months', 3));
        $now = Carbon::now();
        $lastActivity = $user->last_activity_at ?? $user->created_at ?? $now;
        $boundary = $lastActivity->copy()->addMonthsNoOverflow($months);

        if ($now->greaterThanOrEqualTo($boundary)) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            UserSessions::revokeAll($user);

            $message = 'You were signed out after three months without activity. Sign in again with your password and a fresh verification code.';

            return $request->wantsJson()
                ? response()->json(['message' => $message], 401)
                : redirect()->route('login')->withErrors(['email' => $message]);
        }

        if ($user->last_activity_at === null
            || $user->last_activity_at->diffInSeconds($now, true) >= self::REFRESH_AFTER_SECONDS) {
            $user->forceFill(['last_activity_at' => $now])->saveQuietly();
        }

        return $next($request);
    }
}
