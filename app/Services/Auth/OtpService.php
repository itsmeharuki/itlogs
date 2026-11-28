<?php

namespace App\Services\Auth;

use App\Models\OtpCode;
use App\Models\User;
use App\Notifications\OtpVerification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;

class OtpService
{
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
     * Generate a new code for the given purpose, invalidating any previous
     * active code, and deliver it to the user's email.
     */
    public function send(User $user, string $purpose = OtpCode::PURPOSE_EMAIL_VERIFICATION): void
    {
        $minutes = self::expiresInMinutes();
        $length = self::codeLength();
        $min = (int) str_repeat('1', $length);
        $max = (int) str_repeat('9', $length);
        $code = (string) random_int($min, $max);

        $user = DB::transaction(function () use ($user, $purpose, $code, $minutes): User {
            $current = User::query()->lockForUpdate()->findOrFail($user->id);
            OtpCode::where('user_id', $current->id)
                ->where('purpose', $purpose)
                ->whereNull('consumed_at')
                ->update(['consumed_at' => now()]);

            OtpCode::create([
                'user_id' => $current->id,
                'code' => Hash::make($code),
                'purpose' => $purpose,
                'expires_at' => now()->addMinutes($minutes),
            ]);

            return $current;
        });

        Notification::send($user, new OtpVerification($code, $minutes));
    }

    /**
     * Verify a submitted code against the user's latest active code.
     *
     * Consumes the code on success and locks it after too many failed
     * attempts so a new code must be requested.
     */
    public function verify(User $user, string $purpose, string $submittedCode): bool
    {
        $record = OtpCode::activeForUser($user->id, $purpose)->first();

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

            return false;
        }

        $record->update(['consumed_at' => now()]);

        return true;
    }
}
