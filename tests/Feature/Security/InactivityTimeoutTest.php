<?php

use App\Models\User;
use Illuminate\Support\Carbon;

afterEach(function () {
    Carbon::setTestNow();
});

test('activity before the three calendar month boundary keeps the session', function () {
    $user = itlogsUser(User::ROLE_FARM);
    $user->forceFill([
        'last_activity_at' => now()->subMonthsNoOverflow(3)->addDay(),
    ])->save();

    $this->actingAs($user)->get(route('farm.batches.index'))->assertOk();
    $this->assertAuthenticatedAs($user);
});

test('the exact three calendar month boundary revokes the session', function () {
    Carbon::setTestNow(now()->startOfSecond());

    $user = itlogsUser(User::ROLE_FARM);
    $user->forceFill([
        'last_activity_at' => now()->copy()->subMonthsNoOverflow(3),
    ])->save();

    $this->actingAs($user)->get(route('dashboard'))->assertRedirect(route('login'));

    $this->assertGuest();
});

test('inactivity beyond the boundary denies protected access without deleting the account', function () {
    Carbon::setTestNow(now()->startOfSecond());

    $user = itlogsUser(User::ROLE_FARM);
    $user->forceFill([
        'last_activity_at' => now()->copy()->subMonthsNoOverflow(3)->subSecond(),
    ])->save();

    $this->actingAs($user)->get(route('dashboard'))->assertRedirect(route('login'));
    $this->assertGuest();

    expect(User::query()->find($user->id))->not->toBeNull();
    expect($user->fresh()->account_status)->toBe(User::STATUS_ACTIVE);
});

test('a qualifying action before expiry resets the inactivity timer', function () {
    $user = itlogsUser(User::ROLE_FARM);
    $user->forceFill([
        'last_activity_at' => now()->subMonthsNoOverflow(2)->subDay(),
    ])->save();

    $this->actingAs($user)->get(route('farm.batches.index'))->assertOk();

    expect($user->fresh()->last_activity_at->greaterThan(now()->subMinute()))->toBeTrue();
});
