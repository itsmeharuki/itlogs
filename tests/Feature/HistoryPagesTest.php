<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('farm history shows own batches with custody trail', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($farm)
        ->get(route('farm.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('history/farm')
            ->has('batches', 1)
            ->where('batches.0.id', $batch->id)
            ->has('pagination'));
});

test('distributor history shows handled batches', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));

    $this->actingAs($driver)
        ->get(route('logistics.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('history/distributor')
            ->has('batches', 1)
            ->where('batches.0.id', $batch->id)
            ->has('pagination'));
});

test('retailer history shows received batches with custody trail', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $fresh = mintItlogsBatch($farm);
    $expired = mintItlogsBatch($farm, ['laying_date' => now()->subDays(31)->toDateString()]);

    foreach ([$fresh, $expired] as $batch) {
        $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));
        $this->actingAs($retail)->post(route('retail.batches.receive', $batch));
    }

    $this->actingAs($retail)
        ->get(route('retail.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('history/retailer')
            ->has('batches', 2)
            ->where('batches.0.id', $fresh->id)
            ->where('batches.1.id', $expired->id)
            ->has('pagination'));
});

test('history filters batches server-side by credentials and status', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $matching = mintItlogsBatch($farm, [
        'flock_id' => 'FLOCK-ALPHA',
        'status' => \App\Models\EggBatch::STATUS_CREATED,
    ]);
    mintItlogsBatch($farm, [
        'flock_id' => 'FLOCK-BETA',
    ]);

    $this->actingAs($farm)
        ->get(route('farm.history', [
            'search' => 'FLOCK-ALPHA',
            'status' => \App\Models\EggBatch::STATUS_CREATED,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('history/farm')
            ->has('batches', 1)
            ->where('batches.0.id', $matching->id)
            ->where('filters.search', 'FLOCK-ALPHA')
            ->where('filters.status', \App\Models\EggBatch::STATUS_CREATED));
});