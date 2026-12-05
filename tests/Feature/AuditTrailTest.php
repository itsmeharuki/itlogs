<?php

use App\Models\AuditLog;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('minting a batch writes a farm scoped audit entry with new values', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $this->actingAs($farm);

    $batch = mintItlogsBatch($farm, ['quantity_trays' => 12]);

    $log = AuditLog::query()
        ->where('action', AuditLog::ACTION_BATCH_CREATED)
        ->where('subject_id', $batch->id)
        ->firstOrFail();

    expect($log->farm_id)->toBe($farm->id);
    expect($log->actor_id)->toBe($farm->id);
    expect($log->result)->toBe(AuditLog::RESULT_SUCCESS);
    expect($log->old_values)->toBeNull();
    expect($log->new_values['quantity_trays'])->toBe(12);
});

test('updating a batch records the old and new values', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $this->actingAs($farm);

    $batch = mintItlogsBatch($farm);

    $batch->update(['quantity_trays' => 25]);

    $log = AuditLog::query()
        ->where('action', AuditLog::ACTION_BATCH_UPDATED)
        ->where('subject_id', $batch->id)
        ->latest('id')
        ->firstOrFail();

    expect($log->old_values['quantity_trays'])->toBe(30);
    expect($log->new_values['quantity_trays'])->toBe(25);
});

test('the audit page is read-only and scoped to the farm owner', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $otherFarm = itlogsUser(User::ROLE_FARM);

    $this->actingAs($farm);
    $batch = mintItlogsBatch($farm);
    $this->actingAs($otherFarm);
    mintItlogsBatch($otherFarm);

    $this->actingAs($farm)
        ->get(route('farm.audit.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('audit/index')
            ->has('logs', 2)
            ->where('logs.0.action', AuditLog::ACTION_BATCH_UPDATED)
            ->where('logs.0.subject_id', $batch->id)
            ->where('logs.1.action', AuditLog::ACTION_BATCH_CREATED)
            ->where('logs.1.subject_id', $batch->id));
});

test('non-farm roles cannot open the audit trail', function () {
    $retailer = itlogsUser(User::ROLE_RETAIL);

    $this->actingAs($retailer)
        ->get(route('farm.audit.index'))
        ->assertForbidden();
});

test('there is no route that writes or deletes audit entries', function () {
    $farm = itlogsUser(User::ROLE_FARM);

    $this->actingAs($farm)->post('/farm/audit')->assertStatus(405);
    $this->actingAs($farm)->delete('/farm/audit/1')->assertNotFound();
});
