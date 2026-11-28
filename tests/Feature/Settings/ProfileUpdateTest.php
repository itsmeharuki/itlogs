<?php

use App\Models\OtpCode;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

test('profile page is displayed', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
});

test('profile information can be updated', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->name)->toBe('Test User');
    expect($user->email)->toBe('test@example.com');
    expect($user->email_verified_at)->toBeNull();
});

test('profile picture can be uploaded and stored', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
            'avatar' => UploadedFile::fake()->image('photo.jpg', 120, 120),
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $avatar = $user->refresh()->avatar;

    expect($avatar)->not->toBeNull();
    expect(Storage::disk('public')->exists($avatar))->toBeTrue();
});

test('settings prevents claiming another account email identity and does not change role', function () {
    User::factory()->create(['email' => 'sample.account@gmail.com']);
    $user = User::factory()->withCompleteProfile(User::ROLE_RETAIL)->create();
    $this->actingAs($user)->patch(route('profile.update'), [
        'name' => $user->name, 'email' => 'sampleaccount+label@gmail.com',
    ])->assertSessionHasErrors('email');

    $this->patch(route('profile.update'), [
        'name' => $user->name, 'email' => $user->email, 'role' => User::ROLE_FARM,
    ])->assertSessionHasNoErrors();

    expect($user->fresh()->email)->toBe($user->email)
        ->and($user->fresh()->role)->toBe(User::ROLE_RETAIL);
});

test('an email change invalidates codes sent to the old address', function () {
    $user = User::factory()->withCompleteProfile()->create();
    OtpCode::create([
        'user_id' => $user->id, 'code' => Hash::make('123456'),
        'purpose' => OtpCode::PURPOSE_EMAIL_VERIFICATION, 'expires_at' => now()->addMinute(),
    ]);
    $this->actingAs($user)->patch(route('profile.update'), [
        'name' => $user->name, 'email' => 'replacement@example.test',
    ])->assertSessionHasNoErrors();
    $this->post(route('verification.otp.verify'), ['code' => '123456'])->assertSessionHasErrors('code');
    expect($user->fresh()->email_verified_at)->toBeNull();
});

test('profile picture rejects non-image uploads', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'avatar' => UploadedFile::fake()->create('notes.txt', 10),
        ]);

    $response->assertSessionHasErrors('avatar');
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('user can delete their account', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $response = $this
        ->actingAs($user)
        ->delete(route('profile.destroy'), [
            'password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('home'));

    $this->assertGuest();
    expect($user->fresh())->toBeNull();
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->delete(route('profile.destroy'), [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect(route('profile.edit'));

    expect($user->fresh())->not->toBeNull();
});
