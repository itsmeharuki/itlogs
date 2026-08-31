<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Redirect users who haven't finished profile completion back to
 * /complete-profile.  Whitelists the verification and profile-completion
 * routes so the user can actually finish onboarding.
 */
class EnsureProfileIsComplete
{
    /** Routes that are always allowed even when the profile is incomplete. */
    private const WHITELIST = [
        'profile.complete',
        'profile.complete.store',
        'verification.notice',
        'verification.otp.show',
        'verification.otp.verify',
        'verification.otp.resend',
        'logout',
        'home',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Guest or already complete → pass through.
        if (! $user || $user->hasCompletedProfile()) {
            return $next($request);
        }

        // Allow whitelisted routes (profile completion, OTP verification, logout).
        if ($request->routeIs(...self::WHITELIST)) {
            return $next($request);
        }

        // Allow the complete-profile page itself (GET/POST already whitelisted
        // above, but this catches any helper routes under the same URL).
        if ($request->is('complete-profile*') || $request->is('verify*')) {
            return $next($request);
        }

        // Block everything else → send to dashboard where the
        // CompleteProfileModal will appear.
        return redirect()->route('dashboard')
            ->with('warning', 'Please complete your profile before continuing.');
    }
}
