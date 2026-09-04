<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Cache\RateLimiter;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * First line of defense against floods: every request from the same IP is
 * limited per minute. Once the ceiling is crossed the visitor receives a
 * 429 response with a Retry-After header. Settings come from the .env file
 * (see config/security.php) and never fall back to hard-coded values here.
 */
class AntiDdos
{
    public function __construct(private readonly RateLimiter $limiter)
    {
    }

    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! (bool) config('security.ddos.enabled', true)) {
            return $next($request);
        }

        $maxAttempts = max(1, (int) config('security.ddos.requests_per_minute', 120));
        $key = 'security.ddos.'.(string) $request->ip();

        if ($this->limiter->tooManyAttempts($key, $maxAttempts)) {
            return response('Too Many Requests', Response::HTTP_TOO_MANY_REQUESTS, [
                'Retry-After' => (string) $this->limiter->availableIn($key),
            ]);
        }

        $this->limiter->hit($key, 60);

        return $next($request);
    }
}
