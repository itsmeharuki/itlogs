<?php

namespace App\Actions\Auth;

use App\Services\Auth\AuthAbuseGuard;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Final step of the login pipeline. Once the visitor is authenticated we
 * regenerate the session (preventing fixation) and wipe any recorded failed
 * attempts so a later typo cannot count against an already-verified user.
 */
class ClearFailedLoginAttempts
{
    public function __construct(private readonly AuthAbuseGuard $abuseGuard)
    {
    }

    /**
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        $response = $next($request);

        if (Auth::check()) {
            if ($request->hasSession()) {
                $request->session()->regenerate();
            }

            $this->abuseGuard->clear($request, 'login');
        }

        return $response;
    }
}
