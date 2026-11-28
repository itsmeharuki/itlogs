<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config()->set('security.register.max_attempts', 3);
    config()->set('security.register.lockout_minutes', 10);
});

test('sign-up submissions are counted and the device locks at the limit', function () {
    foreach (range(1, 3) as $attempt) {
        $this->post(route('register.store'), [
            'email' => 'not-an-email',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertSessionHasErrors();
    }

    $this->assertGuest();
});

test('a locked device cannot register even with valid details', function () {
    foreach (range(1, 3) as $attempt) {
        $this->post(route('register.store'), [
            'email' => 'not-an-email',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);
    }

    $response = $this->post(route('register.store'), [
        'email' => 'fresh@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'privacy_consent' => '1',
    ]);

    $response->assertSessionHasErrors('email');
    $this->assertGuest();
    expect(User::where('email', 'fresh@example.com')->exists())->toBeFalse();
});

test('register screen reports the lockout state once the device is locked', function () {
    foreach (range(1, 3) as $attempt) {
        $this->post(route('register.store'), [
            'email' => 'not-an-email',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);
    }

    $this->get(route('register'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/register')
            ->where('lockout.locked', true)
            ->where('lockout.maxAttempts', 3)
            ->where('lockout.secondsRemaining', fn (int $seconds) => $seconds > 0 && $seconds <= 600));
});
