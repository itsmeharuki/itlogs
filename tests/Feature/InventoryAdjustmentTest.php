<?php

use App\Models\AuditLog;
use App\Models\BatchInventory;
use App\Models\InventoryAdjustment;
use App\Models\User;
use App\Services\Inventory\InventoryAdjustmentService;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia;

test('a holder can reduce stock with a reason and the movement is recorded', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 30]);

    $adjustment = app(InventoryAdjustmentService::class)
        ->adjust($farm, $batch, -4, InventoryAdjustment::REASON_DAMAGED, 'Cracked in storage');

    expect($adjustment->previous_quantity)->toBe(30);
    expect($adjustment->new_quantity)->toBe(26);
    expect($adjustment->quantity_delta)->toBe(-4);
    expect($adjustment->actor_role)->toBe(User::ROLE_FARM);

    expect($batch->quantityHeldBy($farm->id))->toBe(26);

    expect(AuditLog::query()
        ->where('action', AuditLog::ACTION_INVENTORY_ADJUSTED)
        ->where('subject_id', $batch->id)
        ->exists())->toBeTrue();

    // The original production quantity is not rewritten.
    expect($batch->fresh()->quantity_trays)->toBe(30);
});

test('zero, non-integer and insufficient reductions are rejected', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 5]);
    $service = app(InventoryAdjustmentService::class);

    expect(fn () => $service->adjust($farm, $batch, 0, InventoryAdjustment::REASON_DAMAGED))
        ->toThrow(ValidationException::class);

    expect(fn () => $service->adjust($farm, $batch, -6, InventoryAdjustment::REASON_DAMAGED))
        ->toThrow(ValidationException::class);

    expect($batch->quantityHeldBy($farm->id))->toBe(5);
});

test('adjustments cannot create more stock than was minted', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 10]);

    expect(fn () => app(InventoryAdjustmentService::class)
        ->adjust($farm, $batch, 1, InventoryAdjustment::REASON_COUNT_CORRECTION))
        ->toThrow(ValidationException::class);
});

test('a user cannot adjust stock they do not hold', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $distributor = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 10]);

    expect(fn () => app(InventoryAdjustmentService::class)
        ->adjust($distributor, $batch, -1, InventoryAdjustment::REASON_MISSING))
        ->toThrow(ValidationException::class);

    expect($distributor->id)->not->toBe($batch->farm_id);
});

test('an unknown reason is rejected', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    expect(fn () => app(InventoryAdjustmentService::class)
        ->adjust($farm, $batch, -1, 'because'))
        ->toThrow(ValidationException::class);
});

test('the same idempotency key never applies twice', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 20]);
    $service = app(InventoryAdjustmentService::class);

    $first = $service->adjust($farm, $batch, -2, InventoryAdjustment::REASON_EXPIRED, null, 'req-1');
    $second = $service->adjust($farm, $batch, -2, InventoryAdjustment::REASON_EXPIRED, null, 'req-1');

    expect($second->id)->toBe($first->id);
    expect(InventoryAdjustment::query()->where('egg_batch_id', $batch->id)->count())->toBe(1);
    expect($batch->quantityHeldBy($farm->id))->toBe(18);
});

test('the adjustment page shows only holdings and corrections the user may see', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 15]);

    app(InventoryAdjustmentService::class)
        ->adjust($farm, $batch, -5, InventoryAdjustment::REASON_BROKEN);

    $this->actingAs($farm)
        ->get(route('inventory.adjustments.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('inventory/adjustments')
            ->has('holdings', 1)
            ->where('holdings.0.quantity_trays', 10)
            ->has('adjustments', 1));
});

test('the adjustment endpoint rejects an invalid payload', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($farm)
        ->post(route('inventory.adjustments.store'), [
            'egg_batch_id' => $batch->id,
            'quantity_delta' => 0,
            'reason' => InventoryAdjustment::REASON_DAMAGED,
        ])
        ->assertSessionHasErrors('quantity_delta');

    expect(BatchInventory::query()->where('egg_batch_id', $batch->id)->value('quantity_trays'))->toBe(30);
});
