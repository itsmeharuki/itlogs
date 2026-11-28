<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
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
        $verifier = Str::random(64);
        session(['oauth_state' => $state, 'oauth_verifier' => $verifier]);

        $query = http_build_query([
            'client_id' => config("services.{$provider}.client_id"),
            'redirect_uri' => $this->redirectUri($provider),
            'state' => $state,
            'response_type' => 'code',
            'code_challenge' => rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '='),
            'code_challenge_method' => 'S256',
        ]);

        return "https://accounts.google.com/o/oauth2/v2/auth?{$query}&".http_build_query([
            'scope' => 'openid email profile',
            'prompt' => 'select_account',
        ]);
    }

    /**
     * Exchange the authorization code for the user's profile.
     *
     * @return array{id: string, email: string, name: string, avatar: string|null, authoritative: bool}
     */
    public function userFromCallback(string $provider, string $code, string $verifier): array
    {
        $this->assertConfigured($provider);

        return $this->googleUser($code, $verifier);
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
     * @return array{id: string, email: string, name: string, avatar: string|null, authoritative: bool}
     */
    private function googleUser(string $code, string $verifier): array
    {
        $tokenResponse = Http::timeout(10)->asForm()->post('https://oauth2.googleapis.com/token', [
            'code' => $code,
            'client_id' => config('services.google.client_id'),
            'client_secret' => config('services.google.client_secret'),
            'redirect_uri' => $this->redirectUri('google'),
            'grant_type' => 'authorization_code',
            'code_verifier' => $verifier,
        ]);

        if (! $tokenResponse->ok()) {
            throw new RuntimeException('Google could not exchange the authorization code.');
        }

        $accessToken = $tokenResponse->json('access_token');

        if (! is_string($accessToken) || $accessToken === '') {
            throw new RuntimeException('Google did not return an access token.');
        }

        $profileResponse = Http::timeout(10)->withToken($accessToken)
            ->get('https://openidconnect.googleapis.com/v1/userinfo');

        if (! $profileResponse->ok()) {
            throw new RuntimeException('Google profile could not be fetched.');
        }

        $profile = $profileResponse->json();

        if (! is_array($profile) || ($profile['email_verified'] ?? false) !== true ||
            Validator::make($profile, ['sub' => ['required', 'string', 'max:255'], 'email' => ['required', 'string', 'email', 'max:255']])->fails()) {
            throw new RuntimeException('Google did not return a verified email identity.');
        }

        $email = (string) $profile['email'];
        $domain = strtolower(substr(strrchr($email, '@') ?: '', 1));
        $hostedDomain = $profile['hd'] ?? null;

        return [
            'id' => (string) $profile['sub'],
            'email' => $email,
            'name' => is_string($profile['name'] ?? null) ? mb_substr($profile['name'], 0, 255) : $email,
            'avatar' => is_string($profile['picture'] ?? null) && str_starts_with($profile['picture'], 'https://') && strlen($profile['picture']) <= 500
                ? $profile['picture'] : null,
            'authoritative' => in_array($domain, ['gmail.com', 'googlemail.com'], true)
                || (is_string($hostedDomain) && strtolower($hostedDomain) === $domain),
        ];
    }

    private function assertConfigured(string $provider): void
    {
        if (! $this->isConfigured($provider)) {
            throw new RuntimeException(ucfirst($provider).' sign-in is not configured yet.');
        }
    }
}
