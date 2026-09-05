<?php

namespace App\Services\Auth;

use Illuminate\Contracts\Cache\Repository;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Server-side anti-abuse guard for the auth pages.
 *
 * Failed login attempts (and sign-up submissions) are counted per visitor
 * fingerprint. Once the configured threshold is reached the visitor is locked
 * out for a configurable number of minutes — both server-side and in the UI.
 *
 * The fingerprint defaults to the raw visitor IP ("device / network address")
 * so switching emails, usernames or accounts cannot bypass the lock.
 */
class AuthAbuseGuard
{
    public function __construct(private readonly Repository $cache)
    {
    }

    /**
     * Fingerprint for the current visitor.
     */
    public function fingerprint(Request $request, string $scope): string
    {
        $parts = [$scope, (string) $request->ip()];

        if (config('security.lock_key_include_user_agent', false)) {
            $parts[] = Str::lower(Str::squish((string) $request->userAgent()));
        }

        return hash('sha256', implode('|', $parts));
    }

    /**
     * Attempt counter cache key.
     */
    protected function attemptsKey(Request $request, string $scope): string
    {
        return 'security.abuse.'.$this->fingerprint($request, $scope).'.attempts';
    }

    /**
     * Lock expiry cache key (stores an absolute unix timestamp).
     */
    protected function lockKey(Request $request, string $scope): string
    {
        return 'security.abuse.'.$this->fingerprint($request, $scope).'.locked_until';
    }

    /**
     * Number of failed attempts currently recorded.
     */
    public function failedAttempts(Request $request, string $scope): int
    {
        return (int) $this->cache->get($this->attemptsKey($request, $scope), 0);
    }

    /**
     * Attempts that are still allowed before the lock triggers.
     */
    public function attemptsRemaining(Request $request, string $scope): int
    {
        return max(0, $this->maxAttempts($scope) - $this->failedAttempts($request, $scope));
    }

    /**
     * Configured maximum number of attempts for the given scope.
     */
    public function maxAttempts(string $scope): int
    {
        return (int) config("security.{$scope}.max_attempts", 3);
    }

    /**
     * Whether the visitor is currently locked out for the given scope.
     */
    public function isLocked(Request $request, string $scope): bool
    {
        return $this->remainingLockSeconds($request, $scope) > 0;
    }

    /**
     * Seconds left in the current lockout (0 when not locked).
     */
    public function remainingLockSeconds(Request $request, string $scope): int
    {
        $lockedUntil = (int) $this->cache->get($this->lockKey($request, $scope), 0);

        return max(0, $lockedUntil - time());
    }

    /**
     * Absolute unix timestamp when the current lockout expires (0 = none).
     */
    public function lockExpiresAt(Request $request, string $scope): int
    {
        return (int) $this->cache->get($this->lockKey($request, $scope), 0);
    }

    /**
     * Human friendly "please wait" message for a lockout.
     */
    public function lockoutMessage(int $remainingSeconds): string
    {
        $minutes = (int) ceil($remainingSeconds / 60);

        if ($minutes < 1) {
            $suffix = $remainingSeconds === 1 ? 'second' : 'seconds';

            return "Too many attempts. Please try again in {$remainingSeconds} {$suffix}.";
        }

        $suffix = $minutes === 1 ? 'minute' : 'minutes';

        return "Too many attempts. Please try again in {$minutes} {$suffix}.";
    }

    /**
     * Record one failed attempt. Returns the seconds left in the lockout once
     * the threshold is reached (0 otherwise).
     */
    public function registerFailure(Request $request, string $scope): int
    {
        // Do not let attempts accumulate while already locked.
        if ($this->remainingLockSeconds($request, $scope) > 0) {
            return $this->remainingLockSeconds($request, $scope);
        }

        $key = $this->attemptsKey($request, $scope);
        $attempts = (int) $this->cache->get($key, 0) + 1;

        // Failures must happen within a rolling window, otherwise an isolated
        // mistake from months ago would keep counting towards a future lock.
        $windowMinutes = (int) config("security.{$scope}.attempt_window_minutes", config("security.{$scope}.lockout_minutes", 10));
        $this->cache->put($key, $attempts, now()->addMinutes($windowMinutes));

        if ($attempts < $this->maxAttempts($scope)) {
            return 0;
        }

        return $this->lock($request, $scope);
    }

    /**
     * Count a sign-up submission attempt (registration abuse). Mirrors
     * registerFailure but is invoked for every POST to /register.
     */
    public function registerAttempt(Request $request): int
    {
        if ($this->remainingLockSeconds($request, 'register') > 0) {
            return $this->remainingLockSeconds($request, 'register');
        }

        $key = $this->attemptsKey($request, 'register');
        $attempts = (int) $this->cache->get($key, 0) + 1;

        $windowMinutes = (int) config('security.register.attempt_window_minutes', config('security.register.lockout_minutes', 10));
        $this->cache->put($key, $attempts, now()->addMinutes($windowMinutes));

        if ($attempts < $this->maxAttempts('register')) {
            return 0;
        }

        return $this->lock($request, 'register');
    }

    /**
     * Activate the lockout and reset the attempt counter so the visitor gets
     * a fresh set of attempts after the lock expires.
     */
    protected function lock(Request $request, string $scope): int
    {
        $minutes = (int) config("security.{$scope}.lockout_minutes", 10);
        $expiresAt = time() + ($minutes * 60);

        $this->cache->put($this->lockKey($request, $scope), $expiresAt, now()->addMinutes($minutes));
        $this->cache->forget($this->attemptsKey($request, $scope));

        return $minutes * 60;
    }

    /**
     * Remove all counters for this visitor (e.g. after a successful login).
     */
    public function clear(Request $request, string $scope): void
    {
        $this->cache->forget($this->attemptsKey($request, $scope));
        $this->cache->forget($this->lockKey($request, $scope));
    }
}
