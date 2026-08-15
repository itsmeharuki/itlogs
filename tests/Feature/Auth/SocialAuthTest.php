<?php

use App\Services\SocialAuthService;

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
        'services.facebook.client_id' => null,
        'services.facebook.client_secret' => null,
    ]);

    session(['oauth_state' => 'valid-state']);

    $this->get(route('oauth.callback', [
        'provider' => 'facebook',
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
        ->toContain('redirect_uri='.rawurlencode(route('oauth.callback', ['provider' => 'google'])));
});
