<?php

namespace App\Actions\Auth;

use App\Services\Auth\AuthAbuseGuard;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * First step of the login pipeline. If this device / network is currently
 * locked out (too many failed attempts), reject the request before any
 * credentials are even checked.
 */
class EnsureLoginIsNotLocked
{
    public function __construct(private readonly AuthAbuseGuard $abuseGuard)
    {
    }

    /**
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     *
     * @throws ValidationException
     */
    public function handle(Request $request, Closure $next)
    {
        $remainingSeconds = $this->abuseGuard->remainingLockSeconds($request, 'login');

        if ($remainingSeconds > 0) {
            throw ValidationException::withMessages([
                'email' => $this->abuseGuard->lockoutMessage($remainingSeconds),
            ]);
        }

        return $next($request);
    }
}
