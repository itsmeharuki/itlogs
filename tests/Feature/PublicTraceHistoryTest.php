<?php

use App\Models\User;

test('public trace exposes the full custody chain with handler profiles', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $distributor = itlogsUser(User::ROLE_LOGISTICS);
    $retailer = itlogsUser(User::ROLE_RETAIL);

    $batch = mintItlogsBatch($farm);

    $this->actingAs($distributor)->post(route('logistics.batches.pickup', $batch));
    $this->actingAs($retailer)->post(route('retail.batches.receive', $batch));

    $this->get(route('trace.inspect', $batch))
        ->assertOk()
        ->assertJsonCount(3, 'custodyLogs')
        // 1) Origin: farm minted the lot.
        ->assertJsonPath('custodyLogs.0.action', 'MINTED')
        ->assertJsonPath('custodyLogs.0.from_user', null)
        ->assertJsonPath('custodyLogs.0.to_user.role', 'farm')
        ->assertJsonPath('custodyLogs.0.to_user.business_name', $farm->business_name)
        // 2) Distributor picked it up from the farm.
        ->assertJsonPath('custodyLogs.1.action', 'ACCEPTED')
        ->assertJsonPath('custodyLogs.1.from_user.role', 'farm')
        ->assertJsonPath('custodyLogs.1.from_user.name', $farm->business_name)
        ->assertJsonPath('custodyLogs.1.to_user.role', 'distributor')
        ->assertJsonPath('custodyLogs.1.to_user.name', $distributor->business_name)
        ->assertJsonPath('custodyLogs.1.to_user.business_name', $distributor->business_name)
        ->assertJsonPath('custodyLogs.1.to_user.location', 'Victoria, Oriental Mindoro')
        // 3) Retailer received it from the distributor.
        ->assertJsonPath('custodyLogs.2.action', 'ACCEPTED')
        ->assertJsonPath('custodyLogs.2.from_user.role', 'distributor')
        ->assertJsonPath('custodyLogs.2.from_user.name', $distributor->business_name)
        ->assertJsonPath('custodyLogs.2.to_user.role', 'retailer')
        ->assertJsonPath('custodyLogs.2.to_user.name', $retailer->business_name);
});

test('trace shows a direct farm-to-retailer sale without a distributor hop', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $retailer = itlogsUser(User::ROLE_RETAIL);

    $batch = mintItlogsBatch($farm);

    // The retailer buys straight from the farm — no distributor leg.
    $this->actingAs($retailer)->post(route('retail.batches.receive', $batch));

    $this->get(route('trace.inspect', $batch))
        ->assertOk()
        ->assertJsonCount(2, 'custodyLogs')
        ->assertJsonPath('custodyLogs.0.action', 'MINTED')
        ->assertJsonPath('custodyLogs.0.to_user.role', 'farm')
        ->assertJsonPath('custodyLogs.1.action', 'ACCEPTED')
        ->assertJsonPath('custodyLogs.1.from_user.role', 'farm')
        ->assertJsonPath('custodyLogs.1.to_user.role', 'retailer')
        ->assertJsonPath('custodyLogs.1.to_user.name', $retailer->business_name)
        // No distributor ever touched this lot — only 2 real events exist.
        ->assertJsonMissingPath('custodyLogs.2');
});

test('trace history never invents entries for untouched lifecycle stages', function () {
    $farm = itlogsUser(User::ROLE_FARM);

    $batch = mintItlogsBatch($farm);

    // Freshly minted: exactly one real event, nothing pre-rendered.
    $this->get(route('trace.inspect', $batch))
        ->assertOk()
        ->assertJsonCount(1, 'custodyLogs')
        ->assertJsonPath('custodyLogs.0.action', 'MINTED')
        ->assertJsonPath('custodyLogs.0.quantity_trays', 30)
        ->assertJsonPath('custodyLogs.0.to_user.role', 'farm')
        // No handler profile fields are leaked for contact details.
        ->assertJsonMissingPath('custodyLogs.0.to_user.mobile')
        ->assertJsonMissingPath('custodyLogs.0.to_user.id')
        ->assertJsonMissingPath('batch.farm.mobile')
        ->assertJsonMissingPath('batch.farm.business_email')
        ->assertJsonMissingPath('batch.current_owner')
        ->assertJsonMissingPath('batch.trace_url');
});
