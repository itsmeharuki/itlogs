<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('the system policies page shows the enforced configuration', function () {
    $this->actingAs(itlogsUser(User::ROLE_FARM))
        ->get(route('system-policies'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('system-policies')
            ->where('policies.inactivity.months', 3)
            ->where('policies.inactivity.deletes_account', false)
            ->where('policies.otp.require_per_session', true)
            ->where('policies.otp.length', 6)
            ->where('policies.otp.max_attempts', 5)
            ->where('policies.sessions.logout_all_available', true)
            ->has('policies.inventory.reasons.damaged'));
});

test('the system policies page reflects configuration changes', function () {
    config([
        'policies.otp.max_attempts' => 4,
        'policies.inactivity.months' => 2,
    ]);

    $this->actingAs(itlogsUser(User::ROLE_FARM))
        ->get(route('system-policies'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('policies.otp.max_attempts', 4)
            ->where('policies.inactivity.months', 2));
});

test('guests cannot view system policies', function () {
    $this->get(route('system-policies'))->assertRedirect(route('login'));
});

test('every workspace role can read the policies page', function (string $role) {
    $this->actingAs(itlogsUser($role))
        ->get(route('system-policies'))
        ->assertOk();
})->with([
    User::ROLE_FARM,
    User::ROLE_LOGISTICS,
    User::ROLE_RETAIL,
]);
