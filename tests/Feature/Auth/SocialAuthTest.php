<?php

use App\Models\User;
use App\Services\Auth\SocialAuthService;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

test('unsupported social providers return 404', function () {
    $this->get(route('oauth.redirect', ['provider' => 'github']))
        ->assertNotFound();

    $this->get(route('oauth.callback', ['provider' => 'github']))
        ->assertNotFound();
});

test('social redirect bounces back with a notice when the provider is not configured', function () {
    config([
        'services.google.client_id' => null,
        'services.google.client_secret' => null,
    ]);

    $this->get(route('oauth.redirect', ['provider' => 'google']))
        ->assertRedirect(route('register', absolute: false));
});

test('social callback with a mismatched state is rejected', function () {
    session(['oauth_state' => 'expected-state']);

    $this->get(route('oauth.callback', [
        'provider' => 'google',
        'state' => 'bad-state',
        'code' => 'abc',
    ]))->assertStatus(419);
});

test('social callback bounces back when the provider is not configured', function () {
    config([
        'services.google.client_id' => null,
        'services.google.client_secret' => null,
    ]);

    session(['oauth_state' => 'valid-state']);

    $this->get(route('oauth.callback', [
        'provider' => 'google',
        'state' => 'valid-state',
        'code' => 'abc',
    ]))->assertRedirect(route('register', absolute: false));
});

test('configured providers build an authorization url', function () {
    config([
        'services.google.client_id' => 'google-id',
        'services.google.client_secret' => 'google-secret',
    ]);

    $service = app(SocialAuthService::class);

    expect($service->isConfigured('google'))->toBeTrue();
    expect($service->authorizationUrl('google'))
        ->toContain('https://accounts.google.com/o/oauth2/v2/auth')
        ->toContain('client_id=google-id')
        ->toContain('code_challenge_method=S256')
        ->toContain('redirect_uri='.rawurlencode(route('oauth.callback', ['provider' => 'google'])));
});

function googleIdentityFixture(string $email, string $subject, bool $verified = true): void
{
    config(['services.google.client_id' => 'test-id', 'services.google.client_secret' => 'test-secret']);
    session(['oauth_state' => 'test-state', 'oauth_verifier' => 'test-verifier']);
    Http::fake([
        'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'test-token']),
        'https://openidconnect.googleapis.com/v1/userinfo' => Http::response([
            'sub' => $subject, 'email' => $email, 'email_verified' => $verified,
        ]),
    ]);
}

test('Google cannot automatically link an existing email account', function () {
    $existing = User::factory()->create(['email' => 'sample.account@gmail.com']);
    googleIdentityFixture('sampleaccount@gmail.com', 'different-subject');

    $this->get(route('oauth.callback', ['provider' => 'google', 'state' => 'test-state', 'code' => 'test-code']))
        ->assertRedirect(route('register'));

    $this->assertGuest();
    $this->assertDatabaseCount('users', 1);
    expect($existing->fresh()->auth_provider_id)->toBeNull();
    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://oauth2.googleapis.com/token' && $request['code_verifier'] === 'test-verifier');
    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://openidconnect.googleapis.com/v1/userinfo' && $request->hasHeader('Authorization', 'Bearer test-token'));
});

test('linked Google accounts continue to sign in by provider subject', function () {
    $user = User::factory()->create([
        'email' => 'previous@gmail.com', 'auth_provider' => 'google', 'auth_provider_id' => 'known-subject',
    ]);
    googleIdentityFixture('updated@gmail.com', 'known-subject');
    $this->get(route('oauth.callback', ['provider' => 'google', 'state' => 'test-state', 'code' => 'test-code']))
        ->assertRedirect(route('dashboard'));

    $this->assertAuthenticatedAs($user);
    $this->assertDatabaseCount('users', 1);
});

test('Google rejects unverified email and requires ItLogs verification for external addresses', function (bool $verified) {
    googleIdentityFixture('account@example.test', 'new-subject', $verified);
    $this->get(route('oauth.callback', ['provider' => 'google', 'state' => 'test-state', 'code' => 'test-code']))
        ->assertRedirect(route($verified ? 'verification.otp.show' : 'register'));

    $this->assertDatabaseCount('users', $verified ? 1 : 0);
    if ($verified) {
        expect(User::query()->sole()->email_verified_at)->toBeNull();
    } else {
        $this->assertGuest();
    }
})->with([true, false]);
