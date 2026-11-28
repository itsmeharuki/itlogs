<?php

use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Models\User;
use App\Services\Blockchain\DynamicHashService;
use App\Services\Blockchain\QrCodeGeneratorService;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

test('farm can mint a batch with ledger anchor and minted custody log', function () {
    $farm = itlogsUser(User::ROLE_FARM);

    $this->actingAs($farm)
        ->post(route('farm.batches.store'), [
            'laying_date' => now()->toDateString(),
            'laying_time_batch' => '07:00',
            'quantity_trays' => 30,
            'egg_grade' => 'LARGE',
            'shell_quality' => 'GRADE_A',
            'flock_id' => 'F-TEST',
            'coop_number' => 'A-1',
            'hen_age_weeks' => 30,
            'health_cert_no' => 'VC-TEST-001',
        ])
        ->assertInertia(fn (Assert $page) => $page
            ->component('farm/create-batch')
            ->has('createdBatch'));

    $batch = EggBatch::firstOrFail();

    expect($batch->status)->toBe(EggBatch::STATUS_CREATED);
    expect($batch->total_egg_count)->toBe(900);
    expect($batch->expiry_date->toDateString())->toBe(now()->addDays(30)->toDateString());
    expect($batch->besu_tx_hash)->toStartWith('0x');
    expect($batch->qr_signature)->not->toBeNull();

    expect(CustodyLog::where('egg_batch_id', $batch->id)->where('action', CustodyLog::ACTION_MINTED)->exists())->toBeTrue();
});

test('batch validation rejects invalid harvest data', function () {
    $farm = itlogsUser(User::ROLE_FARM);

    $this->actingAs($farm)
        ->post(route('farm.batches.store'), [
            'laying_date' => now()->addDay()->toDateString(),
            'quantity_trays' => 0,
            'egg_grade' => 'NOT_A_GRADE',
        ])
        ->assertSessionHasErrors(['laying_date', 'quantity_trays', 'egg_grade']);
});

test('non-farm roles cannot access the farm module', function () {
    $retail = itlogsUser(User::ROLE_RETAIL);

    $this->actingAs($retail)->get(route('farm.batches.index'))->assertForbidden();
});

test('farm batch list is paginated and shows only own batches', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $otherFarm = itlogsUser(User::ROLE_FARM);

    mintItlogsBatch($farm);
    mintItlogsBatch($otherFarm);

    $response = $this->actingAs($farm)->get(route('farm.batches.index'));
    $response->assertStatus(200);
    $response->assertInertia(fn (Assert $page) => $page
        ->component('farm/batches')
        ->has('batches', 1)
        ->has('pagination'));
});

test('farm batch list filters by laying date range', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $matching = mintItlogsBatch($farm, ['laying_date' => '2026-02-15']);
    mintItlogsBatch($farm, ['laying_date' => '2026-03-15']);

    $this->actingAs($farm)
        ->get(route('farm.batches.index', [
            'date_from' => '2026-02-01',
            'date_to' => '2026-02-28',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('farm/batches')
            ->has('batches', 1)
            ->where('batches.0.id', $matching->id)
            ->where('filters.date_from', '2026-02-01')
            ->where('filters.date_to', '2026-02-28'));
});

test('resource props are passed flat (not wrapped in data)', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);
    $signature = app(QrCodeGeneratorService::class)->signatureFor($batch->id);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));

    $this->actingAs($driver)
        ->get(route('logistics.index'))
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('logistics/index')
            ->has('myCustody', 1)
            ->where('myCustody.0.id', $batch->id)
            ->where('myCustody.0.reference_code', $batch->reference_code));

    $this->get(route('trace.show', $batch).'?signature='.$signature)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('consumer/trace')
            ->where('batch.id', $batch->id)
            ->where('batch.egg_grade', 'LARGE'));
});

test('driver takes custody of a batch by scanning', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)
        ->post(route('logistics.batches.pickup', $batch))
        ->assertRedirect();

    $fresh = $batch->fresh();

    expect($fresh->status)->toBe(EggBatch::STATUS_IN_CUSTODY);
    expect($fresh->current_owner_id)->toBe($driver->id);
    expect(CustodyLog::where('egg_batch_id', $batch->id)->where('action', CustodyLog::ACTION_ACCEPTED)->exists())->toBeTrue();
});

test('a batch already taken by another driver cannot be picked up', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $otherDriver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch))->assertRedirect();

    $this->actingAs($otherDriver)
        ->post(route('logistics.batches.pickup', $batch))
        ->assertRedirect();

    expect($batch->fresh()->current_owner_id)->toBe($driver->id);
});

test('driver can accept custody of a created batch', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)
        ->post(route('logistics.batches.transfer', $batch), [
            'decision' => 'accept',
            'temperature_celsius' => 18.5,
            'humidity_percentage' => 62,
            'breakage_count' => 2,
            'vehicle_plate_no' => 'NBC-4521',
        ])
        ->assertRedirect();

    $fresh = $batch->fresh();

    expect($fresh->status)->toBe(EggBatch::STATUS_IN_CUSTODY);
    expect($fresh->current_owner_id)->toBe($driver->id);

    $log = CustodyLog::where('egg_batch_id', $batch->id)->where('action', CustodyLog::ACTION_ACCEPTED)->firstOrFail();
    expect((float) $log->temperature_celsius)->toBe(18.5);
    expect($log->vehicle_plate_no)->toBe('NBC-4521');
});

test('driver can reject a batch with a mandatory reason', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)
        ->post(route('logistics.batches.transfer', $batch), [
            'decision' => 'reject',
            'temperature_celsius' => 27.0,
            'humidity_percentage' => 55,
            'breakage_count' => 12,
            'rejection_reason' => 'Temperature out of safe range',
        ])
        ->assertRedirect();

    $fresh = $batch->fresh();

    expect($fresh->status)->toBe(EggBatch::STATUS_REJECTED);
    expect($fresh->current_owner_id)->toBe($farm->id);

    $log = CustodyLog::where('egg_batch_id', $batch->id)->where('action', CustodyLog::ACTION_REJECTED)->firstOrFail();
    expect($log->rejection_reason)->toBe('Temperature out of safe range');
});

test('rejection requires a reason', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)
        ->post(route('logistics.batches.transfer', $batch), [
            'decision' => 'reject',
            'temperature_celsius' => 27.0,
            'humidity_percentage' => 55,
            'breakage_count' => 0,
        ])
        ->assertSessionHasErrors('rejection_reason');
});

test('retail can receive an in-transit batch onto the shelf', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.transfer', $batch), [
        'decision' => 'accept',
        'temperature_celsius' => 18.0,
        'humidity_percentage' => 60,
        'breakage_count' => 0,
        'vehicle_plate_no' => 'NBC-4521',
    ]);

    $this->actingAs($retail)
        ->post(route('retail.batches.receive', $batch), [
            'decision' => 'accept',
            'temperature_celsius' => 6.5,
            'humidity_percentage' => 72,
            'breakage_count' => 0,
        ])
        ->assertRedirect();

    $fresh = $batch->fresh();

    expect($fresh->status)->toBe(EggBatch::STATUS_DELIVERED);
    expect($fresh->current_owner_id)->toBe($retail->id);
    expect(CustodyLog::where('egg_batch_id', $batch->id)->count())->toBe(3);
});

test('inspect endpoint returns the verification payload as json', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $this->get(route('trace.inspect', $batch))
        ->assertOk()
        ->assertJsonPath('batch.id', $batch->id)
        ->assertJsonPath('verification.verified', true)
        ->assertJsonPath('custodyLogs.0.action', 'MINTED')
        ->assertJsonMissingPath('batch.data');
});

test('consumer verification passes for a clean batch', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $signature = app(QrCodeGeneratorService::class)->signatureFor($batch->id);

    $this->get(route('trace.show', $batch).'?signature='.$signature)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('consumer/trace')
            ->where('verification.signature_valid', true)
            ->where('verification.verified', true)
            ->has('custodyLogs', 1));
});

test('consumer verification flags a tampered batch', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    // Direct DB modification bypassing the ledger anchor (simulated tampering)
    EggBatch::where('id', $batch->id)->update(['egg_grade' => 'JUMBO']);

    $signature = app(QrCodeGeneratorService::class)->signatureFor($batch->id);

    $this->get(route('trace.show', $batch).'?signature='.$signature)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('consumer/trace')
            ->where('verification.signature_valid', true)
            ->where('verification.verified', false));
});

test('consumer verification rejects an invalid HMAC signature', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $this->get(route('trace.show', $batch).'?signature=forged-signature')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('consumer/trace')
            ->where('verification.signature_valid', false));
});

test('batch creation validates quantity and shelf life boundaries', function (string $field, mixed $value) {
    $farm = itlogsUser(User::ROLE_FARM);
    $data = [
        'laying_date' => today()->toDateString(),
        'laying_time_batch' => '07:00',
        'quantity_trays' => 30,
        'egg_grade' => 'LARGE',
        'shell_quality' => 'GRADE_A',
        'flock_id' => 'F-TEST',
        'coop_number' => 'A-1',
        'hen_age_weeks' => 30,
        'health_cert_no' => 'VC-TEST-001',
        'shelf_life_days' => 14,
    ];
    $data[$field] = $value;

    $this->actingAs($farm)->postJson(route('farm.batches.store'), $data)
        ->assertUnprocessable()->assertJsonValidationErrors($field);
    $this->assertDatabaseCount('egg_batches', 0);
})->with([
    'missing quantity' => ['quantity_trays', null],
    'negative quantity' => ['quantity_trays', -1],
    'zero quantity' => ['quantity_trays', 0],
    'too many trays' => ['quantity_trays', 99999999],
    'non-numeric quantity' => ['quantity_trays', 'abc'],
    'invalid shelf life' => ['shelf_life_days', 0],
]);

test('replaying a farm mint request returns its existing batch and anchor', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $data = [
        'mint_request_id' => (string) Str::uuid(),
        'laying_date' => today()->toDateString(),
        'laying_time_batch' => '07:00',
        'quantity_trays' => 10,
        'egg_grade' => 'LARGE',
        'shell_quality' => 'GRADE_A',
        'flock_id' => 'F-TEST',
        'coop_number' => 'A-1',
        'hen_age_weeks' => 30,
        'health_cert_no' => 'VC-TEST-001',
    ];

    $this->actingAs($farm)->post(route('farm.batches.store'), $data)->assertOk();
    $batch = EggBatch::query()->sole();

    $this->post(route('farm.batches.store'), $data)
        ->assertInertia(fn (Assert $page) => $page
            ->where('createdBatch.id', $batch->id)
            ->where('createdBatch.besu_tx_hash', $batch->besu_tx_hash));
    $this->assertDatabaseCount('egg_batches', 1);
    $this->assertDatabaseCount('custody_logs', 1);
    $this->assertDatabaseCount('batch_inventory', 1);

    $this->post(route('farm.batches.store'), [
        ...$data, 'mint_request_id' => (string) Str::uuid(),
    ])->assertOk();
    $this->assertDatabaseCount('egg_batches', 2);
});

test('dynamic hash changes when a tracked field is modified', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $service = app(DynamicHashService::class);
    $before = $service->computeBatchHash($batch);

    EggBatch::where('id', $batch->id)->update(['egg_grade' => 'JUMBO']);

    $after = $service->computeBatchHash($batch->fresh());

    expect($after)->not->toBe($before);
});
