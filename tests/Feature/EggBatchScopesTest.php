<?php

use App\Actions\Batch\CreateEggBatchAction;
use App\Models\EggBatch;
use App\Models\User;

/**
 * Mint a batch whose expiry date lands at today + $offsetDays.
 */
function batchExpiringIn(User $farm, int $offsetDays, array $overrides = []): EggBatch
{
    $shelfLife = (int) ($overrides['shelf_life_days'] ?? EggBatch::DEFAULT_SHELF_LIFE_DAYS);

    return app(CreateEggBatchAction::class)->handle(array_merge([
        'laying_date' => now()->addDays($offsetDays - $shelfLife)->toDateString(),
        'laying_time_batch' => '07:00',
        'quantity_trays' => 30,
        'egg_grade' => 'LARGE',
        'shell_quality' => 'GRADE_A',
        'flock_id' => 'F-TEST',
        'coop_number' => 'A-1',
        'hen_age_weeks' => 30,
        'health_cert_no' => 'VC-TEST-001',
    ], $overrides), $farm);
}

test('far from expiry scope only returns batches expiring beyond the fresh threshold', function () {
    $farm = User::factory()->create();

    $fresh = batchExpiringIn($farm, 15);
    $near = batchExpiringIn($farm, 2);
    $expired = batchExpiringIn($farm, -1);
    $mid = batchExpiringIn($farm, 5);

    $ids = EggBatch::farFromExpiry()->pluck('id');

    expect($ids)->toContain($fresh->id);
    expect($ids)->not->toContain($near->id);
    expect($ids)->not->toContain($expired->id);
    expect($ids)->not->toContain($mid->id);
});

test('near expiry scope returns batches within the near-expiry window', function () {
    $farm = User::factory()->create();

    $fresh = batchExpiringIn($farm, 15);
    $near = batchExpiringIn($farm, 2);
    $expired = batchExpiringIn($farm, -1);

    $ids = EggBatch::nearExpiry()->pluck('id');

    expect($ids)->toContain($near->id);
    expect($ids)->not->toContain($fresh->id);
    expect($ids)->not->toContain($expired->id);
});

test('expired scope only returns batches past their expiry date', function () {
    $farm = User::factory()->create();

    $fresh = batchExpiringIn($farm, 15);
    $expired = batchExpiringIn($farm, -1);

    $ids = EggBatch::expired()->pluck('id');

    expect($ids)->toContain($expired->id);
    expect($ids)->not->toContain($fresh->id);
});

test('not expired scope returns everything that has not expired yet', function () {
    $farm = User::factory()->create();

    $fresh = batchExpiringIn($farm, 15);
    $mid = batchExpiringIn($farm, 5);
    $expired = batchExpiringIn($farm, -1);

    $ids = EggBatch::notExpired()->pluck('id');

    expect($ids)->toContain($fresh->id);
    expect($ids)->toContain($mid->id);
    expect($ids)->not->toContain($expired->id);
});

test('expiring within returns batches in a custom window', function () {
    $farm = User::factory()->create();

    $fresh = batchExpiringIn($farm, 15);
    $inSix = batchExpiringIn($farm, 6);
    $inTwo = batchExpiringIn($farm, 2);

    $ids = EggBatch::expiringWithin(7)->pluck('id');

    expect($ids)->toContain($inTwo->id);
    expect($ids)->toContain($inSix->id);
    expect($ids)->not->toContain($fresh->id);
});

test('search scope finds batches by default label identifiers', function () {
    $farm = User::factory()->create();

    $batch = batchExpiringIn($farm, 10, ['flock_id' => 'FLOCK-ALPHA', 'health_cert_no' => 'CERT-777']);

    expect(EggBatch::search('CERT-777')->pluck('id'))->toContain($batch->id);
    expect(EggBatch::search('FLOCK-ALPHA')->pluck('id'))->toContain($batch->id);
    expect(EggBatch::search('CERT-999')->count())->toBe(0);
});

test('search scope supports extra columns like coop number', function () {
    $farm = User::factory()->create();

    $batch = batchExpiringIn($farm, 10, ['coop_number' => 'COOP-42']);

    // coop_number is not searched by default...
    expect(EggBatch::search('COOP-42')->count())->toBe(0);

    // ...but is when explicitly included by the caller.
    $ids = EggBatch::search('COOP-42', ['id', 'flock_id', 'coop_number', 'health_cert_no'])->pluck('id');

    expect($ids)->toContain($batch->id);
});
