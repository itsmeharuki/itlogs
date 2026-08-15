<?php

use App\Models\User;
use Illuminate\Support\Facades\Auth;

test('remember me cookie uses the configured lifetime in days', function () {
    $days = 30;
    config(['auth.guards.web.remember' => $days * 1440]);

    $user = User::factory()->create(['password' => 'password']);

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
        'remember' => 'on',
    ]);

    $response->assertRedirect();

    $cookieName = Auth::guard('web')->getRecallerName();
    $cookie = collect($response->headers->getCookies())
        ->first(fn ($c) => $c->getName() === $cookieName);

    expect($cookie)->not->toBeNull('The remember me cookie should be set.');

    $expectedExpiry = now()->addDays($days)->timestamp;
    $actualExpiry = $cookie->getExpiresTime();

    expect($actualExpiry)->toBeBetween($expectedExpiry - 120, $expectedExpiry + 120);
});

test('no remember cookie is set when remember me is unchecked', function () {
    $user = User::factory()->create(['password' => 'password']);

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect();

    $cookieName = Auth::guard('web')->getRecallerName();

    expect(collect($response->headers->getCookies())
        ->contains(fn ($c) => $c->getName() === $cookieName))->toBeFalse();
});
