<?php

use App\Models\User;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config()->set('security.login.max_attempts', 3);
    config()->set('security.login.lockout_minutes', 10);
});

test('the device is locked after three failed login attempts', function () {
    $user = User::factory()->create();

    foreach (range(1, 3) as $attempt) {
        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');
    }

    $this->assertGuest();
});

test('a locked device cannot log in even with valid credentials', function () {
    $user = User::factory()->create();

    foreach (range(1, 3) as $attempt) {
        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);
    }

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertSessionHasErrors('email');
    $this->assertGuest();
});

test('login screen reports the lockout state once the device is locked', function () {
    $user = User::factory()->create();

    foreach (range(1, 3) as $attempt) {
        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);
    }

    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
            ->where('lockout.locked', true)
            ->where('lockout.maxAttempts', 3)
            ->where('lockout.secondsRemaining', fn (int $seconds) => $seconds > 0 && $seconds <= 600));
});

test('a successful login resets the failed attempt counter', function () {
    Notification::fake();
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('email');

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('verification.otp.show'));

    $this->assertAuthenticated();

    $this->post(route('logout'));

    // Two more failures are not enough to trigger the lock again.
    foreach (range(1, 2) as $attempt) {
        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');
    }

    $this->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page->where('lockout.locked', false));
});
