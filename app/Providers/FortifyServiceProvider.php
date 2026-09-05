<?php

namespace App\Providers;

use App\Actions\Auth\AttemptToAuthenticateWithLockout;
use App\Actions\Auth\ClearFailedLoginAttempts;
use App\Actions\Auth\EnsureLoginIsNotLocked;
use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Http\Responses\LoginResponse;
use App\Http\Responses\RegisterResponse;
use App\Services\Auth\AuthAbuseGuard;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Route successful registrations to the OTP verification screen.
        $this->app->singleton(
            \Laravel\Fortify\Contracts\RegisterResponse::class,
            RegisterResponse::class
        );

        // Send unverified users back to the OTP screen after login.
        $this->app->singleton(
            \Laravel\Fortify\Contracts\LoginResponse::class,
            LoginResponse::class
        );
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureActions();
        $this->configureViews();
        $this->configureRateLimiting();
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
        Fortify::createUsersUsing(CreateNewUser::class);

        // Custom login pipeline: reject locked-out visitors before touching the
        // credentials, record failures against the device / network fingerprint,
        // and wipe the counters once authentication succeeds.
        Fortify::authenticateThrough(function (Request $request) {
            return [
                EnsureLoginIsNotLocked::class,
                AttemptToAuthenticateWithLockout::class,
                ClearFailedLoginAttempts::class,
            ];
        });
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(function (Request $request) {
            return Inertia::render('auth/login', [
                'canResetPassword' => Features::enabled(Features::resetPasswords()),
                'status' => $request->session()->get('status'),
                'lockout' => $this->lockoutState($request, 'login'),
            ]);
        });

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(fn (Request $request) => Inertia::render('auth/register', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
            'lockout' => $this->lockoutState($request, 'register'),
        ]));

    }

    /**
     * Lockout state shared with an auth page so the UI can disable the form
     * and show a live countdown.
     *
     * @return array{locked: bool, secondsRemaining: int, maxAttempts: int}
     */
    private function lockoutState(Request $request, string $scope): array
    {
        $guard = app(AuthAbuseGuard::class);

        return [
            'locked' => $guard->isLocked($request, $scope),
            'secondsRemaining' => $guard->remainingLockSeconds($request, $scope),
            'maxAttempts' => $guard->maxAttempts($scope),
        ];
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {

        RateLimiter::for('login', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());

            return Limit::perMinute(5)->by($throttleKey);
        });

    }
}
