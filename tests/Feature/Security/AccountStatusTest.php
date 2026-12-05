<?php

use App\Models\User;

test('a suspended account cannot sign in even with the correct password', function () {
    $user = User::factory()->withCompleteProfile(User::ROLE_RETAIL)->create([
        'password' => 'password',
    ]);
    $user->suspend('Policy check');

    $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('login'));

    $this->assertGuest();
});

test('suspension takes effect on the next protected request', function () {
    $user = itlogsUser(User::ROLE_FARM);
    $user->suspend();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});

test('reactivation restores access and preserves the account data', function () {
    $user = itlogsUser(User::ROLE_FARM);
    $user->suspend('Temporary');
    $user->reactivate();

    expect($user->fresh()->account_status)->toBe(User::STATUS_ACTIVE);
    expect($user->fresh()->suspended_at)->toBeNull();

    $this->actingAs($user)->get(route('farm.batches.index'))->assertOk();
});

test('logout everywhere ends every stored session for the account', function () {
    $user = itlogsUser(User::ROLE_FARM);

    $this->actingAs($user)->post(route('logout.all'))->assertRedirect(route('login'));

    $this->assertGuest();
});
