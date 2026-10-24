<?php

use App\Models\User;
use App\Notifications\OtpVerification;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register with just an email and password', function () {
    Notification::fake();

    $response = $this->post(route('register.store'), [
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('verification.otp.show', absolute: false));

    $user = User::where('email', 'test@example.com')->first();

    expect($user)->not->toBeNull();
    expect($user->name)->toBeNull();
    expect($user->role)->toBeNull();

    // An OTP was dispatched for email verification.
    Notification::assertSentTo($user, OtpVerification::class);
    Notification::assertSentToTimes($user, OtpVerification::class, 1);
});
