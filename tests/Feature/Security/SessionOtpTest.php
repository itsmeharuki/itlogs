<?php

use App\Models\OtpCode;
use App\Models\User;
use App\Notifications\OtpVerification;
use App\Services\Auth\OtpService;
use Illuminate\Support\Facades\Notification;

function sessionOtpCodeFor(User $user): string
{
    $notification = Notification::sent($user, OtpVerification::class)->last();

    expect($notification)->not->toBeNull('A session OTP should have been sent.');

    return $notification->code;
}

test('a password login requires a fresh session otp before protected pages are reachable', function () {
    Notification::fake();

    $user = User::factory()->withCompleteProfile(User::ROLE_FARM)->create(['password' => 'password']);

    $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('verification.otp.show'));

    $this->withCookie(config('session.cookie'), session()->getId());
    $this->assertAuthenticatedAs($user);

    // Direct URLs and refreshes are blocked, not just the dashboard link.
    $this->get(route('dashboard'))->assertRedirect(route('verification.otp.show'));
    $this->get(route('farm.batches.index'))->assertRedirect(route('verification.otp.show'));

    $this->post(route('verification.otp.verify'), ['code' => '000000'])
        ->assertSessionHasErrors('code');

    $this->get(route('dashboard'))->assertRedirect(route('verification.otp.show'));

    $this->post(route('verification.otp.verify'), ['code' => sessionOtpCodeFor($user)])
        ->assertRedirect(route('dashboard'))
        ->assertSessionHasNoErrors()
        ->assertSessionMissing('auth.login_otp');
    $this->withCookie(config('session.cookie'), session()->getId());

    $this->get(route('dashboard'))->assertRedirect(route('farm.batches.index'));
    $this->get(route('farm.batches.index'))->assertOk();
});

test('the registration email code cannot be used as a session code', function () {
    Notification::fake();

    $user = User::factory()->withCompleteProfile(User::ROLE_FARM)->create(['password' => 'password']);

    app(OtpService::class)->send($user, OtpCode::PURPOSE_EMAIL_VERIFICATION);
    $emailCode = sessionOtpCodeFor($user);

    $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('verification.otp.show'));

    $this->withCookie(config('session.cookie'), session()->getId());
    $this->post(route('verification.otp.verify'), ['code' => $emailCode])
        ->assertSessionHasErrors('code');

    $this->get(route('dashboard'))->assertRedirect(route('verification.otp.show'));
});

test('resend is blocked by the cooldown and works again afterwards', function () {
    Notification::fake();

    $user = User::factory()->withCompleteProfile(User::ROLE_FARM)->create(['password' => 'password']);

    $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->withCookie(config('session.cookie'), session()->getId());
    config(['policies.otp.resend_cooldown_seconds' => 60]);

    $this->post(route('verification.otp.resend'))->assertRedirect();
    Notification::assertCount(1);

    $this->travel(61)->seconds();

    $this->post(route('verification.otp.resend'))->assertRedirect();
    Notification::assertCount(2);
});

test('repeated incorrect codes trigger a temporary lockout', function () {
    Notification::fake();

    $user = User::factory()->withCompleteProfile(User::ROLE_FARM)->create(['password' => 'password']);

    $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->withCookie(config('session.cookie'), session()->getId());
    $code = sessionOtpCodeFor($user);
    $wrongCode = $code === '111111' ? '222222' : '111111';

    for ($attempt = 0; $attempt < OtpService::maxAttempts(); $attempt++) {
        $this->post(route('verification.otp.verify'), ['code' => $wrongCode])
            ->assertSessionHasErrors('code');
    }

    expect(app(OtpService::class)->lockoutSecondsRemaining($user, OtpCode::PURPOSE_LOGIN))
        ->toBeGreaterThan(0);

    // Even the correct code is refused while the lockout is active.
    $this->post(route('verification.otp.verify'), ['code' => $code])
        ->assertSessionHasErrors('code');

    $this->get(route('dashboard'))->assertRedirect(route('verification.otp.show'));
});
