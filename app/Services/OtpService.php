<?php

namespace App\Services;

use App\Models\OtpCode;
use App\Models\User;
use App\Notifications\OtpVerification;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;

class OtpService
{
    /**
     * Lifetime of a code in minutes.
     */
    public const EXPIRES_IN_MINUTES = 10;

    /**
     * Generate a new code for the given purpose, invalidating any previous
     * active code, and deliver it to the user's email.
     */
    public function send(User $user, string $purpose = OtpCode::PURPOSE_EMAIL_VERIFICATION): void
    {
        // Invalidate any previous active code so only the newest one works.
        OtpCode::where('user_id', $user->id)
            ->where('purpose', $purpose)
            ->whereNull('consumed_at')
            ->update(['consumed_at' => now()]);

        $code = (string) random_int(100000, 999999);

        OtpCode::create([
            'user_id' => $user->id,
            'code' => Hash::make($code),
            'purpose' => $purpose,
            'expires_at' => now()->addMinutes(self::EXPIRES_IN_MINUTES),
        ]);

        Notification::send($user, new OtpVerification($code, self::EXPIRES_IN_MINUTES));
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

            $record->update([
                'attempts' => $attempts,
                // Lock the code after repeated failures to prevent brute force.
                'consumed_at' => $attempts >= OtpCode::MAX_ATTEMPTS ? now() : $record->consumed_at,
            ]);

            return false;
        }

        $record->update(['consumed_at' => now()]);

        return true;
    }
}
