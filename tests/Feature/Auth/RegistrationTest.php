<?php

use App\Models\User;
use App\Notifications\OtpVerification;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register with email and password after giving consent', function () {
    Notification::fake();

    $response = $this->post(route('register.store'), [
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'privacy_consent' => '1',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('verification.otp.show', absolute: false));

    $user = User::where('email', 'test@example.com')->first();

    expect($user)->not->toBeNull();
    expect($user->name)->toBeNull();
    expect($user->role)->toBeNull();
    expect($user->privacy_consented_at)->not->toBeNull();

    // An OTP was dispatched for email verification.
    Notification::assertSentTo($user, OtpVerification::class);
    Notification::assertSentToTimes($user, OtpVerification::class, 1);
});

test('registration without privacy consent stores no account', function () {
    $this->post(route('register.store'), [
        'email' => 'no-consent@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertSessionHasErrors('privacy_consent');

    $this->assertGuest();
    $this->assertDatabaseMissing('users', ['email' => 'no-consent@example.com']);
});

test('a registered email identity cannot sign up again', function (string $duplicate) {
    User::factory()->create(['email' => 'sample.account@gmail.com']);

    $this->post(route('register.store'), [
        'email' => $duplicate,
        'password' => 'password',
        'password_confirmation' => 'password',
        'privacy_consent' => '1',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
    $this->assertDatabaseCount('users', 1);
})->with(['sample.account@gmail.com', 'SAMPLEACCOUNT@gmail.com', 'sampleaccount+label@gmail.com', 'sampleaccount@googlemail.com']);

test('the database enforces uniqueness for an email identity', function () {
    User::factory()->create(['email' => 'sample.account@gmail.com']);

    expect(fn () => User::factory()->create(['email' => 'sampleaccount@gmail.com']))
        ->toThrow(UniqueConstraintViolationException::class);
});

test('custom domains retain significant dots and tags', function () {
    expect(User::emailIdentity('a.b@example.test'))->not->toBe(User::emailIdentity('ab@example.test'))
        ->and(User::emailIdentity('ab+tag@example.test'))->not->toBe(User::emailIdentity('ab@example.test'));
});
