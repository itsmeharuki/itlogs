<?php

use App\Models\BatchInventory;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('scan endpoints reject invalid quantities without moving inventory', function (string $role, string $route, mixed $quantity) {
    $farm = itlogsUser(User::ROLE_FARM);
    $receiver = itlogsUser($role);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($receiver)->postJson(route($route, $batch), ['quantity_trays' => $quantity])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('quantity_trays');

    expect($batch->fresh()->status)->toBe(EggBatch::STATUS_CREATED)
        ->and($batch->holdings()->sum('quantity_trays'))->toEqual(30)
        ->and($batch->custodyLogs()->count())->toBe(1);
})->with([
    ['distributor', 'logistics.batches.pickup', 0],
    ['distributor', 'logistics.batches.pickup', -1],
    ['retailer', 'retail.batches.receive', 0],
    ['retailer', 'retail.batches.receive', 'abc'],
]);

test('scan confirmation reports a real transfer and refuses an exhausted lot', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $distributor = itlogsUser(User::ROLE_LOGISTICS);
    $retailer = itlogsUser(User::ROLE_RETAIL);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($distributor)->postJson(route('logistics.batches.pickup', $batch))
        ->assertOk()->assertJsonPath('status', 'IN_CUSTODY');
    $this->actingAs($retailer)->postJson(route('retail.batches.receive', $batch))
        ->assertOk()->assertJsonPath('status', 'DELIVERED');
    $this->postJson(route('retail.batches.receive', $batch))->assertConflict();

    expect($batch->custodyLogs()->count())->toBe(3);
});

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

test('retail history is empty until the retailer actually scans and receives', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $otherRetail = itlogsUser(User::ROLE_RETAIL);
    $created = mintItlogsBatch($farm);
    $inTransit = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $inTransit));

    // No scan/claim yet -> nothing is preloaded, even though the farm has a
    // CREATED lot and a distributor holds another lot.
    $this->actingAs($retail)
        ->get(route('retail.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('history/retailer')
            ->has('batches', 0)
            ->has('pagination'));

    // Retailer claims the in-transit batch by scanning it.
    $this->post(route('retail.batches.receive', $inTransit))->assertRedirect();

    $this->actingAs($retail)
        ->get(route('retail.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('history/retailer')
            ->has('batches', 1)
            ->where('batches.0.quantity_trays', $inTransit->quantity_trays)
            ->where('batches.0.id', $inTransit->id));

    // A different retailer has no incoming events of their own.
    $this->actingAs($otherRetail)
        ->get(route('retail.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('history/retailer')
            ->has('batches', 0));
});

test('a batch can be split: quantities move without creating or losing stock', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 100]);

    // Farm 100 -> driver takes 30. Farm keeps 70.
    $this->actingAs($driver)
        ->post(route('logistics.batches.pickup', $batch), ['quantity_trays' => 30]);

    expect($batch->quantityHeldBy($farm->id))->toBe(70);
    expect($batch->quantityHeldBy($driver->id))->toBe(30);
    expect($batch->fresh()->totalHeldQuantity())->toBe(100);
    expect($batch->fresh()->status)->toBe(EggBatch::STATUS_IN_CUSTODY);

    // With the farm AND the driver both holding trays of the same lot, a bare
    // scan is ambiguous — nothing may move until the supplier is identified.
    $this->actingAs($retail)
        ->post(route('retail.batches.receive', $batch), ['quantity_trays' => 10])
        ->assertRedirect();
    expect($batch->quantityHeldBy($retail->id))->toBe(0);

    // Retailer identifies the driver as the physical supplier -> 10 trays move.
    $this->actingAs($retail)
        ->post(route('retail.batches.receive', $batch), [
            'quantity_trays' => 10,
            'source_user_id' => $driver->id,
        ]);

    expect($batch->quantityHeldBy($driver->id))->toBe(20);
    expect($batch->quantityHeldBy($retail->id))->toBe(10);
    expect($batch->fresh()->totalHeldQuantity())->toBe(100);
    expect($batch->fresh()->status)->toBe(EggBatch::STATUS_DELIVERED);

    // Conservation: 70 + 20 + 10 == 100 — nothing duplicated or created.
    $acceptLogs = CustodyLog::query()
        ->where('egg_batch_id', $batch->id)
        ->where('action', CustodyLog::ACTION_ACCEPTED)
        ->orderBy('created_at')
        ->get();

    expect($acceptLogs)->toHaveCount(2);
    expect((int) $acceptLogs[0]->quantity_trays)->toBe(30);
    expect((int) $acceptLogs[1]->quantity_trays)->toBe(10);
});

test('a split lot still verifies against the ledger and tampered holdings fail', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 100]);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch), ['quantity_trays' => 30]);
    $this->actingAs($retail)->post(route('retail.batches.receive', $batch), [
        'quantity_trays' => 10,
        'source_user_id' => $driver->id,
    ]);

    // State was re-anchored after the split -> verification passes.
    $this->get(route('trace.inspect', $batch))
        ->assertOk()
        ->assertJsonPath('verification.verified', true);

    // Direct tamper with a holding quantity breaks the anchor.
    BatchInventory::where('egg_batch_id', $batch->id)
        ->where('user_id', $retail->id)
        ->update(['quantity_trays' => 99]);

    $this->get(route('trace.inspect', $batch))
        ->assertOk()
        ->assertJsonPath('verification.verified', false);
});

test('a retailer cannot receive more trays than the supplier holds', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 20]);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));

    $this->actingAs($retail)
        ->post(route('retail.batches.receive', $batch), ['quantity_trays' => 30])
        ->assertRedirect();

    // No stock moved — the supplier still holds everything.
    expect($batch->quantityHeldBy($driver->id))->toBe(20);
    expect($batch->quantityHeldBy($retail->id))->toBe(0);
});
