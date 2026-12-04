<?php

namespace App\Http\Responses;

use App\Models\OtpCode;
use App\Services\Auth\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Fortify;
use Symfony\Component\HttpFoundation\Response;

class LoginResponse implements LoginResponseContract
{
    /**
     * Create an HTTP response that represents the object.
     *
     * A successful password check does not grant access on its own:
     *  - unverified accounts go to the email-verification OTP screen;
     *  - verified accounts must pass a fresh per-session OTP challenge before
     *    any protected page is reachable (see EnsureLoginOtpVerified).
     *
     * @param  Request  $request
     * @return Response
     */
    public function toResponse($request)
    {
        $user = $request->user();

        // Suspended accounts never receive a session, even with valid
        // credentials. The message is deliberately generic.
        if ($user && $user->isSuspended()) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors([
                'email' => 'These credentials do not match our records.',
            ]);
        }

        // Accounts created with email + password must verify via OTP first.
        if ($user && $user->email_verified_at === null) {
            return redirect()->route('verification.otp.show');
        }

        if ($user && config('policies.otp.require_per_session', true)) {
            $user->forceFill(['last_activity_at' => now()])->saveQuietly();

            // A fresh sign-in is not a resend: the cooldown protects the
            // resend endpoint, not a newly authenticated session.
            app(OtpService::class)->send(
                $user,
                OtpCode::PURPOSE_LOGIN,
                $request->session()->getId(),
                enforceCooldown: false,
            );

            $request->session()->put('auth.login_otp', [
                'user_id' => $user->id,
                'started_at' => now()->toIso8601String(),
            ]);

            return redirect()->route('verification.otp.show');
        }

        return $request->wantsJson()
            ? new JsonResponse('', 204)
            : redirect()->intended(Fortify::redirects('login'));
    }
}
