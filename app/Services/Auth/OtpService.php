<?php

namespace App\Services\Auth;

use App\Models\OtpCode;
use App\Models\User;
use App\Notifications\OtpVerification;
use Illuminate\Contracts\Cache\Repository as CacheRepository;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;

class OtpService
{
    public function __construct(private readonly CacheRepository $cache) {}

    /**
     * Get the OTP expiration time in minutes from config.
     */
    public static function expiresInMinutes(): int
    {
        return (int) config('otp.expiration_minutes', 10);
    }

    /**
     * Get the maximum verification attempts from config.
     */
    public static function maxAttempts(): int
    {
        return (int) config('otp.max_attempts', 5);
    }

    /**
     * Get the OTP code length from config.
     */
    public static function codeLength(): int
    {
        return (int) config('otp.code_length', 6);
    }

    /**
     * Seconds a user must wait between codes for the same purpose.
     */
    public static function resendCooldownSeconds(): int
    {
        return max(0, (int) config('policies.otp.resend_cooldown_seconds', 60));
    }

    /**
     * Minutes a user is locked out after exhausting the attempt limit.
     */
    public static function lockoutMinutes(): int
    {
        return max(1, (int) config('policies.otp.lockout_minutes', 15));
    }

    /**
     * Seconds left in the temporary OTP lockout for this user/purpose.
     */
    public function lockoutSecondsRemaining(User $user, string $purpose): int
    {
        $until = (int) $this->cache->get($this->lockKey($user, $purpose), 0);

        return max(0, $until - time());
    }

    /**
     * Whether a fresh code may be sent right now (no cooldown, no lockout).
     */
    public function canSend(User $user, string $purpose): bool
    {
        if ($this->lockoutSecondsRemaining($user, $purpose) > 0) {
            return false;
        }

        $cooldown = self::resendCooldownSeconds();

        if ($cooldown === 0) {
            return true;
        }

        $lastSentAt = OtpCode::query()
            ->where('user_id', $user->id)
            ->where('purpose', $purpose)
            ->latest('id')
            ->value('created_at');

        return $lastSentAt === null || now()->diffInSeconds($lastSentAt, true) >= $cooldown;
    }

    /**
     * Generate a new code for the given purpose, invalidating any previous
     * active code, and deliver it to the user's email.
     *
     * Returns false when the cooldown/lockout policy blocks delivery; the
     * caller must not treat that as a successful send.
     */
    public function send(User $user, string $purpose = OtpCode::PURPOSE_EMAIL_VERIFICATION, ?string $sessionId = null, bool $enforceCooldown = true): bool
    {
        if ($enforceCooldown && ! $this->canSend($user, $purpose)) {
            return false;
        }

        $minutes = self::expiresInMinutes();
        $length = self::codeLength();
        $min = (int) str_repeat('1', $length);
        $max = (int) str_repeat('9', $length);
        $code = (string) random_int($min, $max);

        $user = DB::transaction(function () use ($user, $purpose, $code, $minutes, $sessionId): User {
            $current = User::query()->lockForUpdate()->findOrFail($user->id);

            // Invalidate earlier codes for the same challenge. A per-session
            // login code only replaces codes for that session, so signing in
            // on a second device never breaks the first device's challenge.
            OtpCode::where('user_id', $current->id)
                ->where('purpose', $purpose)
                ->whereNull('consumed_at')
                ->when($sessionId !== null, function ($query) use ($sessionId): void {
                    $query->where(function ($inner) use ($sessionId): void {
                        $inner->where('session_id', $sessionId)->orWhereNull('session_id');
                    });
                })
                ->update(['consumed_at' => now()]);

            OtpCode::create([
                'user_id' => $current->id,
                'code' => Hash::make($code),
                'purpose' => $purpose,
                'session_id' => $sessionId,
                'expires_at' => now()->addMinutes($minutes),
            ]);

            return $current;
        });

        Notification::send($user, new OtpVerification($code, $minutes));

        return true;
    }

    /**
     * Verify a submitted code against the user's latest active code.
     *
     * Consumes the code on success. After the configured number of failed
     * attempts the code is invalidated and the user is temporarily locked
     * out so a resend cannot be used to brute-force the code.
     */
    public function verify(User $user, string $purpose, string $submittedCode, ?string $sessionId = null): bool
    {
        if ($this->lockoutSecondsRemaining($user, $purpose) > 0) {
            return false;
        }

        $record = OtpCode::activeForUser($user->id, $purpose, $sessionId)->first();

        if (! $record) {
            return false;
        }

        if (! Hash::check($submittedCode, $record->code)) {
            $attempts = $record->attempts + 1;
            $maxAttempts = self::maxAttempts();

            $record->update([
                'attempts' => $attempts,
                // Lock the code after repeated failures to prevent brute force.
                'consumed_at' => $attempts >= $maxAttempts ? now() : $record->consumed_at,
            ]);

            if ($attempts >= $maxAttempts) {
                $this->cache->put(
                    $this->lockKey($user, $purpose),
                    time() + (self::lockoutMinutes() * 60),
                    now()->addMinutes(self::lockoutMinutes()),
                );
            }

            return false;
        }

        $record->update(['consumed_at' => now()]);

        return true;
    }

    /**
     * Clear the temporary lockout (used by tests and account reactivation).
     */
    public function clearLockout(User $user, string $purpose): void
    {
        $this->cache->forget($this->lockKey($user, $purpose));
    }

    private function lockKey(User $user, string $purpose): string
    {
        return 'otp.lock.'.$user->id.'.'.$purpose;
    }
}
