<?php

use App\Models\EggBatch;
use App\Models\User;

test('batch api returns flat details for the scan pages', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)
        ->get(route('api.batches.show', $batch))
        ->assertOk()
        ->assertJsonPath('id', $batch->id)
        ->assertJsonPath('reference_code', $batch->reference_code)
        ->assertJsonPath('status', EggBatch::STATUS_CREATED)
        ->assertJsonPath('farm.name', $farm->name);
});

test('address api returns regions and provinces from the psgc dataset', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $regions = $this->actingAs($user)->get(route('address.regions'))->assertOk()->json();

    expect($regions)->not->toBeEmpty();
    expect($regions[0])->toHaveKeys(['code', 'name']);

    $provinces = $this->actingAs($user)
        ->get(route('address.provinces', $regions[0]['code']))
        ->assertOk()
        ->json();

    expect($provinces[0])->toHaveKeys(['code', 'name']);
});

test('address api returns 404 for an unknown region', function () {
    $user = User::factory()->withCompleteProfile()->create();

    $this->actingAs($user)
        ->get(route('address.provinces', 'ZZZ-NOPE'))
        ->assertNotFound()
        ->assertJsonPath('error', 'Region not found');
});
