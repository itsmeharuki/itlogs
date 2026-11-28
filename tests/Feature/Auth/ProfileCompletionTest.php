<?php

use App\Models\User;

test('profile completion store accepts valid data', function () {
    $user = User::factory()->create(['name' => null, 'role' => null]);

    $response = $this->actingAs($user)->post(route('profile.complete.store'), [
        'name' => 'Juan Dela Cruz',
        'role' => User::ROLE_FARM,
        'region' => 'Cagayan Valley',
        'city' => 'Solano',
        'province' => 'Nueva Vizcaya',
        'barangay' => 'Bintawan Norte',
        'mobile' => '09171234567',
        'business_name' => 'Hillside Poultry Farm',
    ]);

    $response->assertRedirect(route('dashboard', absolute: false));
});

test('dashboard renders for verified user with incomplete profile', function () {
    $user = User::factory()->create(['role' => null, 'name' => null]);

    $response = $this->actingAs($user)->get(route('dashboard'));

    $response->assertOk();
});

test('profile completion requires role and details', function () {
    $user = User::factory()->create(['name' => null, 'role' => null]);

    $response = $this->actingAs($user)->post(route('profile.complete.store'), []);

    $response->assertSessionHasErrors([
        'name',
        'role',
        'city',
        'province',
        'barangay',
        'mobile',
        'business_name',
    ]);
});

test('users can complete their profile', function () {
    $user = User::factory()->create(['name' => null, 'role' => null]);

    $response = $this->actingAs($user)->post(route('profile.complete.store'), [
        'name' => 'Juan Dela Cruz',
        'role' => User::ROLE_FARM,
        'region' => 'Cagayan Valley',
        'city' => 'Solano',
        'province' => 'Nueva Vizcaya',
        'barangay' => 'Bintawan Norte',
        'mobile' => '09171234567',
        'business_name' => 'Hillside Poultry Farm',
        'business_email' => 'farm@example.com',
    ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('dashboard', absolute: false));

    $user->refresh();

    expect($user->role)->toBe(User::ROLE_FARM);
    expect($user->name)->toBe('Juan Dela Cruz');
    expect($user->hasCompletedProfile())->toBeTrue();
});

test('profile completion rejects non-selectable roles', function () {
    $user = User::factory()->create(['name' => null, 'role' => null]);

    $response = $this->actingAs($user)->post(route('profile.complete.store'), [
        'name' => 'Juan Dela Cruz',
        'role' => 'auditor',
        'city' => 'Solano',
        'province' => 'Nueva Vizcaya',
        'barangay' => 'Bintawan Norte',
        'mobile' => '09171234567',
        'business_name' => 'Hillside Poultry Farm',
    ]);

    $response->assertSessionHasErrors('role');
});

test('profile completion rejects invalid mobile numbers', function () {
    $user = User::factory()->create(['name' => null, 'role' => null]);

    $response = $this->actingAs($user)->post(route('profile.complete.store'), [
        'name' => 'Juan Dela Cruz',
        'role' => User::ROLE_RETAIL,
        'city' => 'Solano',
        'province' => 'Nueva Vizcaya',
        'barangay' => 'Bintawan Norte',
        'mobile' => '12345',
        'business_name' => 'Corner Store',
    ]);

    $response->assertSessionHasErrors('mobile');
});

test('profile completion requires email verification', function () {
    $user = User::factory()->unverified()->create();
    $this->actingAs($user)->post(route('profile.complete.store'))
        ->assertRedirect(route('verification.notice'));
});

test('profile completion cannot overwrite an assigned role', function () {
    $user = User::factory()->withCompleteProfile(User::ROLE_RETAIL)->create();
    $this->actingAs($user)->post(route('profile.complete.store'), [
        ...$user->only(['name', 'region', 'city', 'province', 'barangay', 'mobile', 'business_name']),
        'role' => User::ROLE_FARM,
    ])->assertSessionHasErrors('role');
    expect($user->fresh()->role)->toBe(User::ROLE_RETAIL);
});
