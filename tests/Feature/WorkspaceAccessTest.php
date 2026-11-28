<?php

use App\Models\User;

dataset('workspace pages', [
    ['farm', 'farm.batches.index'],
    ['farm', 'farm.batches.create'],
    ['farm', 'farm.inventory'],
    ['farm', 'farm.history'],
    ['distributor', 'logistics.index'],
    ['distributor', 'logistics.inventory'],
    ['distributor', 'logistics.history'],
    ['retailer', 'retail.history'],
]);

test('workspace pages require authentication', function (string $role, string $route) {
    $this->get(route($route))->assertRedirect(route('login'));
})->with('workspace pages');

test('workspace pages reject every other role', function (string $role, string $route) {
    foreach (array_diff([User::ROLE_FARM, User::ROLE_LOGISTICS, User::ROLE_RETAIL], [$role]) as $otherRole) {
        $this->actingAs(itlogsUser($otherRole))->get(route($route))->assertForbidden();
    }
})->with('workspace pages');

test('workspace pages require email verification', function (string $role, string $route) {
    $user = User::factory()->withCompleteProfile($role)->unverified()->create();

    $this->actingAs($user)->get(route($route))->assertRedirect(route('verification.notice'));
})->with('workspace pages');

test('workspace pages require a complete business profile', function (string $role, string $route) {
    $user = User::factory()->create(['role' => $role, 'business_name' => null]);

    $this->actingAs($user)->get(route($route))->assertRedirect(route('dashboard'));
})->with('workspace pages');
