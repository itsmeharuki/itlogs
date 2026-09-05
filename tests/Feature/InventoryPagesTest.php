<?php

use App\Actions\Batch\TransferCustodyAction;
use App\Models\EggBatch;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('distributor inventory tracks a pickup as in and on hand', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));

    $this->actingAs($driver)
        ->get(route('logistics.inventory'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('logistics/inventory')
            ->where('inventory.in_count', 1)
            ->where('inventory.on_hand', 1)
            ->where('inventory.out_count', 0)
            ->has('inItems', 1)
            ->has('onHandItems', 1)
            ->where('inItems.0.counterparty', $farm->name)
            ->where('onHandItems.0.batch.id', $batch->id));
});

test('distributor inventory tracks a delivery as out', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));
    $this->actingAs($retail)->post(route('retail.batches.receive', $batch));

    $this->actingAs($driver)
        ->get(route('logistics.inventory'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('logistics/inventory')
            ->where('inventory.in_count', 1)
            ->where('inventory.on_hand', 0)
            ->where('inventory.out_count', 1)
            ->has('outItems', 1)
            ->where('outItems.0.counterparty', $retail->name));
});

test('retail inventory tracks received batches on the shelf', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));
    $this->actingAs($retail)->post(route('retail.batches.receive', $batch));

    $this->actingAs($retail)
        ->get(route('retail.inventory'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('retail/inventory')
            ->where('inventory.in_count', 1)
            ->where('inventory.on_shelf', 1)
            ->where('inventory.out_count', 0)
            ->has('inItems', 1)
            ->has('onShelfItems', 1)
            ->where('inItems.0.counterparty', $driver->name)
            ->where('onShelfItems.0.batch.id', $batch->id));
});

test('retail inventory moves expired batches to out', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $retail = itlogsUser(User::ROLE_RETAIL);
    // Laid 31 days ago with a 30-day shelf life → expires yesterday.
    $batch = mintItlogsBatch($farm, ['laying_date' => now()->subDays(31)->toDateString()]);

    app(TransferCustodyAction::class)->accept($batch, $retail, EggBatch::STATUS_DELIVERED, []);

    $this->actingAs($retail)
        ->get(route('retail.inventory'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('retail/inventory')
            ->where('inventory.on_shelf', 0)
            ->where('inventory.out_count', 1)
            ->has('outItems', 1)
            ->where('outItems.0.batch.id', $batch->id));
});

test('retail incoming page lists batches in transit or ready at the farm', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $created = mintItlogsBatch($farm);
    $inTransit = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $inTransit));

    $this->actingAs($retail)
        ->get(route('retail.incoming'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('retail/incoming')
            ->has('incoming', 2)
            ->has('pagination'));
});