<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Auth\SocialAuthService;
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

        if ($request->string('state')->value() !== session('oauth_state')) {
            abort(419, 'Invalid OAuth state. Please try signing in again.');
        }

        $request->session()->forget('oauth_state');

        if ($request->filled('error')) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => $request->string('error_description')->value() ?: 'Sign-in was cancelled.',
            ]);

            return redirect()->route('register');
        }

        try {
            $profile = $this->social->userFromCallback($provider, $request->string('code')->toString());
        } catch (RuntimeException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return redirect()->route('register');
        }

        $user = $this->findOrCreateUser($provider, $profile);

        Auth::login($user, true);

        $request->session()->regenerate();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('You are signed in.')]);

        // Google OAuth users skip OTP — go straight to the dashboard.
        // If their profile is incomplete, the dashboard will show the
        // CompleteProfileModal automatically.
        return redirect()->route('dashboard');
    }

    /**
     * Match an existing account or create one from the provider profile.
     *
     * @param  array{id: string, email: string, name: string, avatar: string|null}  $profile
     */
    private function findOrCreateUser(string $provider, array $profile): User
    {
        $user = User::where('auth_provider', $provider)
            ->where('auth_provider_id', $profile['id'])
            ->first();

        if ($user) {
            // Ensure Google OAuth users always have a verified email.
            if ($user->email_verified_at === null) {
                $user->forceFill(['email_verified_at' => now()])->save();
            }

            return $user;
        }

        // Fall back to a matching email so an existing account can be linked.
        $user = User::where('email', $profile['email'])->first();

        if ($user) {
            $user->forceFill([
                'auth_provider' => $provider,
                'auth_provider_id' => $profile['id'],
                'avatar' => $profile['avatar'],
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();

            return $user;
        }

        // Create the user first (email_verified_at is not mass-assignable).
        $user = User::create([
            'name' => $profile['name'],
            'email' => $profile['email'],
            'password' => Str::password(32),
            'auth_provider' => $provider,
            'auth_provider_id' => $profile['id'],
            'avatar' => $profile['avatar'],
        ]);

        // Google-verified emails are trusted — mark as verified immediately
        // so the user goes straight to profile completion (no OTP needed).
        $user->forceFill(['email_verified_at' => now()])->save();

        return $user;
    }
}
