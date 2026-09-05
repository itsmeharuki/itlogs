<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class SocialAuthService
{
    public const PROVIDERS = ['google'];

    /**
     * Whether the provider credentials are configured.
     */
    public function isConfigured(string $provider): bool
    {
        return $this->isSupported($provider)
            && filled(config("services.{$provider}.client_id"))
            && filled(config("services.{$provider}.client_secret"));
    }

    /**
     * Whether the provider is one of the supported ones.
     */
    public function isSupported(string $provider): bool
    {
        return in_array($provider, self::PROVIDERS, true);
    }

    /**
     * Build the provider authorization URL (Authorization Code flow).
     */
    public function authorizationUrl(string $provider): string
    {
        $this->assertConfigured($provider);

        $state = Str::random(40);
        session(['oauth_state' => $state]);

        $query = http_build_query([
            'client_id' => config("services.{$provider}.client_id"),
            'redirect_uri' => $this->redirectUri($provider),
            'state' => $state,
            'response_type' => 'code',
        ]);

        return "https://accounts.google.com/o/oauth2/v2/auth?{$query}&".http_build_query([
            'scope' => 'openid email profile',
            'prompt' => 'select_account',
        ]);
    }

    /**
     * Exchange the authorization code for the user's profile.
     *
     * @return array{id: string, email: string, name: string, avatar: string|null}
     */
    public function userFromCallback(string $provider, string $code): array
    {
        $this->assertConfigured($provider);

        return $this->googleUser($code);
    }

    /**
     * The registered callback URL for a provider.
     */
    public function redirectUri(string $provider): string
    {
        // Always use the actual request host so the redirect URI matches
        // what Google Cloud Console has registered, regardless of APP_URL.
        $callback = route('oauth.callback', ['provider' => $provider]);

        // If APP_URL is a placeholder, rebuild using the current request host.
        if (str_contains(config('app.url', ''), 'your-domain')) {
            $scheme = request()->secure() ? 'https' : 'http';
            $host = request()->getHost();
            $callback = $scheme.'://'.$host.'/auth/'.$provider.'/callback';
        }

        return $callback;
    }

    /**
     * @return array{id: string, email: string, name: string, avatar: string|null}
     */
    private function googleUser(string $code): array
    {
        $tokenResponse = Http::asForm()->post('https://oauth2.googleapis.com/token', [
            'code' => $code,
            'client_id' => config('services.google.client_id'),
            'client_secret' => config('services.google.client_secret'),
            'redirect_uri' => $this->redirectUri('google'),
            'grant_type' => 'authorization_code',
        ]);

        if (! $tokenResponse->ok()) {
            throw new RuntimeException('Google could not exchange the authorization code.');
        }

        $accessToken = $tokenResponse->json('access_token');

        // Verify the token server-side with Google and fetch the profile.
        $profileResponse = Http::get('https://oauth2.googleapis.com/tokeninfo', [
            'access_token' => $accessToken,
        ]);

        if (! $profileResponse->ok()) {
            throw new RuntimeException('Google profile could not be fetched.');
        }

        $profile = $profileResponse->json();

        if (blank($profile['email'])) {
            throw new RuntimeException('No email address was returned by Google.');
        }

        return [
            'id' => (string) $profile['sub'],
            'email' => (string) $profile['email'],
            'name' => (string) ($profile['name'] ?? $profile['email']),
            'avatar' => $profile['picture'] ?? null,
        ];
    }

    private function assertConfigured(string $provider): void
    {
        if (! $this->isConfigured($provider)) {
            throw new RuntimeException(ucfirst($provider).' sign-in is not configured yet.');
        }
    }
}
