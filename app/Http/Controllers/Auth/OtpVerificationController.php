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
     */
    public function show(Request $request): RedirectResponse|Response
    {
        $user = $request->user();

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

        // Always provide a valid ISO timestamp — fallback to now + config seconds.
        $otpExpiresAt = $activeOtp?->expires_at
            ? $activeOtp->expires_at->copy()->timezone('UTC')->toIso8601String()
            : now('UTC')->addSeconds((int) config('otp.expiration_seconds', 60))->toIso8601String();

        return Inertia::render('auth/verify-otp', [
            'email' => $this->maskEmail($user->email),
            'expiresInMinutes' => OtpService::expiresInMinutes(),
            'otpExpiresAt' => $otpExpiresAt,
        ]);
    }

    /**
     * Verify the submitted code and complete email verification.
     */
    public function verify(VerifyOtpRequest $request): RedirectResponse
    {
        $user = DB::transaction(function () use ($request): ?User {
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
        if ($user === null) {
            return back()->withErrors([
                'code' => 'That code is invalid or has expired. Request a new one if needed.',
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Email verified.')]);

        return $this->postVerificationRedirect($user);
    }

    /**
     * Re-send a fresh code to the user's email.
     */
    public function resend(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->email_verified_at !== null) {
            return $this->postVerificationRedirect($user);
        }

        $this->otp->send($user);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('A new code has been sent to your email.')]);

        return back();
    }

    /**
     * Log the user out and redirect to register — used when the OTP countdown
     * expires so the user is no longer trapped on the verification page.
     */
    public function logoutAndRedirect(Request $request): RedirectResponse
    {
        if ($request->user()->email_verified_at !== null) {
            return $this->postVerificationRedirect($request->user());
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('register');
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
