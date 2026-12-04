<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Blocks every protected page until the session's login OTP is verified.
 *
 * The challenge is created when a password login succeeds and is stored on
 * the session. Because the check runs before the route handler, a direct URL,
 * a refresh or a browser back-navigation cannot bypass the OTP step. Sessions
 * created by other means (e.g. a social provider) carry no pending challenge.
 */
class EnsureLoginOtpVerified
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! config('policies.otp.require_per_session', true)) {
            return $next($request);
        }

        $user = $request->user();
        $pending = $request->session()->get('auth.login_otp');

        if ($user === null || ! is_array($pending)) {
            return $next($request);
        }

        // A challenge left over from a previous account on this session must
        // never block the current user.
        if ((int) ($pending['user_id'] ?? 0) !== $user->id) {
            $request->session()->forget('auth.login_otp');

            return $next($request);
        }

        if ($request->routeIs('verification.otp.*') || $request->routeIs('logout')) {
            return $next($request);
        }

        return $request->wantsJson()
            ? response()->json(['message' => 'Verify the code sent to your email to continue.'], 423)
            : redirect()->route('verification.otp.show');
    }
}
