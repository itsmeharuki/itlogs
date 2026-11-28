<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Auth\SocialAuthService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;
use RuntimeException;

class OAuthController extends Controller
{
    public function __construct(private readonly SocialAuthService $social)
    {
        //
    }

    /**
     * Redirect the user to the provider's authorization screen.
     */
    public function redirect(string $provider): RedirectResponse
    {
        if (! $this->social->isSupported($provider)) {
            abort(404);
        }

        if (! $this->social->isConfigured($provider)) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => ucfirst($provider).' sign-in is not configured yet.',
            ]);

            return redirect()->route('register');
        }

        return redirect()->away($this->social->authorizationUrl($provider));
    }

    /**
     * Handle the provider callback.
     */
    public function callback(Request $request, string $provider): RedirectResponse
    {
        if (! $this->social->isSupported($provider)) {
            abort(404);
        }

        $state = $request->session()->get('oauth_state');
        if (! is_string($state) || ! hash_equals($state, $request->string('state')->value())) {
            abort(419, 'Invalid OAuth state. Please try signing in again.');
        }

        $request->session()->forget('oauth_state');
        $verifier = $request->session()->pull('oauth_verifier');

        if ($request->filled('error')) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Google sign-in was cancelled.',
            ]);

            return redirect()->route('register');
        }

        if (! $this->social->isConfigured($provider) || ! is_string($verifier) || ! $request->filled('code')) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Please restart Google sign-in.']);

            return redirect()->route('register');
        }

        try {
            $profile = $this->social->userFromCallback($provider, $request->string('code')->toString(), $verifier);
            $user = $this->findOrCreateUser($provider, $profile);
        } catch (RuntimeException) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Google sign-in could not be completed. If you have an ItLogs account, use its original sign-in method.']);

            return redirect()->route('register');
        }

        Auth::login($user, true);

        $request->session()->regenerate();

        return redirect()->route($user->hasVerifiedEmail() ? 'dashboard' : 'verification.otp.show');
    }

    /**
     * Match an existing account or create one from the provider profile.
     *
     * @param  array{id: string, email: string, name: string, avatar: string|null, authoritative: bool}  $profile
     */
    private function findOrCreateUser(string $provider, array $profile): User
    {
        $user = User::where('auth_provider', $provider)
            ->where('auth_provider_id', $profile['id'])
            ->first();

        if ($user) {
            return $user;
        }

        if (User::where('email_identity', User::emailIdentity($profile['email']))->exists()) {
            throw new RuntimeException('Email identity already in use.');
        }

        $user = new User([
            'name' => $profile['name'],
            'email' => $profile['email'],
            'password' => Str::password(32),
            'auth_provider' => $provider,
            'auth_provider_id' => $profile['id'],
            'avatar' => $profile['avatar'],
        ]);

        try {
            $user->forceFill(['email_verified_at' => $profile['authoritative'] ? now() : null])->save();
        } catch (UniqueConstraintViolationException) {
            throw new RuntimeException('Account identity already in use.');
        }

        return $user;
    }
}
