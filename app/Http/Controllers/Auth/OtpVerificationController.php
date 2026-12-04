<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\VerifyOtpRequest;
use App\Models\OtpCode;
use App\Models\User;
use App\Services\Auth\OtpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OtpVerificationController extends Controller
{
    public function __construct(private readonly OtpService $otp)
    {
        //
    }

    /**
     * Show the OTP entry screen.
     *
     * Two distinct challenges share this screen:
     *  - email verification (one-time, at registration);
     *  - login verification (every new password session).
     */
    public function show(Request $request): RedirectResponse|Response
    {
        $user = $request->user();

        if ($this->hasPendingLoginChallenge($request)) {
            return $this->renderChallenge($request, $user, OtpCode::PURPOSE_LOGIN, 'login');
        }

        if ($user->email_verified_at !== null) {
            return $this->postVerificationRedirect($user);
        }

        $activeOtp = OtpCode::activeForUser($user->id, OtpCode::PURPOSE_EMAIL_VERIFICATION)
            ->select('expires_at')
            ->first();

        // No active OTP — auto-send a fresh code so the user can verify.
        if (! $activeOtp) {
            $this->otp->send($user);
            $activeOtp = OtpCode::activeForUser($user->id, OtpCode::PURPOSE_EMAIL_VERIFICATION)
                ->select('expires_at')
                ->first();
        }

        return $this->renderChallenge($request, $user, OtpCode::PURPOSE_EMAIL_VERIFICATION, 'email');
    }

    /**
     * Verify the submitted code.
     */
    public function verify(VerifyOtpRequest $request): RedirectResponse
    {
        $user = $request->user();

        if ($this->hasPendingLoginChallenge($request)) {
            $verified = $this->otp->verify(
                $user,
                OtpCode::PURPOSE_LOGIN,
                (string) $request->validated('code'),
                $request->session()->getId(),
            );

            if (! $verified) {
                return back()->withErrors([
                    'code' => $this->loginFailureMessage($user),
                ]);
            }

            $request->session()->forget('auth.login_otp');
            // Prevent session fixation: a new ID is issued only after the
            // second factor succeeds.
            $request->session()->regenerate();
            $user->forceFill(['last_activity_at' => now()])->saveQuietly();

            Inertia::flash('toast', ['type' => 'success', 'message' => __('Verified. Welcome back!')]);

            return redirect()->intended(route('dashboard'));
        }

        $verifiedUser = DB::transaction(function () use ($request): ?User {
            $user = User::query()->lockForUpdate()->findOrFail($request->user()->id);
            if ($user->email_verified_at !== null) {
                return $user;
            }
            if (! $this->otp->verify($user, OtpCode::PURPOSE_EMAIL_VERIFICATION, $request->validated('code'))) {
                return null;
            }
            $user->forceFill(['email_verified_at' => now()])->save();

            return $user;
        });

        if ($verifiedUser === null) {
            return back()->withErrors([
                'code' => 'That code is invalid or has expired. Request a new one if needed.',
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Email verified.')]);

        return $this->postVerificationRedirect($verifiedUser);
    }

    /**
     * Re-send a fresh code for the challenge on this session.
     */
    public function resend(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($this->hasPendingLoginChallenge($request)) {
            $sent = $this->otp->send(
                $user,
                OtpCode::PURPOSE_LOGIN,
                $request->session()->getId(),
            );

            Inertia::flash('toast', $sent
                ? ['type' => 'success', 'message' => __('A new code has been sent to your email.')]
                : ['type' => 'warning', 'message' => $this->resendBlockedMessage($user)]);

            return back();
        }

        if ($user->email_verified_at !== null) {
            return $this->postVerificationRedirect($user);
        }

        $sent = $this->otp->send($user);

        Inertia::flash('toast', $sent
            ? ['type' => 'success', 'message' => __('A new code has been sent to your email.')]
            : ['type' => 'warning', 'message' => $this->resendBlockedMessage($user)]);

        return back();
    }

    /**
     * Log the user out when the on-screen countdown expires, returning them to
     * the correct entry point (login for a session challenge, register for an
     * unverified email).
     */
    public function logoutAndRedirect(Request $request): RedirectResponse
    {
        $loginChallenge = $this->hasPendingLoginChallenge($request);

        if (! $loginChallenge && $request->user()->email_verified_at !== null) {
            return $this->postVerificationRedirect($request->user());
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route($loginChallenge ? 'login' : 'register');
    }

    /**
     * Render the shared challenge screen with a server-trusted expiry.
     */
    private function renderChallenge(Request $request, User $user, string $purpose, string $mode): Response
    {
        $activeOtp = OtpCode::activeForUser($user->id, $purpose, $mode === 'login' ? $request->session()->getId() : null)
            ->select('expires_at')
            ->first();

        $otpExpiresAt = $activeOtp?->expires_at
            ? $activeOtp->expires_at->copy()->timezone('UTC')->toIso8601String()
            : now('UTC')->addSeconds((int) config('otp.expiration_seconds', 300))->toIso8601String();

        return Inertia::render('auth/verify-otp', [
            'email' => $this->maskEmail($user->email),
            'expiresInMinutes' => OtpService::expiresInMinutes(),
            'otpExpiresAt' => $otpExpiresAt,
            'mode' => $mode,
            'cooldownSeconds' => OtpService::resendCooldownSeconds(),
        ]);
    }

    /**
     * Reject verification (and never reveal whether the account exists).
     */
    private function loginFailureMessage(User $user): string
    {
        $remaining = $this->otp->lockoutSecondsRemaining($user, OtpCode::PURPOSE_LOGIN);

        if ($remaining > 0) {
            $minutes = (int) ceil($remaining / 60);

            return "Too many incorrect codes. Try again in {$minutes} minute(s), or sign in again.";
        }

        return 'That code is invalid or has expired. Request a new one if needed.';
    }

    private function resendBlockedMessage(User $user): string
    {
        $remaining = $this->otp->lockoutSecondsRemaining($user, OtpCode::PURPOSE_LOGIN);

        if ($remaining > 0) {
            $minutes = (int) ceil($remaining / 60);

            return "Too many incorrect codes. Try again in {$minutes} minute(s).";
        }

        return 'Please wait a moment before requesting another code.';
    }

    /**
     * @return bool
     */
    private function hasPendingLoginChallenge(Request $request): bool
    {
        if (! config('policies.otp.require_per_session', true)) {
            return false;
        }

        $pending = $request->session()->get('auth.login_otp');

        return is_array($pending)
            && $request->user() !== null
            && (int) ($pending['user_id'] ?? 0) === $request->user()->id;
    }

    /**
     * Where the user lands after their email is verified.
     */
    private function postVerificationRedirect(User $user): RedirectResponse
    {
        return redirect()->route('dashboard');
    }

    /**
     * Mask an email address for display, e.g. j***@example.com.
     */
    private function maskEmail(string $email): string
    {
        [$local, $domain] = explode('@', $email, 2);

        if (strlen($local) <= 1) {
            return '***@'.$domain;
        }

        return $local[0].str_repeat('*', max(strlen($local) - 1, 0)).'@'.$domain;
    }
}
