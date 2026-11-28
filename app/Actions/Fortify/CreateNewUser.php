<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use App\Services\Auth\AuthAbuseGuard;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * Registration only collects email + password; the name and role are
     * completed later during profile completion.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        // Anti-abuse: every sign-up submission from this device / network is
        // counted before validation so junk / bot traffic cannot probe freely.
        // Once the threshold is hit the visitor is locked out for a while.
        $request = app(Request::class);
        $abuseGuard = app(AuthAbuseGuard::class);
        $lockSeconds = $abuseGuard->registerAttempt($request);

        if ($lockSeconds > 0) {
            throw ValidationException::withMessages([
                'email' => $abuseGuard->lockoutMessage($lockSeconds),
            ]);
        }

        Validator::make($input, [
            'email' => $this->emailRules(),
            'password' => $this->passwordRules(),
            'privacy_consent' => ['accepted'],
        ])->validate();

        $user = new User([
            'name' => null,
            'email' => $input['email'],
            'password' => $input['password'],
            'role' => null,
        ]);
        try {
            $user->forceFill(['privacy_consented_at' => now()])->save();
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['email' => __('This email is already associated with an account.')]);
        }

        return $user;
    }
}
