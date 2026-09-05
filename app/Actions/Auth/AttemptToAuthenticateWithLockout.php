<?php

namespace App\Actions\Auth;

use App\Services\Auth\AuthAbuseGuard;
use Illuminate\Contracts\Auth\StatefulGuard;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Fortify;

/**
 * Attempts to authenticate the visitor and, on failure, records the attempt
 * against the device / network fingerprint. Once the configured number of
 * failures is reached the visitor is locked out for the configured duration.
 */
class AttemptToAuthenticateWithLockout
{
    public function __construct(
        private readonly StatefulGuard $guard,
        private readonly AuthAbuseGuard $abuseGuard,
    ) {
    }

    /**
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     *
     * @throws ValidationException
     */
    public function handle(Request $request, $next)
    {
        if ($this->guard->attempt(
            $request->only(Fortify::username(), 'password'),
            $request->boolean('remember')
        )) {
            return $next($request);
        }

        $this->throwFailedAuthenticationException($request);
    }

    /**
     * Record the failed attempt and throw the appropriate error. When this
     * failure triggers the lockout the message tells the visitor to wait.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return void
     *
     * @throws ValidationException
     */
    protected function throwFailedAuthenticationException(Request $request)
    {
        $lockSeconds = $this->abuseGuard->registerFailure($request, 'login');

        if ($lockSeconds > 0) {
            throw ValidationException::withMessages([
                'email' => $this->abuseGuard->lockoutMessage($lockSeconds),
            ]);
        }

        throw ValidationException::withMessages([
            Fortify::username() => [trans('auth.failed')],
        ]);
    }
}
