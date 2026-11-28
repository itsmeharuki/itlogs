<?php

use App\Models\CustodyLog;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('farm can generate a daily inventory report', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    mintItlogsBatch($farm, ['quantity_trays' => 10]);

    $this->actingAs($farm)
        ->get(route('farm.inventory.report', ['period' => 'daily']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('farm/inventory-report')
            ->where('report.period.key', 'daily')
            ->where('report.summary.in_count', 1)
            ->where('report.summary.in_trays', 10)
            ->where('report.summary.on_hand_trays', 10)
            ->where('report.summary.out_count', 0));
});

test('farm weekly report covers the whole week and excludes other weeks', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 5]);

    // Pull the mint event into last week.
    CustodyLog::query()
        ->where('egg_batch_id', $batch->id)
        ->where('action', CustodyLog::ACTION_MINTED)
        ->update(['created_at' => now()->subWeek()]);

    $this->actingAs($farm)
        ->get(route('farm.inventory.report', ['period' => 'weekly']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('report.period.key', 'weekly')
            // Movement lists respect the period...
            ->where('report.summary.in_count', 0)
            ->where('report.summary.out_count', 0)
            // ...but on-hand is a snapshot of stock right now.
            ->where('report.summary.on_hand_count', 1)
            ->where('report.summary.on_hand_trays', 5));
});

test('distributor report tracks pickups and deliveries for the period', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $driver = itlogsUser(User::ROLE_LOGISTICS);
    $retail = itlogsUser(User::ROLE_RETAIL);
    $batch = mintItlogsBatch($farm, ['quantity_trays' => 20]);

    $this->actingAs($driver)->post(route('logistics.batches.pickup', $batch));
    $this->actingAs($retail)->post(route('retail.batches.receive', $batch), [
        'source_user_id' => $driver->id,
    ]);

    $this->actingAs($driver)
        ->get(route('logistics.inventory.report', ['period' => 'daily']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('logistics/inventory-report')
            ->where('report.period.key', 'daily')
            ->where('report.summary.in_count', 1)
            ->where('report.summary.in_trays', 20)
            ->where('report.summary.out_count', 1)
            ->where('report.summary.out_trays', 20)
            ->where('report.summary.net_trays', 0));
});

test('custom period requires both dates', function () {
    $farm = itlogsUser(User::ROLE_FARM);

    $this->actingAs($farm)
        ->get(route('farm.inventory.report', ['period' => 'custom']))
        ->assertSessionHasErrors('date_range');

    $this->actingAs($farm)
        ->get(route('farm.inventory.report', [
            'period' => 'custom',
            'date_from' => now()->subDays(3)->toDateString(),
            'date_to' => now()->toDateString(),
        ]))
        ->assertOk();
});

test('report data is filtered to the custom range', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $old = mintItlogsBatch($farm, ['quantity_trays' => 7]);
    mintItlogsBatch($farm, ['quantity_trays' => 3]);

    // Move the first batch's mint event outside the range.
    CustodyLog::query()
        ->where('egg_batch_id', $old->id)
        ->where('action', CustodyLog::ACTION_MINTED)
        ->update(['created_at' => now()->subDays(30)]);

    $this->actingAs($farm)
        ->get(route('farm.inventory.report', [
            'period' => 'custom',
            'date_from' => now()->subDays(7)->toDateString(),
            'date_to' => now()->toDateString(),
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('report.summary.in_count', 1)
            ->where('report.summary.in_trays', 3));
});

test('csv format downloads a report file', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    mintItlogsBatch($farm, ['quantity_trays' => 12]);

    $response = $this->actingAs($farm)
        ->get(route('farm.inventory.report', ['period' => 'daily', 'format' => 'csv']));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=UTF-8');

    $content = $response->streamedContent();

    expect($content)->toContain('itLogs Inventory Report')
        ->and($content)->toContain('IN — Batches received')
        ->and($content)->toContain('"Total trays",12');
});

test('retailers cannot generate inventory reports', function () {
    $retail = itlogsUser(User::ROLE_RETAIL);

    $this->actingAs($retail)
        ->get(route('farm.inventory.report', ['period' => 'daily']))
        ->assertForbidden();

    $this->actingAs($retail)
        ->get(route('logistics.inventory.report', ['period' => 'daily']))
        ->assertForbidden();
});

test('a custom inventory report rejects an end date before its start', function () {
    $farm = itlogsUser(User::ROLE_FARM);

    $this->actingAs($farm)->getJson(route('farm.inventory.report', [
        'period' => 'custom',
        'date_from' => '2026-10-02',
        'date_to' => '2026-10-01',
    ]))->assertUnprocessable()->assertJsonValidationErrors('date_to');
});

test('guests cannot generate inventory reports', function () {
    $this->get(route('farm.inventory.report', ['period' => 'daily']))
        ->assertRedirect(route('login'));
});
