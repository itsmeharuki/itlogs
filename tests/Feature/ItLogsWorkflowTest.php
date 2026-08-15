<?php

use App\Actions\CreateEggBatchAction;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Models\User;
use App\Services\DynamicHashService;
use App\Services\QrCodeGeneratorService;
use Inertia\Testing\AssertableInertia as Assert;

function itlogsUser(string $role): User
{
    return User::factory()->create(['role' => $role]);
}

function mintItlogsBatch(User $farm, array $overrides = []): EggBatch
{
    $payload = array_merge([
        'laying_date' => now()->subDay()->toDateString(),
        'laying_time_batch' => '07:00',
        'quantity_trays' => 30,
        'egg_grade' => 'LARGE',
        'shell_quality' => 'GRADE_A',
        'flock_id' => 'F-TEST',
        'coop_number' => 'A-1',
        'hen_age_weeks' => 30,
        'health_cert_no' => 'VC-TEST-001',
    ], $overrides);

    return app(CreateEggBatchAction::class)->handle($payload, $farm);
}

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

test('resource props are passed flat (not wrapped in data)', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);
    $signature = app(QrCodeGeneratorService::class)->signatureFor($batch->id);

    $this->actingAs($driver)
        ->get(route('logistics.index'))
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('logistics/index')
            ->has('available', 1)
            ->where('available.0.id', $batch->id)
            ->where('available.0.reference_code', $batch->reference_code));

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

    expect($fresh->status)->toBe(EggBatch::STATUS_IN_TRANSIT);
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

    expect($fresh->status)->toBe(EggBatch::STATUS_IN_TRANSIT);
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

    expect($fresh->status)->toBe(EggBatch::STATUS_ON_SHELF);
    expect($fresh->current_owner_id)->toBe($retail->id);
    expect(CustodyLog::where('egg_batch_id', $batch->id)->count())->toBe(3);
});

test('auditor can initiate an emergency recall and block transfers', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $auditor = itlogsUser(User::ROLE_AUDITOR);
    $batch = mintItlogsBatch($farm);

    $this->actingAs($driver)->post(route('logistics.batches.transfer', $batch), [
        'decision' => 'accept',
        'temperature_celsius' => 18.0,
        'humidity_percentage' => 60,
        'breakage_count' => 0,
        'vehicle_plate_no' => 'NBC-4521',
    ]);

    $this->actingAs($auditor)
        ->post(route('admin.recalls.store'), [
            'batch_id' => $batch->id,
            'reason' => 'Suspected contamination',
        ])
        ->assertRedirect();

    expect($batch->fresh()->status)->toBe(EggBatch::STATUS_RECALLED);
    expect(CustodyLog::where('egg_batch_id', $batch->id)->where('action', CustodyLog::ACTION_RECALLED)->exists())->toBeTrue();

    // Recalled batches are locked for further transfers
    $this->actingAs($driver)
        ->post(route('logistics.batches.transfer', $batch), [
            'decision' => 'accept',
            'temperature_celsius' => 18.0,
            'humidity_percentage' => 60,
            'breakage_count' => 0,
        ])
        ->assertStatus(422);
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

test('dynamic hash changes when a tracked field is modified', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $service = app(DynamicHashService::class);
    $before = $service->computeBatchHash($batch);

    EggBatch::where('id', $batch->id)->update(['egg_grade' => 'JUMBO']);

    $after = $service->computeBatchHash($batch->fresh());

    expect($after)->not->toBe($before);
});
