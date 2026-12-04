<?php

use App\Models\OtpCode;
use App\Models\User;
use App\Notifications\OtpVerification;
use App\Services\Auth\OtpService;
use Illuminate\Support\Facades\Notification;

function otpCodeFor(User $user): string
{
    $notification = Notification::sent($user, OtpVerification::class)->first();

    expect($notification)->not->toBeNull('An OTP should have been sent.');

    return $notification->code;
}

test('unverified users can view the otp screen', function () {
    $user = User::factory()->unverified()->create(['name' => null, 'role' => null]);

    $response = $this->actingAs($user)->get(route('verification.otp.show'));

    $response->assertOk();
});

test('verified users skip the otp screen', function () {
    $user = User::factory()->create(['role' => null]);

    $response = $this->actingAs($user)->get(route('verification.otp.show'));

    $response->assertRedirect(route('dashboard', absolute: false));
});

test('users can verify their email with the emailed code', function () {
    Notification::fake();

    $user = User::factory()->unverified()->create(['name' => null, 'role' => null]);
    $this->actingAs($user);

    app(OtpService::class)->send($user);

    $response = $this->post(route('verification.otp.verify'), [
        'code' => otpCodeFor($user),
    ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('dashboard', absolute: false));

    expect($user->fresh()->email_verified_at)->not->toBeNull();
});

test('an invalid otp code is rejected and does not verify the email', function () {
    Notification::fake();

    $user = User::factory()->unverified()->create(['name' => null, 'role' => null]);
    $this->actingAs($user);

    app(OtpService::class)->send($user);

    $response = $this->post(route('verification.otp.verify'), [
        'code' => '000000',
    ]);

    $response->assertSessionHasErrors('code');

    expect($user->fresh()->email_verified_at)->toBeNull();
});

test('an expired code cannot be used', function () {
    Notification::fake();

    $user = User::factory()->unverified()->create(['name' => null, 'role' => null]);
    $this->actingAs($user);

    $otp = app(OtpService::class);
    $otp->send($user);
    $code = otpCodeFor($user);

    // Force the active code past its expiry.
    OtpCode::query()->update(['expires_at' => now()->subMinute()]);

    $response = $this->post(route('verification.otp.verify'), ['code' => $code]);

    $response->assertSessionHasErrors('code');
    expect($user->fresh()->email_verified_at)->toBeNull();
});

test('resend dispatches a fresh code', function () {
    Notification::fake();

    $user = User::factory()->unverified()->create(['name' => null, 'role' => null]);
    $this->actingAs($user);

    $this->post(route('verification.otp.resend'))->assertRedirect();

    Notification::assertSentTo($user, OtpVerification::class);
});

test('an expired verification screen can log out and return to registration', function () {
    $user = User::factory()->unverified()->create();

    $this->actingAs($user)
        ->post(route('verification.otp.expired'))
        ->assertRedirect(route('register'));

    $this->assertGuest();
    expect($user->fresh()->email_verified_at)->toBeNull();
});

test('a stale otp screen cannot log out an already verified user', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('verification.otp.expired'))
        ->assertRedirect(route('dashboard'));

    $this->assertAuthenticatedAs($user);
});

test('unverified users are sent to the otp screen after logging in', function () {
    $user = User::factory()->unverified()->create([
        'name' => null,
        'role' => null,
        'password' => 'password',
    ]);

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect(route('verification.otp.show', absolute: false));
    $this->assertAuthenticatedAs($user);
});

test('verified users must pass a fresh session otp after logging in', function () {
    $user = User::factory()->create(['password' => 'password']);

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect(route('verification.otp.show', absolute: false));
});
