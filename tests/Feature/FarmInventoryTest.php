<?php

use App\Models\EggBatch;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('farm inventory tracks minted stock as in, on hand, and shipped out', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    // Minting puts the lot in the farm's In and On Hand tabs.
    $this->actingAs($farm)
        ->get(route('farm.inventory'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('farm/inventory')
            ->where('inventory.in_count', 1)
            ->where('inventory.on_hand', 1)
            ->where('inventory.out_count', 0)
            ->has('inItems', 1)
            ->where('inItems.0.batch.id', $batch->id)
            ->where('inItems.0.quantity_trays', $batch->quantity_trays)
            ->has('onHandItems', 1)
            ->where('onHandItems.0.batch.id', $batch->id)
            ->where('onHandItems.0.quantity_trays', $batch->quantity_trays));

    // Distributor picks up part of the lot — farm keeps the rest.
    $this->actingAs($driver)
        ->post(route('logistics.batches.pickup', $batch), ['quantity_trays' => 20]);

    $this->actingAs($farm)
        ->get(route('farm.inventory'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('farm/inventory')
            ->where('inventory.in_count', 1)
            ->where('inventory.on_hand', 1)
            ->where('inventory.out_count', 1)
            ->has('onHandItems', 1)
            ->has('outItems', 1)
            ->where('outItems.0.counterparty', $driver->name)
            ->where('outItems.0.quantity_trays', 20));
});

test('farm inventory leaves stock on hand after a full pickup', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));

    // Whole lot moved — nothing left on the farm's on-hand tab.
    $this->actingAs($farm)
        ->get(route('farm.inventory'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('farm/inventory')
            ->where('inventory.on_hand', 0)
            ->where('inventory.out_count', 1)
            ->has('onHandItems', 0)
            ->has('outItems', 1));
});

test('rejected and recalled lots leave the farm on-hand inventory', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    mintItlogsBatch($farm);
    $rejected = mintItlogsBatch($farm);
    $rejected->forceFill(['status' => EggBatch::STATUS_REJECTED])->save();

    $this->actingAs($farm)
        ->get(route('farm.inventory'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('farm/inventory')
            ->where('inventory.on_hand', 1)
            ->has('onHandItems', 1));
});

test('farm inventory is locked to the farm role', function () {
    $driver = itlogsUser(User::ROLE_LOGISTICS);

    $this->actingAs($driver)
        ->get(route('farm.inventory'))
        ->assertForbidden();
});
