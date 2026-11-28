<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('custody notifications appear once for each participant only', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $distributor = itlogsUser(User::ROLE_LOGISTICS);
    $retailer = itlogsUser(User::ROLE_RETAIL);
    $unrelated = itlogsUser(User::ROLE_LOGISTICS);
    $batch = mintItlogsBatch($farm);

    $this->get(route('notifications.index'))->assertRedirect(route('login'));
    $this->actingAs($distributor)->postJson(route('logistics.batches.pickup', $batch))->assertOk();
    $this->actingAs($retailer)->postJson(route('retail.batches.receive', $batch))->assertOk();
    $this->postJson(route('retail.batches.receive', $batch))->assertConflict();

    $this->get(route('notifications.index'))->assertInertia(fn (Assert $page) => $page
        ->component('activity-notifications')
        ->has('updates', 1)
        ->where('updates.0.action', 'ACCEPTED')
        ->where('updates.0.batchId', $batch->id)
        ->where('updates.0.reference', $batch->reference_code)
        ->where('updates.0.quantity', 30)
        ->where('updates.0.incoming', true));
    $this->actingAs($distributor)->get(route('notifications.index'))->assertInertia(
        fn (Assert $page) => $page->has('updates', 2),
    );
    $this->actingAs($farm)->get(route('notifications.index'))->assertInertia(
        fn (Assert $page) => $page->has('updates', 1)->where('updates.0.incoming', false),
    );
    $this->actingAs($unrelated)->get(route('notifications.index'))->assertInertia(
        fn (Assert $page) => $page->has('updates', 0),
    );
});

test('the activity feed flags expiring inventory for its current holder', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $other = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm, ['shelf_life_days' => 3]);

    $this->actingAs($farm)->get(route('notifications.index'))->assertInertia(
        fn (Assert $page) => $page->has('expiry', 1)->where('expiry.0.reference', $batch->reference_code),
    );
    $this->actingAs($other)->get(route('notifications.index'))->assertInertia(
        fn (Assert $page) => $page->has('expiry', 0),
    );
});
